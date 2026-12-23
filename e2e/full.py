import json,sys,time
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4173/'
out=[]
def check(n,ok,e=''): out.append({'name':n,'pass':bool(ok),'error':'' if ok else str(e)[:300]})
READY="CognitiveLab.getState().responses.some(x=>!x.disabled)"
PLAY="""()=>{const s=CognitiveLab.getState();if(!s.active)return false;
const r=s.responses.filter(x=>!x.disabled);if(r.length){const n=r.find(x=>/^next/i.test(x.id));CognitiveLab.submit((n||r[Math.floor(performance.now())%r.length]).id)}return true}"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':820,'height':1180},has_touch=True);pg=c.new_page()
    pg.goto(URL+'?aitest=1&seed=7')
    for m in ['nback','stroop','logic','gonogo','rotation','raven']:
        pg.goto(URL+'?aitest=1&seed=7');pg.evaluate("m=>CognitiveLab.startSession(m,{minutes:0.5})",m);pg.wait_for_selector('[data-testid=runner]');end=time.time()+45
        while pg.evaluate(PLAY) and time.time()<end: pg.wait_for_timeout(400)
        done=not pg.evaluate("CognitiveLab.getState().active");check(m+' completes',done,pg.evaluate('JSON.stringify(CognitiveLab.getState()).slice(0,250)'));print(m,done,flush=True)
        if not done: pg.evaluate("CognitiveLab.endSession()");pg.goto(URL+"?aitest=1&seed=7");continue
        t=[x for x in pg.evaluate("CognitiveLab.getReport()")['trials'] if x['moduleId']==m]
        v={x['isCorrect'] for x in t};check(m+' scored',v&{True,False},f'{len(t)} trials {v}')
    for how in ['keyboard','touch']:
        pg.goto(URL+'?aitest=1&seed=7');pg.evaluate("CognitiveLab.startSession('stroop')");pg.wait_for_function(READY)
        btn=pg.locator('[data-testid^=stroop-]').first
        if how=='keyboard': btn.focus();pg.keyboard.press('Enter')
        else: btn.tap()
        pg.evaluate("CognitiveLab.endSession()");pg.wait_for_timeout(800)
        r=pg.evaluate("CognitiveLab.getReport()");last=max(r['sessions'],key=lambda s:s['startedAt'])['id']
        t=[x for x in r['trials'] if x['sessionId']==last];check(how+' response recorded',any(x['response'] is not None for x in t),t)
    check('no sideways scroll',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.reload();pg.wait_for_timeout(1000)
    c.set_offline(True)
    try: pg.reload();check('offline load',pg.evaluate("!!window.CognitiveLab"))
    except Exception as e: check('offline load',False,e)
    b.close()
json.dump(out,open('e2e/report-full.json','w'),indent=1)
for x in out:
    if not x['pass']:print('FAIL',x['name'],x['error'])
print(sum(x['pass'] for x in out),'/',len(out))
