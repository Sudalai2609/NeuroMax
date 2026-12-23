import {useState} from 'react';import type {SessionRecord} from '../types';import {NAMES} from '../modules/registry';
export function History({sessions}:{sessions:SessionRecord[]}){
 const [q,set]=useState('');
 const text=(s:SessionRecord)=>`${new Date(s.startedAt).toLocaleString()} ${s.mode} ${[...new Set(s.slots)].map(m=>NAMES[m]).join(', ')} ${s.feedback?.note??''}`;
 const list=[...sessions].sort((a,b)=>Date.parse(b.startedAt)-Date.parse(a.startedAt)).filter(s=>text(s).toLowerCase().includes(q.toLowerCase()));
 return(<details className="max-w-xl mb-4 card p-3"><summary className="font-semibold min-h-11">Session history</summary>
  <input className="field w-full my-2" value={q} onChange={e=>set(e.target.value)} placeholder="Search date, task or note" aria-label="Search sessions"/>
  {!list.length&&<p className="text-sm text-muted">No matching sessions.</p>}
  {list.slice(0,50).map(s=><div key={s.id} className="border-t border-line py-2 text-sm"><div className="num">{new Date(s.startedAt).toLocaleString()} · {s.mode}{s.completed?'':' · ended early'}</div>
   <div className="text-xs text-muted">{[...new Set(s.slots)].map(m=>NAMES[m]).join(', ')}{s.feedback?` · alertness ${s.feedback.alertness}`:''}</div>{s.feedback?.note&&<div className="text-xs">{s.feedback.note}</div>}</div>)}
  {list.length>50&&<p className="text-xs text-muted">Showing the newest 50. Search to find older ones.</p>}</details>);}
