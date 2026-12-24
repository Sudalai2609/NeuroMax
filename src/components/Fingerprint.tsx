import type {SessionRecord} from '../types';import {fingerprint} from '../analytics/fingerprint';
import {NAMES} from '../modules/registry';import {LEVEL_MAX} from '../analytics/series';import {msf,pct} from '../utilities/format';
export function Fingerprint({sessions}:{sessions:SessionRecord[]}){
 return(<section className="card card-hero p-4 mb-4" aria-labelledby="fp"><h2 id="fp" className="font-semibold">Cognitive fingerprint</h2>
  <p className="text-xs text-muted mb-3">Your typical results on each task, from up to five recent scored sessions. Level scales differ between tasks, so bars are not strengths or weaknesses.</p>
  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3">{fingerprint(sessions).map(t=><li key={t.m}><div className="flex justify-between gap-2 text-sm"><span>{NAMES[t.m]}</span><span className="num">{t.level===null?'—':`Level ${t.level} of ${LEVEL_MAX[t.m]}`}</span></div>
   <progress className="w-full h-1.5" max={LEVEL_MAX[t.m]} value={t.level??0} aria-label={`${NAMES[t.m]} typical level`}/>
   <div className="text-[11px] text-muted num">{t.level===null?`Needs 3 scored sessions (${t.n} so far)`:`Accuracy ${pct(t.accuracy)} · response ${msf(t.rt)}${t.shift===null?'':t.shift>0?` · up ${t.shift} level${t.shift===1?'':'s'}`:t.shift<0?` · down ${-t.shift} level${t.shift===-1?'':'s'}`:' · level steady'}`}</div></li>)}</ul></section>);}
