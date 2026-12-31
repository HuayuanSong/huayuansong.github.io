"""Playwright checks of the static site. Point at a local preview by default."""
from pathlib import Path
import json
import os
import sys
from playwright.sync_api import sync_playwright

url = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397').rstrip('/')
routes = ["", "notes/", "notes/would-you-ship-it/", "notes/aarhus/", "notes/the-red-jumper/",
          "notes/forecasting-on-a-cpu/", "notes/wind-forecast/"]
cases = ['open-current','migration','teeth','storybell','findsong','storycut','haikool','naermad','fjord']
routes.extend('work/'+name+'/' for name in cases)
model = json.loads((Path(__file__).parents[1]/'src/data/experiment.json').read_text())
errors = []
share_images = set()


def local_asset(response):
    if response.url.startswith(url+'/') and response.status >= 400:
        errors.append((response.url, response.status))


def visit(route):
    page.goto(f"{url}/{route}", wait_until="load")
    page.evaluate("async () => await document.fonts.ready")


def button(name):
    return page.get_by_role('button', name=name, exact=True)


def check_decision():
    tasks = json.loads((Path(__file__).parents[1]/'src/data/decision.json').read_text())['tasks']
    selector = page.locator('#decision select')
    results = page.locator('.reveal')
    submit = button('Reveal October')
    assert selector.input_value() == 'DK2load'
    assert submit.is_disabled() and results.is_hidden()
    for task, data in tasks.items():
        selector.select_option(task)
        scores = data['scores']
        dev = sorted(scores, key=lambda name: scores[name]['dev'])
        test = sorted(scores, key=lambda name: scores[name]['test'])
        assert page.locator('.candidate input').evaluate_all('els => els.map(e=>e.value)') == dev
        assert page.locator('.candidate b').all_text_contents() == [f"{scores[name]['dev']:.2f}" for name in dev]
        for name in scores:
            assert results.is_hidden() and submit.is_disabled()
            page.locator(f'input[name=model][value="{name}"]').check()
            submit.click()
            assert results.is_visible() and page.locator('#after-pick').is_visible()
            assert results.locator('.after button').evaluate_all('els=>els.map(e=>e.dataset.family)') == test
            assert results.locator('.after b').all_text_contents() == [f"{scores[t]['test']:.2f}" for t in test]
            assert results.locator('.after .chosen').get_attribute('data-family') == name
            assert results.locator('.after .mine,.after .chosen').count() == (1 if name == data['selected'] else 2)
            assert page.locator('[data-finding]').inner_text() and page.locator('[data-cost]').inner_text()
            button('Choose again').click()
    selector.select_option('DK2load')
    page.locator('[value="ttm"]').press('Space')
    submit.press('Enter')
    assert '64.00 MW' in page.locator('.verdict').inner_text() or 'lowest error' in page.locator('.verdict').inner_text()
    for width in (320,375,390,540,580,581,680,761,820,1024,1440,1920):
        page.set_viewport_size({'width':width,'height':920})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        assert results.locator('.ranking').evaluate("""panel=>{
          const left=panel.querySelector('.before').getBoundingClientRect();
          const right=panel.querySelector('.after').getBoundingClientRect();
          const chart=panel.querySelector('svg').getBoundingClientRect();
          const first=panel.querySelector('.before button').getBoundingClientRect();
          return left.right<=chart.left && chart.right<=right.left &&
                 Math.abs(chart.height-10*first.height)<1;
        }"""), width
    results.locator('.after button').last.click()
    assert results.locator('button[aria-pressed=true]').count() == 2
    button('Try another forecast').click()
    assert selector.input_value() == 'DK1wind' and results.is_hidden() and submit.is_disabled()
    print('Checked 60 forecast decisions', flush=True)


