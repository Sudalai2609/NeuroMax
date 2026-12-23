import type {InputKind,ModuleId,SessionMeta,SessionRecord,TrialRecord} from '../types';
import {getPrefs,type Prefs} from './prefs';
export const CONFIG_V=1;
type K=keyof Prefs;
/** Cosmetic (never splits a baseline): skin, corners, background pattern, high contrast, reduced motion, key hints, queue.
 * Measurement-affecting: listed per module, so a change only splits the tasks it can affect. */
const ALL:K[]=['pauseMs','scale','distractionFree'],CHOICE:K[]=[...ALL,'keys','mirror'],SIG:K[]=['signal','taskSignal'];
export const MEASURED:Record<ModuleId,K[]>={nback:[...CHOICE,...SIG,'letterSet','voice','rate'],stroop:[...CHOICE,'palette','colourBlind','lineTags'],
 gonogo:[...ALL,...SIG,'keys','audioCues'],logic:ALL,rotation:[...CHOICE,...SIG],raven:[...CHOICE,...SIG]};
const MODS=Object.keys(MEASURED) as ModuleId[];
const stable=(v:unknown):string=>v&&typeof v==='object'?`{${Object.keys(v).sort().map(k=>`${k}:${stable((v as Record<string,unknown>)[k])}`).join()}}`:JSON.stringify(v);
/** FNV-1a */
export const hash=(v:unknown)=>{let h=0x811c9dc5;for(const c of stable(v))h=Math.imul(h^c.charCodeAt(0),0x01000193);return `v${CONFIG_V}:${(h>>>0).toString(16).padStart(8,'0')}`;};
/** Only this scope's bindings, and only real overrides, so remapping one task leaves the others alone. */
const val=(p:Prefs,k:K,m:ModuleId)=>{if(k!=='keys')return p[k];const s=m==='rotation'||m==='raven'?'choice.':m+'.';return Object.fromEntries(Object.entries(p.keys).filter(([a])=>a.startsWith(s)));};
export const moduleHash=(m:ModuleId,p:Prefs)=>hash(MEASURED[m].map(k=>[k,val(p,k,m)]));
export function configStamp(p:Prefs=getPrefs()):SessionMeta{
 const modules=Object.fromEntries(MODS.map(m=>[m,moduleHash(m,p)]));
 return{v:CONFIG_V,skin:p.skin,themeHash:hash([p.skin,p.palette,p.signal,p.taskSignal,p.corners,p.pattern,p.highContrast]),config:hash(modules),modules};}
/** A resumed session whose settings changed is marked mixed. */
export function mergeStamp(a:SessionMeta,b:SessionMeta):SessionMeta{
 return{...a,config:a.config===b.config?a.config:'mixed',themeHash:a.themeHash===b.themeHash?a.themeHash:'mixed',modules:Object.fromEntries(MODS.map(m=>[m,a.modules[m]===b.modules[m]?a.modules[m]!:'mixed']))};}
export function observed(trials:TrialRecord[]):Pick<SessionMeta,'modality'|'pattern'>{
 const one=<T extends string>(a:T[])=>{const s=[...new Set(a)];return s.length>1?'mixed' as const:s[0]??null;};
 const kind=(k?:InputKind)=>k==='keyboard'||k==='touch'?k:k==='mouse'||k==='pen'?'pointer' as const:null;
 const t=trials.filter(x=>x.error!=='warmup');
 return{modality:one(t.flatMap(x=>kind(x.input)??[]))??'none',pattern:one(t.flatMap((x):('fresh'|'seen')[]=>{const s=(x.stimulus as {structure?:string}|null)?.structure;return s==='fresh'||s==='seen'?[s]:[];}))};}
/** Records from before stamping are treated as default settings. */
export const hashOf=(s:SessionRecord,m:ModuleId)=>s.meta?.modules[m]??moduleHash(m,DEFAULTS);
const DEFAULTS:Prefs={showKeyMapping:true,colourBlind:false,highContrast:false,skin:'sapphire',palette:'Default',signal:'Classic',taskSignal:{},corners:'hex',pattern:true,lineTags:false,reducedMotion:false,letterSet:'Classic',voice:'',rate:1.2,audioCues:false,keys:{},mirror:false,pauseMs:0,scale:1,distractionFree:false,queue:[]};
/** Drops results recorded under other settings from comparisons. Stored sessions are untouched. */
export const comparable=(ss:SessionRecord[],ref?:SessionRecord):SessionRecord[]=>{const now=ref?null:getPrefs();
 return ss.map(s=>({...s,results:s.results.filter(r=>hashOf(s,r.moduleId)===(ref?hashOf(ref,r.moduleId):moduleHash(r.moduleId,now!)))}));};
