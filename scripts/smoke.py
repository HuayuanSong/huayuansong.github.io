"""Playwright checks of the static site. Point at a local preview by default."""
from pathlib import Path
import json
import os
import sys
from playwright.sync_api import sync_playwright

url = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397').rstrip('/')
routes = ["", "intro/", "notes/", "notes/would-you-ship-it/", "notes/aarhus/", "notes/the-red-jumper/",
          "notes/forecasting-on-a-cpu/", "notes/wind-forecast/", "notes/missing-tooth/",
          "notes/one-weigh-in/", "notes/eight-extra-syllables/"]
cases = ['open-current','migration','teeth','storybell','fjord','naermad','findsong','storycut','haikool']
routes.extend('work/'+name+'/' for name in cases)
model = json.loads((Path(__file__).parents[1]/'src/data/experiment.json').read_text())
errors = []
share_images = set()
reading_order = []
passages = {}


def local_asset(response):
    if response.url.startswith(url+'/') and response.status >= 400:
        errors.append((response.url, response.status))


def visit(route):
    page.goto(f"{url}/{route}", wait_until="load")
    page.evaluate("async () => await document.fonts.ready")


def button(name):
    return page.get_by_role('button', name=name, exact=True)


def check_decision():
    snapshot = json.loads((Path(__file__).parents[1]/'src/data/decision.json').read_text())
    tasks = snapshot['tasks']
    selector = page.locator('#decision select')
    results = page.locator('.reveal')
    submit = button('Reveal October')
    single = page.get_by_role('checkbox', name='Single model only')
    assert selector.input_value() == 'DK2load' and not single.is_checked()
    assert submit.is_disabled() and results.is_hidden()
    article = page.locator('#after-pick')
    assert article.is_hidden()
    skip = page.get_by_role('link', name='Skip to my decision', exact=True)
    skip.press('Enter')
    page.wait_for_url('**/#my-decision')
    assert article.is_visible() and results.is_hidden() and submit.is_disabled()
    assert page.locator('#my-decision').evaluate('el=>el===document.activeElement')
    assert page.locator('[name=model]:checked').count() == 0
    assert article.locator('h2').all_text_contents() == [
        'Why did I choose the ensemble?', 'What did the unseen data reveal?',
        'Would I make the same decision again?'
    ]
    page.locator('.method summary').click()
    assert page.locator('.method p').first.is_visible()
    page.get_by_role('link', name='Back to the experiment').click()
    page.wait_for_url('**/#decision')
    assert page.locator('#decision form').is_visible() and results.is_hidden()
    page.locator('#reasoning > summary').click()
    assert article.is_hidden()
    assert {k for k,t in tasks.items() if t['original']=='blend'} == {'DK1wind','DK2solar'}
    checked = 0
    for constrained in (False, True):
        single.set_checked(constrained)
        for task, data in tasks.items():
            selector.select_option(task)
            scores = data['scores']
            excluded = {'blend'} if constrained else set()
            if constrained and data['original']=='blend':
                excluded.add('frozen')
            pool = scores.keys() - excluded
            dev = sorted(pool, key=lambda n: scores[n]['dev'])
            test = sorted(pool, key=lambda n: scores[n]['test'])
            rows = page.locator('.candidate:visible')
            assert rows.locator('input').evaluate_all('els => els.map(e=>e.value)') == dev
            assert rows.locator('b').all_text_contents() == [f"{scores[n]['dev']:.2f}" for n in dev]
            assert page.locator('.candidate input:disabled').count() == len(excluded)
            costs = []
            for name in dev:
                if cost := snapshot['cost'].get(name):
                    costs.extend([f"{cost['fitSeconds']:.1f} s",f"{cost['warmMs']} ms"])
                else:
                    costs.extend(['—' if name=='blend' else 'None', '—'])
            assert rows.locator('.cost').all_text_contents() == costs
            for name in dev:
                assert results.is_hidden() and submit.is_disabled()
                page.locator(f'input[name=model][value="{name}"]').check()
                submit.click()
                assert results.is_visible() and page.locator('#after-pick').is_visible()
                assert results.locator('.after button').evaluate_all('els=>els.map(e=>e.dataset.family)') == test
                assert results.locator('.after b').all_text_contents() == [f"{scores[t]['test']:.2f}" for t in test]
                assert results.locator('.after .chosen').get_attribute('data-family') == name
                assert results.locator('.after .mine').count() == int(not constrained and name!=data['selected'])
                assert results.locator('.ranking path').count() == len(dev)
                assert results.locator('.ranking svg').get_attribute('viewBox') == f'0 0 100 {len(dev)*40}'
                assert f"{scores[name]['test']:.2f} MW" in results.locator('.verdict').inner_text()
                feedback = results.locator('.judgment').inner_text()
                assert feedback and 'undefined' not in feedback and 'NaN' not in feedback
                assert page.locator('[data-finding]').inner_text()
                if task == 'DK2load' and name == 'ttm':
                    assert 'XGBoost' in feedback and '4.72 MW' in feedback
                    assert 'lowest error' in results.locator('.verdict').inner_text()
                button('Choose again').click()
                checked += 1
    assert checked == 112
    selector.select_option('DK1wind')
    single.uncheck()
    page.locator('[value="frozen"]').check()
    single.check()
    assert submit.is_disabled() and page.locator('.candidate input:checked').count()==0
    single.uncheck()
    page.locator('[value="blend"]').check()
    single.check()
    assert submit.is_disabled()
    for task, mode in [('DK1wind',True), ('DK2load',True), ('DK2load',False)]:
        selector.select_option(task)
        single.set_checked(mode)
        page.locator('[value="ttm"]').press('Space')
        single.set_checked(not mode)
        single.set_checked(mode)
        assert page.locator('[value="ttm"]').is_checked()
        submit.press('Enter')
        for width in (320,375,390,540,580,581,680,761,820,1024,1440,1920):
            page.set_viewport_size({'width':width,'height':920})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            assert results.locator('.ranking').evaluate("""panel=>{
              const left=panel.querySelector('.before').getBoundingClientRect();
              const right=panel.querySelector('.after').getBoundingClientRect();
              const chart=panel.querySelector('svg').getBoundingClientRect();
              const first=panel.querySelector('.before button').getBoundingClientRect();
              return left.right<=chart.left && chart.right<=right.left &&
                   Math.abs(chart.height-panel.querySelectorAll('path').length*first.height)<1;
            }"""), width
        results.locator('.after button').last.click()
        assert results.locator('button[aria-pressed=true]').count() == 2
        button('Try another forecast').click()
        assert single.is_checked()==mode and results.is_hidden() and submit.is_disabled()
    print(f'Checked {checked} forecast decisions', flush=True)


