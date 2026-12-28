"""Regression for the Study Library focus and resize controls.

Run from the repo root with Playwright Chromium, axe-core, and npm start -- 8181.
Optional GATE_CHROME_EXECUTABLE and GATE_AXE_PATH override installed test tools.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = "http://127.0.0.1:8181/#library"
AXE = Path(os.environ.get("GATE_AXE_PATH", "node_modules/axe-core/axe.min.js")).resolve()

with sync_playwright() as pw:
    options = {}
    if os.environ.get("GATE_CHROME_EXECUTABLE"):
        options["executable_path"] = os.environ["GATE_CHROME_EXECUTABLE"]
    browser = pw.chromium.launch(**options)
    context = browser.new_context(viewport={"width":1280,"height":820})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_function("GD?.page==='library'")
    page.add_script_tag(path=str(AXE))
    for theme in ("light","dark"):
        if page.locator("html").get_attribute("data-theme") != theme:
            page.locator("#theme").click()
        for width in (320,390,651,768,1280,1920):
            page.set_viewport_size({"width":width,"height":820})
            page.locator("#library-track").select_option("CS")
            page.locator('[data-library-subject="cs-alg"]').click()
            page.locator('[data-learn-topic="sort"]').click()
            topic = page.locator('[data-topic="sort"]')
            toggle = topic.locator("[data-focus-topic]")
            heading = page.locator(".library-page .page-head h1")
            subject = page.locator(".library-doc-header h2").inner_text()
            title = topic.locator(".study-topic-name strong").inner_text()
            toggle.focus()
            page.keyboard.press("Enter")
            expect(toggle).to_have_attribute("aria-pressed","true")
            expect(heading).to_be_visible()
            expect(heading).to_have_text(subject + " — " + title)
            expect(page.locator(".library-subject-nav")).to_be_hidden()
            assert page.locator(".study-topic:visible").count() == 1
            assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
            violations = page.evaluate("""async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])""")
            assert not any(v[0] in ("page-has-heading-one","heading-order") or v[1] in ("serious","critical") for v in violations), (theme,width,violations)
            toggle.focus()
            page.keyboard.press("Space")
            expect(toggle).to_have_attribute("aria-pressed","false")
            expect(heading).to_have_text("Study with understanding")
            expect(page.locator(".library-subject-nav")).to_be_visible()
            toggle.click()
            topic.locator("summary").first.click()
            expect(page.locator(".library-page")).not_to_have_class("study-module library-page library-focus")
            expect(page.locator(".library-subject-nav")).to_be_visible()
            assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
            print("PASS",theme,width,"focus, keyboard, heading, collapse; axe",violations,flush=True)
    page.set_viewport_size({"width":1280,"height":820})
    nav=page.locator(".library-subject-nav")
    wide=page.get_by_role("button",name="Widen subject panel")
    narrow=page.get_by_role("button",name="Narrow subject panel")
    before=nav.bounding_box()["width"]
    wide.focus()
    page.keyboard.press("Enter")
    after=nav.bounding_box()["width"]
    assert after > before,(before,after)
    narrow.focus()
    page.keyboard.press("Space")
    assert abs(nav.bounding_box()["width"]-before)<=1
    for _ in range(8):
        wide.click()
    assert abs(nav.bounding_box()["width"]-400)<=1
    for _ in range(8):
        narrow.click()
    assert abs(nav.bounding_box()["width"]-200)<=1
    print("PASS keyboard resizing, 200–400 pixel bounds",flush=True)
    # Resize by pointer as before.
    nav.scroll_into_view_if_needed()
    r=nav.bounding_box()
    page.mouse.move(r["x"]+r["width"]-3,r["y"]+r["height"]-3)
    page.mouse.down()
    page.mouse.move(r["x"]+r["width"]+65,r["y"]+r["height"]-3,steps=10)
    page.mouse.up()
    assert nav.bounding_box()["width"] > 200
    page.set_viewport_size({"width":390,"height":820})
    expect(wide).to_be_hidden()
    assert abs(nav.bounding_box()["width"]-page.locator(".library-document").bounding_box()["width"])<=1
    print("PASS native resize and mobile layout after desktop resizing",flush=True)
    for paper,subject,tid in (("CS","cs-math","logic"),("DA","da-prob","prob"),("DA","da-ds","python")):
        page.locator("#library-track").select_option(paper)
        page.locator(f'[data-library-subject="{subject}"]').click()
        page.locator(f'[data-learn-topic="{tid}"]').click()
        topic=page.locator(f'[data-topic="{tid}"]')
        topic.locator("[data-focus-topic]").click()
        expect(page.locator(".library-page .page-head h1")).to_be_visible()
        assert topic.locator(".concept-figure").count()
        topic.locator("[data-focus-topic]").click()
        print("PASS focus retains",paper,subject,tid,flush=True)
    # The newer ML diagrams must survive focus mode without losing guides/labels.
    for theme,width in (("light",390),("dark",1280)):
        page.set_viewport_size({"width":width,"height":820})
        if page.locator("html").get_attribute("data-theme") != theme:
            page.locator("#theme").click()
        page.locator("#library-track").select_option("DA")
        page.locator('[data-library-subject="da-ml"]').click()
        for topic_id,caption,labels,guides,marks in (
            ("linear","fitted line",["e=0.5","e=−1"],3,3),
            ("knn","query q=3.1",["A","B","q"],0,5),
            ("svm","support vectors",["−","+"],2,4),
            ("kmeans","means 5/3 and 31/3",["μ₁=5/3","μ₂=31/3"],0,8),
        ):
            page.locator(f'[data-learn-topic="{topic_id}"]').click()
            topic=page.locator(f'[data-topic="{topic_id}"]')
            svg=topic.locator(".course-chapter .generated-diagram")
            expect(svg).to_be_visible()
            assert caption in svg.get_attribute("aria-label")
            before=svg.evaluate("el=>el.outerHTML")
            topic.locator("[data-focus-topic]").click()
            expect(svg).to_be_visible()
            assert svg.evaluate("el=>el.outerHTML")==before
            assert svg.locator("circle").count()==marks
            assert svg.locator(".concept-guide").count()==guides
            for label in labels:
                assert label in svg.locator("text").all_text_contents(),(topic_id,label)
            assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
            violations=page.evaluate("""async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])""")
            assert not any(v[0] in ("page-has-heading-one","heading-order") or v[1] in ("serious","critical") for v in violations),(topic_id,theme,violations)
            topic.locator("[data-focus-topic]").click()
            print("PASS ML",theme,width,topic_id,"plot labels/marks/guides retained; axe",violations,flush=True)
    page.locator("#library-track").select_option("CS")
    page.locator('[data-library-subject="cs-alg"]').click()
    page.locator('[data-learn-topic="sort"]').click()
    topic=page.locator('[data-topic="sort"]')
    topic.locator("[data-focus-topic]").click()
    topic.locator("[data-topic-note]").fill("focus offline regression test")
    topic.locator("[data-focus-topic]").click()
    page.wait_for_function("!!navigator.serviceWorker.controller")
    context.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_function("GD?.page==='library'")
    page.locator('[data-learn-topic="sort"]').click()
    topic=page.locator('[data-topic="sort"]')
    expect(topic.locator("[data-topic-note]")).to_have_value("focus offline regression test")
    topic.locator("[data-focus-topic]").click()
    expect(page.locator(".library-page .page-head h1")).to_be_visible()
    assert not errors,errors
    print("PASS offline focus and saved note; no uncaught page errors",flush=True)
    browser.close()
