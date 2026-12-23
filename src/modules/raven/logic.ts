import {mulberry32,pick,randInt,shuffle,type Rng} from '../../utilities/rng';
export type Attr='shape'|'fill'|'rot'|'count'|'size'|'mask';
export const ATTRS:Attr[]=['shape','fill','rot','count','size','mask'];
export interface Cell{shape:number;fill:number;rot:number;count:number;size:number;mask:number}
export type Rule={kind:'const'}|{kind:'prog';d:number}|{kind:'add'}|{kind:'sub'}|{kind:'and'}|{kind:'xor'}|{kind:'minus'};
const OPS={and:(a:number,b:number)=>a&b,xor:(a:number,b:number)=>a^b,minus:(a:number,b:number)=>a&~b,or:(a:number,b:number)=>a|b};
/** shape: 5 polygons/circle, fill: 4 levels, rot: 8 steps of 45°, count: 1..4 elements. cyc = wraps around. */
export const DOM:Record<Attr,{m:number;cyc:boolean;lo:number}>={shape:{m:5,cyc:true,lo:0},fill:{m:4,cyc:true,lo:0},rot:{m:8,cyc:true,lo:0},count:{m:4,cyc:false,lo:1},size:{m:3,cyc:false,lo:0},mask:{m:16,cyc:false,lo:0}};
export interface RavenPuzzle{seed:number;level:number;rules:Record<Attr,Rule>;grid:Cell[][];choices:Cell[];answer:number}
const wrapV=(a:Attr,x:number)=>{const {m,lo}=DOM[a];return((x-lo)%m+m)%m+lo;};
export const ck=(x:Cell)=>[x.shape,x.fill,x.rot,x.count,x.size,x.mask].join('.');
const progD:Record<Attr,number[]>={shape:[1,2],fill:[1,2,3],rot:[1,2],count:[1,-1],size:[1,-1],mask:[]};
function pickRule(r:Rng,a:Attr): Rule{
 if(a==='mask')return{kind:pick(r,['and','xor','minus'] as const)};
 if(a==='count'){const k=pick(r,['prog','prog','add','sub'] as const);return k==='prog'?{kind:'prog',d:pick(r,progD.count)}:{kind:k};}
 return{kind:'prog',d:pick(r,progD[a])};}
function genAttr(r:Rng,a:Attr,rule:Rule):number[][]{const {m,lo}=DOM[a];
 if(rule.kind==='const'){const v=a==='mask'?0:a==='size'?2:lo+randInt(r,0,m-1);return[[v,v,v],[v,v,v],[v,v,v]];}
 if(rule.kind==='and'||rule.kind==='xor'||rule.kind==='minus'){const op=OPS[rule.kind];return[0,1,2].map(()=>{for(;;){const x=randInt(r,1,15),y=randInt(r,1,15),z=op(x,y);if(x!==y&&z)return[x,y,z];}});}
 if(rule.kind==='prog'){
  if(a==='size'){const s=rule.d>0?0:2;return[0,1,2].map(()=>[s,s+rule.d,s+2*rule.d]);}
  if(a==='count'){const starts=rule.d>0?[1,2]:[3,4];return[0,1,2].map(()=>{const s=pick(r,starts);return[s,s+rule.d,s+2*rule.d];});}
  const b0=randInt(r,0,m-1),e=randInt(r,1,m-1);return[0,1,2].map(row=>[0,1,2].map(c=>wrapV(a,b0+row*e+c*rule.d)));}
 const opts=rule.kind==='add'?[[1,1],[1,2],[2,1],[1,3],[3,1],[2,2]]:[[2,1],[3,1],[3,2],[4,1],[4,2],[4,3]];
 return[0,1,2].map(()=>{const [x,y]=pick(r,opts) as [number,number];return[x,y,rule.kind==='add'?x+y:x-y];});}
/** Every row-wise rule consistent with the 8 visible cells of one attribute; returns the possible values of the missing cell.
 * A puzzle is unambiguous only when this set has exactly one member for every attribute. */
export function consistent(attr:Attr,v:number[][]):number[]{
 const {m,cyc,lo}=DOM[attr],out=new Set<number>(),row=(r:number)=>v[r]!,inDom=(x:number)=>x>=lo&&x<lo+m;
 if([0,1].every(r=>row(r)[0]===row(r)[1]&&row(r)[1]===row(r)[2])&&row(2)[0]===row(2)[1])out.add(row(2)[1]!);
 if(attr==='mask'){for(const op of Object.values(OPS))if([0,1].every(r=>op(row(r)[0]!,row(r)[1]!)===row(r)[2]))out.add(op(row(2)[0]!,row(2)[1]!));return[...out];}
 for(let d=-(m-1);d<=m-1;d++){if(!d)continue;
  const ok=(r:number,cols:number)=>{for(let c=0;c<cols;c++){const nx=row(r)[c]!+d;if(row(r)[c+1]!==(cyc?wrapV(attr,nx):nx))return false;}return true;};
  if(ok(0,2)&&ok(1,2)&&ok(2,1)){const p=cyc?wrapV(attr,row(2)[1]!+d):row(2)[1]!+d;if(inDom(p))out.add(p);}}
 if(attr==='count')for(const s of [1,-1]){const ok=(r:number)=>(row(r)[0]!+s*row(r)[1]!)===row(r)[2];
  if(ok(0)&&ok(1)){const p=row(2)[0]!+s*row(2)[1]!;if(inDom(p))out.add(p);}}
 return [...out];}
