import {SANDBOX,SEED} from './sandbox';
import {allSessions,trialsFor} from '../storage/db';
import {NAMES} from '../modules/registry';
import type {ModuleId} from '../types';
const $=(s:string)=>document.querySelector<HTMLElement>(s);
const need=()=>{if(!SANDBOX)throw new Error('Read-only: open with ?aitest=1');};
const buttons=()=>[...document.querySelectorAll<HTMLButtonElement>('[data-testid=runner] button:not([data-testid=end-session])')];
const idOf=(b:HTMLButtonElement)=>b.dataset.testid??b.textContent?.trim()??'';
const HELP:Record<ModuleId,string>={nback:'Say whether position (visual), letter (audio), both or neither matches N trials back.',stroop:'Follow the shown rule: match ink color or word meaning.',logic:'Use the clues to mark each grid, then press Next puzzle.',gonogo:'Press on go stimuli; withhold on no-go.',rotation:'Choose the option that is the target rotated, not mirrored.',raven:'Choose the tile that completes the matrix.'};
const api={
 version:'0.1.0',
 getCapabilities:()=>({sandbox:SANDBOX,seed:SANDBOX?SEED:null,modules:NAMES}),
 getState(){const r=$('[data-testid=runner]'),t=$('[data-testid=runner]');return{
  sandbox:SANDBOX,active:!!r,module:r?.dataset.module??null,mode:r?.dataset.mode??null,
  level:r?Number(r.dataset.level):null,progress:r?Number(r.dataset.progress):null,
  text:t?.innerText??'',instructions:r?HELP[r.dataset.module as ModuleId]:null,feedback:[...(t?.querySelectorAll<HTMLElement>('p.live')??[])].map(e=>e.innerText),status:!r?'idle':buttons().some(b=>!b.disabled)?'awaiting-response':'waiting',stimuli:[...(t?.querySelectorAll<HTMLElement>('[aria-label],[data-stimulus],[role=status]')??[])].filter(e=>e.tagName!=='BUTTON').map(e=>e.dataset.stimulus??e.getAttribute('aria-label')??e.textContent),
  responses:buttons().map(b=>({id:idOf(b),label:b.getAttribute('aria-label')??b.textContent,disabled:b.disabled}))};},
 startSession(module:ModuleId,{minutes=1,mode='practice'}={}){need();
  if(!(module in NAMES))throw new Error('Unknown module');
  if($('[data-testid=runner]'))throw new Error('Session already active');
  dispatchEvent(new CustomEvent('coglab-run',{detail:{mode,slots:[module],slotMs:minutes*60000}}));},
 /** Presses the real control, so the task engine validates and scores it. */
 submit(id:string){need();const b=buttons().find(x=>idOf(x)===id&&!x.disabled);
  if(!b)return{accepted:false,error:'No such enabled response'};
  b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b.click();   // click has detail 0
  return{accepted:true};},
 endSession(){need();dispatchEvent(new Event('coglab-end'));},
 async getReport(){need();if($('[data-testid=runner]'))throw new Error('End the session first');const sessions=await allSessions();return{sandbox:true,seed:SEED,sessions,trials:(await Promise.all(sessions.map(s=>trialsFor(s.id)))).flat()};},
 async reset(){need();if($('[data-testid=runner]'))throw new Error('End the session first');
  Object.keys(localStorage).filter(k=>k.startsWith('sandbox:')).forEach(k=>delete localStorage[k]);
  await new Promise((ok,no)=>{const r=indexedDB.deleteDatabase('cognitive-lab-sandbox');r.onsuccess=ok;r.onerror=no;});location.reload();}
};
if(typeof window!=='undefined')(window as any).CognitiveLab=Object.freeze(api);
