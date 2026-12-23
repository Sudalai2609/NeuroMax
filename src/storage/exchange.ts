import type {SessionRecord,TrialRecord} from '../types';
export const SCHEMA_VERSION=1;
export interface Backup{app:'cognitive-lab';version:number;exportedAt:string;sessions:SessionRecord[];trials:TrialRecord[];profiles:Record<string,unknown>[];prefs:unknown}
export const buildBackup=(sessions:SessionRecord[],trials:TrialRecord[],profiles:Record<string,unknown>[],prefs:unknown):Backup=>
 ({app:'cognitive-lab',version:SCHEMA_VERSION,exportedAt:new Date().toISOString(),sessions,trials,profiles,prefs});
const MODS=['nback','stroop','logic','gonogo','rotation','raven'],MODES=['daily','focused','assessment','custom'];
const validMeta=(x:unknown)=>isObj(x)&&num(x.v)&&typeof x.skin==='string'&&typeof x.themeHash==='string'&&typeof x.config==='string'&&isObj(x.modules)&&Object.values(x.modules).every(h=>typeof h==='string');
const validStep=(x:unknown)=>isObj(x)&&MODS.includes(x.m as string)&&num(x.min)&&num(x.warm);
const isObj=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x);
const num=(x:unknown)=>typeof x==='number'&&Number.isFinite(x),numOrNull=(x:unknown)=>x===null||num(x);
const validResult=(x:unknown)=>isObj(x)&&MODS.includes(x.moduleId as string)&&numOrNull(x.accuracy)&&numOrNull(x.medianRt)&&num(x.trials)&&num(x.validTrials)&&Array.isArray(x.levelChanges)&&num(x.peakLevel);
export const validSession=(x:unknown):x is SessionRecord=>isObj(x)&&typeof x.id==='string'&&x.id.length>0&&MODES.includes(x.mode as string)&&typeof x.startedAt==='string'&&!Number.isNaN(Date.parse(x.startedAt))
 &&Array.isArray(x.slots)&&x.slots.every((s:unknown)=>MODS.includes(s as string))&&num(x.slotMs)&&num(x.activeMs)&&typeof x.completed==='boolean'&&Array.isArray(x.interruptions)&&Array.isArray(x.results)&&x.results.every(validResult)&&(x.meta===undefined||validMeta(x.meta))&&(x.plan===undefined||Array.isArray(x.plan)&&x.plan.every(validStep));
export const validTrial=(x:unknown):x is TrialRecord=>isObj(x)&&typeof x.sessionId==='string'&&MODS.includes(x.moduleId as string)&&num(x.trial)&&num(x.level)&&typeof x.valid==='boolean'
 &&(x.isCorrect===null||typeof x.isCorrect==='boolean')&&numOrNull(x.rtMs)&&numOrNull(x.responseMs)&&num(x.onsetMs)&&typeof x.error==='string';
const validProfile=(x:unknown):x is Record<string,unknown>=>isObj(x)&&MODS.includes(x.moduleId as string)&&num(x.level);
export interface ImportPlan{sessions:SessionRecord[];trials:TrialRecord[];profiles:Record<string,unknown>[];duplicates:number;invalidSessions:number;invalidTrials:number;skippedProfiles:number;prefs:Record<string,unknown>|null}
/** Validates a backup and decides what may be added. Existing sessions/profiles are never replaced; invalid records are rejected individually. */
export function planImport(raw:unknown,existingSessionIds:Set<string>,existingProfileModules:Set<string>):ImportPlan|{error:string}{
 if(!isObj(raw)||raw.app!=='cognitive-lab')return{error:'This file is not a Cognitive Lab backup.'};
 if(raw.version!==SCHEMA_VERSION)return{error:`Unsupported backup version: ${String(raw.version)}.`};
 if(!Array.isArray(raw.sessions)||!Array.isArray(raw.trials))return{error:'The backup is missing its sessions or trials list.'};
 const seen=new Set<string>(),sessions:SessionRecord[]=[],trials:TrialRecord[]=[],profiles:Record<string,unknown>[]=[];let duplicates=0,invalidSessions=0,invalidTrials=0,skippedProfiles=0;
 for(const s of raw.sessions){if(!validSession(s)){invalidSessions++;continue;}if(existingSessionIds.has(s.id)||seen.has(s.id)){duplicates++;continue;}seen.add(s.id);sessions.push(s);}
 for(const t of raw.trials){if(!validTrial(t)){invalidTrials++;continue;}if(seen.has(t.sessionId))trials.push(t);}
 const pm=new Set<string>();
 for(const p of Array.isArray(raw.profiles)?raw.profiles:[]){if(!validProfile(p))continue;const m=p.moduleId as string;if(existingProfileModules.has(m)||pm.has(m)){skippedProfiles++;continue;}pm.add(m);profiles.push(p);}
 return{sessions,trials,profiles,duplicates,invalidSessions,invalidTrials,skippedProfiles,prefs:isObj(raw.prefs)?raw.prefs:null};}
const esc=(v:unknown)=>{const s=v===null||v===undefined?'':typeof v==='object'?JSON.stringify(v):String(v);return /[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;};
const META=['skin','themeHash','inputModality','pattern','configHash','configVersion'];
const meta=(s?:SessionRecord,config=s?.meta?.config)=>{const m=s?.meta;return[m?.skin,m?.themeHash,m?.modality,m?.pattern,config,m?.v];};
const toCsv=(head:string[],rows:unknown[][])=>[head,...rows].map(r=>r.map(esc).join(',')).join('\r\n')+'\r\n';
export const trialsCsv=(ts:TrialRecord[],ss:SessionRecord[]=[])=>{const by=new Map(ss.map(s=>[s.id,s]));return toCsv(['sessionId','moduleId','trial','level','valid','error','isCorrect','rtMs','onsetMs','responseMs','input','correct','response','stimulus',...META],
 ts.map(t=>[t.sessionId,t.moduleId,t.trial,t.level,t.valid,t.error,t.isCorrect,t.rtMs,t.onsetMs,t.responseMs,t.input,t.correct,t.response,t.stimulus,...meta(by.get(t.sessionId),by.get(t.sessionId)?.meta?.modules[t.moduleId])]));};
export const sessionsCsv=(ss:SessionRecord[])=>toCsv(['id','mode','startedAt','completed','activeMs','slotMs','modules','interruptions','alertness','note','plan',...META],
 ss.map(s=>[s.id,s.mode,s.startedAt,s.completed,Math.round(s.activeMs),s.slotMs,[...new Set(s.slots)].join(' '),s.interruptions.length,s.feedback?.alertness,s.feedback?.note,s.plan,...meta(s)]));
export function modulesCsv(ss:SessionRecord[]){const keys=[...new Set(ss.flatMap(s=>s.results.flatMap(r=>Object.keys(r.extra??{}))))].sort();
 return toCsv(['sessionId','mode','startedAt','moduleId','accuracy','medianRt','trials','validTrials','peakLevel','levelChanges',...keys],
  ss.flatMap(s=>s.results.map(r=>[s.id,s.mode,s.startedAt,r.moduleId,r.accuracy,r.medianRt,r.trials,r.validTrials,r.peakLevel,r.levelChanges.length,...keys.map(k=>r.extra?.[k]??null)])));}
