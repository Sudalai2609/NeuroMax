import {stamp} from './timing';
import type {ModuleId} from '../types';
export const ROTATION:ModuleId[]=['nback','stroop','logic','gonogo','rotation','raven'];
export const SLOT_MS=180_000;
/** Wall-clock slot scheduler: slot boundaries come from accumulated active time, so transitions never extend the 18 min.
 * Pause/resume (tab hidden, sleep) stops the clock and logs the interruption; unfinished trials at a boundary are
 * recorded as 'interrupted' (valid=false) by the runner. */
export class Scheduler{
 private active=0;private last:number|null=null;interruptions:{at:number;ms:number}[]=[];private hiddenAt:number|null=null;
 constructor(readonly slots:ModuleId[]=ROTATION,readonly slotMs=SLOT_MS,restoredActiveMs=0){this.active=restoredActiveMs;}
 start(){this.last=stamp();}
 elapsed(){return this.active+(this.last===null?0:stamp()-this.last);}
 pause(){if(this.last===null)return;this.active+=stamp()-this.last;this.last=null;this.hiddenAt=this.active;}
 resume(){if(this.last!==null)return;this.last=stamp();if(this.hiddenAt!==null){this.interruptions.push({at:this.hiddenAt,ms:0});this.hiddenAt=null;}}
 get total(){return this.slots.length*this.slotMs;}
 slotIndex(){return Math.min(this.slots.length-1,Math.floor(this.elapsed()/this.slotMs));}
 slotRemainingMs(){return Math.max(0,(this.slotIndex()+1)*this.slotMs-this.elapsed());}
 done(){return this.elapsed()>=this.total;}
 snapshot(){return{activeMs:this.elapsed(),slots:this.slots,slotMs:this.slotMs};} // persist to IndexedDB for refresh recovery
}
