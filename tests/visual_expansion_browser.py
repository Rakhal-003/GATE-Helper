"""Run after node scripts/serve.mjs 8181. Exercises every registered lab offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
URL='http://127.0.0.1:8181/'
AXE=Path(os.environ.get('GATE_AXE_PATH','node_modules/axe-core/axe.min.js'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('GATE_CHROME_EXECUTABLE') or None)
    context=browser.new_context(viewport={'width':1280,'height':800})
    page=context.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(URL+'#dashboard');page.wait_for_function('!!navigator.serviceWorker.controller');context.set_offline(True);page.goto(URL+'#visuals')
    labs=page.evaluate('GD_VISUAL.simulations.map(s=>({id:s.id,three:!!s.draw3d}))')
    assert len(labs)>8
    def choose(lab):
        page.locator('[data-sim="'+lab+'"]').click()
        expect(page.locator('[data-sim="'+lab+'"]')).to_have_attribute('aria-pressed','true')
    for lab in labs:
        choose(lab['id'])
        expect(page.locator('#vl-error')).to_be_empty()
        expect(page.locator('#vl-explain')).not_to_be_empty()
        expect(page.locator('#vl-teaching')).to_contain_text('Worked example')
        expect(page.locator('#vl-step-detail')).to_contain_text('Why this step?')
        if page.locator('[data-vl=next]').is_enabled():
            page.locator('[data-vl=next]').click()
            assert page.locator('#vl-counter').inner_text().startswith('2 /'),lab['id']
        page.locator('#vl-progress').evaluate("(el)=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}))}")
        expect(page.locator('[data-vl=next]')).to_be_disabled()
        if lab['three']:
            old=page.locator('#vl-metrics').inner_text();step=page.locator('#vl-counter').inner_text()
            page.locator('[data-vl-view]').select_option('3d')
            expect(page.locator('[data-vl-camera]')).to_be_visible()
            before=page.locator('#vl-diagram').inner_html()
            page.locator('[data-camera=yaw]').evaluate("(el)=>{el.value=-60;el.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert page.locator('#vl-diagram').inner_html()!=before,lab['id']
            assert page.locator('#vl-metrics').inner_text()==old,lab['id']
            assert page.locator('#vl-counter').inner_text()==step,lab['id']
            page.locator('[data-vl-view]').select_option('2d')
            assert page.locator('#vl-counter').inner_text()==step
        # Every displayed prediction answer must pass the same checker used by the UI.
        wrong=page.evaluate("""id=>{const sim=GD_VISUAL.simulations.find(s=>s.id===id),fields=[...document.querySelectorAll('#vl-inputs input,#vl-inputs select')],values=Object.fromEntries(fields.map(e=>[e.id,e.value])),steps=sim.build(k=>values[k]),p=id==='graph'?GD_VISUAL_PILOT:[GD_VISUAL_PILOT,GD_VISUAL_LEGACY,GD_VISUAL_CS,GD_VISUAL_DA,GD_VISUAL_EXTRA,GD_VISUAL_CS_FOUNDATIONS,GD_VISUAL_CS_ALGORITHMS,GD_VISUAL_DA_FOUNDATIONS,GD_VISUAL_GA,GD_VISUAL_CS_HARDWARE,GD_VISUAL_DA_INTELLIGENCE,GD_VISUAL_CS_SYSTEMS].find(m=>m.records.some(r=>r.lab===id));return steps.flatMap((s,i)=>{const q=p.prediction(id,s,steps[i+1],values);return q&&!GD_VISUAL_PILOT.check(q,q.answer)?[q]:[]})}""",lab['id'])
        assert not wrong,(lab['id'],wrong)
        print('PASS offline experiment',lab['id'])
    # Filter and explicit second lab on a topic.
    page.locator('[data-vl-filter]').select_option('DA')
    expect(page.locator('[data-sim=cpu]')).to_be_hidden()
    choose('graph')
    expect(page.locator('#vl-paper')).to_have_value('DA')
    page.locator('[data-vl-filter]').select_option('')
    page.evaluate("GD_VISUAL.open('cs-alg','traversal','dijkstra-trace')")
    expect(page.locator('[data-sim=dijkstra-trace]')).to_have_attribute('aria-pressed','true')
    page.get_by_role('button',name='Study this CS topic').click()
    page.wait_for_function("GD.page==='library' && GD.state.subject==='cs-alg'")
    topic=page.locator('[data-topic=traversal]')
    expect(topic.locator('[data-explore-visual=graph]')).to_be_visible()
    topic.locator('[data-explore-visual=dijkstra-trace]').click()
    expect(page.locator('[data-sim=dijkstra-trace]')).to_have_attribute('aria-pressed','true')
    # Optional view failure falls back without altering underlying metrics/step.
    choose('gradient');page.locator('[data-vl=next]').click()
    old=page.locator('#vl-metrics').inner_text();step=page.locator('#vl-counter').inner_text()
    page.locator('[data-vl-view]').select_option('map')
    assert page.locator('#vl-metrics').inner_text()==old
    page.evaluate("()=>{window.testDraw=GD_VISUAL.simulations.find(s=>s.id==='gradient').draw3d; GD_VISUAL.simulations.find(s=>s.id==='gradient').draw3d=()=>{throw Error('probe')}}")
    page.locator('[data-vl-view]').select_option('3d')
    expect(page.locator('[data-vl-view]')).to_have_value('2d')
    expect(page.locator('[data-vl-view-status]')).to_contain_text('unavailable')
    assert page.locator('#vl-counter').inner_text()==step
    page.evaluate("()=>{GD_VISUAL.simulations.find(s=>s.id==='gradient').draw3d=window.testDraw}")
    print('PASS exact multiple-lab routing, filters, 2D/3D fallback')
    # Audit each experiment at mobile width, plus 3D views. No physical device claims.
    page.add_script_tag(path=str(AXE))
    for theme in ['light','dark']:
        page.evaluate("(theme)=>{document.documentElement.dataset.theme=theme}",theme)
        page.set_viewport_size({'width':390,'height':844})
        for lab in labs:
            choose(lab['id'])
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(theme,lab['id'])
            bad=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))")
            assert not bad,(theme,lab['id'],bad)
            if lab['three']:
                page.locator('[data-vl-view]').select_option('3d')
                bad=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))")
                assert not bad,(theme,lab['id'],'3D',bad)
        print('PASS mobile axe + width',theme)
    assert not errors,errors
    context.close();browser.close()
