"""Run python tests/roadmap_browser.py with Playwright Chromium, optionally CHROMIUM_EXECUTABLE."""
import os
from datetime import date, timedelta
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(browser, url):
    context = browser.new_context(viewport={"width": 320, "height": 760}, service_workers="allow")
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    loc = page.locator

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url

    def tasks():
        return page.evaluate("GD.state.studyPlan.weeklyTasks")

    def control(kind, task_id):
        return loc(f'[data-rm-{kind}="{tasks().index(task_id)}"]')

    def roadmap():
        page.goto(url + "#roadmap")
        expect(loc("#rm-edit")).to_be_visible()
        fits()

    page.goto(url + "#roadmap")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    expect(loc("#rm-setup")).to_be_visible()
    fits()
    loc('[name="track"][value="CS"]').check()
    today = date.fromisoformat(loc("#rm-date").get_attribute("min"))
    loc("#rm-date").fill(str(today + timedelta(days=30)))
    loc("#rm-hours").fill("5")
    loc("#rm-estimate").fill("2")
    loc("#rm-setup button[type=submit]").press("Enter")
    expect(loc("#rm-edit")).to_be_visible()
    fits()
    initial = tasks()
    assert len(initial) == 5
    assert len({key.split(":")[1].split("/")[0] for key in initial if key.startswith("lesson:")}) >= 2
    assert all(k.split(":")[1].startswith(("ga/", "cs-")) for k in initial)
    # Check the active lesson, then mark it mastered in the actual Study Library.
    lesson = next(k for k in initial if k.startswith("lesson:"))
    subject, topic = lesson.split(":")[1].split("/")
    control("open", lesson).press("Enter")
    page.wait_for_function("GD.page === 'library'")
    assert page.evaluate("GD.state.subject") == subject
    item = loc(f'details.study-topic[open][data-topic="{topic}"]')
    expect(item).to_be_visible()
    item.locator("[data-progress-status]").select_option("mastered")
    roadmap()
    expect(control("check", lesson)).to_be_checked()
    # Temporarily reopen a finished task. Resetting the override must recover mastery.
    control("check", lesson).press("Space")
    expect(control("check", lesson)).not_to_be_checked()
    page.reload()
    expect(control("check", lesson)).not_to_be_checked()
    control("auto", lesson).press("Enter")
    expect(control("check", lesson)).to_be_checked()
    # A separate practice task must select the precise topic and record a real attempt.
    practice = next(k for k in tasks() if k.startswith("practice:") and not control("check", k).is_checked())
    pool = page.evaluate("""key => QUESTIONS.filter(q => !q.retired && q.subject + '/' + q.topicId === key)""",
                         practice.split(":")[1])
    needed = min(3, len(pool))
    # Practice completes only after enough different questions are solved.
    for number, question in enumerate(pool[:needed], 1):
        control("open", practice).click()
        page.wait_for_function("GD.page === 'practice'")
        expect(loc("#main")).to_contain_text(question["prompt"])
        if question["type"] == "NAT":
            loc(".as-nat").fill(str(question["answer"]))
        else:
            options = question["answer"] if question["type"] == "MSQ" else [question["answer"]]
            for option in options:
                loc(f'[data-option="{option}"]').click()
        loc("#as-check").click()
        assert page.evaluate("GD.state.attempts.at(-1).correct") is True
        roadmap()
        if number < needed:
            expect(control("check", practice)).not_to_be_checked()
    expect(control("check", practice)).to_be_checked()
    expect(control("check", practice.replace("practice:", "lesson:"))).not_to_be_checked()
    loc("#rm-milestones").click()
    expect(loc("[data-done]")).to_have_count(9)
    fits()
    loc('[data-done="0"]').check()
    loc("#rm-week").click()
    snapshot = page.evaluate("GD.state.studyPlan")
    context.set_offline(True)
    page.reload()
    expect(loc("#rm-edit")).to_be_visible()
    assert page.evaluate("GD.state.studyPlan") == snapshot
    expect(control("check", practice)).to_be_checked()
    loc("#rm-edit").click()
    loc("#rm-hours").fill("12")
    loc("#rm-setup button[type=submit]").click()
    assert len(tasks()) == 12
    page.reload()
    assert len(tasks()) == 12
    loc("#theme").click()
    fits()
    loc("#rm-milestones").click()
    expect(loc('[data-done="0"]')).to_be_checked()
    fits()
    loc("#rm-week").click()
    loc("#rm-edit").click()
    loc('[name="track"][value="DA"]').check()
    loc("#rm-setup button[type=submit]").click()
    expect(loc("#rm-edit")).to_be_visible()
    assert page.evaluate("GD.state.studyPlan.track") == "DA"
    assert tasks() and all(k.split(":")[1].startswith(("ga/", "da-")) for k in tasks())
    fits()
    assert not errors, errors
    context.close()
    print("PASS roadmap setup, exact lesson and practice, automatic and manual progress, offline reload, milestones, DA switch, 320px")



