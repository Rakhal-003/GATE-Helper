"""Browser regression for the seven learning tools; no external runtime required for core checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("GATE_TEST_URL", "http://127.0.0.1:8181/")
AXE = Path(os.environ.get("GATE_AXE_PATH", "node_modules/axe-core/axe.min.js")).resolve()
with sync_playwright() as pw:
    options = {}
    if os.environ.get("GATE_CHROME_EXECUTABLE"):
        options["executable_path"] = os.environ["GATE_CHROME_EXECUTABLE"]
    browser = pw.chromium.launch(**options)
    context = browser.new_context(viewport={"width":1280,"height":820})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL+"#dashboard")
    page.wait_for_function("GD?.page==='dashboard'")
    page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=20000)
    page.add_script_tag(path=str(AXE))
    page.evaluate("""()=>{
      const r=GD.topicRows().find(r=>r.s.id==='cs-math');
      GD.state.progress[r.key]={status:'needs-revision',nextRevision:'2020-01-01'};
      const q=QUESTIONS.find(q=>q.track==='CS'&&q.type==='MCQ');
      GD.logMistake(q); GD.save();
    }""")
    page.locator('[data-go="learning"]').click()
    expect(page.locator('#lt-content h2')).to_have_text("Today’s learning queue")
    expect(page.locator('[data-learn-sub]').first).to_be_visible()
    expect(page.locator('[data-revised-mistake]').first).to_be_visible()
    page.locator('[data-revised-mistake]').first.click()
    expect(page.locator('[data-revised-mistake]')).to_have_count(0)
    qid = page.locator('[data-question]').first.get_attribute('data-question')
    page.locator('[data-question]').first.click()
    expect(page.locator('#lt-question-time')).to_be_visible()
    q=page.evaluate('id=>QUESTIONS.find(q=>q.id===id)',qid)
    page.wait_for_timeout(1200)
    if q["type"]=="NAT": page.locator('.as-nat').fill(str(q["answer"]))
    elif q["type"]=="MCQ": page.locator(f'[data-option="{q["answer"]}"]').click()
    else:
        for n in q["answer"]: page.locator(f'[data-option="{n}"]').click()
    page.locator('#as-check').click()
    expect(page.locator('.as-feedback')).to_contain_text('Correct')
    assert page.evaluate('GD.state.attempts.at(-1).seconds>=1')
    page.locator('#as-calc-toggle').click()
    page.locator('#as-calc-display').fill('asin(.5)')
    page.locator('#as-degrees').check()
    page.locator('#as-calc-display').press('Enter')
    expect(page.locator('#as-calc-display')).to_have_value('30')
    page.locator('[data-calc="⌫"]').click()
    expect(page.locator('#as-calc-display')).to_have_value('3')
    page.evaluate("GD_LEARNING.open('report')")
    expect(page.locator('.lt-report')).to_contain_text('100% accuracy')
    expect(page.locator('.lt-report')).to_contain_text('timed')
    print('PASS revision queue, practice timer, calculator, weak report',flush=True)
    page.evaluate("GD.navigate('mock')")
    page.once('dialog',lambda d:d.accept())
    page.locator('[data-start="CS"]').click()
    expect(page.locator('#lt-question-time')).to_be_visible()
    expect(page.locator('#as-time')).to_be_visible()
    marks=page.evaluate("QUESTIONS.find(q=>q.id===GD.state.mockDraft.questions[0]).marks")
    expect(page.locator('#lt-question-time')).to_contain_text(('180s' if marks==2 else '90s')+' suggested')
    page.wait_for_timeout(1200)
    page.locator('#as-save-next').click()
    assert page.evaluate("GD.state.mockDraft.seconds[GD.state.mockDraft.questions[0]]>=1")
    page.once('dialog',lambda d:d.accept())
    page.locator('#as-submit').click()
    expect(page.get_by_role('heading',name='Examination analysis')).to_be_visible()
    page.evaluate("GD_LEARNING.open('report')")
    expect(page.locator('.lt-report')).to_contain_text('blank')
    print('PASS mock per-question timing and unchanged submission flow',flush=True)
    page.locator('[data-tool="formulas"]').click()
    page.locator('#lt-formula-sub').select_option('da-la')
    expect(page.locator('#lt-sheet h2')).to_contain_text('Linear Algebra')
    before=page.locator('.lt-flash .lt-formula').inner_text()
    page.locator('#lt-flash-show').click()
    assert page.locator('.lt-flash .lt-formula').inner_text()!=before
    page.locator('#lt-flash-next').click()
    expect(page.locator('.lt-flash h3')).to_contain_text('Flashcard 2')
    page.evaluate("window.print=()=>{window.printChecked=document.body.classList.contains('lt-print-quick');window.dispatchEvent(new Event('afterprint'))}")
    page.locator('#lt-print-quick').click()
    assert page.evaluate('printChecked')
    assert not page.evaluate("document.body.classList.contains('lt-printing')")
    page.locator('#lt-sheet [data-learn-sub]').first.click()
    expect(page.locator('.library-doc-header h2')).to_contain_text('Linear Algebra')
    page.locator('.study-topic[open] .concept-lesson').first.locator('summary').first.click()
    exp=page.locator('.study-topic[open] [data-explain]').first
    exp.locator('summary').click()
    exp.locator('textarea').fill('A linear map sends the vectors to outputs.')
    exp.locator('[data-explain-reveal]').click()
    exp.locator('[data-explain-check]').first.check()
    key=exp.get_attribute('data-explain')
    assert page.evaluate('(k)=>GD.state.notes[k]',key).startswith('A linear')
    assert page.evaluate('(k)=>GD.state.notes[k+":check"]',key)=='[0]'
    page.reload()
    page.wait_for_function("GD?.page==='library'")
    assert page.evaluate('(k)=>GD.state.notes[k]',key).startswith('A linear')
    print('PASS formula sheet, flashcards, print selection, explain-it-back persistence',flush=True)
    page.add_script_tag(path=str(AXE))
    for theme in ('light','dark'):
        if page.locator('html').get_attribute('data-theme')!=theme:page.locator('#theme').click()
        for width in (320,390,1280):
            page.set_viewport_size({"width":width,"height":820})
            for tab in ('revision','report','formulas','offline'):
                page.evaluate("(t)=>GD_LEARNING.open(t)",tab)
                expect(page.locator('#lt-content > section > h2')).to_be_visible()
                assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(theme,width,tab)
                violations=page.evaluate("async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.impact])")
                assert not any(v[1] in ('serious','critical') for v in violations),(theme,width,tab,violations)
                print('PASS',theme,width,tab,'axe',violations,flush=True)
    page.evaluate("GD_LEARNING.open('offline')")
    expect(page.locator('#lt-shell-status')).to_contain_text('App assets cached',timeout=10000)
    context.set_offline(True)
    page.reload()
    page.wait_for_function("GD?.page==='learning'")
    page.locator('[data-tool="offline"]').click()
    expect(page.locator('#lt-shell-status')).to_contain_text('App assets cached',timeout=10000)
    page.locator('#lt-check').click()
    expect(page.locator('#lt-offline-status')).to_contain_text('could not',timeout=20000)
    # Deterministic cache-only route integration using a stand-in runtime, not a real Pyodide install.
    page.evaluate("""async()=>{
        const cache=await caches.open('pyodide-0.27.7');
        await cache.put('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js',
          new Response('self.loadPyodide=async()=>({globals:{set(){}},runPython(){return JSON.stringify({output:"42",error:"",frames:[]})}})',{headers:{'Content-Type':'application/javascript'}}));
    }""")
    page.locator('#lt-check').click()
    expect(page.locator('#lt-offline-status')).to_contain_text('Python verified',timeout=20000)
    page.evaluate("caches.delete('pyodide-0.27.7')")
    print('PASS actual offline app reload and cache-only worker path (stand-in Python runtime)',flush=True)
    # Simulate CDN files at the page API boundary to exercise the explicit download
    # button without external network access; the worker still uses the real service worker.
    context.set_offline(False)
    page.evaluate('''()=>{
      const realFetch=window.fetch;
      window.downloaded=[];
      window.fetch=async function(url,options){
        if(!String(url).startsWith('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'))return realFetch(url,options);
        window.downloaded.push(String(url).split('/').pop());
        const data=String(url).endsWith('/pyodide.js')?'self.loadPyodide=async()=>({globals:{set(){}},runPython(){return JSON.stringify({output:"42",error:"",frames:[]})}})':'mock runtime file';
        const response=new Response(data,{headers:{'Content-Type':'application/javascript'}});
        await (await caches.open('pyodide-0.27.7')).put(url,response.clone());
        return response;
      };
    }''')
    page.locator('#lt-download').click()
    expect(page.locator('#lt-offline-status')).to_contain_text('Python verified',timeout=20000)
    assert page.evaluate("downloaded.length===5 && new Set(downloaded).size===5")
    page.evaluate("caches.delete('pyodide-0.27.7')")
    print('PASS optional download button (simulated CDN, real cached probe)',flush=True)
    assert not errors,errors
    browser.close()
