"""Typeset the local sharing images from the Astro development route."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

url = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4396').rstrip('/')
out = Path(__file__).resolve().parents[1] / 'public/share'
requested = set(sys.argv[2:])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL') or None)
    tab = browser.new_page(viewport={'width': 1280, 'height': 820}, reduced_motion='reduce')
    tab.goto(url+'/share-source/', wait_until='networkidle')
    tab.evaluate("async () => {await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode()))}")
    images = tab.locator('article[data-image]').all()
    assert images, 'Use the local Astro development server'
    pending = {}
    for card in images:
        name = card.get_attribute('data-image')
        assert name and Path(name).name == name and name.endswith('.jpg')
        if requested and name not in requested:
            continue
        bounds = card.bounding_box()
        assert bounds['width'] == 1200 and bounds['height'] == 630
        assert card.locator('.copy').evaluate('el => el.scrollWidth <= el.clientWidth && el.offsetHeight <= 630'), name
        pending[name] = card.screenshot(type='jpeg', quality=93, animations='disabled')
        print(name)
    assert not requested.difference(pending), requested.difference(pending)
    browser.close()

for filename, data in pending.items():
    (out / filename).write_bytes(data)
