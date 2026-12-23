import json,sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4173/'
out=[]
def check(n,ok,e=''): out.append({'name':n,'pass':bool(ok),'error':'' if ok else str(e)})
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL+'?aitest=1&seed=42')
    for m in ['nback','stroop','logic','gonogo','rotation','raven']:
        try:
            pg.evaluate('m=>CognitiveLab.startSession(m)',m);pg.wait_for_function("CognitiveLab.getState().responses.some(x=>!x.disabled)",timeout=60000)
            r=pg.evaluate('CognitiveLab.getState().responses');ids=[x['id'] for x in r if not x['disabled']]
            check(m+' responses',ids,r)
            check(m+' submit',pg.evaluate('i=>CognitiveLab.submit(i)',ids[0])['accepted'])
            check(m+' invalid rejected',not pg.evaluate("CognitiveLab.submit('nope')")['accepted'])
            pg.evaluate('CognitiveLab.endSession()');pg.wait_for_selector('[data-testid=nav-dash]:visible')
        except Exception as e: check(m,False,e);pg.goto(URL+'?aitest=1&seed=42')
    n=len(pg.evaluate('CognitiveLab.getReport()')['sessions']);check('sandbox sessions saved',n==6,n)
    pg.reload();check('persists',len(pg.evaluate('CognitiveLab.getReport()')['sessions'])==n)
    pg.goto(URL);check('normal mode read-only',pg.evaluate("()=>{try{CognitiveLab.startSession('raven');return false}catch(e){return true}}"))
    c=pg.evaluate("new Promise(r=>{const q=indexedDB.open('cognitive-lab');q.onsuccess=()=>{const s=q.result.transaction('sessions').objectStore('sessions').count();s.onsuccess=()=>r(s.result)}})");check('real history untouched',c==0,c)
    pg.goto(URL+'?aitest=1');pg.evaluate("CognitiveLab.startSession('stroop')");pg.wait_for_timeout(3000);pg.reload();pg.wait_for_timeout(1500)
    check('interrupted session offers resume',pg.get_by_text('Resume').count()>0)
    check('no page errors',not errs,errs);b.close()
json.dump(out,open('e2e/report.json','w'),indent=1)
for x in out:
    if not x['pass']:print('FAIL',x['name'],x['error'][:200])
print(sum(x['pass'] for x in out),'/',len(out))
