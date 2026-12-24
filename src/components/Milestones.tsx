import type {SessionRecord} from '../types';import {earned,milestones,upcoming} from '../analytics/milestones';
export function Milestones({sessions}:{sessions:SessionRecord[]}){
 const all=milestones(sessions),done=all.filter(earned);
 return(<section className="card p-4 mb-4" aria-label="Milestones"><div className="text-xs text-muted mb-2">Milestones</div>
  {done.length>0&&<ul className="flex flex-wrap gap-2 mb-3">{done.map(m=><li key={m.label} className="chip-btn chip-btn-on text-xs flex items-center px-3">✓ {m.label}</li>)}</ul>}
  <ul className="space-y-2">{upcoming(all).map(m=><li key={m.label} className="text-sm"><div className="flex justify-between gap-3"><span>{m.label}</span><span className="num text-muted">{m.need>=60&&m.label.includes('hour')?`${m.have} / ${m.need} min`:`${m.have} / ${m.need}`}</span></div><progress className="w-full h-1.5" max={m.need} value={m.have} aria-label={m.label}/></li>)}</ul></section>);}
