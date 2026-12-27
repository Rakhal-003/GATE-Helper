"""New DA chapter sweep at 320 CSS pixels in light/dark themes.
Serve dist on 127.0.0.1:8181 and use Playwright Chromium with axe-core.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8181/#library"
SUBJECTS = ["da-db", "da-ml", "da-ai"]
with sync_playwright() as pw:
    options = {"executable_path": os.environ["GATE_CHROME_EXECUTABLE"]} if os.environ.get("GATE_CHROME_EXECUTABLE") else {}
    browser = pw.chromium.launch(**options)
    context = browser.new_context(viewport={"width": 320, "height": 820}, service_workers="allow")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    page.wait_for_function("GD?.page==='library'")
    page.add_script_tag(path=str(Path("node_modules/axe-core/axe.min.js")))
    expected = page.evaluate("""() => Object.fromEntries(
      [window.daDatabaseLessons, window.daMachineLearningLessons, window.daArtificialIntelligenceLessons]
      .map(ls=>[ls[0].id.split('/')[0],{count:ls.reduce((n,l)=>n+l.chapters.length,0),
        topics:[...new Set(ls.map(l=>l.id.split('/')[1]))]}])
    )""")
    for theme in ("light", "dark"):
        if page.locator("html").get_attribute("data-theme") != theme:
            page.locator("#theme").click()
        total = 0
        for subject in SUBJECTS:
            page.locator("#library-track").select_option("DA")
            page.locator('[data-library-subject="'+subject+'"]').click()
            topics = expected[subject]["topics"]
            checked = 0
            for topic in topics:
                page.locator('[data-learn-topic="'+topic+'"]').click()
                reader = page.locator('[data-topic="'+topic+'"] .course-reader')
                result = reader.evaluate("""reader=>{
                    const select=reader.querySelector('[data-course-select]');
                    const failures=[];
                    const chapters=window.programmingTopicLessons(reader.dataset.courseSubject,reader.dataset.courseTopic).flatMap(l=>l.chapters);
                    for(let i=0;i<select.options.length;i++){
                        select.value=String(i);select.dispatchEvent(new Event('change',{bubbles:true}));
                        const c=reader.querySelector('.course-chapter');
                        const svg=c?.querySelector('.concept-figure');
                        const next=c?.querySelector('[data-trace-next]');
                        if(!c||!svg?.getBoundingClientRect().width||!svg.getAttribute('aria-label')||
                            !c.querySelector('.course-trace tbody tr')||!c.querySelector('.course-exam summary')||
                            !c.querySelector('.course-practice summary')||
                            document.documentElement.scrollWidth>innerWidth) failures.push(select.options[i].textContent);
                        if(svg){
                            const vb=svg.viewBox.baseVal;
                            for(const el of svg.querySelectorAll('text')){
                                const b=el.getBBox();
                                if(b.x<vb.x-1||b.x+b.width>vb.x+vb.width+1||b.y<vb.y-1||b.y+b.height>vb.y+vb.height+1)
                                    failures.push('diagram label clipped: '+select.options[i].textContent+' / '+el.textContent);
                            }
                        }
                        if(c.querySelectorAll('.formula-line').length!==chapters[i].formulas.length)failures.push('formula: '+select.options[i].textContent);
                        if(chapters[i].code&&!c.querySelector('.course-code code')?.textContent.trim())failures.push('code: '+select.options[i].textContent);
                        next.click();
                        if(c.querySelector('[data-trace-status]').textContent.indexOf('Step 2 of')!==0)failures.push('trace: '+select.options[i].textContent);
                        c.querySelector('.course-exam summary').click();
                        if(!c.querySelector('.course-exam details').open)failures.push('exam: '+select.options[i].textContent);
                        c.querySelector('.course-practice summary').click();
                        if(!c.querySelector('.course-practice details').open)failures.push('practice: '+select.options[i].textContent);
                    }
                    return {count:select.options.length,failures};
                }""")
                assert not result["failures"], (theme,subject,topic,result)
                checked += result["count"]
            assert checked == expected[subject]["count"], (subject,checked,expected)
            issues = page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.impact])")
            assert not issues, (theme,subject,issues)
            total += checked
            print(f"PASS {theme} {subject}: {checked} chapters; representative axe clean")
        print(f"PASS {theme}: all {total} new DA chapters at 320 CSS pixels")
    # Verify both paper variants use distinct content, then reload from precache.
    page.locator("#library-track").select_option("CS")
    page.locator('[data-library-subject="cs-db"]').click()
    page.locator('[data-learn-topic="rel"]').click()
    assert page.locator('[data-topic="rel"] .course-reader').get_attribute("data-course-subject") == "cs-db"
    page.locator("#library-track").select_option("DA")
    page.locator('[data-library-subject="da-db"]').click()
    page.locator('[data-learn-topic="rel"]').click()
    assert page.locator('[data-topic="rel"] .course-reader').get_attribute("data-course-subject") == "da-db"
    page.wait_for_function("!!navigator.serviceWorker.controller")
    context.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_function("GD?.page==='library'")
    page.locator("#library-track").select_option("DA")
    page.locator('[data-library-subject="da-ml"]').click()
    page.locator('[data-learn-topic="linear"]').click()
    chapter = page.locator('[data-topic="linear"] .course-chapter')
    assert chapter.is_visible()
    assert chapter.locator(".formula-line").count()>0
    assert "regression" in chapter.inner_text().lower()
    print("PASS distinct CS/DA database readers and cached DA ML lesson with formula after offline reload")
    assert not errors, errors
    browser.close()
