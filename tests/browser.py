"""Serve dist at 127.0.0.1:8181 and run from the repository root with Playwright Chromium and axe-core."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

URL = 'http://127.0.0.1:8181/#'
ROUTES = 'dashboard syllabus library visuals practice mock mistakes resources roadmap personal settings studio'.split()


def visit(page, route, target=None):
    page.goto(URL + route)
    page.wait_for_function("route => window.GD?.page === route", arg=target or route)
    content = page.locator('#main').inner_text().strip()
    assert content and 'module is unavailable' not in content and 'could not open' not in content, route


def audit(page):
    results, overflow = [], []
    page.add_script_tag(path='node_modules/axe-core/axe.min.js')
    try:
        for width, height in [(320,640),(360,800),(390,844),(768,1024),(1280,800),(1920,1080),(1366,768)]:
            page.set_viewport_size(dict(width=width, height=height))
            for route in ROUTES:
                visit(page, route)
                if page.evaluate('document.documentElement.scrollWidth > innerWidth'):
                    overflow.append((width, route))
                violations = page.evaluate("""async () => {
                    const result = await axe.run(document, {resultTypes:['violations']})
                    return result.violations
                }""")
                results.append(dict(route=route, width=width, violations=violations))
    finally:
        Path('axe-report.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
    print('Total axe violations across route/width pairs:', sum(len(r['violations']) for r in results))
    serious = [(r['route'], r['width'], v['id']) for r in results
               for v in r['violations'] if v['impact'] in ('serious', 'critical')]
    assert not serious, serious
    assert not overflow, overflow


def check_theme_and_exam(page):
    original = page.locator('html').get_attribute('data-theme')
    wanted = 'light' if original == 'dark' else 'dark'
    page.locator('#theme').click()
    expect(page.locator('html')).to_have_attribute('data-theme', wanted)
    page.reload()
    expect(page.locator('html')).to_have_attribute('data-theme', wanted)
    visit(page, 'assessment', 'mock')
    expect(page.locator('#top-title')).to_have_text('Exam Studio')
    page.once('dialog', lambda dialog: dialog.accept())
    page.locator('[data-start="CS"]').click()
    expect(page.locator('#as-time')).to_be_visible()
    assert page.evaluate('GD.state.mockDraft.questions.length') == 65
    page.once('dialog', lambda dialog: dialog.accept())
    page.locator('#as-submit').click()
    expect(page.locator('.as-result-banner')).to_be_visible()
    assert page.evaluate('GD.state.mockDraft === null && GD.state.history.length === 1')
    visit(page, 'nope', 'not-found')
    page.locator('#main a[href="#dashboard"]').click()
    page.wait_for_function("GD.page === 'dashboard'")


def check_atlas(page):
    page.set_viewport_size(dict(width=390, height=844))
    visit(page, 'syllabus')
    frame = page.locator('.atlas-map-frame')
    for _ in range(4):
        page.locator('#atlas-zoomout').click()
    assert frame.evaluate('f => f.scrollWidth') < 680, 'zoom out does not shrink the map'
    page.locator('#atlas-fit').click()
    assert frame.evaluate('f => f.scrollWidth <= f.clientWidth + 1 && f.scrollHeight <= f.clientHeight + 1')
    page.locator('#atlas-track').select_option('CS')
    assert frame.evaluate('f => f.scrollWidth <= f.clientWidth + 1 && f.scrollHeight <= f.clientHeight + 1')
    page.locator('#atlas-track').select_option('All')
    page.locator('#atlas-reset').click()
    expect(page.locator('#atlas-reset')).to_have_text('100%')
    page.set_viewport_size(dict(width=1280, height=800))


def check_diagram_contrast_and_formulas(page):
    visit(page, 'library')
    original = page.locator('html').get_attribute('data-theme')
    count = 0
    for theme in ('light','dark'):
        if page.locator('html').get_attribute('data-theme') != theme:
            page.locator('#theme').click()
        page.locator('#library-track').select_option('All')
        subjects = page.locator('[data-library-subject]').evaluate_all('els=>els.map(e=>e.dataset.librarySubject)')
        assert len(subjects) == 18
        for subject in subjects:
            page.locator('[data-library-subject="'+subject+'"]').click()
            ratios = page.locator('.subject-diagram-node').evaluate_all(r"""els=>{
              const luminance=s=>{const rgb=s.match(/\d+/g).slice(0,3).map(x=>{x=Number(x)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
              return els.map(el=>{const a=luminance(getComputedStyle(el.querySelector('rect')).fill),b=luminance(getComputedStyle(el.querySelector('text')).fill);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)})
            }""")
            assert ratios and min(ratios)>=4.5, (theme,subject,ratios)
            count+=len(ratios)
        for subject,n in [('cs-math',15),('da-prob',10),('da-la',8),('da-opt',5)]:
            page.locator('[data-library-subject="'+subject+'"]').click()
            expect(page.locator('.formula-lesson')).to_have_count(n)
            first=page.locator('[data-learn-topic]').first
            first.click()
            formula=page.locator('.study-topic[open] .formula-lesson').first
            expect(formula.locator('.formula-line').first).to_be_visible()
            formula.locator('.concept-disclosure summary').click()
            expect(formula.locator('.concept-disclosure')).to_contain_text('Answer')
    if page.locator('html').get_attribute('data-theme') != original:
        page.locator('#theme').click()
    print('PASS diagram text contrast in both themes across',count,'nodes, with math formula navigation')

def check_concepts(page):
    visit(page, 'library')
    for width in (320,390,1280):
     page.set_viewport_size(dict(width=width,height=900))
     for paper,subject,topic,expected,count in [('CS','cs-math','sets','Sets and set operations',3),('CS','cs-math','logic','Propositional logic',2),('CS','cs-math','prob','Conditional probability and Bayes theorem',1),('DA','da-ai','logic','Propositional logic for an AI knowledge base',2),('DA','da-prob','prob','Bayes theorem and conditional evidence in DA',1)]:
      page.select_option('#library-track',paper)
      page.locator('[data-library-subject="'+subject+'"]').click()
      page.locator('[data-learn-topic="'+topic+'"]').click()
      host=page.locator('[data-topic="'+topic+'"]')
      expect(host.locator('.concept-lesson')).to_have_count(count)
      expect(host.locator('.concept-lesson').first.locator('summary').first).to_contain_text(expected)
      host.locator('.concept-lesson').evaluate_all("(els)=>els.forEach(e=>{e.open=true;e.querySelectorAll('details').forEach(d=>d.open=true)})")
      if page.evaluate('document.documentElement.scrollWidth>innerWidth'):raise Exception('overflow '+subject+' '+str(width))
      page.add_script_tag(path='node_modules/axe-core/axe.min.js')
      errs=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])")
      print(width,subject,topic,errs)
      assert not any(e[1] in ['serious','critical'] for e in errs)
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.context.set_offline(True);page.reload()
    page.wait_for_selector('#library-track')
    page.select_option('#library-track','DA')
    page.locator('[data-library-subject=da-prob]').click()
    page.locator('[data-learn-topic=prob]').click()
    expect(page.locator('[data-concept-id="da-prob/prob/conditional-probability-and-bayes"]')).to_be_visible()
    print('OFFLINE PASS')
    page.context.set_offline(False)
    page.set_viewport_size(dict(width=1280,height=800))

def check_all_math_lessons(page):
    visit(page, 'library')
    initial_theme = page.locator('html').get_attribute('data-theme')
    cases = [('CS','cs-math',27),('DA','da-prob',18),('DA','da-la',15),('DA','da-opt',5)]
    page.set_viewport_size(dict(width=320,height=820))
    for theme in ('light','dark'):
        if page.locator('html').get_attribute('data-theme') != theme:
            page.locator('#theme').click()
        for paper,subject,count in cases:
            page.locator('#library-track').select_option(paper)
            page.locator('[data-library-subject="'+subject+'"]').click()
            host=page.locator('#library-topics')
            expect(host.locator('.concept-lesson')).to_have_count(count)
            host.locator('details').evaluate_all('els=>els.forEach(e=>e.open=true)')
            assert host.locator('.concept-lesson .formula-line').count() >= 2*count
            assert host.locator('.concept-lesson .concept-figure').count() >= count
            assert host.locator('.concept-lesson').evaluate_all('els=>els.every(e=>e.querySelector(".concept-figure"))')
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'), (theme,subject)
            page.add_script_tag(path='node_modules/axe-core/axe.min.js')
            violations=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])")
            assert not any(v[1] in ('serious','critical') for v in violations),(theme,subject,violations)
            print('Full math expansion',theme,subject,count,violations)
    if page.locator('html').get_attribute('data-theme') != initial_theme:
        page.locator('#theme').click()
    page.context.set_offline(True)
    page.reload()
    for paper,subject,topic,child in [
        ('CS','cs-math','orders','cs-math/orders/lattices'),
        ('DA','da-la','svd','da-la/svd/singular-value-decomposition'),
        ('DA','da-opt','taylor','da-opt/taylor/taylor-series')]:
        page.locator('#library-track').select_option(paper)
        page.locator('[data-library-subject="'+subject+'"]').click()
        page.locator('[data-learn-topic="'+topic+'"]').click()
        picker=page.locator('[data-topic="'+topic+'"] [data-concept-choice]')
        if picker.count():
            picker.select_option(child)
        lesson=page.locator('[data-concept-id="'+child+'"]')
        expect(lesson.locator('.concept-figure')).to_be_visible()
        expect(lesson.locator('.formula-line').first).to_be_visible()
    page.context.set_offline(False)
    page.set_viewport_size(dict(width=1280,height=800))

def check_programming_reader(page):
    visit(page, 'library')
    theme_before=page.locator('html').get_attribute('data-theme')
    language_before=page.evaluate("localStorage.getItem('gd.language') || 'C'")
    for theme in ('light','dark'):
        page.set_viewport_size(dict(width=320,height=820))
        if page.locator('html').get_attribute('data-theme') != theme:
            page.locator('#theme').click()
        for paper,subject,example in [('CS','cs-ds','c'),('CS','cs-alg','sort'),('DA','da-ds','python')]:
            page.locator('#library-track').select_option(paper)
            page.locator('[data-library-subject="'+subject+'"]').click()
            expect(page.locator('.library-overview')).not_to_have_attribute('open','')
            page.locator('[data-learn-topic="'+example+'"]').click()
            host=page.locator('[data-topic="'+example+'"]')
            reader=host.locator('.course-reader')
            expect(reader.locator('.course-chapter')).to_have_count(1)
            picker=reader.locator('[data-course-select]')
            count=picker.locator('option').count()
            assert count>=2, (subject,example,count)
            first=reader.locator('[data-chapter-heading]').inner_text()
            expect(reader.locator('.course-code')).to_be_visible()
            assert reader.locator('.course-section .concept-figure').count()>=1
            expect(reader.locator('.course-trace')).to_be_visible()
            reader.locator('[data-trace-next]').click()
            expect(reader.locator('[data-trace-status]')).to_contain_text('Step 2 of')
            expect(reader.locator('.course-trace tbody tr').nth(1)).to_have_attribute('aria-current','step')
            reader.locator('[data-trace-back]').click()
            expect(reader.locator('.course-trace tbody tr').first).to_have_attribute('aria-current','step')
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(subject,theme)
            picker.select_option(str(count-1))
            expect(reader.locator('[data-course-count]')).to_have_text(str(count)+' / '+str(count))
            expect(reader.locator('[data-course-next]')).to_be_disabled()
            assert reader.locator('[data-chapter-heading]').inner_text()!=first
            reader.locator('[data-course-prev]').click()
            expect(reader.locator('[data-course-count]')).to_have_text(str(count-1)+' / '+str(count))
            reader.locator('.course-exam summary').click()
            expect(reader.locator('.course-exam')).to_contain_text('Answer')
            page.add_script_tag(path='node_modules/axe-core/axe.min.js')
            issues=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])")
            assert not any(v[1] in ('serious','critical') for v in issues),(theme,subject,issues)
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(subject,theme)
            print('Programming reader',theme,subject,count,issues)
    page.set_viewport_size(dict(width=1280,height=800))
    page.locator('#library-track').select_option('DA')
    page.locator('[data-library-subject="da-ds"]').click()
    page.locator('[data-learn-topic="search"]').click()
    reader=page.locator('[data-topic="search"] .course-reader')
    reader.locator('[data-course-studio]').first.click()
    page.wait_for_function("GD.page==='studio'")
    expect(page.locator('.coding select').first).to_have_value('Python')
    page.locator('.coding select').first.select_option(language_before)
    page.context.set_offline(True)
    page.reload()
    visit(page,'library')
    page.locator('#library-track').select_option('DA')
    page.locator('[data-library-subject="da-ds"]').click()
    page.locator('[data-learn-topic="sort"]').click()
    reader=page.locator('[data-topic="sort"] .course-reader')
    reader.locator('[data-course-select]').select_option('1')
    expect(reader.locator('.course-code')).to_be_visible()
    expect(reader.locator('.course-trace')).to_be_visible()
    page.context.set_offline(False)
    if page.locator('html').get_attribute('data-theme') != theme_before:
        page.locator('#theme').click()
    print('PASS programming chapter navigation, Studio language, offline reading')


def check_studio(page):
    visit(page, 'studio')
    page.locator('#lesson').select_option('bfs')
    walk = page.locator(".lesson-walk")
    expect(walk.locator(".walk-map")).to_be_hidden()
    walk.locator("summary").first.click()
    expect(walk.locator(".walk-map")).to_be_visible()
    walk.locator("[data-next]").click()
    walk.locator("[data-next]").click()
    expect(walk.locator(".walk-source strong")).to_have_text("Add 1 to the back")
    walk.locator("[data-lang=Python]").click()
    expect(walk.locator(".walk-active")).to_contain_text("q.append(v)")
    walk.locator("[data-reset]").click()
    expect(walk.locator(".walk-active")).to_contain_text("q = [start]")
    page.locator('#lesson').select_option('bits')
    walk.locator("summary").first.click()
    walk.locator("[data-next]").click()
    expect(walk.locator(".walk-row").first.locator(".focus-cell i")).to_have_text("0")
    page.locator('#lesson').select_option('bfs')
    page.locator('.studio-demo > summary').click()
    expect(page.locator('#vl-mode')).to_have_value('bfs')
    for demo in ('cpu','paging','gradient','logic','subnet','bayes','sorting','graph'):
        page.locator('[data-sim="'+demo+'"]').click()
        expect(page.locator('#studioLab .vl-heading .vl-kicker')).to_contain_text('Simulated')
        expect(page.locator('#vl-diagram')).to_be_visible()
    page.locator('.studio-demo > summary').click()
    page.locator('#lesson').select_option('sum')
    expect(page.locator('.studio-concept')).to_have_count(2)
    expect(page.locator('.studio-concept').first).to_contain_text('total += a[i]')
    predict = page.locator('.studio-concept').nth(1)
    predict.locator('summary').first.click()
    answer = predict.get_by_text('10. The next item is 9')
    expect(answer).to_be_hidden()
    predict.get_by_text('Show answer').click()
    expect(answer).to_be_visible()
    for count in (1, 2, 3):
        page.locator('#hint').click()
        expect(page.locator('#hintSteps li')).to_have_count(count)
    page.locator('#run').click()
    status = page.locator('#check')
    expect(status).to_contain_text('Sample output matches', timeout=20000)
    src = page.locator('#src')
    assert src.evaluate("s => s.style.getPropertyValue('--replay')")
    for _ in range(2):
        page.get_by_role('button', name='Next', exact=True).click()
    expect(page.locator('#explainStep')).to_contain_text('0 + (7) = 7')
    meter = page.locator('#labProgress progress')
    expect(meter).to_have_attribute('value', '0')
    reference = src.input_value()
    stdin = page.locator('#stdin')
    stdin.fill('9 8 7 6 5')
    src.fill('#include <stdio.h>\nint main(void){puts("26");return 0;}')
    page.locator('#checkAll').click()
    expect(status).to_contain_text('Expected', timeout=30000)
    expect(status).to_contain_text('Actual')
    expect(status).to_contain_text('Start at 0')
    expect(meter).to_have_attribute('value', '0')
    src.fill(reference)
    page.locator('#checkAll').click()
    expect(status).to_contain_text('All 3 cases matched', timeout=30000)
    expect(stdin).to_have_value('9 8 7 6 5')
    page.reload()
    expect(meter).to_have_attribute('value', '1')
    src.fill('one\ntwo')
    src.press('Control+a')
    src.press('Tab')
    expect(src).to_have_value('    one\n    two')
    src.press('Shift+Tab')
    expect(src).to_have_value('one\ntwo')
    src.press('Escape')
    src.press('Tab')
    expect(stdin).to_be_focused()


    src.fill("#include <stdio.h>\nint main(void){ int x = ; return 0; }")
    page.locator("#run").click()
    expect(page.locator("#consoleOut")).to_contain_text("main.c:2: error")
    assert src.evaluate("s => s.value.slice(s.selectionStart,s.selectionEnd)").startswith("int main")


def check_offline(page):
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.context.set_offline(True)
    page.reload()
    page.locator('select[aria-label=Language]').select_option('Python')
    page.locator('#run').click()
    retry = page.locator('#retryPython')
    expect(retry).to_be_visible(timeout=10000)
    expect(page.locator('#consoleOut')).to_contain_text('Connect')
    retry.click()
    expect(retry).to_be_visible(timeout=10000)


def check_warm_python(browser):
    # Separate profile from the cold-cache Retry test. Use only with CDN access.
    context = browser.new_context()
    try:
        page = context.new_page()
        visit(page, 'studio')
        page.wait_for_function('!!navigator.serviceWorker.controller')
        page.reload()
        page.locator('select[aria-label=Language]').select_option('Python')
        page.locator('#src').fill('print(37 * 13)')
        for offline in [False, True]:
            context.set_offline(offline)
            if offline:
                page.reload()
            page.locator('#run').click()
            expect(page.locator('#consoleOut')).to_have_text('481', timeout=65000)
            print('PASS Python execution', 'warm offline' if offline else 'online')
    finally:
        context.close()


with sync_playwright() as pw:
    channel = os.environ.get('GATE_BROWSER', 'chromium')
    if channel in ('chrome', 'msedge'):
        browser = pw.chromium.launch(channel=channel)
    elif channel in ('chromium','firefox','webkit'):
        browser = getattr(pw, channel).launch(**({'executable_path': os.environ['GATE_CHROME_EXECUTABLE']} if channel == 'chromium' and os.environ.get('GATE_CHROME_EXECUTABLE') else {}))
    else:
        raise ValueError('Unknown GATE_BROWSER')
    print('Testing', channel, browser.version, 'with emulated viewport sizes')
    try:
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))

        def console_error(message):
            if message.type == 'error':
                errors.append((page.url, message.text))

        page.on('console', console_error)
        visit(page, 'studio')
        page.wait_for_function('!!navigator.serviceWorker.controller')
        audit(page)
        check_theme_and_exam(page)
        check_atlas(page)
        check_diagram_contrast_and_formulas(page)
        check_concepts(page)
        check_all_math_lessons(page)
        check_programming_reader(page)
        check_studio(page)
        assert not errors, errors
        # The cold offline CDN request intentionally fails. Still check uncaught page errors.
        page.remove_listener('console', console_error)
        check_offline(page)
        assert not errors, errors
        print('PASS routes, theme, mock, studio, keyboard, offline reload and retry')
        if os.environ.get('GATE_TEST_PYODIDE') == '1':
            check_warm_python(browser)
        else:
            print('UNVERIFIED warm Python. Use GATE_TEST_PYODIDE=1 with CDN access.')
    finally:
        browser.close()
