"""Browser regression for the integrated PYQ index. Serve dist/ before running.

Usage: python tests/pyq_browser.py http://127.0.0.1:8181/
Set CHROMIUM_EXECUTABLE to an installed Chromium if Playwright's is unavailable.
This checks catalogue interactions; it intentionally blocks the service worker
to keep the test independent of cached app-shell versions.
"""
import os
import sys
from playwright.sync_api import expect, sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8181/"
with sync_playwright() as playwright:
    options = {"args": ["--no-sandbox"]}
    if os.environ.get("CHROMIUM_EXECUTABLE"):
        options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
    browser = playwright.chromium.launch(**options)
    context = browser.new_context(service_workers="block", viewport={"width": 390, "height": 844})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "#resources")
    page.wait_for_function("window.GD_PYQ && GD.page === 'resources'")
    page.locator("#pyq-catalogue > summary").click()
    page.locator("#pyq-filter-paper").select_option("CS")
    page.locator("#pyq-filter-year").select_option("2024")
    page.locator("#pyq-filter-subject").select_option("cs-math")
    page.locator("#pyq-filter-topic").select_option("limits")
    row = page.locator("[data-pyq-reference='2024-CS1-Q11']")
    expect(row).to_be_visible()
    assert page.locator("[data-pyq-reference]").count() == 1
    expect(row.locator("strong")).to_be_hidden()
    row.locator("details summary").click()
    expect(row.locator("strong")).to_have_text("D")
    row.locator("[data-track-reference]").click()
    assert page.evaluate("GD.state.pyqs.length") == 1
    expect(row.locator("[data-track-reference]")).to_be_disabled()
    page.locator("summary").filter(has_text="Previous-year question tracker").click()
    page.locator("#pyq-rows select").select_option("Solved")
    expect(row.locator("[data-track-reference]")).to_have_text("Tracked: Solved")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    row.locator("[data-pyq-study]").click()
    page.wait_for_function("GD.page === 'library'")
    assert page.evaluate("GD.state.subject") == "cs-math"
    expect(page.locator("details[data-topic='limits']")).to_have_attribute("open", "")
    page.reload()
    assert page.evaluate("GD.state.pyqs[0].status") == "Solved"
    assert not errors, errors
    browser.close()
print("PYQ browser interactions passed.")
