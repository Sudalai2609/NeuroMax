import type {LevelChange} from '../types';
export interface StairOpts{min:number;max:number;start:number;up?:number;downErrors?:number;window?:number;minAcc?:number}
/** 3-up/2-down staircase. Step up needs 3 consecutive correct AND (once >=6 trials are on record at this level) rolling accuracy >= minAcc,
 * so a lucky streak after poor performance does not raise difficulty. Step down: 2 errors within the last `window` scored trials.
 * Only scored trials count: omissions, anticipatory and interrupted trials must NOT be passed in. Steps are always +-1; state resets after each step. */
export class Staircase{
 level:number;peak:number;highest=0;changes:LevelChange[]=[];
 private o:StairOpts;private streak=0;private recent:boolean[]=[];private hist:boolean[]=[];private n=0;
 constructor(o:StairOpts){this.o=o;this.level=o.start;this.peak=o.start;}
 get rollingAccuracy():number|null{return this.hist.length?this.hist.filter(Boolean).length/this.hist.length:null;}
 record(correct:boolean):LevelChange|null{
  this.n++;const up=this.o.up??3,de=this.o.downErrors??2,w=this.o.window??5,minAcc=this.o.minAcc??0.75;
  this.streak=correct?this.streak+1:0;this.recent.push(correct);if(this.recent.length>w)this.recent.shift();
  this.hist.push(correct);if(this.hist.length>8)this.hist.shift();
  let to=this.level,reason='';const acc=this.rollingAccuracy??1;
  if(this.streak>=up&&this.level<this.o.max&&(this.hist.length<6||acc>=minAcc)){to=this.level+1;reason=`${up} consecutive correct, rolling accuracy ${Math.round(acc*100)}%`;}
  else if(this.recent.filter(x=>!x).length>=de&&this.level>this.o.min){to=this.level-1;reason=`${de} errors in last ${this.recent.length}`;}
  if(to===this.level)return null;
  if(to>this.level)this.highest=Math.max(this.highest,this.level);
  const c={atTrial:this.n,from:this.level,to,reason};this.changes.push(c);this.level=to;this.peak=Math.max(this.peak,to);
  this.streak=0;this.recent=[];this.hist=[];return c;}
}
