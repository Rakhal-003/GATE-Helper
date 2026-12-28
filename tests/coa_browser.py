"""COA-only chapter sweep at mobile and desktop widths; axe and offline checks.
Run with dist served on 127.0.0.1:8181 and Playwright Chromium/axe-core installed.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8181/#library"
SUBJECTS = ["cs-coa"]
with sync_playwright() as pw:
    options = {"executable_path": os.environ["GATE_CHROME_EXECUTABLE"]} if os.environ.get("GATE_CHROME_EXECUTABLE") else {}
    browser = pw.chromium.launch(**options)
    context = browser.new_context(viewport={"width": 320, "height": 820}, service_workers="allow")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    page.wait_for_function("GD?.page==='library'")
    axe_path = Path("node_modules/axe-core/axe.min.js")
    page.add_script_tag(path=str(axe_path))
    print("Chromium", browser.version)
    for width, theme in ((320, "light"), (320, "dark"), (1280, "light"), (1280, "dark")):
        page.set_viewport_size({"width": width, "height": 820})
        if page.locator("html").get_attribute("data-theme") != theme:
            page.locator("#theme").click()
        count = 0
        for subject in SUBJECTS:
            page.locator("#library-track").select_option("GA" if subject == "ga" else "CS")
            page.locator('[data-library-subject="'+subject+'"]').click()
            topics = page.locator("[data-learn-topic]").evaluate_all("els=>els.map(x=>x.dataset.learnTopic)")
            checked = 0
            for topic in topics:
                page.locator('[data-learn-topic="'+topic+'"]').click()
                reader = page.locator('[data-topic="'+topic+'"] .course-reader')
                result = reader.evaluate("""reader=>{
                    const select=reader.querySelector('[data-course-select]');
                    const failures=[];
                    for(let i=0;i<select.options.length;i++){
                        select.value=String(i);select.dispatchEvent(new Event('change',{bubbles:true}));
                        const c=reader.querySelector('.course-chapter');
                        const svg=c?.querySelector('.concept-figure');
                        const next=c?.querySelector('[data-trace-next]');
                        if(!c||!svg?.getBoundingClientRect().width||!svg.getAttribute('aria-label')||
                            !c.querySelector('.course-trace tbody tr')||!c.querySelector('.course-exam summary')||
                            !c.querySelector('.course-practice summary')||
                            document.documentElement.scrollWidth>innerWidth) failures.push(select.options[i].textContent);
                        const vb=svg.viewBox.baseVal;
                        for(const label of svg.querySelectorAll('text')){
                            const b=label.getBBox();
                            if(b.x<vb.x-1||b.y<vb.y-1||b.x+b.width>vb.x+vb.width+1||b.y+b.height>vb.y+vb.height+1)failures.push('clipped label: '+label.textContent);
                        }
                        next.click();
                        if(c.querySelector('[data-trace-status]').textContent.indexOf('Step 2 of')!==0)failures.push('trace: '+select.options[i].textContent);
                        c.querySelector('.course-exam summary').click();
                        if(!c.querySelector('.course-exam details').open)failures.push('exam: '+select.options[i].textContent);
                    }
                    return {count:select.options.length,failures};
                }""")
                assert not result["failures"], (theme,subject,topic,result)
                checked += result["count"]
            assert checked > 0, subject
            issues = page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.impact])")
            assert not issues, (theme,subject,issues)
            count += checked
            print(f"PASS {theme} {subject}: {checked} chapters, representative axe clean")
        assert count == 13, (theme,count)
        print(f"PASS {theme}: all {count} chapters at {width} CSS pixels")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    context.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_function("GD?.page==='library'")
    page.locator("#library-track").select_option("CS")
    page.locator('[data-library-subject="cs-coa"]').click()
    page.locator('[data-learn-topic="cache"]').click()
    chapter = page.locator('[data-topic="cache"] .course-chapter')
    assert chapter.is_visible()
    assert chapter.locator(".formula-line").count()>0
    assert "cache" in chapter.inner_text().lower()
    print("PASS offline cached COA lesson with formula after reload")
    assert not errors, errors
    browser.close()
