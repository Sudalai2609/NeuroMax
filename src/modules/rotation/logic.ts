import {mulberry32,pick,randInt,shuffle,type Rng} from '../../utilities/rng';
export type Grid=boolean[][];
export type Tf='rot90'|'rot180'|'rot270'|'flipH'|'flipV'|'rot90flipH'|'rot90flipV';
export const TFS:Tf[]=['rot90','rot180','rot270','flipH','flipV'];
export const TF_LABEL:Record<Tf,string>={rot90:'Rotate 90° clockwise',rot180:'Rotate 180°',rot270:'Rotate 270° clockwise',flipH:'Mirror horizontally',flipV:'Mirror vertically',rot90flipH:'Rotate 90° clockwise, then mirror horizontally',rot90flipV:'Rotate 90° clockwise, then mirror vertically'};
const COMPOUND:Tf[]=['rot90flipH','rot90flipV'];
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]] as const;
export const apply=(g:Grid,t:Tf):Grid=>{if(t==='rot90flipH'||t==='rot90flipV')return apply(apply(g,'rot90'),t==='rot90flipH'?'flipH':'flipV');const n=g.length,o=g.map(r=>r.map(()=>false));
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
/** Move one block, using only squares not touched by an earlier move. */
function move(r:Rng,g:Grid,used:Set<string>):[[number,number],[number,number]]|null{const n=g.length;
 for(let a=0;a<60;a++){const from=pick(r,cellsOf(g)),to:[number,number]=[randInt(r,0,n-1),randInt(r,0,n-1)];
  if(g[to[0]]![to[1]]||used.has(from.join())||used.has(to.join()))continue;used.add(from.join());used.add(to.join());return[from,to];}
 return null;}
const applyMoves=(g:Grid,ms:[[number,number],[number,number]][])=>{const e=g.map(row=>[...row]);for(const [f,t] of ms){e[f[0]]![f[1]]=false;e[t[0]]![t[1]]=true;}return e;};
export interface RotCfg{size:number;cells:number;tfs:Tf[];encodeMs:number}
export const cfgFor=(l:number):RotCfg=>{const L=Math.min(12,Math.max(1,l));
 return{size:[5,5,5,6,6,6,7,7,7,8,8,8][L-1]!,cells:[5,6,7,8,10,12,14,16,18,20,22,24][L-1]!,tfs:L===1?['rot90','rot180']:L===2?['rot90','rot180','rot270']:L>=9?COMPOUND:TFS,encodeMs:[2000,2000,2000,2000,1500,1500,1500,1200,1200,1100,1000,900][L-1]!};};
export interface RotTrial{seed:number;size:number;tf:Tf;original:Grid;choices:Grid[];answer:number}
/** Original is rejected unless asymmetric under every transform, so each transform changes it. Exactly one choice equals apply(original,tf). */
export function generateTrial(level:number,seed:number):RotTrial{const cfg=cfgFor(level);
 for(let s=0;s<500;s++){const r=mulberry32(seed+s*7919),original=grow(r,cfg.size,cfg.cells);
  if([...TFS,...(level>=9?COMPOUND:[])].some(t=>same(apply(original,t),original)))continue;
  const tf=pick(r,cfg.tfs),correct=apply(original,tf);
  // choices are C, C+A, C+B, C+A+B: every square splits evenly, so majority voting reveals nothing
  let ds:Grid[]=[];
  for(let a=0;a<60&&!ds.length;a++){const used=new Set<string>(),A=move(r,correct,used),B=move(r,correct,used);if(!A||!B)continue;
   const t=[applyMoves(correct,[A]),applyMoves(correct,[B]),applyMoves(correct,[A,B])];if(t.every(isConnected))ds=t;}
  if(!ds.length)continue;
  const choices=shuffle(r,[correct,...ds]);
  return{seed,size:cfg.size,tf,original,choices,answer:choices.findIndex(c=>same(c,correct))};}
 throw new Error('rotation trial generation failed');}
