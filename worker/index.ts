/** Text-only, stateless play for URL-fetching agents. All state is in the URL; nothing is stored. */
import {initState,nextTrial,seeded,COLORS,type Color} from '../src/modules/stroop/logic';
import {generatePuzzle,clueText,type Puzzle} from '../src/modules/logic/logic';
import {Adaptive} from '../src/engines/adaptive';
const STROOP_N=32,LOGIC_N=4;
function stroop(seed:number,a:string){
 const rng=seeded(seed),ad=new Adaptive(1,12,16,8),changes:string[]=[],log:boolean[]=[];let s=initState(),used=0;
 for(;;){const n=nextTrial(s,ad.level,rng);s=n.state;const t=n.trial;
  if(log.length>=STROOP_N||used>=a.length)return{t,level:ad.level,log,changes,done:log.length>=STROOP_N,used};
  const col=COLORS[Number(a[used++])] as Color|undefined;if(!col)throw new Error('Invalid answer');
  const ok=col===t.answer;log.push(ok);const c=ad.record({ok,commission:!ok});if(c)changes.push(`Trial ${log.length}: level ${c.from} to ${c.to}`);}
}
function logic(seed:number,a:string){
 const ad=new Adaptive(1,8,3,1),changes:string[]=[],log:boolean[]=[];let used=0;
 for(let k=0;;k++){const p:Puzzle=generatePuzzle(ad.level,(seed+k*7919)>>>0),total=p.n*(p.cats-1),part=a.slice(used,used+total);
  if([...part].some(d=>!(Number(d)<p.n)))throw new Error('Invalid answer');
  if(log.length>=LOGIC_N||part.length<total)return{p,part,level:ad.level,log,changes,done:log.length>=LOGIC_N,used:used+part.length};
  used+=total;const ok=[...part].every((d,q)=>{const c=1+Math.floor(q/p.n),i=q%p.n;return p.solution[c]![Number(d)]===i;});
  log.push(ok);const ch=ad.record({ok});if(ch)changes.push(`Puzzle ${log.length}: level ${ch.from} to ${ch.to}`);}
}
export function handle(url:URL):{status:number;body:string}{
 const q=url.searchParams,task=q.get('task'),seed=(Number(q.get('seed')??42)||0)>>>0,a=q.get('a')??'';
 const link=(label:string,p:Record<string,string>)=>`<li><a href="${url.origin}${url.pathname}?${new URLSearchParams({aitest:'1',...p}).toString().replace(/&/g,'&amp;')}">${label}</a></li>`;
 const page=(h:string,status=200)=>({status,body:`<!doctype html><html lang="en"><meta charset="utf-8"><title>Cognitive Lab text mode</title><main><h1>Cognitive Lab: sandbox text mode</h1>${h}</main></html>`});
 const menu=`<ul>${link('Start Stroop',{task:'stroop',seed:String(seed)})}${link('Start Deductive Logic',{task:'logic',seed:String(seed)})}</ul>`;
 if(!task)return page(`<p>Follow a link to start. Untimed; nothing is saved.</p>${menu}`);
 try{
  if(!/^\d{0,200}$/.test(a)||(task!=='stroop'&&task!=='logic'))throw new Error('Invalid request');
  const g=task==='stroop'?stroop(seed,a):logic(seed,a);
  if(g.used<a.length)throw new Error('Too many answers');
  const base={task,seed:String(seed)},right=g.log.filter(Boolean).length,unit=task==='stroop'?'trial':'puzzle';
  const fb=g.log.length&&(task==='stroop'||(!g.done&&(g as ReturnType<typeof logic>).part===''))?`<p>Previous ${unit}: ${g.log.at(-1)?'CORRECT':'INCORRECT'}</p>`:'';
  const note='<p>Untimed: reaction time is not measured, response windows are not enforced, and results are not comparable with timed play. Sandbox result.</p>';
  if(g.done||q.has('end'))return page(`<h2>Final report: ${task}</h2><p>Seed ${seed}. Completed ${unit}s: ${g.log.length}. Correct: ${right}. Accuracy: ${g.log.length?Math.round(100*right/g.log.length)+'%':'n/a'}. Level reached: ${g.level}.</p><ol>${g.log.map(x=>`<li>${x?'correct':'incorrect'}</li>`).join('')}</ol><p>Level changes: ${g.changes.join('; ')||'none'}</p>${note}<p>${g.done?'Session complete.':'Ended early.'}</p>${menu}`);
  const end=`<ul>${link('End and get report',{...base,a,end:'1'})}</ul>${note}`;
  if('t' in g){const t=g.t;return page(`<h2>Stroop trial ${g.log.length+1} of ${STROOP_N} (level ${g.level})</h2>${fb}<p>Rule: answer with the ${t.rule==='ink'?'INK colour':'colour the WORD names'}.</p><p>Word: ${t.word?.toUpperCase()??'(no word, colour patch)'}. Ink: ${t.ink??'none'}.</p>${t.flank.length?`<p>Distractors (ignore): ${t.flank.map(f=>f.t).join(' ')}</p>`:''}<ul>${COLORS.map((c,i)=>link(c,{...base,a:a+i})).join('')}</ul>${end}`);}
  const {p,part}=g,c=1+Math.floor(part.length/p.n),i=part.length%p.n;
  return page(`<h2>Logic puzzle ${g.log.length+1} of ${LOGIC_N} (level ${g.level})</h2>${fb}<p>Each ${p.catNames[0]} has exactly one of each other category.</p>${p.catNames.map((n,k)=>`<p>${n}: ${p.names[k]!.join(', ')}</p>`).join('')}<ol>${p.clues.map(x=>`<li>${clueText(p,x)}</li>`).join('')}</ol><h3>Which ${p.catNames[c]} goes with ${p.names[0]![i]}?</h3><ul>${p.names[c]!.map((n,j)=>link(n,{...base,a:a+j})).join('')}</ul>${end}`);
 }catch(e){return page(`<p>Error: ${(e as Error).message}</p>${menu}`,400);}
}
export default{fetch(req:Request){const r=handle(new URL(req.url));return new Response(r.body,{status:r.status,headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}});}};
