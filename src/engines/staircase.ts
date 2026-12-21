import type {LevelChange} from '../types';
export interface StairOpts{min:number;max:number;start:number;up?:number;downErrors?:number;window?:number}
/** 3-up/2-down: 3 consecutive correct -> harder; 2 errors in last `window` scored responses -> easier.
 * Only scored trials count: omissions/anticipatory/invalid trials must NOT be passed in. Resets after each step. */
export class Staircase{
 level:number;peak:number;changes:LevelChange[]=[];private streak=0;private recent:boolean[]=[];private n=0;
 constructor(private o:StairOpts){this.level=o.start;this.peak=o.start;}
 record(correct:boolean):LevelChange|null{
  this.n++;const up=this.o.up??3,de=this.o.downErrors??2,w=this.o.window??5;
  this.streak=correct?this.streak+1:0;this.recent.push(correct);if(this.recent.length>w)this.recent.shift();
  let to=this.level,reason='';
  if(this.streak>=up&&this.level<this.o.max){to=this.level+1;reason=`${up} consecutive correct`;}
  else if(this.recent.filter(x=>!x).length>=de&&this.level>this.o.min){to=this.level-1;reason=`${de} errors in last ${this.recent.length}`;}
  if(to===this.level)return null;
  const c={atTrial:this.n,from:this.level,to,reason};this.changes.push(c);this.level=to;this.peak=Math.max(this.peak,to);this.streak=0;this.recent=[];return c;}
}
