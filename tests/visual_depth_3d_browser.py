"""Focused offline browser checks for the new objective catalogue and 3D controls.
Start the local app on port 8181; optional GATE_CHROME_EXECUTABLE points to Chromium.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
URL='http://127.0.0.1:8181/'
AXE=Path(os.environ.get('GATE_AXE_PATH','node_modules/axe-core/axe.min.js'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('GATE_CHROME_EXECUTABLE') or None)
    context=browser.new_context(viewport={'width':1440,'height':1000})
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda message:errors.append(message.text) if message.type=='error' and 'Module failure' in message.text else None)
    page.goto(URL+'#visuals')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    context.set_offline(True)
    page.reload()
    page.locator('[data-vl-kind=depth]').click()
    expect(page.locator('[data-vl-count]')).to_have_text('668 subtopics')
    assert page.locator('[data-vl-objective]').count()==668
    page.locator('[data-vl-filter]').select_option('DA')
    expect(page.locator('[data-vl-count]')).to_have_text('174 subtopics')
    page.locator('[data-vl-filter]').select_option('')
    # Exact concept with alternate examples; verify actual choice changes question and hides answer.
    row=page.evaluate("""()=>GD_DEPTH.entries().findIndex(r=>deepLessons.some(l=>l.id===r.lesson&&l.exploration?.cases?.length>1))""")
    assert row>=0
    page.locator(f'[data-vl-objective="{row}"]').click()
    reader=page.locator('.vl-learn-workspace')
    expect(reader).to_be_visible()
    expect(page.locator('.vl-workspace')).to_be_hidden()
    exercise=reader.locator('[data-depth-exercise]')
    expect(exercise.locator('[data-depth-steps] li')).to_have_count(0)
    exercise.locator('[data-depth-next]').click()
    expect(exercise.locator('[data-depth-steps] li')).to_have_count(1)
    old=exercise.locator('[data-depth-question]').inner_text()
    exercise.locator('[data-depth-case]').select_option('1')
    assert exercise.locator('[data-depth-question]').inner_text()!=old
    expect(exercise.locator('[data-depth-steps] li')).to_have_count(0)
    # Exact chapter reader.
    chapter=page.evaluate("""()=>GD_DEPTH.entries().findIndex(r=>r.chapter&&GD_DEPTH.target(r)?.course)""")
    title=page.evaluate(f'GD_DEPTH.entries()[{chapter}].chapter')
    page.locator(f'[data-vl-objective="{chapter}"]').click()
    expect(reader.locator('[data-chapter-heading]')).to_have_text(title)
    reader.locator('[data-depth-back]').click()
    expect(page.locator('.vl-workspace')).to_be_visible()
    page.locator('[data-vl-kind=labs]').click()
    page.add_script_tag(path=str(AXE))
    labs=page.evaluate('GD_VISUAL.simulations.filter(s=>s.draw3d).map(s=>s.id)')
    assert {'gradient','da-matrix','da-found-plane','da-found-quad'}.issubset(labs)
    for lab in labs:
        page.locator(f'[data-sim="{lab}"]').click()
        page.locator('#vl-progress').evaluate('(e)=>{e.value=e.max;e.dispatchEvent(new Event("input",{bubbles:true}))}')
        step=page.locator('#vl-counter').inner_text()
        metrics=page.locator('#vl-metrics').inner_text()
        page.locator('[data-vl-view]').select_option('3d')
        expect(page.locator('[data-vl-camera]')).to_be_visible()
        svg=page.locator('#vl-diagram svg')
        expect(svg).to_be_visible()
        before=svg.inner_html()
        page.locator('[data-vl-camera-preset="0,75"]').click()
        assert svg.inner_html()!=before,lab
        before=svg.inner_html()
        box=svg.bounding_box()
        page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        page.mouse.down()
        page.mouse.move(box['x']+box['width']/2+65,box['y']+box['height']/2+20,steps=5)
        page.mouse.up()
        assert svg.inner_html()!=before,lab
        assert page.locator('#vl-metrics').inner_text()==metrics and page.locator('#vl-counter').inner_text()==step
        for theme in ['light','dark']:
            page.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
            page.set_viewport_size({'width':390,'height':850})
            bad=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id)")
            assert not bad,(lab,theme,bad)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lab,theme)
        page.set_viewport_size({'width':1440,'height':1000})
        page.locator('[data-vl-view]').select_option('2d')
        assert page.locator('#vl-counter').inner_text()==step
        assert page.locator('#vl-metrics').inner_text()==metrics
        print('PASS 3D rotation, preset, metrics, mobile axe and 2D fallback',lab)
    # Capture review image outside the project only when explicitly requested by dev environment.
    if os.environ.get('GATE_REVIEW_SCREENSHOT'):
        page.locator('[data-sim=gradient]').click()
        page.locator('[data-vl-view]').select_option('3d')
        page.locator('#vl-progress').evaluate('(e)=>{e.value=e.max;e.dispatchEvent(new Event("input",{bubbles:true}))}')
        page.screenshot(path=os.environ['GATE_REVIEW_SCREENSHOT'])
    assert not errors,errors
    print('PASS offline objective catalogue, exact concept and chapter, guided example controls')
    browser.close()
