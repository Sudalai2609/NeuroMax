// Prebuilt choices only. Preferences never touch session or trial records.
/** name: [label, accent, accent2, background, surface] */
export const SKINS:Record<string,[string,string,string,string,string]>={
 sapphire:['Sapphire','#38BDF8','#818CF8','#0F172A','#1E293B'],gold:['Obsidian gold','#FBCC5C','#D97706','#0A0908','#201B14'],
 emerald:['Emerald','#34E8AA','#0D9488','#041613','#0C2E28'],amethyst:['Amethyst','#C496FF','#EC4899','#150C26','#2C1C48'],
 ruby:['Ruby','#FF7A90','#FB923C','#1C0910','#3A1521'],chrome:['Chrome','#E2ECF8','#8CA0BE','#0C0E12','#2A303A'],
 sunset:['Sunset','#FDBA74','#FB7185','#1A0E14','#331C24'],ocean:['Ocean','#67E8F9','#60A5FA','#041421','#0B2739'],
 rose:['Rose','#F9A8D4','#C084FC','#1B0B16','#35182C'],lime:['Lime','#BEF264','#4ADE80','#0B1206','#1B2710'],
 indigo:['Indigo','#A5B4FC','#A78BFA','#0B0D24','#1B1E45'],copper:['Copper','#F4A261','#E08A5B','#140D09','#2B1D15'],
 mint:['Mint','#99F6E4','#5EEAD4','#06151A','#102B31'],slate:['Slate','#CBD5E1','#94A3B8','#111418','#22272F'],
 midnight:['Midnight','#7DD3FC','#93C5FD','#000000','#111318'],coffee:['Coffee','#E7C9A9','#C9A27E','#120E0B','#272019']};
/** Stroop inks in slot order red, blue, green, yellow. Hues stay nameable so word-vs-ink interference holds. */
export const PALETTES:Record<string,string[]>={Default:['#EF4444','#3B82F6','#22C55E','#EAB308'],'Okabe-Ito':['#D55E00','#56B4E9','#009E73','#F0E442'],
 Deuteranopia:['#D55E00','#3B82F6','#2DD4BF','#F0E442'],Tritanopia:['#E5383B','#4C6EF5','#2BA84A','#FFE066'],Bright:['#FF6B6B','#4DABF7','#51CF66','#FFD43B']};
/** Go signal, N-Back cell, rotation and Raven fill. null = skin default. */
export const SIGNALS:Record<string,string|null>={Classic:null,Cyan:'#22D3EE',Lime:'#A3E635',Amber:'#FBBF24',Orange:'#FB923C',Pink:'#F472B6',Violet:'#A78BFA',White:'#F1F5F9'};
export const TASKS:[string,string][]=[['nback','N-Back'],['gonogo','Go/No-Go'],['rotation','Rotation'],['raven','Raven']];
const own=<T>(o:Record<string,T>,k:unknown,d:string):string=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)?k:d;
export const skinOf=(k:unknown)=>SKINS[own(SKINS,k,'sapphire')]!;
export const paletteOf=(k:unknown)=>PALETTES[own(PALETTES,k,'Default')]!;
const lum=(h:string)=>{const[r,g,b]=[1,3,5].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;});return 0.2126*r!+0.7152*g!+0.0722*b!;};
export const contrast=(a:string,b:string)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
export const onColor=(h:string)=>contrast(h,'#000000')>=contrast(h,'#FFFFFF')?'#000000':'#FFFFFF';
const triplet=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(' ');
const vars=(k:string)=>{const c=SIGNALS[k];return c?`--stim-go:${c};--stim-cell:${c};--stim-shape:${c};`+(k==='Amber'?'--stim-raven:#22D3EE;':''):'';};
export interface Look{skin:string;palette:string;signal:string;taskSignal:Record<string,string>;corners:string;pattern:boolean;reducedMotion:boolean}
export function applyLook(p:Look){
 const el=document.documentElement,[,a,a2,bg,sf]=skinOf(p.skin);
 Object.entries({'--accent':a,'--accent2':a2,'--bg':bg,'--surface':sf}).forEach(([k,v])=>el.style.setProperty(k,triplet(v)));
 el.classList.toggle('round',p.corners==='round');el.classList.toggle('plain',p.pattern===false);el.classList.toggle('rm',p.reducedMotion===true);
 let s=document.getElementById('look');if(!s){s=document.createElement('style');s.id='look';document.head.appendChild(s);}
 const ink=paletteOf(p.palette).map((c,i)=>`--stim-ink${i+1}:${c};`).join('');
 // per-task "Classic" must undo a global signal colour, hence "initial"
 const task=Object.entries(p.taskSignal??{}).filter(([t,k])=>TASKS.some(x=>x[0]===t)&&own(SIGNALS,k,'')).map(([t,k])=>`[data-task="${t}"]{${vars(k)||'--stim-go:initial;--stim-cell:initial;--stim-shape:initial;--stim-raven:initial;'}}`).join('');
 s.textContent=`:root{${ink}${vars(own(SIGNALS,p.signal,'Classic'))}}${task}`;}
