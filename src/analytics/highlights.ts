import type {ModuleId,SessionRecord} from '../types';
import {enough,groupOf} from './series';import {NAMES} from '../modules/registry';
export interface Highlight{tone:'good'|'note';text:string}
/** Like-for-like only: same session group, same task, same peak level, both with enough trials. */
export function highlights(s:SessionRecord,all:SessionRecord[]):Highlight[]{
 const earlier=all.filter(x=>x.id!==s.id&&groupOf(x)===groupOf(s)&&Date.parse(x.startedAt)<Date.parse(s.startedAt)).sort((a,b)=>Date.parse(b.startedAt)-Date.parse(a.startedAt));
 const good:{w:number;text:string}[]=[],watch:{w:number;text:string}[]=[],marks:string[]=[];let compared=0;
 for(const r of s.results){if(!enough(r))continue;const name=NAMES[r.moduleId as ModuleId];
  const past=earlier.flatMap(x=>x.results.filter(p=>p.moduleId===r.moduleId&&enough(p)));
  if(past.length&&r.peakLevel>Math.max(...past.map(p=>p.peakLevel)))marks.push(`${name}: level ${r.peakLevel} is a new high in this history.`);
  const p=past.find(x=>x.peakLevel===r.peakLevel);if(!p)continue;compared++;
  if(r.accuracy!==null&&p.accuracy!==null){const d=Math.round((r.accuracy-p.accuracy)*100);
   if(Math.abs(d)>=5)(d>0?good:watch).push({w:Math.abs(d),text:`${name}: accuracy ${d>0?'up':'down'} ${Math.abs(d)} points from your last session at level ${r.peakLevel}.`});}
  if(r.medianRt!==null&&p.medianRt){const d=Math.round((p.medianRt-r.medianRt)/p.medianRt*100);
   if(Math.abs(d)>=5)(d>0?good:watch).push({w:Math.abs(d),text:`${name}: median response ${Math.abs(d)}% ${d>0?'faster':'slower'} than your last session at level ${r.peakLevel}.`});}}
 const top=(l:typeof good)=>l.sort((a,b)=>b.w-a.w)[0]?.text;
 const out:Highlight[]=[...marks.slice(0,1).map(text=>({tone:'good' as const,text}))],g=top(good),w=top(watch);
 if(g)out.push({tone:'good',text:g});if(w)out.push({tone:'note',text:w});
 if(!out.length)out.push({tone:'note',text:compared?'Close to your last session at the same levels.':'No comparable earlier result at the same level yet.'});
 return out;}
