"""Playwright checks of the static site. Point at a local preview by default."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

url = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397').rstrip('/')
routes = ["", "notes/", "notes/aarhus/", "notes/the-red-jumper/",
          "notes/forecasting-on-a-cpu/", "notes/wind-forecast/"]
errors = []


def local_asset(response):
    if response.url.startswith(url+'/') and response.status >= 400:
        errors.append((response.url, response.status))


def visit(route):
    page.goto(f"{url}/{route}", wait_until="load")
    page.evaluate("async () => await document.fonts.ready")


def button(name):
    return page.get_by_role('button', name=name, exact=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL") or None)
    page = browser.new_page(reduced_motion="reduce")
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", local_asset)
    for route in routes:
        visit(route)
        for width in (320,375,390,540,680,761,820,1024,1440,1920):
            page.set_viewport_size({"width":width,"height":920})
            if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                errors.append(('overflow',route,width))
        if route == "":
            assert page.evaluate("!performance.getEntriesByType('resource').some(r => r.name.includes('.mp4'))")
            for metric,peak in [('Solar','1,236'),('Demand','6,813'),('Wind','7,327')]:
                button(metric).click()
                assert peak in page.locator('#peak').text_content()
            button("How to read this chart").click()
            assert page.locator('#reading').is_visible()
            page.keyboard.press('Escape')
            for name,count in [('Visualization',2),('Generative AI',4),('Predictive ML',3),('All',9)]:
                button(name).click()
                assert page.locator("[data-area]:visible").count()==count
            assert page.locator('[data-film]').count()==9
            page.set_viewport_size({"width":390, "height":780})
            for link in page.locator('[data-film]').all():
                link.focus()
                page.keyboard.press('Enter')
                assert page.locator('dialog').is_visible()
                assert page.locator('dialog video').get_attribute('src').endswith(link.get_attribute('href'))
                page.wait_for_function('document.querySelector("video").readyState >= 1 || document.querySelector("video").error !== null',timeout=20000)
                video=page.locator('video')
                if video.evaluate('(el)=>!!el.error'):
                    errors.append(('video',link.get_attribute('href'),video.evaluate('el=>el.error.message')))
                else:
                    page.wait_for_function('document.querySelector("video").currentTime > 0',timeout=12000)
                    assert video.evaluate('(el)=>el.duration > 10')
                page.keyboard.press('Escape')
                assert link.evaluate('el=>document.activeElement===el')
                page.wait_for_selector('dialog video:not([src])',state='attached',timeout=2000)
        elif route=="notes/aarhus/":
            for age,net in [('18–24','+6,901'),('25–29','−2,529'),('All ages','+959')]:
                button(age).click()
                assert page.locator('#net').inner_text()==net
        elif route=="notes/the-red-jumper/":
            for p in (4,3,2):
                button('Page '+str(p)).click()
                assert page.locator('[data-scene]:visible').get_attribute('src').endswith(f'p{p}.webp')
        elif route=="notes/forecasting-on-a-cpu/":
            for name,expected in [('Refitted tree','0.3%'),('Original models','28.7%')]:
                button(name).click()
                assert page.locator('.score strong').nth(3).inner_text()==expected
        elif route=="notes/wind-forecast/":
            button('East Denmark').click()
            assert '+6.4%' in page.locator('table:visible').inner_text()
            button('West Denmark').click()
            assert '−10.6%' in page.locator('table:visible').inner_text()
        print('Checked /'+route,flush=True)
    browser.close()
    assert not errors, errors
    print('All checks passed')