/** Distractors are rule misreadings: copy of left/upper/first neighbour, one step too far or short, or a violated constant. Ordered by plausibility. */
function distractors(r:Rng,g:Cell[][],rules:Record<Attr,Rule>):Cell[]{
 const c=g[2]![2]!,out=new Map<string,Cell>(),add=(x:Cell)=>{const k=ck(x);if(k!==ck(c))out.set(k,x);};
 const alt=(a:Attr):number[]=>{const d=DOM[a],s=new Set<number>(),dm=(x:number)=>x>=d.lo&&x<d.lo+d.m;
  const x0=g[2]![0]!.mask,y0=g[2]![1]!.mask;
  const cand=[...(a==='mask'?Object.values(OPS).map(f=>f(x0,y0)):[]),g[2]![1]![a],g[1]![2]![a],g[2]![0]![a],d.cyc?wrapV(a,c[a]+1):c[a]+1,d.cyc?wrapV(a,c[a]-1):c[a]-1];
  for(const x of cand)if(dm(x)&&x!==c[a])s.add(x);
  if(rules[a].kind==='const'){const all:number[]=[];for(let x=d.lo;x<d.lo+d.m;x++)if(x!==c[a])all.push(x);return shuffle(r,all).slice(0,2);}
  return shuffle(r,[...s]);};
 const active=ATTRS.filter(a=>rules[a].kind!=='const'),rest=ATTRS.filter(a=>rules[a].kind==='const');
 for(const a of active)for(const x of alt(a).slice(0,3))add({...c,[a]:x});
 for(const a of rest)for(const x of alt(a))add({...c,[a]:x});
 for(const a of active)for(const b of ATTRS)if(a!==b)for(const x of alt(a).slice(0,2))for(const y of alt(b).slice(0,2))add({...c,[a]:x,[b]:y});
 return [...out.values()];}
export function generatePuzzle(level:number,seed:number):RavenPuzzle{const L=Math.min(3,Math.max(1,level));
 for(let at=0;at<400;at++){const r=mulberry32(seed+at*15485863),act=shuffle(r,ATTRS.filter(a=>L>1||a!=='mask')).slice(0,L);
  const rules={} as Record<Attr,Rule>,vals={} as Record<Attr,number[][]>;
  for(const a of ATTRS){rules[a]=act.includes(a)?pickRule(r,a):{kind:'const'};vals[a]=genAttr(r,a,rules[a]);}
  if(!ATTRS.every(a=>{const s=consistent(a,vals[a]);return s.length===1&&s[0]===vals[a][2]![2];}))continue;
  const grid=[0,1,2].map(row=>[0,1,2].map(c=>({shape:vals.shape[row]![c]!,fill:vals.fill[row]![c]!,rot:vals.rot[row]![c]!,count:vals.count[row]![c]!,size:vals.size[row]![c]!,mask:vals.mask[row]![c]!})));
  const pool=distractors(r,grid,rules);if(pool.length<5)continue;
  const correct=grid[2]![2]!,choices=shuffle(r,[correct,...pool.slice(0,5)]);
  return{seed,level:L,rules,grid,choices,answer:choices.findIndex(x=>ck(x)===ck(correct))};}
 throw new Error('raven generation failed');}
export function verify(p:RavenPuzzle):boolean{
 const sets=ATTRS.map(a=>consistent(a,p.grid.map(row=>row.map(x=>x[a])))),okSet=(x:Cell)=>ATTRS.every((a,i)=>sets[i]!.includes(x[a]));
 return sets.every(s=>s.length===1)&&p.choices.length===6&&new Set(p.choices.map(ck)).size===6&&p.choices.filter(okSet).length===1&&ck(p.choices[p.answer]!)===ck(p.grid[2]![2]!)&&okSet(p.choices[p.answer]!);}
const NAME:Record<Attr,string>={shape:'Shape',fill:'Fill',rot:'Rotation',count:'Count',size:'Size',mask:'Lines'};
export function ruleText(a:Attr,rule:Rule):string{
 if(rule.kind==='const')return `${NAME[a]} is the same in every cell.`;
 if(rule.kind==='add')return 'Count: the third cell has as many elements as the first two combined.';
 if(rule.kind==='sub')return 'Count: the third cell has the first count minus the second.';
 if(rule.kind==='and')return 'Lines: the third cell keeps only lines found in both of the first two.';
 if(rule.kind==='xor')return 'Lines: the third cell keeps lines found in exactly one of the first two.';
 if(rule.kind==='minus')return 'Lines: the third cell is the first cell minus the lines in the second.';
 if(a==='size')return `Size: ${rule.d>0?'grows':'shrinks'} one step each column.`;
 if(a==='rot')return `Rotation: turns ${rule.d*45}° clockwise each column.`;
 if(a==='count')return `Count: ${rule.d>0?'increases':'decreases'} by 1 each column.`;
 return `${NAME[a]}: advances ${rule.d} step${rule.d>1?'s':''} along its sequence each column.`;}
