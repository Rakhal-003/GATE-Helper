"""Browser regression for the current-syllabus CS-only selection."""
import os, sys
from playwright.sync_api import expect, sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8181/'
options={'args':['--no-sandbox']}
if os.environ.get('CHROMIUM_EXECUTABLE'): options['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
with sync_playwright() as p:
    browser=p.chromium.launch(**options)
    context=browser.new_context(service_workers='allow',viewport={'width':320,'height':720})
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.goto(url+'#mock')
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=30000)
    page.locator('#as-pyq').click()
    assert page.locator('[data-pyq-aligned="2024-DA"]').count()==0
    page.locator('[data-pyq-start="2024-CS1"]').click()
    page.locator('[name="pyq-option"][value="D"]').check()
    original=page.evaluate('GD.state.pyqSheet')
    page.locator('#pyq-exit').click()
    page.locator('#as-pyq').click()
    page.locator('[data-pyq-aligned="2024-CS1"]').click()
    chosen=page.evaluate('GD.state.pyqSheet.questionNumbers')
    expected=page.evaluate('PYQ_REFERENCES.filter(r=>r.id.startsWith("2024-CS1-Q")&&r.scope==="current").map(r=>r.number).sort((a,b)=>a-b)')
    assert chosen==expected and len(chosen)==63 and 54 not in chosen and 55 not in chosen
    assert page.locator('#pyq-palette button').count()==len(chosen)
    assert page.locator('[data-pyq-goto="54"]').count()==0
    page.locator('[data-pyq-goto="53"]').click()
    page.locator('#pyq-next').click()
    assert page.evaluate('GD.state.pyqSheet.index')==56
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    context.set_offline(True)
    page.reload()
    page.locator('#as-pyq').click()
    page.locator('#pyq-resume').click()
    assert page.evaluate('GD.state.pyqSheet.questionNumbers')==chosen
    assert page.evaluate('GD.state.pyqSheet.index')==56
    page.locator('#pyq-submit').click()
    expect(page.get_by_text('2027 syllabus practice · not an official exam score')).to_be_visible()
    total=page.evaluate('PYQ_REFERENCES.filter(r=>r.id.startsWith("2024-CS1-Q")&&r.scope==="current").reduce((n,r)=>n+r.marks,0)')
    expect(page.locator('.pyq-result-banner h2')).to_have_text(f'Score: 0 / {total}')
    page.locator('#pyq-new-sheet').click()
    old=page.evaluate('GD_PYQ.sheetIdentity(GD.state.pyqAttempts[0])')
    page.locator(f'[data-pyq-attempt="{old}"]').click()
    assert page.evaluate('GD.state.pyqSheet')==original
    assert page.locator('#pyq-palette button').count()==65
    assert not errors,errors
    browser.close()
print('CS 2027 practice filtering, skip navigation, offline resume, original scoring and retained historical attempt passed.')
