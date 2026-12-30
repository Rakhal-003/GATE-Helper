"""PYQ saved-attempt and active original-mock regressions. Serve dist/ first."""
import os
import sys
from playwright.sync_api import expect, sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8181/"
options = {"args": ["--no-sandbox"]}
if os.environ.get("CHROMIUM_EXECUTABLE"):
    options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]

with sync_playwright() as p:
    browser = p.chromium.launch(**options)
    context = browser.new_context(service_workers="block", viewport={"width": 320, "height": 720})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(url + "#mock")
    page.locator("#as-pyq").click()
    # Repeat the same exact millisecond to verify retakes cannot collide.
    page.evaluate("window.realNow=Date.now; const fixed=Date.now(); Date.now=()=>fixed")
    page.locator('[data-pyq-start="2024-CS1"]').click()
    page.locator('[name="pyq-option"][value="D"]').check()
    attempt_a = page.evaluate("GD.state.pyqSheet")
    key_a = page.evaluate("GD_PYQ.sheetIdentity(GD.state.pyqSheet)")
    page.locator("#pyq-submit").click()
    score_a = page.locator(".pyq-result-banner h2").inner_text()
    page.locator("#pyq-restart").click()
    assert page.evaluate("GD.state.pyqAttempts.length") == 1
    assert page.evaluate("GD.state.pyqSheet.startedAt") == attempt_a["startedAt"]
    key_b = page.evaluate("GD_PYQ.sheetIdentity(GD.state.pyqSheet)")
    assert key_a != key_b
    assert page.evaluate("GD.state.pyqAttempts[0].submittedAt") is not None
    page.locator('[name="pyq-option"][value="B"]').check()
    page.evaluate("Date.now=window.realNow")
    page.locator("#pyq-exit").click()
    page.locator('[data-start="CS"]').click()
    expect(page.locator("#as-time")).to_be_visible()
    if page.locator(".as-nat").count():
        page.locator(".as-nat").fill("1")
    else:
        page.locator('[data-option="0"]').click()
    draft = page.evaluate("GD.state.mockDraft")
    assert draft["answers"]
    page.locator("#as-pyq").click()
    assert page.evaluate("GD.state.mockDraft.activeSince") is None
    expect(page.locator("#pyq-resume")).to_be_visible()
    page.locator("#pyq-resume").click()
    expect(page.locator('[name="pyq-option"][value="B"]')).to_be_checked()
    page.wait_for_timeout(1100)
    assert page.evaluate("GD.state.mockDraft.activeSince") is None
    assert page.evaluate("GD.state.mockDraft.deadline") == draft["deadline"]
    assert page.evaluate("GD.state.mockDraft.answers") == draft["answers"]
    page.locator("#pyq-exit").click()
    expect(page.locator("#as-time")).to_be_visible()
    if page.locator(".as-nat").count():
        expect(page.locator(".as-nat")).to_have_value("1")
    else:
        expect(page.locator('[data-option="0"]')).to_have_attribute("aria-pressed", "true")
    page.locator("#as-pyq").click()
    page.locator('[data-pyq-start="2026-CS1"]').click()
    assert page.evaluate("GD.state.pyqAttempts.length") == 2
    key_c = page.evaluate("GD_PYQ.sheetIdentity(GD.state.pyqSheet)")
    page.locator('[name="pyq-option"][value="C"]').check()
    page.locator("#pyq-exit").click()
    page.locator("#as-pyq").click()
    expect(page.locator(".pyq-attempt-history")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Storage failure cannot discard either side of a switch.
    snapshot = page.evaluate("JSON.stringify([GD.state.pyqSheet,GD.state.pyqAttempts])")
    page.evaluate("""()=>{window.originalSet=Storage.prototype.setItem;
      Storage.prototype.setItem=function(){throw Error('test quota error')}}""")
    page.locator(f'[data-pyq-attempt="{key_a}"]').click()
    assert page.evaluate("JSON.stringify([GD.state.pyqSheet,GD.state.pyqAttempts])") == snapshot
    page.evaluate("()=>{Storage.prototype.setItem=window.originalSet}")
    page.locator(f'[data-pyq-attempt="{key_a}"]').click()
    expect(page.locator(".pyq-result-banner h2")).to_have_text(score_a)
    assert page.evaluate("GD.state.pyqSheet.answers[1]") == "D"
    page.locator("#pyq-new-sheet").click()
    page.locator(f'[data-pyq-attempt="{key_b}"]').click()
    expect(page.locator('[name="pyq-option"][value="B"]')).to_be_checked()
    # Original mock expires in the background. Do not rerender/reset the PYQ page.
    page.evaluate("GD.state.mockDraft.deadline=Date.now()-1; GD.save()")
    page.wait_for_function("GD.state.mockDraft===null", timeout=5000)
    expect(page.locator('[name="pyq-option"][value="B"]')).to_be_checked()
    assert page.evaluate("GD.state.history.length") == 1
    page.locator("#pyq-exit").click()
    expect(page.get_by_role("heading", name="Examination analysis")).to_be_visible()
    page.locator("#as-back-exams").click()
    page.locator("#as-pyq").click()
    # An expired archived draft locks at the original deadline when reopened.
    page.evaluate("""const a=GD.state.pyqAttempts.find(s=>GD_PYQ.sheetIdentity(s)===%s);
        a.startedAt-=10800001; a.deadline-=10800001; GD.save()""" % repr(key_c))
    page.locator(f'[data-pyq-attempt="{key_c}"]').click()
    expect(page.get_by_role("heading", name="Answer sheet submitted")).to_be_visible()
    assert page.evaluate("GD.state.pyqSheet.submittedAt===GD.state.pyqSheet.deadline")
    assert page.evaluate("GD.state.pyqSheet.answers[1]") == "C"
    page.reload()
    page.locator("#as-pyq").click()
    assert page.locator("[data-pyq-attempt]").count() == 2
    page.locator(f'[data-pyq-attempt="{key_a}"]').click()
    expect(page.locator(".pyq-result-banner h2")).to_have_text(score_a)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Preserve the internal slot while distinguishing the printed section number.
    page.evaluate("""window.PYQ_REFERENCES=Object.freeze(PYQ_REFERENCES.map(r=>
      r.id==='2024-CS1-Q11'?Object.freeze({...r,sourceSection:'CS',sourceNumber:1}):r))""")
    page.locator("#pyq-restart").click()
    page.locator('[data-pyq-goto="11"]').click()
    expect(page.locator("#pyq-question-title")).to_have_text("Read CS Q1")
    expect(page.get_by_role("link", name="Open original PDF · CS Q1", exact=False)).to_be_visible()
    page.locator("#pyq-submit").click()
    expect(page.locator(".pyq-result-list summary").filter(has_text="CS Q1")).to_be_visible()
    assert not errors, errors
    browser.close()
print("PYQ same-ms retakes, saved drafts/results, active mock switching, background expiration and 320px layout passed.")
