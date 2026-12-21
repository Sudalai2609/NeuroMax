/** All timing uses performance.now(); never Date.now(). Call stamp() inside the event handler. */
export const stamp=():number=>performance.now();
export const rt=(onset:number,resp:number)=>resp-onset;
export const median=(a:number[]):number|null=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]!:(s[m-1]!+s[m]!)/2;};
export const deviceInfo=()=>({ua:navigator.userAgent,touch:navigator.maxTouchPoints>0,dpr:devicePixelRatio,w:innerWidth,h:innerHeight});
