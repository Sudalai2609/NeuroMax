import {useState,type ReactNode} from 'react';
import {applyContrast,getPrefs,setPrefs,type Prefs} from '../storage/prefs';
import {PALETTES,SIGNALS,SKINS,TASKS,paletteOf,skinOf} from '../storage/themes';
export function Looks(){
 const [p,set]=useState(getPrefs),[scope,setScope]=useState('');
 const save=(n:Partial<Prefs>)=>{setPrefs(n);applyContrast();set(x=>({...x,...n}));};
 const chip=(key:string,on:boolean,click:()=>void,label:ReactNode)=><button key={key} className={`chip-btn ${on?'chip-btn-on':''}`} aria-pressed={on} onClick={click}>{label}</button>;
 const dots=(c:string[])=><span className="inline-flex gap-1 ml-2 align-middle">{c.map(x=><i key={x} className="w-2.5 h-2.5 rounded-full" style={{background:x}}/>)}</span>;
 const group=(title:string,body:ReactNode)=><fieldset className="card p-4"><legend className="sr-only">{title}</legend><div className="text-sm mb-2">{title}</div><div className="flex flex-wrap gap-2">{body}</div></fieldset>;
 const sig=scope?p.taskSignal[scope]:p.signal;
 return(<div className="space-y-3">
  {group('Theme',Object.entries(SKINS).map(([id,[name,a,a2]])=><button key={id} className="flex flex-col items-center gap-1 text-xs w-20" aria-pressed={p.skin===id} onClick={()=>save({skin:id})}><span className="hexmark" style={{background:`linear-gradient(160deg,#fff,${a} 40%,${a2})`,transform:skinOf(p.skin)[0]===name?'scale(1.2)':undefined}}/><span className={p.skin===id?'text-fg':'text-muted'}>{name}</span></button>))}
  {group('Stroop colours',Object.keys(PALETTES).map(n=>chip(n,p.palette===n,()=>save({palette:n}),<>{n}{dots(paletteOf(n))}</>)))}
  {group('Task signal colour',<>
   <div className="flex flex-wrap gap-2 w-full">{[['','All tasks'],...TASKS].map(([id,n])=>chip(id!,scope===id,()=>setScope(id!),n))}</div>
   {Object.entries(SIGNALS).map(([n,c])=>chip(n,sig===n,()=>save(scope?{taskSignal:{...p.taskSignal,[scope]:n}}:{signal:n,taskSignal:{}}),<>{n}{c&&dots([c])}</>))}</>)}
  {group('Corners',[['hex','Hexagon'],['round','Rounded']].map(([v,n])=>chip(v!,p.corners===v,()=>save({corners:v}),n)))}
  {group('Background',[true,false].map(v=>chip(String(v),p.pattern===v,()=>save({pattern:v}),v?'Patterned':'Plain')))}
 </div>);}
