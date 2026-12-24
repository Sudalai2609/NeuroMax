import {useEffect,useState} from 'react';import type {SessionRecord} from '../types';
import {activity,briefing,dayKey,totals,type Briefing} from '../analytics/daily';
import {NAMES} from '../modules/registry';import {mmss} from '../utilities/format';
/** Current time, refreshed so the day rolls over at local midnight. */
function useNow(){const [now,set]=useState(()=>new Date());
 useEffect(()=>{const f=()=>set(new Date()),t=setInterval(f,30_000);document.addEventListener('visibilitychange',f);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',f);};},[]);return now;}
export function Daily({sessions,resume,onStart,onDaily}:{sessions:SessionRecord[];resume:(()=>void)|null;onStart:(b:Briefing)=>void;onDaily:()=>void}){
 const now=useNow(),b=briefing(now,sessions),t=totals(sessions),days=activity(now,sessions),today=days[days.length-1]!.state;
 const h=now.getHours(),hello=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
 const recent=[...sessions].filter(s=>s.activeMs>0).sort((a,c)=>Date.parse(c.startedAt)-Date.parse(a.startedAt))[0];
 const done=days.filter(d=>d.state==='done').length,part=days.filter(d=>d.state==='partial').length;
 return(<><section className="card card-hero p-4 mb-4 fade-in" aria-labelledby="brief">
   <div className="text-xs text-muted">{hello} · today’s focus</div>
   <h2 id="brief" className="text-2xl font-semibold mt-1">{b.name}</h2><p className="text-sm mt-1">{b.text}</p>
   <p className="text-xs text-muted num mt-2">{b.slots.length} exercises · about {Math.round(b.slots.length*b.slotMs/60000)} min · {b.slots.map(m=>NAMES[m]).join(', ')}</p>
   <p className="text-xs mt-2" role="status">{today==='done'?'✓ A session is already complete today.':today==='partial'?'A session was started today.':'No session recorded today.'}</p>
   <div className="flex flex-wrap gap-2 mt-3">{resume&&<button className="btn" onClick={resume}>Resume session</button>}
    <button className="btn btn-primary" onClick={()=>onStart(b)}>Begin {b.name}</button>
    {b.mode!=='daily'&&<button className="btn" onClick={onDaily}>Daily Rotation · 18:00</button>}</div></section>
  <section className="card p-4 mb-4" aria-label="Training activity">
   {t.days===0?<p className="text-sm">No history yet. Your activity appears here after your first session.</p>:<>
    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">{[['Active days',t.days],['Training time',mmss(t.ms)],['Completed sessions',t.completed],['Tasks explored',`${t.tasks} of 6`]].map(([k,v])=><div key={k}><dt className="text-[11px] text-muted">{k}</dt><dd className="num text-xl">{v}</dd></div>)}</dl>
    <div className="hive" role="img" aria-label={`Last 35 days: ${done} with a completed session, ${part} partial only`}>{days.map(d=><i key={dayKey(d.date)} title={`${d.date.toLocaleDateString()}: ${d.state==='done'?'completed':d.state==='partial'?'partial':'no session'}`} className={d.state==='done'?'on':d.state==='partial'?'on part':''}/>)}</div>
    <p className="text-[11px] text-muted mt-2">Last 35 days, oldest first: solid = completed, faded = partial.{recent&&` Latest session: ${new Date(recent.startedAt).toLocaleDateString()}.`}</p></>}
  </section></>);}
