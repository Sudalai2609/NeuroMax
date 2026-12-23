import type {DifficultyProfile,LevelChange,ModuleId,SessionRecord,TrialRecord} from '../types';
import {clearActive,putProfile,putSession,trialsFor} from './db';
import {ASSESSMENT_LEVEL,resultFrom,START_LEVEL,updateProfile} from './stats';
import {observed} from './config';
import {deviceInfo} from '../engines/timing';
export async function saveSession(o:Omit<SessionRecord,'results'|'device'>,trials:TrialRecord[],changes:Record<string,LevelChange[]>,profiles:Record<string,DifficultyProfile>){
 const adaptive=o.mode!=='assessment';
 const base=(m:ModuleId)=>adaptive?(profiles[m]?.level??START_LEVEL[m]):ASSESSMENT_LEVEL[m];
 const rec:SessionRecord={...o,...(o.meta?{meta:{...o.meta,...observed(trials)}}:{}),results:[...new Set(o.slots)].map(m=>resultFrom(m,trials.filter(t=>t.moduleId===m),changes[m]??[],base(m))),device:deviceInfo()};
 let saved=true;
 try{await putSession(rec);
  if(adaptive)for(const r of rec.results)if(r.validTrials>0)await putProfile(updateProfile(profiles[r.moduleId],r,o.id,new Date().toISOString(),START_LEVEL[r.moduleId]));
  await clearActive();}catch{saved=false;}
 return{rec,saved};}
/** Keeps an unfinished session (as ended early) before a new one replaces it. */
export async function salvage(a:any,profiles:Record<string,DifficultyProfile>){
 await saveSession({id:a.sid,mode:a.mode,startedAt:a.startedAt,slots:a.slots,slotMs:a.slotMs,plan:a.plan,meta:a.meta,activeMs:a.activeMs,completed:false,interruptions:a.interruptions??[]},await trialsFor(a.sid),a.changes??{},profiles);}
