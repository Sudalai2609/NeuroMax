import type {ModuleId,SessionRecord} from '../types';
import {enough,groupOf} from './series';import {median} from './insights';import {ROTATION} from '../engines/scheduler';
export interface Trait{m:ModuleId;n:number;level:number|null;accuracy:number|null;rt:number|null;shift:number|null}
/** Per-task profile from the last five scored training sessions. No cross-task or composite score. */
export function fingerprint(sessions:SessionRecord[]):Trait[]{
 const list=sessions.filter(s=>groupOf(s)==='training').sort((a,b)=>Date.parse(a.startedAt)-Date.parse(b.startedAt));
 return ROTATION.map(m=>{const all=list.flatMap(s=>s.results.filter(r=>r.moduleId===m&&enough(r))),last=all.slice(-5),prev=all.slice(-10,-5);
  const med=(v:(number|null)[])=>median(v.filter((x):x is number=>x!==null));
  const level=med(last.map(r=>r.peakLevel)),before=prev.length>=3?med(prev.map(r=>r.peakLevel)):null;
  const show=last.length>=3;
  return{m,n:all.length,level:show?level:null,accuracy:show?med(last.map(r=>r.accuracy)):null,rt:show?med(last.map(r=>r.medianRt)):null,shift:show&&level!==null&&before!==null?level-before:null};});}
