"""Browser regression for the integrated PYQ index. Serve dist/ before running.

Usage: python tests/pyq_browser.py http://127.0.0.1:8181/
Set CHROMIUM_EXECUTABLE to an installed Chromium if Playwright's is unavailable.
This checks catalogue interactions; it intentionally blocks the service worker
to keep the test independent of cached app-shell versions.
"""
import os
import re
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
    count = page.evaluate("PYQ_REFERENCES.length")
    paper_count = page.evaluate("PYQ_PAPERS.length")
    assert count >= 845 and paper_count >= 13
    pages = (count + 23) // 24
    page.locator("#pyq-catalogue > summary").click()
    assert page.locator("[data-pyq-reference]").count() == 24
    page.locator("#pyq-page-next").click()
    expect(page.locator("#pyq-page-number")).to_have_text(f"Page 2 of {pages}")
    page.locator("#pyq-page-prev").click()
    expect(page.locator("#pyq-page-number")).to_have_text(f"Page 1 of {pages}")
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
    # Previous-year answer-sheet pilot. Check the smallest supported viewport.
    page.set_viewport_size({"width": 320, "height": 700})
    page.goto(url + "#mock")
    page.wait_for_function("GD.page === 'mock'")
    page.locator("#as-pyq").click()
    expect(page.get_by_role("heading", name="Previous-year papers")).to_be_visible()
    assert page.locator("[data-pyq-start]").count() == paper_count
    expect(page.locator("[data-pyq-start]").first).to_have_attribute("data-pyq-start", "2026-CS1")
    assert page.locator(".pyq-status").all_text_contents() == ["Complete"] * paper_count
    assert page.locator("[data-pyq-start]:enabled").count() == paper_count
    page.locator('[data-pyq-filter="DA"]').click()
    assert page.locator("[data-pyq-start]").count() == 3
    page.on("dialog", lambda dialog: dialog.accept())
    page.locator('[data-pyq-start="2024-DA"]').click()
    assert page.locator("#pyq-palette button").count() == 65
    expect(page.locator("#pyq-question-title")).to_have_text("Read question 1")
    expect(page.locator("#pyq-time")).to_have_text(re.compile(r"^(03:00:00|02:59:[0-5][0-9])$"))
    page.locator('[data-pyq-goto="11"]').click()
    page.locator('input[name="pyq-option"][value="A"]').check()
    page.locator("#pyq-review").click()
    assert page.evaluate("GD.state.pyqSheet.answers[11]") == "A"
    assert page.evaluate("GD.state.pyqSheet.reviews[11]")
    expect(page.locator("#pyq-save-status")).to_have_text("Response saved.")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#pyq-exit").click()
    page.locator("#as-pyq").click()
    expect(page.locator("#pyq-resume")).to_be_visible()
    page.locator("#pyq-resume").click()
    expect(page.locator('input[name="pyq-option"][value="A"]')).to_be_checked()
    expect(page.locator("#pyq-review")).to_have_attribute("aria-pressed", "true")
    page.reload()
    page.locator("#as-pyq").click()
    page.locator("#pyq-resume").click()
    expect(page.locator('input[name="pyq-option"][value="A"]')).to_be_checked()
    expect(page.locator("#pyq-review")).to_have_attribute("aria-pressed", "true")
    assert page.evaluate("GD.state.pyqSheet.deadline-GD.state.pyqSheet.startedAt") == 10800000
    assert page.locator(".pyq-result-list").count() == 0
    # Both themes: responsive layout and selected controls remain visible.
    for theme in ("dark", "light"):
        if page.locator("html").get_attribute("data-theme") != theme:
            page.locator("#theme").click()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        expect(page.locator("#pyq-question-title")).to_be_visible()
    page.locator("#pyq-submit").click()
    expect(page.get_by_role("heading", name="Answer sheet submitted")).to_be_visible()
    expect(page.get_by_role("heading", name="Score: 3 / 100")).to_be_visible()
    # 2024 DA question 59 is MTA (2 marks even when blank); Q11 is correct (1).
    # Inject incomplete metadata to keep the original missing-row regression.
    page.evaluate("""window.PYQ_REFERENCES = Object.freeze(PYQ_REFERENCES.filter(r =>
      !r.id.startsWith('2025-CS1-Q') && (!r.id.startsWith('2024-CS1-Q') || [11,12,13,14,15,19,47].includes(r.number))))""")
    page.locator("#pyq-new-sheet").click()
    page.locator('[data-pyq-filter="CS"]').click()
    expect(page.locator('[data-pyq-start="2025-CS1"]')).to_be_disabled()
    page.locator('[data-pyq-start="2024-CS1"]').click()
    expect(page.locator(".pyq-unavailable")).to_be_visible()
    page.locator('[data-pyq-goto="11"]').click()
    page.locator('input[name="pyq-option"][value="D"]').check()
    # Simulate expiration by moving both absolute timestamps back, retaining the duration.
    page.evaluate("GD.state.pyqSheet.startedAt -= 10800001; GD.state.pyqSheet.deadline -= 10800001; GD.save()")
    expect(page.get_by_role("heading", name="Full score unavailable")).to_be_visible(timeout=3000)
    assert page.locator(".pyq-result-banner").inner_text().find("7 of 65") >= 0
    assert page.evaluate("GD.state.pyqSheet.submittedAt === GD.state.pyqSheet.deadline")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
print("PYQ browser interactions passed.")

# Separate clean context: exercise real service-worker precache, not mocked fetch.
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(**options)
    context = browser.new_context(service_workers="allow", viewport={"width": 390, "height": 844})
    page = context.new_page()
    page.goto(url + "#mock")
    page.wait_for_function("!!navigator.serviceWorker.controller", timeout=30000)
    context.set_offline(True)
    page.reload()
    page.wait_for_function("GD.page === 'mock' && PYQ_REFERENCES.length === " + str(count) + "")
    page.locator("#as-pyq").click()
    assert page.locator(".pyq-status").all_text_contents() == ["Complete"] * paper_count
    page.on("dialog", lambda dialog: dialog.accept())
    page.locator('[data-pyq-start="2026-DA"]').click()
    page.locator('input[name="pyq-option"][value="A"]').check()
    page.reload()
    page.locator("#as-pyq").click()
    page.locator("#pyq-resume").click()
    expect(page.locator('input[name="pyq-option"][value="A"]')).to_be_checked()
    page.locator("#pyq-submit").click()
    expect(page.get_by_role("heading", name="Answer sheet submitted")).to_be_visible()
    expect(page.locator(".pyq-result-banner h2")).to_have_text(re.compile(r"^Score: .* / 100$"))
    browser.close()
print("PYQ service-worker offline reload, response persistence and scoring passed.")
