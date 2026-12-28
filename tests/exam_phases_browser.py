"""Independent integrated test of the six exam learning features, including offline use."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("GATE_TEST_URL", "http://127.0.0.1:8181/")
AXE = Path(os.environ.get("GATE_AXE_PATH", "node_modules/axe-core/axe.min.js")).resolve()
with sync_playwright() as pw:
    options = {}
    if os.environ.get("GATE_CHROME_EXECUTABLE"):
        options["executable_path"] = os.environ["GATE_CHROME_EXECUTABLE"]
    browser = pw.chromium.launch(**options)
    context = browser.new_context(viewport={"width":1280,"height":820},accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(URL+"#practice")
    page.wait_for_function("GD?.page==='practice'")
    page.wait_for_function("navigator.serviceWorker.controller!==null",timeout=20000)
    context.set_offline(True)
    page.reload()
    page.wait_for_function("GD?.page==='practice'")
    page.locator('#as-practice-mode').select_option('mixed')
    expect(page.locator('.as-context')).to_have_count(0)
    expect(page.locator('[data-issue-location]')).to_have_count(0)
    # Hints give one item per press; no answer feedback before submission.
    page.locator('#as-hint-next').click()
    expect(page.locator('#as-hint-list li')).to_have_count(1)
    expect(page.locator('.as-feedback')).to_have_count(0)
    page.locator('#as-practice-mode').select_option('guess')
    n_before=page.evaluate('GD.state.attempts.length')
    mistakes_before=page.evaluate('GD.state.mistakes.length')
    page.locator('#as-confidence').select_option('Not sure')
    page.locator('#as-skip').click()
    assert page.evaluate('GD.state.attempts.length')==n_before+1
    record=page.evaluate('GD.state.attempts.at(-1)')
    assert record['status']=='skipped' and record['points']==0 and record['correct'] is None
    assert page.evaluate('GD.state.mistakes.length')==mistakes_before
    expect(page.locator('.as-decision-report')).to_be_visible()
    expect(page.locator('[data-issue-location]').first).to_be_visible()
    # Save a report from the revealed question. Never include a separate existing note.
    page.evaluate("GD.state.notes['private-test']='PRIVATE-UNRELATED-NOTE';GD.save()")
    page.locator('[data-issue-location]').first.click()
    dlg=page.locator('#issue-report-dialog')
    expect(dlg).to_be_visible()
    dlg.locator('[name=description]').fill('Independent browser report: check the explanation.')
    dlg.locator('[name=reference]').fill('Reference page 12')
    dlg.get_by_role('button',name='Save report locally').click()
    expect(dlg).to_have_count(0)
    page.evaluate("GD_LEARNING.open('reports')")
    expect(page.locator('.issue-records')).to_contain_text('Independent browser report')
    with page.expect_download() as event:
        page.locator('[data-issue-export]').first.click()
    item=event.value
    assert item.suggested_filename.endswith('.md')
    text=item.path().read_text()
    assert 'Independent browser report' in text and record['id'] in text
    assert 'PRIVATE-UNRELATED-NOTE' not in text
    print('PASS offline mixed mode, staged hints, explicit skip, issue save and private Markdown export',flush=True)
    # Official reference data works offline; source link remains a separate online action.
    page.evaluate("GD.navigate('resources')")
    page.locator('#pyq-catalogue summary').first.click()
    page.locator('#pyq-filter-paper').select_option('CS')
    page.locator('#pyq-filter-year').select_option('2024')
    row=page.locator('[data-pyq-reference="2024-CS1-Q11"]')
    expect(row).to_be_visible()
    assert row.locator('a[href^="https://"]').count()>=2
    page.locator('[data-track-reference="2024-CS1-Q11"]').click()
    assert page.evaluate("GD.state.pyqs.some(r=>r.year===2024&&r.paper==='CS'&&r.number===11)")
    page.locator('[data-pyq-study="2024-CS1-Q11"]').click()
    page.wait_for_function("GD?.page==='library'")
    expect(page.locator('.study-topic[open]').first).to_be_visible()
    # Use a known exact syllabus ID with prerequisite links in the graph.
    page.evaluate("GD_PREREQUISITES.go({subject:'da-ml',topic:'svm'})")
    page.wait_for_function("GD?.page==='library'")
    sv=page.locator('.study-topic[data-topic=svm]')
    expect(sv).to_have_attribute('open','')
    button=sv.locator('[data-prereq-subject="da-la"][data-prereq-topic="spaces"]').first
    expect(button).to_be_visible()
    button.click()
    assert page.evaluate('GD.state.subject')=='da-la'
    expect(page.locator('.study-topic[data-topic=spaces]')).to_have_attribute('open','')
    print('PASS offline verified PYQ index/filter/tracker and exact paper-specific prerequisite navigation',flush=True)
    # Audit populated pages and controls at desktop/mobile widths and both themes.
    page.add_script_tag(path=str(AXE))
    for theme in ('light','dark'):
        if page.locator('html').get_attribute('data-theme')!=theme:page.locator('#theme').click()
        for width in (320,390,1280):
            page.set_viewport_size({"width":width,"height":820})
            for name in ('practice','resources','reports'):
                if name=='reports':
                    page.evaluate("GD_LEARNING.open('reports')")
                else:
                    page.evaluate("(route)=>GD.navigate(route)",name)
                    if name=='practice':page.locator('#as-practice-mode').select_option('guess')
                    else:page.locator('#pyq-catalogue summary').first.click()
                assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(theme,width,name)
                violations=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])")
                assert not any(v[1] in ('serious','critical') for v in violations),(theme,width,name,violations)
                print('PASS',theme,width,name,'axe',violations,flush=True)
    assert not errors,errors
    browser.close()
