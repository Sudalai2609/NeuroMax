import {mulberry32,pick,randInt,shuffle,type Rng} from '../../utilities/rng';
export type Grid=boolean[][];
export type Tf='rot90'|'rot180'|'rot270'|'flipH'|'flipV';
export const TFS:Tf[]=['rot90','rot180','rot270','flipH','flipV'];
export const TF_LABEL:Record<Tf,string>={rot90:'Rotate 90° clockwise',rot180:'Rotate 180°',rot270:'Rotate 270° clockwise',flipH:'Mirror horizontally',flipV:'Mirror vertically'};
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]] as const;
export const apply=(g:Grid,t:Tf):Grid=>{const n=g.length,o=g.map(r=>r.map(()=>false));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!g[y]![x])continue;
  const [ny,nx]=t==='rot90'?[x,n-1-y]:t==='rot180'?[n-1-y,n-1-x]:t==='rot270'?[n-1-x,y]:t==='flipH'?[y,n-1-x]:[n-1-y,x];o[ny!]![nx!]=true;}
 return o;};
export const key=(g:Grid)=>g.map(r=>r.map(c=>c?'1':'0').join('')).join('|');
const same=(a:Grid,b:Grid)=>key(a)===key(b);
const cellsOf=(g:Grid)=>{const o:[number,number][]=[];g.forEach((row,y)=>row.forEach((c,x)=>{if(c)o.push([y,x]);}));return o;};
export function isConnected(g:Grid){const cs=cellsOf(g);if(!cs.length)return false;
 const seen=new Set<string>([cs[0]!.join()]),st=[cs[0]!];
 while(st.length){const [y,x]=st.pop()!;for(const [dy,dx] of DIRS){const ny=y+dy,nx=x+dx;if(g[ny]?.[nx]&&!seen.has(`${ny},${nx}`)){seen.add(`${ny},${nx}`);st.push([ny,nx]);}}}
 return seen.size===cs.length;}
function grow(r:Rng,n:number,k:number):Grid{const g:Grid=Array.from({length:n},()=>Array<boolean>(n).fill(false));
 g[randInt(r,0,n-1)]![randInt(r,0,n-1)]=true;let c=1;
 while(c<k){const fr:[number,number][]=[];
  for(const [y,x] of cellsOf(g))for(const [dy,dx] of DIRS){const ny=y+dy,nx=x+dx;if(ny>=0&&ny<n&&nx>=0&&nx<n&&!g[ny]![nx])fr.push([ny,nx]);}
  const [fy,fx]=pick(r,fr);g[fy]![fx]=true;c++;}
 return g;}
/** Distractor = correct answer with 1-2 blocks moved, staying connected. */
function distract(r:Rng,g:Grid,mods:number):Grid|null{const n=g.length;let d=g.map(row=>[...row]);
 for(let m=0;m<mods;m++){let done=false;
  for(let a=0;a<40&&!done;a++){const from=pick(r,cellsOf(d)),to:[number,number]=[randInt(r,0,n-1),randInt(r,0,n-1)];
   if(d[to[0]]![to[1]])continue;const e=d.map(row=>[...row]);e[from[0]]![from[1]]=false;e[to[0]]![to[1]]=true;
   if(isConnected(e)){d=e;done=true;}}
  if(!done)return null;}
 return d;}
export interface RotCfg{size:number;cells:number;tfs:Tf[];encodeMs:number}
export const cfgFor=(l:number):RotCfg=>{const L=Math.min(5,Math.max(1,l));
 return{size:L>=4?6:5,cells:[5,6,7,8,10][L-1]!,tfs:L===1?['rot90','rot180']:L===2?['rot90','rot180','rot270']:TFS,encodeMs:L>=5?1500:2000};};
export interface RotTrial{seed:number;size:number;tf:Tf;original:Grid;choices:Grid[];answer:number}
/** Original is rejected unless asymmetric under every transform, so each transform changes it. Exactly one choice equals apply(original,tf). */
export function generateTrial(level:number,seed:number):RotTrial{const cfg=cfgFor(level);
 for(let s=0;s<500;s++){const r=mulberry32(seed+s*7919),original=grow(r,cfg.size,cfg.cells);
  if(TFS.some(t=>same(apply(original,t),original)))continue;
  const tf=pick(r,cfg.tfs),correct=apply(original,tf),seen=new Set([key(correct)]),ds:Grid[]=[];
  for(let a=0;a<60&&ds.length<3;a++){const d=distract(r,correct,randInt(r,1,2));if(!d||seen.has(key(d)))continue;seen.add(key(d));ds.push(d);}
  if(ds.length<3)continue;
  const choices=shuffle(r,[correct,...ds]);
  return{seed,size:cfg.size,tf,original,choices,answer:choices.findIndex(c=>same(c,correct))};}
 throw new Error('rotation trial generation failed');}