def check_preview(route):
    image = page.locator('meta[property="og:image"]').get_attribute('content')
    assert image == page.locator('meta[name="twitter:image"]').get_attribute('content')
    assert image.startswith('https://huayuansong.github.io/share/') and image not in share_images
    assert page.locator('meta[property="og:image:alt"]').get_attribute('content')
    assert page.locator('meta[property="og:url"]').get_attribute('content') == 'https://huayuansong.github.io/'+route
    path = image.removeprefix('https://huayuansong.github.io')
    size = page.evaluate("""async path=>{
      const img=new Image();
      img.src=path;
      await img.decode();
      return [img.naturalWidth,img.naturalHeight];
    }""", path)
    assert size == [1200,630], image
    share_images.add(image)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL") or None)
    page = browser.new_page(reduced_motion="reduce")
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", local_asset)
    for route in routes:
        visit(route)
        check_preview(route)
        for width in (320,375,390,540,680,761,820,1024,1440,1920):
            page.set_viewport_size({"width":width,"height":920})
            if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                errors.append(('overflow',route,width))
        if route == "":
            assert page.evaluate("!performance.getEntriesByType('resource').some(r => r.name.includes('.mp4'))")
            assert page.locator('#projects h3 a[href^="/work/"]').count()==len(cases)
            assert not page.evaluate("performance.getEntriesByType('resource').some(r => r.name.includes('/scan/'))")
            button('About the wind forecast').click()
            assert page.locator('#wind-guide').is_visible()
            page.keyboard.press('Escape')
            for width in (320,390,768,1280):
                page.set_viewport_size({"width":width,"height":920})
                for n,dest in enumerate(['open-current','teeth','migration','storybell','open-current']):
                    assert page.locator('[data-slide]:visible').count()==1
                    assert page.locator('.rail a:visible').get_attribute('href').startswith('/work/'+dest+'/')
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width,n)
                    if n==0:
                        page.locator('.sea input').press('Home')
                        assert '1,640' in page.locator('.sea .read').inner_text()
                    elif n==1:
                        page.locator('.scan input[type=range]').press('End')
                        assert page.locator('.scan img').get_attribute('src')=='/scan/81.webp'
                    elif n==2:
                        button('25–29').click()
                        assert page.locator('.totals strong').inner_text()=='1,469'
                    elif n==3:
                        button('Page 4').click()
                        assert page.locator('.pages img:visible').get_attribute('src')=='/art/p4.webp'
                    else:
                        page.locator('.band input').press('End')
                        assert '19 Dec 12 UTC' in page.locator('.band time').inner_text()
                    button('Next example').click()
            button('Next example').press('ArrowLeft')
            assert page.locator('.band').is_visible()
            button('Next example').press('ArrowRight')
            assert page.locator('.sea').is_visible()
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
        elif route=="notes/would-you-ship-it/":
            check_decision()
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
        elif route=="work/open-current/":
            for metric,peak in [('Solar','1,236'),('Demand','6,813'),('Wind','7,327')]:
                button(metric).click()
                assert peak in page.locator('#peak').text_content()
            button("How to read this chart").click()
            assert page.locator('#reading').is_visible()
            page.keyboard.press('Escape')
            for region in ['DK1','DK2']:
                for target in ['wind','solar','load']:
                    key=region+target
                    page.select_option('select[name=region]',region)
                    page.select_option('select[name=target]',target)
                    for i,h in enumerate(['1','7','25']):
                        page.select_option('select[name=lead]',h)
                        score=model['score'][key]
                        assert float(page.locator('.blend tfoot td:last-child').inner_text())==score['blend'][h]
                        expected=[score[f][h] for f in model['families']]
                        assert list(map(float,page.locator('.blend tbody td:last-child').all_text_contents()))==expected
                        weights=[float(w[:-1]) for w in page.locator('.blend tbody td span').all_text_contents()]
                        assert all(abs(w-100*f)<=.051 for w,f in zip(weights,model['weights'][key][i]))
            for series,misses in [('DK1wind',12),('DK2wind',6),('DK2load',1),('DK1load',10)]:
                page.select_option('.band select',series)
                assert page.locator('.band strong').inner_text()==str(misses)+' of 48 outside'
                assert page.locator('.band circle[opacity="1"]').count()==misses
            page.locator('.band input').press('Home')
            assert '17 Dec 13 UTC' in page.locator('.band time').inner_text()
        elif route=='work/migration/':
            button('18–24').click()
            assert page.locator('.routes strong').inner_text()=='987'
        elif route=='work/teeth/':
            page.locator('.scan input[type=range]').press('Home')
            page.get_by_label('Show labels').uncheck()
            assert page.locator('.scan img').get_attribute('src')=='/scan/0.webp'
            page.wait_for_function('document.querySelector(".scan img").naturalWidth === 720')
        elif route=='work/storybell/':
            button('Page 3').click()
            assert page.locator('.pages img:visible').get_attribute('src')=='/art/p3.webp'
            assert not page.locator('.narration audio').get_attribute('src')
            button('Read aloud').click()
            page.wait_for_function('document.querySelector("audio").currentTime > 0')
            page.locator('audio').evaluate("a=>a.currentTime=a.duration-.1")
            page.wait_for_function('document.querySelector("audio").src.endsWith("p4.mp3") && !document.querySelector("audio").paused')
            assert page.locator('.pages img:visible').get_attribute('src')=='/art/p4.webp'
            button('Pause').click()
            assert page.locator('audio').evaluate('a=>a.paused')
            button('Page 1').click()
            assert 'One crisp morning' in page.locator('.narration p:visible').inner_text()
        elif route=='work/storycut/':
            for key,verb in [('Home','Expand'),('End','Shorten')]:
                page.locator('.timing input').press(key)
                assert verb in page.locator('.timing output').inner_text()
        elif route=='work/naermad/':
            page.locator('.basket select').nth(1).select_option('2')
            assert page.locator('.basket output').inner_text()=='138 kr.'
        elif route=='work/haikool/':
            page.locator('.meter button').last.click()
            assert 'line is full' in page.locator('.meter output').inner_text()
        elif route=='work/findsong/':
            button('Standardized').click()
            assert 'BTS' in page.locator('.neighbors table:visible').inner_text()
        elif route=='work/fjord/':
            page.locator('.season input').press('Home')
            assert '100,000' in page.locator('.season table').inner_text()
        print('Checked /'+route,flush=True)
    browser.close()
    assert not errors, errors
    print('All checks passed')
