from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(page):
    assert "0.795" in page.inner_text("#original")
    page.select_option("#place", "yvr")
    assert "0.394" in page.inner_text("#original")
    page.click("[data-kind=air]")
    assert "2 °C" in page.inner_text("#derived")
    page.locator("#setting").press("End")
    assert "1.9 °C" in page.inner_text("#derived")
    page.click("[data-kind=clock]")
    assert "-6.7" in page.inner_text("#derived")
    page.locator("#date").press("Home")
    with page.expect_download() as event:
        page.click("#save")
    import json

    assert json.loads(event.value.path().read_text())["sourceRow"]["mjd"] == 61309
    page.click("#share")
    page.reload()
    page.wait_for_selector("#work")
    assert page.input_value("#place") == "clock" and page.input_value("#date") == "0"


def main():
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(Quiet, directory=root / "dist")
    ) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch()
        for width in [1280, 360]:
            page = browser.new_page(viewport={"width": width, "height": 900})
            errors = []
            foreign = []
            page.on("pageerror", lambda e: errors.append(str(e)))

            def route(req):
                if req.request.url.startswith("http://127.0.0.1:"):
                    req.continue_()
                else:
                    foreign.append(req.request.url)
                    req.abort()

            page.route("**/*", route)
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            page.wait_for_selector("#work", timeout=10000)
            assert page.locator("#sources a").count() > 0
            page.screenshot(path=root / f"browser-checks/{width}.png", full_page=True)
            exercise(page)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not errors and not foreign, (errors, foreign)
            page.close()
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
