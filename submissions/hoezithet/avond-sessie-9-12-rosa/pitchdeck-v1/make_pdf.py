"""Render index.html to pitchdeck.pdf (one 1280x720 page per slide). Needs Python Playwright and Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1400, "height": 900})
    page.goto((here / "index.html").as_uri() + "?overview")
    page.wait_for_timeout(800)
    page.emulate_media(media="print")
    page.pdf(path=str(here / "pitchdeck.pdf"), width="1280px", height="720px",
             print_background=True, prefer_css_page_size=True)
    browser.close()
print("pitchdeck.pdf written")
