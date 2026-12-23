import type {LevelChange} from '../types';
/** lapse = no response (excluded from accuracy); falseStart = early press (only vetoes promotion). */
export interface Obs{ok?:boolean;rt?:number|null;lapse?:boolean;commission?:boolean;falseStart?:boolean}
/** Evaluates a rolling window every `stride` observations. A change needs two consecutive agreeing evaluations (hysteresis). */
export class Adaptive{
 level:number;private max:number;private w:number;private s:number;private buf:Obs[]=[];private since=0;private vote=0;private n=0;
 constructor(start:number,max:number,window=8,stride=4){this.max=max;this.w=window;this.s=stride;this.level=Math.min(max,Math.max(1,start));}
 record(o:Obs):LevelChange|null{
  this.n++;this.buf.push(o);if(this.buf.length>this.w)this.buf.shift();
  if(++this.since<this.s||this.buf.length<this.w)return null;this.since=0;
  const rate=(f:(x:Obs)=>unknown)=>this.buf.filter(f).length/this.w;
  const scored=this.buf.filter(x=>x.ok!==undefined&&!x.lapse),acc=scored.length?scored.filter(x=>x.ok).length/scored.length:0;
  const rts=scored.flatMap(x=>typeof x.rt==='number'?[x.rt]:[]),m=rts.reduce((a,b)=>a+b,0)/(rts.length||1);
  const cv=rts.length>2?Math.sqrt(rts.reduce((a,b)=>a+(b-m)**2,0)/(rts.length-1))/m:0;
  const lapse=rate(x=>x.lapse),com=rate(x=>x.commission),fs=this.buf.filter(x=>x.falseStart).length;
  const up=acc>=0.85&&cv<=0.4&&lapse<=0.1&&com<=0.1&&fs<3,down=acc<0.65||lapse>0.25||com>0.3;
  this.vote=up?Math.max(1,this.vote+1):down?Math.min(-1,this.vote-1):0;
  const to=this.vote>=2&&this.level<this.max?this.level+1:this.vote<=-2&&this.level>1?this.level-1:this.level;
  if(to===this.level)return null;
  const p=(x:number)=>Math.round(x*100)+'%';
  const c={atTrial:this.n,from:this.level,to,reason:`${to>this.level?'up':'down'} x2: acc ${p(acc)}, RT CV ${cv.toFixed(2)}, lapse ${p(lapse)}, commission ${p(com)}, false starts ${fs}, window ${this.w}`};
  this.level=to;this.buf=[];this.vote=0;return c;}
}
