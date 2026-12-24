import {expect,test} from 'vitest';
import {handle} from './index';
const links=(h:string)=>[...h.matchAll(/<a href="([^"]+)">/g)].map(m=>new URL(m[1]!.replace(/&amp;/g,'&')));
for(const task of ['stroop','logic'])test(`${task}: links alone reach the report`,()=>{
 let body=handle(new URL(`https://x.dev/?aitest=1&task=${task}&seed=42`)).body,steps=0;
 while(!body.includes('Final report')){const r=handle(links(body)[0]!);expect(r.status).toBe(200);body=r.body;expect(++steps).toBeLessThan(100);}
 expect(body).toContain('Session complete');
});
test('rejects bad input',()=>expect(handle(new URL('https://x.dev/?task=stroop&a=9')).status).toBe(400));