def check_verse():
    data = json.loads((Path(__file__).parents[1]/'src/data/verse.json').read_text())
    assert len(data) == 12
    for key, passes, distinct in [('before',1,12), ('after',12,10)]:
        assert sum(r[key]['counts']==[5,7,5] for r in data) == passes
        assert len({r[key]['text'] for r in data}) == distinct
    page.set_viewport_size({"width":320,"height":850})
    for i, row in enumerate(data):
        page.locator('.replays select').select_option(row['scene'])
        button(f'Run {i%3+1}').click()
        pair=page.locator('.pair:visible')
        assert pair.count()==1 and int(pair.get_attribute('data-run'))==row['seed']
        for j,key in enumerate(['before','after']):
            draft=pair.locator('.draft').nth(j)
            assert draft.locator('.verse span').all_text_contents()==row[key]['text'].splitlines()
            assert [int(n) for n in draft.locator('.verse b').all_text_contents()]==row[key]['counts']
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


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
        if route.startswith('work/'):
            following = cases[(cases.index(route.split('/')[1])+1) % len(cases)]
            assert page.locator('a.next').get_attribute('href')==f'/work/{following}/'
            for dest, title in passages.items():
                if dest.startswith(route):
                    assert page.locator('h2#'+dest.split('#')[1]).inner_text()==title
        if route.startswith('notes/') and route!='notes/':
            following = reading_order[(reading_order.index(route)+1) % len(reading_order)]
            assert page.locator('a.next').get_attribute('href')=='/'+following
        if route == "":
            assert page.evaluate("!performance.getEntriesByType('resource').some(r => r.name.includes('.mp4'))")
            assert page.locator('a[href="/intro/"], a[href="/media/intro.mp4"]').count()==0
            assert page.locator('#projects button').count()==0
            rows = page.locator('#projects li:visible')
            links = rows.locator('h3 a').evaluate_all("els=>els.map(el=>el.pathname)")
            assert links==[f'/work/{name}/' for name in cases]
            for row in rows.all():
                methods = row.locator('.methods span:visible').all_text_contents()
                assert len(set(methods))==2 and all(methods)
                assert row.locator('.methods + p').inner_text().strip()
            assert not page.evaluate("performance.getEntriesByType('resource').some(r => r.name.includes('/scan/'))")
            button('About the wind forecast').click()
            assert page.locator('#wind-guide').is_visible()
            page.keyboard.press('Escape')
            for width in (320,390,768,1280):
                page.set_viewport_size({"width":width,"height":920})
                assert page.locator('.intro-links').evaluate('el=>Math.abs(el.firstElementChild.offsetTop-el.lastElementChild.offsetTop)<16'),width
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
            for label, destination in [('Explore projects', '#projects'),
                                       ('Try an experiment', '/notes/would-you-ship-it/'),
                                       ('Read field notes', '/notes/')]:
                assert page.get_by_role('link', name=label, exact=True).get_attribute('href') == destination
            assert not page.locator('.intro [data-film]').count()
            demos = page.locator('[data-film]').evaluate_all("els=>els.map(el=>el.getAttribute('href'))")
            assert sorted(demos)==sorted(f'/media/{name}.mp4' for name in cases if name!='teeth')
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
        elif route=="intro/":
            page.set_viewport_size({"width":390, "height":844})
            assert page.locator('a[href="/#projects"]').is_visible()
            player=page.locator('video')
            assert player.evaluate("v=>v.paused && v.preload==='none' && v.playsInline && v.poster.endsWith('/art/intro.jpg')")
            assert page.evaluate("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('intro.mp4'))")
            player.evaluate("v=>v.muted=true")
            button('Play video, 56 seconds').press('Enter')
            page.wait_for_function('document.querySelector("video").currentTime > 0')
            assert player.evaluate('v=>v.controls && !v.error && v.duration===56 && v.videoWidth===1080')
            player.evaluate("v=>v.pause()")
            page.locator('summary').click()
            assert page.locator('.transcript').is_visible()
        elif route=="notes/":
            topics = page.locator('.note-index section').evaluate_all("els=>els.map(el=>'#'+el.id)")
            jumps = page.locator('.note-index nav a').evaluate_all("els=>els.map(el=>el.hash)")
            assert len(set(topics)) == 4 and jumps == topics
            for link in page.locator('.note-index .entry').all():
                dest = link.get_attribute('href').lstrip('/')
                assert dest not in reading_order
                reading_order.append(dest)
                link.locator('img').evaluate('img=>img.decode()')
                if dest.startswith('work/'):
                    path, anchor = dest.split('#')
                    assert path in routes and anchor
                    passages[dest] = link.locator('h3').inner_text()
            assert set(reading_order) == {r for r in routes if r.startswith('notes/') and r!='notes/'} | {
                'work/open-current/#incident', 'work/open-current/#workers',
                'work/storycut/#timing', 'work/storybell/#memory'
            }
        elif route=="notes/missing-tooth/":
            assert not page.locator('a[data-film]').count()
            assert page.locator('.arch [data-recall]').inner_text()=='95.2%'
            button('All on tooth 12').click()
            assert page.locator('.arch [data-recall]').inner_text()=='0.0%'
            assert page.locator('.arch [data-errors]').inner_text()=='3,879'
            assert page.locator('.arch dd').first.inner_text()=='97.64%'
            page.locator('.arch input').press('Home')
            assert page.locator('.arch [data-errors]').inner_text()=='186'
            assert page.locator('.arch img').evaluate('img=>img.naturalWidth>0')
        elif route=="notes/one-weigh-in/":
            assert page.locator('.growth .values strong').inner_text()=='0 g'
            button('Show the widest gap').click()
            assert page.locator('.growth input').input_value()=='131'
            assert page.locator('.growth .values strong').inner_text()=='186 g'
            assert page.locator('.growth dd').all_text_contents()==['594.0 g','647.3 g','780.0 g']
            page.locator('.growth input').press('Home')
            assert page.locator('.growth dd').all_text_contents()==['150.0 g']*3
        elif route=="notes/eight-extra-syllables/":
            check_verse()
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
            assert page.locator('.comparison').is_hidden()
            assert '28.7%' not in page.locator('article').inner_text()
            page.locator('summary').press('Enter')
            assert page.locator('.comparison').is_visible()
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
            page.locator('a[href="#demand-weights"]').click()
            assert [s.input_value() for s in page.locator('.blend select').all()]==['DK2','load','1']
            weights=[float(w[:-1]) for w in page.locator('.blend tbody td span').all_text_contents()]
            assert round(sum(w for name,w in zip(model['families'],weights) if name.startswith('ttm')))==45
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
    reader = browser.new_page(java_script_enabled=False)
    reader.goto(url+'/notes/would-you-ship-it/#my-decision')
    assert reader.locator('#my-decision').is_visible()
    assert reader.locator('#decision form').is_hidden()
    reader.close()
    browser.close()
    assert not errors, errors
    print('All checks passed')
