import {useState} from 'react';
import {CartesianGrid,Legend,Line,LineChart,ReferenceLine,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import type {ModuleId,SessionRecord} from '../types';import {ROTATION} from '../engines/scheduler';import {NAMES} from '../modules/registry';
import {MIN_VALID,groupOf,rollingCompare,series,type Group,type Pt,type Range} from '../analytics/series';import {REFERENCE,records} from '../analytics/classify';import {comparable} from '../storage/config';import {ClassifyInfo} from './ui';
const COL=['rgb(var(--accent))','#34D399','#F87171'];
const SPECIFIC:Record<ModuleId,{key:string;name:string}[]>={
 nback:[{key:'visualAcc',name:'Visual accuracy %'},{key:'audioAcc',name:'Audio accuracy %'}],
 stroop:[{key:'switchCost',name:'Switch cost (ms)'},{key:'incongruentAcc',name:'Incongruent accuracy %'}],
 gonogo:[{key:'lapses',name:'Lapses (>500 ms)'},{key:'falseStarts',name:'False starts'}],
 logic:[{key:'rtMean',name:'Mean solve time (ms)'}],rotation:[{key:'rtMean',name:'Mean RT (ms)'}],raven:[{key:'rtMean',name:'Mean solve time (ms)'}]};
const BASE=['medianRt','accuracy','peak','rtSd','errorRate'];
function Chart({title,pts,lines,step}:{title:string;pts:Pt[];lines:{key:string;name:string}[];step?:boolean}){
 const has=pts.some(p=>lines.some(l=>typeof p[l.key]==='number'));
 return(<div className="card p-3"><div className="text-xs text-muted mb-1">{title}</div>
  {!has?<div className="text-xs text-muted h-24 flex items-center">No valid data in this range.</div>
  :<div className="h-44"><ResponsiveContainer width="100%" height="100%"><LineChart data={pts} margin={{top:5,right:8,bottom:0,left:-14}}>
   <CartesianGrid stroke="#334155" strokeDasharray="2 4"/><XAxis dataKey="label" tick={{fill:'#94A3B8',fontSize:10}} minTickGap={28}/><YAxis tick={{fill:'#94A3B8',fontSize:10}} domain={['auto','auto']}/>
   <Tooltip contentStyle={{background:'#1E293B',border:'1px solid #334155',fontSize:12}}/>{pts.map((p,i)=>p.split?<ReferenceLine key={i} x={p.label} stroke="#FBBF24" strokeDasharray="5 3"/>:null)}{lines.length>1&&<Legend wrapperStyle={{fontSize:11}}/>}
   {lines.map((l,i)=><Line key={l.key} type={step?'stepAfter':'monotone'} dataKey={l.key} name={l.name} stroke={COL[i]} dot={{r:2}} connectNulls={false} isAnimationActive={false}/>)}
  </LineChart></ResponsiveContainer></div>}</div>);}
const chip=(on:boolean)=>`chip-btn ${on?'chip-btn-on':''}`;
function Benchmarks({sessions,mod,group}:{sessions:SessionRecord[];mod:ModuleId;group:Group}){
 const r=records(sessions,mod,group),P=(x:number|null)=>x===null?'—':`${Math.round(x)}%`;
 const rows:[string,string][]=[['Sessions recorded',String(r.sessions)],['Best accuracy',P(r.bestAcc)],['Fastest median RT',r.fastestRt===null?'—':`${Math.round(r.fastestRt)} ms`],['Highest level reached',r.peakLevel===null?'—':String(r.peakLevel)],
  ['First-session accuracy',P(r.firstAcc)],['Mean accuracy, last 7 days',P(r.mean7)],['Mean accuracy, last 30 days',P(r.mean30)],['Mean accuracy, all time',P(r.meanAll)]];
 return(<div className="card p-3 mt-3"><div className="text-xs text-muted mb-2">Personal benchmarks · {NAMES[mod]}</div>
  <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm num">{rows.map(([k,v])=><div key={k} className="contents"><dt className="text-muted text-xs">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>
  <p className="text-[11px] text-muted mt-2">Only sessions with enough valid trials count toward accuracy and speed figures. Your own history is the benchmark: these tasks have no population norms.</p></div>);}
function ReferenceRanges(){return(<details className="card p-3 mt-3 text-xs text-muted"><summary className="cursor-pointer text-fg">Reference ranges from the literature (approximate)</summary>
 {REFERENCE.map(x=><p key={x.title} className="mt-2"><span className="text-fg">{x.title}.</span> {x.text}</p>)}<p className="mt-2">Orientation only: they come from other tasks, devices and populations and are not norms for this app.</p></details>);}
export function Analytics({sessions}:{sessions:SessionRecord[]}){
 const [mod,setMod]=useState<ModuleId>('nback'),[range,setRange]=useState<Range>('7d'),[group,setGroup]=useState<Group>('training');
 const spec=SPECIFIC[mod],{pts,excluded,sessions:n}=series(sessions,mod,[...BASE,...spec.map(x=>x.key)],range,group);
 const latest=[...sessions].filter(s=>groupOf(s)===group&&s.results.some(r=>r.moduleId===mod&&r.validTrials>0)).sort((a,b)=>Date.parse(b.startedAt)-Date.parse(a.startedAt))[0];
 const cmp=(m:string)=>{if(!latest)return '—';const c=rollingCompare(sessions,latest,mod,m);
  if(c.cur===null)return 'latest session below minimum sample';if(c.avg===null)return `7-day average: insufficient data (${c.n} of 3 sessions)`;
  return `${Math.round(c.cur*10)/10} vs 7-day average ${Math.round(c.avg*10)/10}`;};
 return(<div className="max-w-4xl"><h2 className="font-semibold mb-2">Analytics</h2>
  <div className="flex flex-wrap gap-2 mb-2">{ROTATION.map(m=><button key={m} className={chip(mod===m)} onClick={()=>setMod(m)}>{NAMES[m]}</button>)}</div>
  <div className="flex flex-wrap gap-2 mb-3">{(['7d','30d','all'] as Range[]).map(r=><button key={r} className={chip(range===r)} onClick={()=>setRange(r)}>{r==='all'?'All time':r==='7d'?'Last 7 days':'Last 30 days'}</button>)}
   {(['training','assessment'] as Group[]).map(g=><button key={g} className={chip(group===g)} onClick={()=>setGroup(g)}>{g==='training'?'Training':'Assessment'}</button>)}</div>
  <p className="text-xs text-muted mb-3 num">{n} session{n===1?'':'s'} in range · {excluded} below the minimum of {MIN_VALID[mod]} valid trials (shown as gaps).{n===0?' No data yet.':''}</p>
  {latest&&<div className="card p-3 mb-3 text-xs"><div className="text-muted mb-1">Latest session vs rolling 7 days</div>
   <div className="num">Accuracy %: {cmp('accuracy')}</div><div className="num">Median RT ms: {cmp('medianRt')}</div></div>}
  <div className="grid md:grid-cols-2 gap-3">
   <Chart title="Median reaction / solve time (ms)" pts={pts} lines={[{key:'medianRt',name:'Median RT'}]}/>
   <Chart title="Accuracy (%)" pts={pts} lines={[{key:'accuracy',name:'Accuracy'}]}/>
   <Chart title="Peak difficulty level" pts={pts} lines={[{key:'peak',name:'Peak level'}]} step/>
   <Chart title="RT variability (SD, ms)" pts={pts} lines={[{key:'rtSd',name:'RT SD'}]}/>
   <Chart title="Errors per 100 valid trials" pts={pts} lines={[{key:'errorRate',name:'Errors'}]}/>
   <Chart title={`${NAMES[mod]}: module-specific`} pts={pts} lines={spec}/></div>
  {pts.some(p=>p.split)&&<p className="text-xs text-muted mt-2">Amber dashed line: settings changed, new baseline.</p>}
  <Benchmarks sessions={comparable(sessions)} mod={mod} group={group}/><ReferenceRanges/><div className="mt-3"><ClassifyInfo/></div>
  <p className="text-xs text-muted mt-3">Values are stored per session from your own trials. Keyboard and touch reaction times are recorded separately per trial and are not directly comparable.</p></div>);}
