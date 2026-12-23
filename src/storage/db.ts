import type {SessionRecord,TrialRecord} from '../types';
import {SANDBOX} from '../testing/sandbox';
const NAME=SANDBOX?'cognitive-lab-sandbox':'cognitive-lab',VER=1;
const open=()=>new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open(NAME,VER);
 r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('sessions',{keyPath:'id'});const t=d.createObjectStore('trials',{autoIncrement:true});t.createIndex('session','sessionId');
  d.createObjectStore('profiles',{keyPath:'moduleId'});d.createObjectStore('active',{keyPath:'id'});};
 r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
/** One short-lived connection per call, closed when the transaction completes (so a full reset is never blocked). Resolves after commit. */
const tx=async<T>(s:string,m:IDBTransactionMode,f:(o:IDBObjectStore)=>IDBRequest<T>)=>{const d=await open();
 return new Promise<T>((res,rej)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));
  t.oncomplete=()=>{d.close();res(q.result);};t.onerror=()=>{d.close();rej(q.error??t.error);};t.onabort=()=>{d.close();rej(t.error);};});};
export const putSession=(s:SessionRecord)=>tx('sessions','readwrite',o=>o.put(s));
export const allSessions=()=>tx<any[]>('sessions','readonly',o=>o.getAll());
export const addTrial=(t:TrialRecord)=>tx('trials','readwrite',o=>o.add(t));
export const allTrials=()=>tx<TrialRecord[]>('trials','readonly',o=>o.getAll());
export const trialsFor=(id:string)=>tx<TrialRecord[]>('trials','readonly',o=>o.index('session').getAll(id));
export const putProfile=(p:{moduleId:string})=>tx('profiles','readwrite',o=>o.put(p));
export const allProfiles=()=>tx<any[]>('profiles','readonly',o=>o.getAll());
export const saveActive=(s:{id:'current'}&Record<string,unknown>)=>tx('active','readwrite',o=>o.put(s));
export const loadActive=()=>tx<any>('active','readonly',o=>o.get('current'));
export const clearActive=()=>tx('active','readwrite',o=>o.delete('current'));
/** Atomic import using add(): a duplicate key aborts the whole transaction, so existing records can never be overwritten. */
export async function bulkImport(sessions:{id:string}[],trials:TrialRecord[],profiles:{moduleId:string}[]){const d=await open();
 return new Promise<void>((res,rej)=>{const t=d.transaction(['sessions','trials','profiles'],'readwrite');
  sessions.forEach(s=>t.objectStore('sessions').add(s));trials.forEach(x=>t.objectStore('trials').add(x));profiles.forEach(p=>t.objectStore('profiles').add(p));
  t.oncomplete=()=>{d.close();res();};t.onerror=()=>{d.close();rej(t.error);};t.onabort=()=>{d.close();rej(t.error??new Error('Import aborted'));};});}
export const wipeAll=()=>new Promise<void>((res,rej)=>{const r=indexedDB.deleteDatabase(NAME);r.onsuccess=()=>res();r.onerror=()=>rej(r.error);});
