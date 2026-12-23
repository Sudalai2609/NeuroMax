import type {DifficultyProfile,ModuleId,ModuleResult,SessionRecord,TrialRecord,LevelChange} from '../types';
import {median} from '../engines/timing';import {moduleMetrics} from '../engines/metrics';import {ROTATION} from '../engines/scheduler';
export const START_LEVEL:Record<ModuleId,number>={nback:2,stroop:1,logic:1,gonogo:1,rotation:1,raven:1};
/** Invalid trials (interrupted, anticipatory, backgrounded) are excluded from accuracy and RT, never counted as errors. */
export function resultFrom(moduleId:ModuleId,trials:TrialRecord[],changes:LevelChange[],start:number):ModuleResult{
 trials=trials.filter(t=>t.error!=='warmup');
 const v=trials.filter(t=>t.valid),sc=v.filter(t=>t.isCorrect!==null);
 return{moduleId,trials:trials.length,validTrials:v.length,accuracy:sc.length?sc.filter(t=>t.isCorrect).length/sc.length:null,
  medianRt:median(v.filter(t=>t.error!=='commission').map(t=>t.rtMs).filter((x):x is number=>x!==null)),levelChanges:changes,peakLevel:Math.max(start,...trials.map(t=>t.level)),extra:{...moduleMetrics(moduleId,trials),...(trials.some(t=>(t.stimulus as {colourBlind?:boolean}|null)?.colourBlind)?{colourBlind:1}:{})}};}
export type ModStat={last:ModuleResult|null;recentAcc:number|null;n:number};
export function dashboardStats(sessions:SessionRecord[]){
 const sorted=[...sessions].sort((a,b)=>a.startedAt<b.startedAt?1:-1);
 const today=sorted.some(s=>s.mode==='daily'&&s.completed&&new Date(s.startedAt).toDateString()===new Date().toDateString());
 const perModule=Object.fromEntries(ROTATION.map(m=>{
  const rs=sorted.filter(s=>s.mode!=='assessment').flatMap(s=>s.results.filter(r=>r.moduleId===m&&r.validTrials>0));
  const a=rs.slice(0,5).map(r=>r.accuracy).filter((x):x is number=>x!==null);
  return[m,{last:rs[0]??null,recentAcc:a.length?a.reduce((x,y)=>x+y,0)/a.length:null,n:a.length}];})) as Record<ModuleId,ModStat>;
 return{today,totalMs:sessions.reduce((a,s)=>a+s.activeMs,0),perModule};}
/** Fixed parameters used by Assessment mode (never adapted, never written to profiles).
 * nback N=2 | stroop L3 (2000 ms window, word flankers) | logic L2 (4x3) | gonogo L3 (900 ms) | rotation L3 | raven L2 */
export const ASSESSMENT_LEVEL:Record<ModuleId,number>={nback:2,stroop:3,logic:2,gonogo:3,rotation:3,raven:2};
export function updateProfile(prev:Partial<DifficultyProfile>|undefined,r:ModuleResult,sessionId:string,at:string,start:number):DifficultyProfile{
 const last=r.levelChanges[r.levelChanges.length-1],level=last?last.to:(prev?.level??start);
 const done=r.levelChanges.filter(c=>c.to>c.from).map(c=>c.from);
 return{moduleId:r.moduleId,level,peak:Math.max(prev?.peak??prev?.level??start,r.peakLevel,level),highestCompleted:Math.max(prev?.highestCompleted??0,...done),
  adjustments:[...(prev?.adjustments??[]),...r.levelChanges.map(c=>({...c,sessionId,at}))].slice(-200)};}
