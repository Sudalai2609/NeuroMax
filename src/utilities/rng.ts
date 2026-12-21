export type Rng=()=>number;
export const mulberry32=(a:number):Rng=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const randInt=(r:Rng,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1));
export const pick=<T>(r:Rng,a:readonly T[]):T=>a[Math.floor(r()*a.length)]!;
export const shuffle=<T>(r:Rng,a:readonly T[]):T[]=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j]!,b[i]!];}return b;};
