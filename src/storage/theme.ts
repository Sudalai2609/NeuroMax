// Theme = preference only. Never read or write session/trial records here.
export const CHROME={bg:'#0F172A',surface:'#1E293B',elevated:'#273449',line:'#334155',fg:'#F8FAFC',muted:'#94A3B8',accent:'#38BDF8'};
export const STIM={ink1:'#EF4444',ink2:'#3B82F6',ink3:'#22C55E',ink4:'#EAB308',go:'#34D399',cell:'#38BDF8',shape:'#38BDF8',stroke:'#F8FAFC',raven:'#FBBF24'};
export type CK=keyof typeof CHROME;export type SK=keyof typeof STIM;
export const TASKS=['nback','stroop','logic','gonogo','rotation','raven'] as const;
export interface Theme{v:1;chrome?:Partial<Record<CK,string>>;stim?:Partial<Record<SK,string>>;tasks?:Partial<Record<typeof TASKS[number],Partial<Record<SK,string>>>>;names?:string[];borders?:boolean}
export const NAMES=['red','blue','green','yellow'];
export const BORDERS=['solid','dashed','dotted','double'] as const;
export const PRESETS:Record<string,string[]>={Default:['#EF4444','#3B82F6','#22C55E','#EAB308'],'Okabe-Ito':['#D55E00','#0072B2','#009E73','#F0E442'],
 Deuteranopia:['#D55E00','#3B82F6','#2DD4BF','#F0E442'],Tritanopia:['#E5383B','#4361EE','#2BA84A','#FFE066']};
const SKIN_BG:Record<string,string[]>={sapphire:['#0F172A','#1E293B'],gold:['#0A0908','#201B14'],emerald:['#041613','#0C2E28'],amethyst:['#150C26','#2C1C48'],ruby:['#1C0910','#3A1521'],chrome:['#0C0E12','#2A303A']};
const HEXRE=/^#[0-9a-f]{6}$/i;
const rgb=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const luminance=(h:string)=>{const[r,g,b]=rgb(h).map(v=>{const c=v/255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;});return 0.2126*r!+0.7152*g!+0.0722*b!;};
export const contrast=(a:string,b:string)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
export const onColor=(h:string)=>contrast(h,'#000000')>=contrast(h,'#FFFFFF')?'#000000':'#FFFFFF';
const isObj=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x);
const colours=(x:unknown,keys:object)=>isObj(x)&&Object.entries(x).every(([k,v])=>Object.prototype.hasOwnProperty.call(keys,k)&&typeof v==='string'&&HEXRE.test(v));
export function validTheme(x:unknown):x is Theme{
 if(!isObj(x)||x.v!==1||!Object.keys(x).every(k=>['v','chrome','stim','tasks','names','borders'].includes(k)))return false;
 if(x.chrome!==undefined&&!colours(x.chrome,CHROME))return false;
 if(x.stim!==undefined&&!colours(x.stim,STIM))return false;
 if(x.tasks!==undefined&&!(isObj(x.tasks)&&Object.entries(x.tasks).every(([k,v])=>(TASKS as readonly string[]).includes(k)&&colours(v,STIM))))return false;
 if(x.borders!==undefined&&typeof x.borders!=='boolean')return false;
 const n=x.names;
 return n===undefined||(Array.isArray(n)&&n.length===4&&n.every(s=>typeof s==='string'&&/^[\p{L}-]{1,10}$/u.test(s))&&new Set(n.map(s=>(s as string).toLowerCase())).size===4);}
export const toHash=(t:Theme)=>'CL1.'+btoa(encodeURIComponent(JSON.stringify(t)));
/** Accepts theme JSON or a CL1 hash string; null if invalid. */
export function parseTheme(s:string):Theme|null{try{const q=s.trim();if(q.length>20000)return null;
 const x:unknown=JSON.parse(q.startsWith('CL1.')?decodeURIComponent(atob(q.slice(4))):q);return validTheme(x)?x:null;}catch{return null;}}
/** Warnings only: colours are never altered. */
export function themeWarnings(t:Theme,skin='sapphire'):string[]{
 const w:string[]=[],c={...CHROME,...t.chrome},[bg,surf]=t.chrome?[c.bg,c.surface]:SKIN_BG[skin]??SKIN_BG.sapphire!;
 const need=(label:string,a:string,b:string,min:number)=>{const r=contrast(a,b);if(r<min)w.push(`${label}: ${r.toFixed(2)}:1 (needs ${min}:1)`);};
 if(t.chrome){for(const k of ['bg','surface','elevated'] as const){need(`text on ${k}`,c.fg,c[k],4.5);need(`muted on ${k}`,c.muted,c[k],4.5);need(`accent on ${k}`,c.accent,c[k],3);}}
 for(const task of [null,...TASKS]){if(task&&!t.tasks?.[task])continue;
  const s={...STIM,...t.stim,...(task?t.tasks![task]:{})},p=task?`${task}: `:'';
  for(const k of Object.keys(STIM) as SK[]){if(k==='stroke')continue;need(`${p}${k} on background`,s[k],bg!,3);need(`${p}${k} on surface`,s[k],surf!,3);}
  need(`${p}stroke on surface`,s.stroke,surf!,3);
  const inks=[s.ink1,s.ink2,s.ink3,s.ink4];
  inks.forEach((a,i)=>inks.slice(i+1).forEach((b,j)=>{const names=`${p}ink${i+1}/ink${i+j+2}`;
   if(Math.hypot(...rgb(a).map((v,n)=>v-rgb(b)[n]!))<80)w.push(`${names}: nearly indistinguishable`);
   else if(contrast(a,b)<1.2)w.push(`${names}: similar luminance`);}));}
 return w;}
const decl=(o:Partial<Record<SK,string>>)=>Object.entries(o).map(([k,v])=>`--stim-${k}:${v}`).join(';');
export function applyTheme(raw:unknown,hc:boolean){
 const el=document.documentElement,t:Theme=validTheme(raw)?raw:{v:1},chrome=!hc&&t.chrome?{...CHROME,...t.chrome}:null;
 el.classList.toggle('ct',!!chrome);
 for(const k of Object.keys(CHROME) as CK[]){const name=k==='accent'?['--accent','--accent2']:[`--${k}`];
  for(const n of name){if(chrome)el.style.setProperty(n,['bg','surface','accent'].includes(k)?rgb(chrome[k]).join(' '):chrome[k]);else el.style.removeProperty(n);}}
 let s=document.getElementById('theme-stim');if(!s){s=document.createElement('style');s.id='theme-stim';document.head.appendChild(s);}
 s.textContent=`:root{${decl(t.stim??{})}}`+Object.entries(t.tasks??{}).map(([k,v])=>`[data-task="${k}"]{${decl(v)}}`).join('');}
