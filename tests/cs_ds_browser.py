"""Run with dist at 8181, Playwright Chromium, optional GATE_CHROME_EXECUTABLE.
Set GATE_AXE_PATH to the local QA-only axe-core script (not bundled with app).
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    args={"executable_path":os.environ["GATE_CHROME_EXECUTABLE"]} if os.environ.get("GATE_CHROME_EXECUTABLE") else {}
    browser=pw.chromium.launch(**args)
    context=browser.new_context(viewport={"width":320,"height":820},service_workers="allow")
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:8181/#library")
    page.wait_for_function("GD?.page==='library'")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    axe=Path(os.environ.get("GATE_AXE_PATH","node_modules/axe-core/axe.min.js"))
    if not axe.is_file(): raise RuntimeError("Provide a local axe-core script using GATE_AXE_PATH")
    page.add_script_tag(path=str(axe))
    for width in (320,1280):
        page.set_viewport_size({"width":width,"height":820})
        for theme in ("light","dark"):
            if page.locator("html").get_attribute("data-theme")!=theme:page.locator("#theme").click()
            page.locator("#library-track").select_option("CS")
            page.locator('[data-library-subject="cs-ds"]').click()
            topics=page.locator("[data-learn-topic]").evaluate_all("els=>els.map(x=>x.dataset.learnTopic)")
            total=0
            for topic in topics:
                page.locator('[data-learn-topic="'+topic+'"]').click()
                reader=page.locator('[data-topic="'+topic+'"] .course-reader')
                result=reader.evaluate("""reader=>{
                    const select=reader.querySelector('[data-course-select]'), failures=[];
                    for(let i=0;i<select.options.length;i++){
                        select.value=String(i);select.dispatchEvent(new Event('change',{bubbles:true}));
                        const ch=reader.querySelector('.course-chapter'),svg=ch?.querySelector('.concept-figure'),next=ch?.querySelector('[data-trace-next]');
                        if(!ch||!svg?.getBoundingClientRect().width||!svg.getAttribute('aria-label')||!ch.querySelector('.formula-line')||
                            ch.querySelectorAll('.course-practice').length<3||!ch.querySelector('.course-code code')||
                            document.documentElement.scrollWidth>innerWidth)failures.push(select.options[i].textContent);
                        if(next){next.click();if(!ch.querySelector('[data-trace-status]').textContent.startsWith('Step 2 of'))failures.push('trace '+i)}
                        ch.querySelector('.course-exam summary').click();
                        if(!ch.querySelector('.course-exam details').open) failures.push('exam '+i);
                    }
                    return {count:select.options.length,failures};
                }""")
                assert not result["failures"],(width,theme,topic,result)
                total+=result["count"]
            assert total==24,total
            findings=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.impact])")
            assert not findings,(width,theme,findings)
            print(f"PASS {width}px {theme}: {total} chapters, formulas, practice reveal, traces, no overflow; representative axe clean")
    context.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_function("GD?.page==='library'")
    page.locator("#library-track").select_option("CS")
    page.locator('[data-library-subject="cs-ds"]').click()
    page.locator('[data-learn-topic="cs-ds/c"]').click() if page.locator('[data-learn-topic="cs-ds/c"]').count() else page.locator("[data-learn-topic]").first.click()
    assert page.locator(".course-chapter .formula-line").count()>0
    assert not errors,errors
    print("PASS offline reload with enhanced formula and lessons; no page errors")
    browser.close()
