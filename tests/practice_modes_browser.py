"""Practice modes browser regression. Serve dist and set GATE_TEST_URL."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("GATE_TEST_URL", "http://127.0.0.1:8183/")
AXE = Path(os.environ.get("GATE_AXE_PATH", "node_modules/axe-core/axe.min.js")).resolve()

with sync_playwright() as pw:
    opts = {}
    if os.environ.get("GATE_CHROME_EXECUTABLE"):
        opts["executable_path"] = os.environ["GATE_CHROME_EXECUTABLE"]
    browser = pw.chromium.launch(**opts)
    context = browser.new_context(viewport={"width":1280, "height":800})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL+"#practice")
    page.wait_for_function("GD?.page==='practice'")

    def current_q():
        return page.evaluate("()=>QUESTIONS.find(q=>q.prompt===document.querySelector('.as-prompt').textContent)")

    def check_blind(q):
        main=page.locator('main')
        assert main.locator('.as-main .as-context').count()==0
        assert main.locator('[data-filter="subject"],[data-filter="topic"],[data-filter="difficulty"]').count()==0
        assert q["id"] not in main.inner_html(), q["id"]
        assert "Unreviewed" not in main.locator('.as-main').inner_text()
        assert q["explanation"] not in main.inner_text()
        assert main.locator('#as-hint-list li').count()==0

    mode=page.locator('#as-practice-mode')
    mode.select_option('guess')
    page.locator('[data-filter="type"]').select_option("MCQ")
    q=current_q()
    check_blind(q)
    before=page.evaluate("GD.state.attempts.length")
    mistakes=page.evaluate("GD.state.mistakes.length")
    expect(page.locator('[data-option]').first).to_be_disabled()
    page.locator('#as-skip').click() # require explicit rating
    assert page.evaluate('GD.state.attempts.length')==before
    page.locator('#as-confidence').select_option('Not sure')
    expect(page.locator('[data-option]').first).to_be_enabled()
    page.locator('#as-calc-toggle').click()
    expect(page.locator('#as-confidence')).to_have_value('Not sure')
    page.locator('#as-bookmark').click() # entire practice rerender
    expect(page.locator('#as-confidence')).to_have_value('Not sure')
    assert current_q()["id"]==q["id"]
    page.locator('#as-skip').click()
    expect(page.locator('.as-feedback')).to_contain_text('Skipped · zero marks')
    expect(page.locator('.as-main .as-context').first).to_contain_text(q['topic'])
    a=page.evaluate('GD.state.attempts.at(-1)')
    assert a["id"]==q["id"] and a["status"]=="skipped" and a["correct"] is None and a["points"]==0 and a["answer"] is None
    assert page.evaluate("GD.state.mistakes.length")==mistakes
    expect(page.locator('.as-decision-report')).to_contain_text("1 skipped")
    count=page.evaluate("QUESTIONS.filter(q=>q.type==='MCQ' && !q.retired).length")
    page.locator('[data-filter="status"]').select_option('Unattempted')
    assert int(page.locator('.as-count-badge').inner_text().split()[0])==count # skipped does not reduce unattempted count
    page.locator('#as-confidence').select_option('Not sure')
    q=current_q()
    page.locator(f'[data-option="{(q["answer"]+1)%len(q["options"])}"]').click()
    expect(page.locator('#as-confidence')).to_be_disabled()
    page.locator('#as-hint-next').click()
    expect(page.locator('#as-hint-list li')).to_have_count(1)
    page.locator('#as-bookmark').click()
    expect(page.locator('#as-hint-list li')).to_have_count(1)
    page.locator('#as-check').click()
    a=page.evaluate('GD.state.attempts.at(-1)')
    assert a["status"]=="incorrect" and a["points"]==-q["marks"]/3 and a["hintsUsed"]==1 and a["confidence"]=="Not sure"
    expect(page.locator('.as-decision-report')).to_contain_text("1 with hints/prompts")
    expect(page.locator('.as-decision-report')).to_contain_text("1 skipped")
    expect(page.locator('.as-feedback')).to_contain_text("Correct answer:")
    print("PASS guess confidence, locks, skip, negative marking and measured report",flush=True)

    mode.select_option("mixed")
    q=current_q()
    check_blind(q)
    # Adjacent available topic differs when the broad question bank has multiple topics.
    page.locator('#as-next').click()
    q2=current_q()
    assert (q2["subject"],q2["topicId"])!=(q["subject"],q["topicId"])
    page.locator('#as-prev').click()
    assert current_q()["id"]==q["id"]
    expect(page.locator('#as-confidence')).to_have_value("")
    page.locator(f'[data-option="{q["answer"]}"]').click()
    page.locator('#as-check').click()
    expect(page.locator('.as-main .as-context').first).to_contain_text(q["topic"])
    expect(page.locator('.as-feedback')).to_contain_text("Correct answer:")
    assert page.evaluate('GD.state.attempts.at(-1).mode')=="mixed"
    print("PASS mixed metadata conceal/reveal, stable interleaving, optional confidence",flush=True)

    page.evaluate("openPracticeQuestion('cs-math-001')")
    expect(mode).to_have_value("topic")
    expect(page.locator('.as-main .as-context').first).to_contain_text('Set theory')
    expect(page.locator('.as-hints h3')).to_have_text("Question-specific hints")
    expect(page.locator('#as-hint-list li')).to_have_count(0)
    for i in range(1,4):
        page.locator('#as-hint-next').click()
        expect(page.locator('#as-hint-list li')).to_have_count(i)
        expect(page.locator('.as-feedback')).to_have_count(0)
    expect(page.locator('#as-hint-next')).to_be_disabled()
    page.locator('[data-option="3"]').click()
    page.locator('#as-check').click()
    expect(page.locator('.as-feedback')).to_contain_text("Correct")
    assert page.evaluate('GD.state.attempts.at(-1).hintsUsed')==3
    page.locator('#as-retry').click()
    expect(page.locator('#as-hint-list li')).to_have_count(0)
    print("PASS authored staged hints and retry reset; direct link resets blind mode",flush=True)

    mode.select_option("mixed")
    page.evaluate("()=>{ GD.state.subject='cs-math';GD.state.practiceTopic='Set theory';GD.navigate('practice') }")
    expect(mode).to_have_value("topic")
    expect(page.locator('[data-filter="subject"]')).to_have_value("cs-math")
    expect(page.locator('[data-filter="topic"]')).to_have_value("Set theory")
    print("PASS Study Library topic navigation resets blind mode",flush=True)

    if AXE.is_file():
        page.add_script_tag(path=str(AXE))
        for theme in ["light","dark"]:
            page.evaluate("t=>{GD.state.theme=t;document.documentElement.dataset.theme=t}",theme)
            for width in [320,390,1280]:
                page.set_viewport_size({"width":width,"height":800})
                for m in ["topic","mixed","guess"]:
                    mode.select_option(m)
                    dims=page.evaluate("()=>({body:document.documentElement.scrollWidth,win:innerWidth})")
                    assert dims["body"]<=dims["win"]+1,(theme,width,m,dims)
                    result=page.evaluate("async()=>await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})")
                    assert not result["violations"], (theme,width,m,[(v["id"],v["impact"]) for v in result["violations"]])
        print("PASS all three practice modes, 3 viewport widths, light/dark axe",flush=True)
    else:
        print("SKIP axe (set GATE_AXE_PATH)")
    assert not errors,errors
    browser.close()
