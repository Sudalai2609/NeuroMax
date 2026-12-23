import type {Tier} from '../analytics/classify';import {BANDS} from '../analytics/classify';
export const TierChip=({tier}:{tier:Tier|null})=>tier?<span className={`chip tier-${tier.key}`}>{tier.label}</span>:<span className="chip tier-none">Not scored</span>;
export function Spark({values,w=84,h=28}:{values:number[];w?:number;h?:number}){
 if(values.length<2)return <svg width={w} height={h} aria-hidden="true"/>;
 const lo=Math.min(...values),hi=Math.max(...values),sp=hi-lo||1,xy=values.map((v,i):[number,number]=>[(i/(values.length-1))*(w-6)+3,h-4-((v-lo)/sp)*(h-8)]),l=xy[xy.length-1]!;
 return(<svg width={w} height={h} className="spark" aria-hidden="true"><polyline points={xy.map(p=>p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><circle cx={l[0]} cy={l[1]} r="2.4" fill="currentColor"/></svg>);}
/** acc and base are fractions/percent respectively; the green band marks the 70-80% training target, the white tick is your own usual mean. */
export function AccBar({acc,base,tier}:{acc:number|null;base:number|null;tier:Tier|null}){
 return(<div className="accbar" role="img" aria-label={acc===null?'no score':`accuracy ${Math.round(acc*100)}%`}>
  <div className={`accbar-fill tier-fill-${tier?.key??'none'}`} style={{width:`${Math.min(100,(acc??0)*100)}%`}}/><div className="accbar-zone" style={{left:'70%',width:'10%'}}/>
  {base!==null&&<div className="accbar-base" style={{left:`${Math.min(100,base)}%`}}/>}</div>);}
export function LevelBar({level,max,peak}:{level:number;max:number;peak:number}){
 return(<div className="segs" role="img" aria-label={`level ${level} of ${max}, peak ${peak}`}>{Array.from({length:max},(_,i)=><i key={i} className={`seg ${i<level?'seg-on':''} ${i+1===peak&&peak>level?'seg-peak':''}`}/>)}</div>);}
type Q=[number,number,number,number];const pc=(b:Q)=>b.map(x=>Math.round(x*100)) as Q;
export function ClassifyInfo(){const s=pc(BANDS.nback),g=pc(BANDS.gonogo);
 return(<details className="card p-3 text-xs text-muted"><summary className="cursor-pointer text-fg">How scores are classified</summary>
  <p className="mt-2">Tiers describe accuracy <em>at your current adaptive level</em>. The engine aims for roughly 75–80%, so “Excellent” mostly means the level has become easy, not that you are exceptional.</p>
  <p className="mt-1 num">Most tasks: Excellent ≥{s[0]}% · Good {s[1]}–{s[0]-1}% · On target {s[2]}–{s[1]-1}% · Developing {s[3]}–{s[2]-1}% · Needs attention &lt;{s[3]}%.</p>
  <p className="mt-1 num">Go/No-Go (easier by design): ≥{g[0]}% · {g[1]}–{g[0]-1}% · {g[2]}–{g[1]-1}% · {g[3]}–{g[2]-1}% · &lt;{g[3]}%.</p>
  <p className="mt-1">“Your usual range” is the mean ± 1 standard deviation of your own earlier sessions of that task, and needs at least 5. Sessions with too few valid trials are not scored. Tiers say nothing about intelligence or about ability outside these tasks.</p></details>);}
