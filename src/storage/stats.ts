import type {ModuleId,ModuleResult,SessionRecord,TrialRecord,LevelChange} from '../types';
import {median} from '../engines/timing';import {ROTATION} from '../engines/scheduler';
export const START_LEVEL:Record<ModuleId,number>={nback:2,stroop:1,logic:1,gonogo:1,rotation:1,raven:1};
/** Invalid trials (interrupted, anticipatory, backgrounded) are excluded from accuracy and RT, never counted as errors. */
export function resultFrom(moduleId:ModuleId,trials:TrialRecord[],changes:LevelChange[],start:number):ModuleResult{
 const v=trials.filter(t=>t.valid),sc=v.filter(t=>t.isCorrect!==null);
 return{moduleId,trials:trials.length,validTrials:v.length,accuracy:sc.length?sc.filter(t=>t.isCorrect).length/sc.length:null,
  medianRt:median(v.map(t=>t.rtMs).filter((x):x is number=>x!==null)),levelChanges:changes,peakLevel:Math.max(start,...trials.map(t=>t.level))};}
export type ModStat={last:ModuleResult|null;recentAcc:number|null;n:number};
export function dashboardStats(sessions:SessionRecord[]){
 const sorted=[...sessions].sort((a,b)=>a.startedAt<b.startedAt?1:-1);
 const today=sorted.some(s=>s.mode==='daily'&&s.completed&&new Date(s.startedAt).toDateString()===new Date().toDateString());
 const perModule=Object.fromEntries(ROTATION.map(m=>{
  const rs=sorted.filter(s=>s.mode!=='assessment').flatMap(s=>s.results.filter(r=>r.moduleId===m&&r.validTrials>0));
  const a=rs.slice(0,5).map(r=>r.accuracy).filter((x):x is number=>x!==null);
  return[m,{last:rs[0]??null,recentAcc:a.length?a.reduce((x,y)=>x+y,0)/a.length:null,n:a.length}];})) as Record<ModuleId,ModStat>;
 return{today,totalMs:sessions.reduce((a,s)=>a+s.activeMs,0),perModule};}
