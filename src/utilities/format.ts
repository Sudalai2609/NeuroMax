export const mmss=(ms:number)=>{const s=Math.ceil(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
export const pct=(x:number|null)=>x===null?'—':`${Math.round(x*100)}%`;
export const msf=(x:number|null)=>x===null?'—':`${Math.round(x)} ms`;
