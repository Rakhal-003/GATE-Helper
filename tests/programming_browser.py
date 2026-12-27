"""Verify all chapters render with a usable trace, code, and exam at 320 CSS pixels.
Serve dist on port 8181. Uses the same Playwright Chromium as browser.py.
"""
import os
from playwright.sync_api import sync_playwright, expect

URL = "http://127.0.0.1:8181/#library"
with sync_playwright() as pw:
    options = {"executable_path": os.environ["GATE_CHROME_EXECUTABLE"]} if os.environ.get("GATE_CHROME_EXECUTABLE") else {}
    browser = pw.chromium.launch(**options)
    page = browser.new_page(viewport={"width": 320, "height": 820})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_function("GD?.page==='library'")
    for theme in ("light", "dark"):
        if page.locator("html").get_attribute("data-theme") != theme:
            page.locator("#theme").click()
        count = 0
        for paper, subject, expected in (("CS", "cs-ds", 24), ("CS", "cs-alg", 28), ("DA", "da-ds", 28)):
            page.locator("#library-track").select_option(paper)
            page.locator('[data-library-subject="'+subject+'"]').click()
            topics = page.locator("[data-learn-topic]").evaluate_all("els=>els.map(x=>x.dataset.learnTopic)")
            checked = 0
            for topic in topics:
                page.locator('[data-learn-topic="'+topic+'"]').click()
                reader = page.locator('[data-topic="'+topic+'"] .course-reader')
                # Each chapter is generated anew through the same change handler.
                result = reader.evaluate("""reader=>{
                  const select=reader.querySelector('[data-course-select]');
                  const failures=[];
                  for(let i=0;i<select.options.length;i++){
                    select.value=String(i);select.dispatchEvent(new Event('change',{bubbles:true}));
                    const chapter=reader.querySelector('.course-chapter');
                    const markup=chapter?.querySelector('.concept-figure');
                    if(!chapter||!markup||!markup.getBoundingClientRect().width||
                      !chapter.querySelector('.course-code code')?.textContent.trim()||
                      !chapter.querySelector('.course-trace tbody tr')||
                      !chapter.querySelector('.course-exam summary')||
                      document.documentElement.scrollWidth>innerWidth)
                      failures.push(select.options[i].textContent);
                  }
                  return {count:select.options.length,failures};
                }""")
                assert not result["failures"], (theme,subject,topic,result)
                checked += result["count"]
            assert checked == expected, (subject,checked,expected)
            count += checked
        assert count == 80
        print(f"PASS {theme}: {count} programming chapters rendered at 320 CSS pixels, with no page overflow")
    assert not errors, errors
    browser.close()
