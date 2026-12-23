import {stamp} from './timing';
import type {ModuleId} from '../types';
export const ROTATION:ModuleId[]=['nback','stroop','logic','gonogo','rotation','raven'];
export const SLOT_MS=180_000;
/** Slot boundaries derive from accumulated active time, so transitions never extend the scheduled duration.
 * pause()/resume() (tab hidden, sleep) stop the clock and log each interruption with its real duration. */
export class Scheduler{
 readonly slots:ModuleId[];readonly slotMs:number;interruptions:{at:number;ms:number}[];
 readonly durs:number[];private active:number;private last:number|null=null;private hiddenAt:number|null=null;private hiddenActive=0;
 constructor(slots:ModuleId[]=ROTATION,slotMs=SLOT_MS,restoredActiveMs=0,restoredInterruptions:{at:number;ms:number}[]=[],durs?:number[]){
  this.durs=durs??slots.map(()=>slotMs);
  this.slots=slots;this.slotMs=slotMs;this.active=restoredActiveMs;this.interruptions=[...restoredInterruptions];}
 start(){this.last=stamp();}
 elapsed(){return this.active+(this.last===null?0:stamp()-this.last);}
 pause(){if(this.last===null)return;this.active+=stamp()-this.last;this.last=null;this.hiddenAt=stamp();this.hiddenActive=this.active;}
 resume(){if(this.last!==null)return;this.last=stamp();if(this.hiddenAt!==null){this.interruptions.push({at:this.hiddenActive,ms:this.last-this.hiddenAt});this.hiddenAt=null;}}
 get total(){return this.end(this.slots.length-1);}
 private end(i:number){return this.durs.slice(0,i+1).reduce((a,b)=>a+b,0);}
 slotIndex(){const t=this.elapsed();let i=0;while(i<this.slots.length-1&&t>=this.end(i))i++;return i;}
 slotRemainingMs(){return Math.max(0,this.end(this.slotIndex())-this.elapsed());}
 done(){return this.elapsed()>=this.total;}
}