def check_reviews_and_papers(browser, url):
    """Exercise due work, the timer confirmation, and consent for replanning."""
    page = browser.new_page(viewport={"width": 390, "height": 820})
    page.set_default_timeout(10000)
    page.goto(url + "#roadmap")
    today = date.fromisoformat(page.locator("#rm-date").get_attribute("min"))
    exam = str(today + timedelta(days=90))
    page.fill("#rm-date", exam)
    page.fill("#rm-hours", "5")
    page.fill("#rm-estimate", "2")
    for checkbox in page.locator("[name=knownSubjects]").all():
        checkbox.check()
    page.click("#rm-setup button[type=submit]")

    def open_kind(kind):
        page.wait_for_selector("#rm-edit")
        tasks = page.evaluate("GD.state.studyPlan.weeklyTasks")
        index = next(i for i, task in enumerate(tasks) if task.startswith(kind + ":"))
        page.locator("[data-rm-open]").nth(index).click()
        return tasks[index]

    page.once("dialog", lambda dialog: dialog.dismiss())
    open_kind("paper")
    assert page.evaluate("GD.state.pyqSheet") is None
    page.once("dialog", lambda dialog: dialog.accept())
    paper = open_kind("paper")
    page.wait_for_selector("#pyq-time")
    sheet = page.evaluate("GD.state.pyqSheet")
    assert "paper:" + sheet["paperId"] == paper
    page.evaluate("GD.navigate('roadmap')")
    open_kind("paper")
    page.wait_for_selector("#pyq-time")
    assert page.evaluate("GD.state.pyqSheet.deadline") == sheet["deadline"]
    page.evaluate("""() => {
      GD.state.progress.logic = {status:'mastered',nextRevision:'2020-01-01'};
      GD.logMistake(QUESTIONS[0]);
      GD.navigate('roadmap');
    }""")
    open_kind("revision")
    page.wait_for_selector('details.study-topic[open][data-topic="logic"]')
    page.evaluate("GD.navigate('roadmap')")
    open_kind("mistake")
    page.wait_for_function("GD.page === 'practice'")
    assert page.evaluate("document.getElementById('main').innerText.includes(QUESTIONS[0].prompt)")
    before = str(today - timedelta(days=30))
    page.evaluate("""start => {
      Object.assign(GD.state.studyPlan, {startDate:start,weekStart:start,knownSubjects:[],baseline:0});
      GD.save();
      GD.navigate('roadmap');
    }""", before)
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.click("#rm-replan")
    assert page.evaluate("GD.state.studyPlan.startDate") == before
    page.once("dialog", lambda dialog: dialog.accept())
    page.click("#rm-replan")
    assert page.evaluate("GD.state.studyPlan.startDate") == str(today)
    assert page.evaluate("GD.state.studyPlan.examDate") == exam
    page.close()
    print("PASS exact paper, cancellation, retained deadline, due review, mistake retry and replanning consent")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1] / "dist"
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
                try:
                    url = f"http://127.0.0.1:{server.server_port}/"
                    exercise(browser, url)
                    check_reviews_and_papers(browser, url)
                finally:
                    browser.close()
        finally:
            server.shutdown()
