import {useState} from 'react';
import {allProfiles,allSessions,allTrials,bulkImport,wipeAll} from '../storage/db';
import {buildBackup,modulesCsv,planImport,sessionsCsv,trialsCsv,type ImportPlan} from '../storage/exchange';import {getPrefs,setPrefs,markBackup} from '../storage/prefs';
const day=()=>new Date().toISOString().slice(0,10);
function download(name:string,text:string,mime:string){const u=URL.createObjectURL(new Blob([text],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);}
const btn='btn';
export function Data({onChanged}:{onChanged:()=>void}){
 const [msg,setMsg]=useState(''),[plan,setPlan]=useState<ImportPlan|null>(null),[confirm,setConfirm]=useState('');
 const run=async(f:()=>Promise<void>)=>{try{await f();}catch(e){setMsg(`Failed: ${e instanceof Error?e.message:String(e)}`);}};
 const exportJson=()=>run(async()=>{const [s,t,p]=await Promise.all([allSessions(),allTrials(),allProfiles()]);
  download(`cognitive-lab-backup-${day()}.json`,JSON.stringify(buildBackup(s,t,p,getPrefs())),'application/json');markBackup();setMsg(`Exported ${s.length} sessions and ${t.length} trials.`);});
 const share=()=>run(async()=>{const [s,t,p]=await Promise.all([allSessions(),allTrials(),allProfiles()]);
  const file=new File([JSON.stringify(buildBackup(s,t,p,getPrefs()))],`cognitive-lab-backup-${day()}.json.txt`,{type:'text/plain'});
  if(!navigator.canShare?.({files:[file]})){setMsg('Sharing files is not supported here. Use Full backup instead.');return;}
  try{await navigator.share({files:[file]});markBackup();setMsg('Backup shared.');}catch(e){if((e as Error).name!=='AbortError')throw e;}});
 const exportCsv=(k:'trials'|'sessions'|'modules')=>run(async()=>{const s=await allSessions();
  if(k==='trials'){const t=await allTrials();download(`cognitive-lab-trials-${day()}.csv`,trialsCsv(t),'text/csv');setMsg(`Exported ${t.length} trials.`);}
  else{download(`cognitive-lab-${k}-${day()}.csv`,k==='sessions'?sessionsCsv(s):modulesCsv(s),'text/csv');setMsg(`Exported ${s.length} sessions.`);}});
 const pick=(f:File|undefined)=>run(async()=>{if(!f)return;setPlan(null);let raw:unknown;
  try{raw=JSON.parse(await f.text());}catch{setMsg('That file is not valid JSON.');return;}
  const [s,p]=await Promise.all([allSessions(),allProfiles()]),r=planImport(raw,new Set(s.map((x:{id:string})=>x.id)),new Set(p.map((x:{moduleId:string})=>x.moduleId)));
  if('error' in r){setMsg(r.error);return;}setPlan(r);setMsg('');});
 const apply=()=>run(async()=>{if(!plan)return;await bulkImport(plan.sessions,plan.trials,plan.profiles as {moduleId:string}[]);
  if(plan.prefs&&localStorage.getItem('coglab.prefs')===null)setPrefs(plan.prefs as {showKeyMapping?:boolean});
  setMsg(`Imported ${plan.sessions.length} sessions and ${plan.trials.length} trials.`);setPlan(null);onChanged();});
 const reset=()=>run(async()=>{await wipeAll();try{localStorage.removeItem('coglab.prefs');localStorage.removeItem('coglab.lastBackup');localStorage.removeItem('coglab.seen');}catch{/* ignore */}setConfirm('');setPlan(null);setMsg('All local data was permanently deleted.');onChanged();});
 return(<div className="max-w-xl space-y-4"><h2 className="font-semibold">Data</h2>
  <p className="text-xs text-muted">Everything is stored only in this browser (IndexedDB). Nothing is sent anywhere. Export regularly: clearing browser data or uninstalling deletes it.</p>
  <section className="card p-3 space-y-2"><div className="text-xs text-muted">Export</div>
   <div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>void exportJson()}>Full backup (JSON)</button><button className={btn} onClick={()=>void share()}>Share backup</button>
    <button className={btn} onClick={()=>void exportCsv('trials')}>Trials (CSV)</button><button className={btn} onClick={()=>void exportCsv('sessions')}>Sessions (CSV)</button><button className={btn} onClick={()=>void exportCsv('modules')}>Module summaries (CSV)</button></div></section>
  <section className="card p-3 space-y-2"><div className="text-xs text-muted">Import a JSON backup (adds only; never overwrites existing records)</div>
   <input type="file" accept="application/json,.json,.txt" className="text-sm" onChange={e=>{const f=e.target.files?.[0];e.target.value='';void pick(f);}}/>
   {plan&&<div className="text-sm space-y-1"><div className="num">New: {plan.sessions.length} sessions, {plan.trials.length} trials{plan.profiles.length?`, ${plan.profiles.length} difficulty profiles`:''}</div>
    <div className="text-xs text-muted num">Skipped: {plan.duplicates} duplicate sessions · rejected as invalid: {plan.invalidSessions} sessions, {plan.invalidTrials} trials · existing profiles kept: {plan.skippedProfiles}</div>
    <button className={btn} disabled={plan.sessions.length===0&&plan.profiles.length===0} onClick={()=>void apply()}>Import these records</button></div>}</section>
  <section className="card p-3 space-y-2"><div className="text-xs text-muted">Permanent reset</div>
   <p className="text-xs text-muted">Deletes all sessions, trials, difficulty profiles and preferences on this device. This cannot be undone. Type DELETE to enable the button.</p>
   <input className="field" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="DELETE"/>
   <div><button className={`${btn} text-err`} disabled={confirm!=='DELETE'} onClick={()=>void reset()}>Delete all data</button></div></section>
  {msg&&<p className="text-sm num" role="status">{msg}</p>}</div>);}
