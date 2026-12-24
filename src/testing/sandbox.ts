// Must be imported first. Active only with ?aitest=1 in the URL.
const q=new URLSearchParams(typeof location==='undefined'?'':location.search);
export const SANDBOX=q.get('aitest')==='1';
export const SEED=Number(q.get('seed')??1)>>>0;
if(SANDBOX){
 const P='sandbox:',proto=Storage.prototype,{getItem,setItem,removeItem}=proto;
 proto.getItem=function(k){return getItem.call(this,P+k);};
 proto.setItem=function(k,v){setItem.call(this,P+k,v);};
 proto.removeItem=function(k){removeItem.call(this,P+k);};
 let a=SEED;   // mulberry32
 Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
// Slow motion for screenshot-based agents: ?aitest=1&pace=8 runs app time 8x slower.
export const PACE=SANDBOX?Math.min(20,Math.max(1,Number(q.get('pace'))||1)):1;
if(PACE>1){
 const now=performance.now.bind(performance),st=window.setTimeout.bind(window),si=window.setInterval.bind(window),raf=window.requestAnimationFrame.bind(window);
 const t0=now(),v=(t:number)=>t0+(t-t0)/PACE;
 performance.now=()=>v(now());
 window.setTimeout=((f:TimerHandler,d=0,...a:any[])=>st(f,d*PACE,...a)) as typeof window.setTimeout;
 window.setInterval=((f:TimerHandler,d=0,...a:any[])=>si(f,d*PACE,...a)) as typeof window.setInterval;
 window.requestAnimationFrame=f=>raf(t=>f(v(t)));
}
