"""Browser regression for exact prerequisite navigation and private issue reports."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

URL = os.environ.get("GATE_TEST_URL", "http://127.0.0.1:8181/")
AXE = Path(os.environ.get("GATE_AXE_PATH", "node_modules/axe-core/axe.min.js")).resolve()
with sync_playwright() as pw:
    opts = {"executable_path": os.environ["GATE_CHROME_EXECUTABLE"]} if os.environ.get("GATE_CHROME_EXECUTABLE") else {}
    browser = pw.chromium.launch(**opts)
    context = browser.new_context(viewport={"width":1280,"height":820}, accept_downloads=True)
    page = context.new_page()
    errors = []
    requests = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: requests.append(request.url))
    page.goto(URL+"#library")
    page.wait_for_function("window.GD?.page==='library'")
    page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=20000)
    integrated = page.evaluate("!!window.GD_REPORT && !!window.GD_PREREQUISITES")
    def load_modules():
        # Allows the isolated workstream to exercise real app navigation before
        # the integration owner adds script/style tags and precache entries.
        if not page.evaluate("!!window.GD_REPORT"):
            page.add_style_tag(url=URL+"css/learning-support.css")
            page.add_script_tag(url=URL+"js/prerequisites.js")
            page.add_script_tag(url=URL+"js/issue-reports.js")
    load_modules()
    page.add_script_tag(path=str(AXE))
    page.evaluate("GD_PREREQUISITES.go({subject:'da-ml',topic:'svm'})")
    svm = page.locator('[data-topic="svm"]')
    expect(svm).to_have_attribute("open","")
    target=svm.locator('[data-prereq-subject="da-la"][data-prereq-topic="spaces"]').first
    target.click()
    expect(page.locator(".library-doc-header h2")).to_have_text("Linear Algebra")
    expect(page.locator('[data-topic="spaces"]')).to_have_attribute("open","")
    assert page.evaluate("GD.state.track==='DA'")
    page.evaluate("""GD_PREREQUISITES.go({subject:'da-ml',topic:'svm',course:'da-ml/svm/support-vector-machine',chapter:1})""")
    expect(page.locator('[data-topic="svm"] [data-chapter-heading]')).to_contain_text("Soft-margin SVM")
    page.locator('[data-topic="svm"] [data-prereq-course="da-ml/svm/support-vector-machine"][data-prereq-chapter="0"]').click()
    expect(page.locator('[data-topic="svm"] [data-chapter-heading]')).to_contain_text("Hard-margin linear SVM")
    page.evaluate("""GD_PREREQUISITES.go({subject:'cs-math',topic:'sets',concept:'cs-math/sets/functions'})""")
    expect(page.locator('[data-concept-id="cs-math/sets/functions"]')).to_have_attribute("open","")
    page.locator('[data-concept-id="cs-math/sets/functions"] [data-prereq-concept="cs-math/sets/relations"]').click()
    expect(page.locator('[data-concept-id="cs-math/sets/relations"]')).to_have_attribute("open","")
    assert page.evaluate("GD.state.track==='CS'")
    print("PASS exact cross-subject, chapter and detailed lesson prerequisite navigation",flush=True)
    page.evaluate("""GD_PREREQUISITES.go({subject:'cs-math',topic:'sets',concept:'cs-math/sets/sets'})""")
    reports=page.locator('[data-concept-id="cs-math/sets/sets"]')
    # Ensure no unrelated notes can enter the report.
    page.evaluate("GD.state.notes['private-browser-note']='PRIVATE_ONLY';GD.save()")
    context.set_offline(True)
    report_btn=reports.get_by_role("button",name="Report diagram issue").first
    report_btn.click()
    dlg=page.locator("#issue-report-dialog")
    expect(dlg).to_be_visible()
    expect(dlg).to_contain_text("cs-math/sets/sets/diagram/0")
    page.keyboard.press("Escape")
    expect(dlg).to_have_count(0)
    assert page.evaluate("GD_REPORT.list().length===0")
    report_btn.click()
    dlg.locator('[name="category"]').select_option("Diagram or visualization")
    dlg.locator('[name="description"]').fill("An element label is missing. <script>not code</script>")
    dlg.locator('[name="reference"]').fill("Example proof in lecture.")
    for theme in ("light","dark"):
        page.evaluate("(t)=>{GD.state.theme=t;document.documentElement.dataset.theme=t}",theme)
        for width in (320,390,1280):
            page.set_viewport_size({"width":width,"height":820})
            assert not page.evaluate("document.documentElement.scrollWidth>innerWidth"),(theme,width)
            violations=page.evaluate("""async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact,v.nodes.map(n=>[n.target,n.failureSummary])])""")
            assert not any(v[1] in ('serious','critical') for v in violations),(theme,width,violations)
            print("PASS dialog",theme,width,"axe",violations,flush=True)
    before=len(requests)
    dlg.get_by_role("button",name="Save report locally").click()
    expect(dlg).to_have_count(0)
    assert page.evaluate("GD_REPORT.list().length===1&&GD_REPORT.list()[0].location.kind==='diagram'")
    assert len(requests)==before,requests[before:]
    # Render the reusable report list in a host, exercising the same API as
    # its Learning Tools integration, without relying on tab naming.
    page.evaluate("""()=>{const host=document.createElement('div');host.id='test-issue-list';document.querySelector('#main').replaceChildren(host);GD_REPORT.render(host)}""")
    host=page.locator("#test-issue-list")
    expect(host).to_contain_text("An element label is missing. <script>not code</script>")
    expect(host.locator("script")).to_have_count(0)
    with page.expect_download() as dl:
        host.get_by_role("button",name="Export report (.md)",exact=True).click()
    content=dl.value.path().read_text()
    assert "cs-math/sets/sets/diagram/0" in content and "Example proof" in content and "PRIVATE_ONLY" not in content
    assert len(requests)==before,requests[before:]
    # Use the cache for an actual offline reload if the assets are integrated.
    if not integrated:context.set_offline(False)
    page.reload()
    page.wait_for_function("window.GD?.page==='library'")
    load_modules()
    assert page.evaluate("GD_REPORT.list().length===1")
    page.evaluate("""()=>{const host=document.createElement('div');host.id='test-issue-list';document.querySelector('#main').replaceChildren(host);GD_REPORT.render(host)}""")
    host=page.locator("#test-issue-list")
    page.once("dialog",lambda d:d.accept())
    host.get_by_role("button",name="Delete report").click()
    expect(host).to_contain_text("No saved reports yet")
    assert page.evaluate("GD_REPORT.list().length===0&&GD.state.notes['private-browser-note']==='PRIVATE_ONLY'")
    assert not errors,errors
    print("PASS offline report creation, safe display, Markdown export, reload persistence, deletion; integrated precache reload=",integrated,flush=True)
    browser.close()
