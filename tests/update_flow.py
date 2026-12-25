"""GD-008 verification, requires Python Playwright and Chrome or Edge.

Run python tests/update_flow.py chrome and python tests/update_flow.py msedge.
Redirect stdout into separate JSON reports. Nonzero means failed or incomplete.
Only a temporary copy of dist is served and modified.
"""
import argparse
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
from threading import Thread


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        # Model a fresh HTTP-cached JS asset whose URL stays the same across releases.
        policy = "public, max-age=3600" if self.path == "/js/app.js" else "no-cache"
        self.send_header("Cache-Control", policy)
        super().end_headers()


def collect(browser, root, url, report):
    from playwright.sync_api import TimeoutError as PlaywrightTimeout
    context = browser.new_context(service_workers="allow")
    page = context.new_page()
    page.set_default_timeout(15000)
    page.on("pageerror", lambda e: report["page_errors"].append(str(e)))
    report["browser_version"] = browser.version
    report["stage"] = "initial install"
    page.goto(url + "#studio")
    page.wait_for_function("() => !!navigator.serviceWorker.controller")
    page.locator("#src").wait_for()
    report["initial_control"] = True

    report["stage"] = "offline reload"
    context.set_offline(True)
    page.reload()
    page.locator("#src").wait_for()
    report["offline_reload"] = True
    report["stage"] = "offline navigation"
    for route, title in [("dashboard", "Study Hub"), ("library", "Study Library"),
                         ("practice", "Practice Arena"), ("studio", "Coding Studio")]:
        page.evaluate("(route) => location.hash = route", route)
        page.wait_for_function("""title => document.querySelector('#top-title')?.textContent === title
            && !!document.querySelector('#main h1')""", arg=title)
        report["offline_routes"].append(route)

    context.set_offline(False)
    report["stage"] = "unrun draft"
    draft = "int main(void) { /* GD-008 unsent draft */ return 42; }"
    page.locator("#src").fill(draft)
    page.evaluate("""() => {
        window.gdUpdateProbe = {changes: 0, toasts: []}
        navigator.serviceWorker.addEventListener('controllerchange', () => gdUpdateProbe.changes++)
        const toast = document.querySelector('#toast')
        new MutationObserver(() => {
            if (toast.classList.contains('show') && toast.textContent)
                gdUpdateProbe.toasts.push(toast.textContent)
        }).observe(toast, {childList:true, subtree:true, attributes:true, characterData:true})
    }""")
    report["stage"] = "install changed worker"
    with (root / "js" / "app.js").open("a", encoding="utf-8") as script:
        script.write("\nwindow.gdUpdateVersionB = true;\n")
    sw = root / "service-worker.js"
    source = sw.read_text(encoding="utf-8")
    match = re.search(r"""const\s+CACHE\s*=\s*['"]([^'"]+)['"]""", source)
    if not match:
        raise ValueError("Could not identify CACHE in the worker copy")
    old = match.group(1)
    new = old + "-gd008-probe"
    sw.write_text(source[:match.start(1)] + new + source[match.end(1):], encoding="utf-8")
    report.update(original_cache=old, requested_cache=new)
    page.evaluate("""async () => {
        const registration = await navigator.serviceWorker.ready
        await registration.update()
    }""")
    report["stage"] = "controller change"
    page.wait_for_function("() => window.gdUpdateProbe?.changes > 0")
    report["controller_changed"] = True
    page.wait_for_function("async name => (await caches.keys()).includes(name)", arg=new)
    report["new_cache_active"] = True
    report["stage"] = "toast and draft continuity"
    try:
        page.wait_for_function("""() => window.gdUpdateProbe?.toasts.some(
            text => /update/i.test(text) && /reload/i.test(text))""", timeout=5000)
        report["update_toast"] = True
    except PlaywrightTimeout:
        report["update_toast"] = False
    report["toasts"] = page.evaluate("() => window.gdUpdateProbe?.toasts || []")
    report["draft_survived_takeover"] = page.locator("#src").input_value() == draft
    # Inspect the newly precached script before a network-first refresh could hide a stale copy.
    report["new_script_cached"] = page.evaluate("""async name => {
        const cache = await caches.open(name)
        const response = await cache.match(new URL('./js/app.js', location.href).href)
        return !!response && (await response.text()).includes('gdUpdateVersionB')
    }""", new)
    context.set_offline(True)
    page.reload()
    report["new_script_executed_offline"] = page.evaluate("window.gdUpdateVersionB === true")
    report["draft_survived_reload"] = page.locator("#src").input_value() == draft
    report["stage"] = "complete"
    report["passed"] = (report["update_toast"] and report["draft_survived_takeover"]
                        and report["draft_survived_reload"] and report["new_script_cached"]
                        and report["new_script_executed_offline"] and not report["page_errors"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("channel", choices=["chrome", "msedge"])
    channel = parser.parse_args().channel
    report = dict(channel=channel, passed=False, stage="setup", page_errors=[], offline_routes=[])
    try:
        from playwright.sync_api import sync_playwright
        with TemporaryDirectory() as folder, sync_playwright() as pw:
            root = Path(folder) / "dist"
            shutil.copytree(Path(__file__).resolve().parents[1] / "dist", root)
            report["stage"] = "launch browser"
            # Permit a locally installed Google Chrome for Testing binary on CI.
            executable = os.environ.get("GATE_CHROME_EXECUTABLE") if channel == "chrome" else None
            if executable:
                report["executable"] = Path(executable).name
            browser = pw.chromium.launch(channel=channel, executable_path=executable, headless=True)
            handler = partial(Handler, directory=str(root))
            with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
                thread = Thread(target=server.serve_forever, daemon=True)
                thread.start()
                try:
                    collect(browser, root, f"http://127.0.0.1:{server.server_port}/", report)
                finally:
                    browser.close()
                    server.shutdown()
                    thread.join()
    except Exception as error:
        report["error"] = str(error)
    print(json.dumps(report, indent=2))
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
