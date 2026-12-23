import {useState} from 'react';
const K='coglab.timing';
export function Timing(){
 const [out,set]=useState(()=>{try{return localStorage.getItem(K)??'';}catch{return '';}});
 const run=()=>{set('Measuring…');const t:number[]=[];const step=(n:number)=>{t.push(n);if(t.length<61){requestAnimationFrame(step);return;}
  const d=t.slice(1).map((x,i)=>x-t[i]!).sort((a,b)=>a-b),a=performance.now();let b=a;while(b===a)b=performance.now();
  const r=`Screen about ${Math.round(1000/d[30]!)} Hz · timer step ${(b-a).toFixed(3)} ms · ${new Date().toLocaleDateString()}`;
  try{localStorage.setItem(K,r);}catch{/* storage unavailable */}set(r);};requestAnimationFrame(step);};
 return(<div className="card p-3 space-y-2"><div className="text-sm">Device timing check</div><button className="btn" onClick={run}>Measure</button>{out&&<p className="text-xs text-muted num">{out}</p>}</div>);}
