import type {SessionRecord} from '../types';
import {totals} from './daily';
export interface Milestone{label:string;have:number;need:number}
/** Derived from history on each read, so nothing new is stored. Nothing is lost by taking a break. */
export function milestones(sessions:SessionRecord[]):Milestone[]{
 const t=totals(sessions),make=(have:number,steps:number[],label:(n:number)=>string)=>steps.map(need=>({label:label(need),have:Math.min(have,need),need}));
 return[...make(t.completed,[1,5,10,25,50,100],n=>`${n} completed session${n>1?'s':''}`),
  ...make(t.days,[3,7,14,30,60,100],n=>`${n} active days`),
  ...make(Math.floor(t.ms/60_000),[60,300,600,1500],n=>`${n/60} hour${n>60?'s':''} of training`),
  ...make(t.tasks,[6],()=>'All six tasks explored')];}
export const earned=(m:Milestone)=>m.have>=m.need;
/** The closest unearned milestones, at most one per kind. */
export function upcoming(all:Milestone[]){
 const kind=(m:Milestone)=>m.label.replace(/[\d.]+ /,'').replace(/s\b/g,'');
 const first=all.filter(m=>!earned(m)).filter((m,i,l)=>l.findIndex(x=>kind(x)===kind(m))===i);
 return first.sort((a,b)=>b.have/b.need-a.have/a.need).slice(0,3);}
export function newlyEarned(s:SessionRecord,all:SessionRecord[]):string[]{
 const before=all.filter(x=>x.id!==s.id&&Date.parse(x.startedAt)<Date.parse(s.startedAt));
 const old=new Set(milestones(before).filter(earned).map(m=>m.label));
 return milestones([...before,s]).filter(m=>earned(m)&&!old.has(m.label)).map(m=>m.label);}
