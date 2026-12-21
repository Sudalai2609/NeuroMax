import type {SessionRecord} from '../types';import {NAMES} from '../modules/registry';import {mmss,msf,pct} from '../utilities/format';
export function Summary({s,onClose}:{s:SessionRecord;onClose:()=>void}){
 return(<div className="max-w-xl"><h2 className="font-semibold">Session summary</h2>
  <p className="text-xs text-muted num mb-3">{s.mode} · {s.completed?'completed':'ended early'} · active time {mmss(s.activeMs)} · interruptions {s.interruptions.length}</p>
  <table className="w-full text-sm"><thead className="text-muted text-xs text-left"><tr><th>Module</th><th>Accuracy</th><th>Median RT</th><th>Valid/total</th><th>Level Δ</th></tr></thead>
   <tbody className="num">{s.results.map(r=><tr key={r.moduleId} className="border-t border-line"><td className="py-1">{NAMES[r.moduleId]}</td><td>{pct(r.accuracy)}</td><td>{msf(r.medianRt)}</td><td>{r.validTrials}/{r.trials}</td><td>{r.levelChanges.length}</td></tr>)}</tbody></table>
  <p className="text-xs text-muted mt-3">Full comparison with the rolling 7-day average arrives with Stage 5.</p>
  <button className="mt-4 min-h-12 px-4 rounded border border-line" onClick={onClose}>Close</button></div>);}
