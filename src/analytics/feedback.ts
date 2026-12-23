import type {ModuleId,ModuleResult,SessionRecord,TrialRecord} from '../types';
import {LEVEL_MAX,enough,groupOf,history,MIN_VALID} from './series';
import {rankAmong,tierOf,vsBaseline,type Base,type Tier} from './classify';
export interface Insight{tone:'good'|'note'|'warn';text:string}
export interface ModuleFeedback{moduleId:ModuleId;result:ModuleResult;enough:boolean;tier:Tier|null;accBase:Base;rtBase:Base;rank:number|null;insights:Insight[]}
export interface SessionFeedback{pooledAcc:number|null;scored:number;tier:Tier|null;modules:ModuleFeedback[];quality:Insight[]}
const P=(x:number)=>`${Math.round(x*100)}%`,R=(x:number)=>`${Math.round(x)} ms`;
function moduleInsights(r:ModuleResult,tier:Tier|null,ab:Base,rb:Base,rank:number|null):Insight[]{
 const out:Insight[]=[],e=r.extra??{},m=r.moduleId,up=r.levelChanges.filter(c=>c.to>c.from).length,down=r.levelChanges.filter(c=>c.to<c.from).length;
 if(up)out.push({tone:'good',text:`Difficulty rose ${up===1?'once':up+' times'} after sustained accuracy (now level ${r.levelChanges[r.levelChanges.length-1]!.to}).`});
 if(down)out.push({tone:'note',text:`Difficulty eased ${down===1?'once':down+' times'} after repeated errors (now level ${r.levelChanges[r.levelChanges.length-1]!.to}).`});
 if(ab.state==='above')out.push({tone:'good',text:`Accuracy is above your usual range (your mean ${Math.round(ab.mean!)}%).`});
 if(ab.state==='below')out.push({tone:'warn',text:`Accuracy is below your usual range (your mean ${Math.round(ab.mean!)}%).`});
 if(rb.state==='above')out.push({tone:'good',text:`Median RT is faster than your usual range (your mean ${R(rb.mean!)}).`});
 if(rb.state==='below')out.push({tone:'note',text:`Median RT is slower than your usual range (your mean ${R(rb.mean!)}).`});
 if(rb.state==='above'&&ab.state==='below')out.push({tone:'note',text:'Faster but less accurate than usual: a speed–accuracy trade-off.'});
 if(rank!==null&&rank>=0.8)out.push({tone:'good',text:rank>=0.999?'Better than all of your earlier sessions on this task.':`Better than ${P(rank)} of your earlier sessions on this task.`});
 if(m==='gonogo'){const l=e.lapses??0,f=e.falseStarts??0,c=e.commissionRate??0,o=e.omissionRate??0;
  if(l>=3)out.push({tone:'note',text:`${l} lapses (Go responses slower than 500 ms), which typically reflect attention drifting or fatigue.`});
  if(f>=3)out.push({tone:'note',text:`${f} false starts (responses with nothing on screen or under 100 ms); these are excluded from reaction times.`});
  if(c>=0.25)out.push({tone:'warn',text:`You responded on ${P(c)} of No-Go trials: response inhibition was the main source of errors.`});
  if(o>=0.1)out.push({tone:'warn',text:`${P(o)} of Go targets were missed.`});
  if(!l&&!f&&c<0.1&&o<0.05)out.push({tone:'good',text:'Steady responding: no lapses or false starts and few errors.'});}
 if(m==='stroop'){if(e.congruentAcc!=null&&e.incongruentAcc!=null&&e.congruentAcc-e.incongruentAcc>=0.15)out.push({tone:'note',text:`Accuracy is ${Math.round((e.congruentAcc-e.incongruentAcc)*100)} points lower on incongruent trials (interference).`});
  if(e.interference!=null)out.push({tone:'note',text:`Interference effect: incongruent trials were ${R(e.interference)} slower than congruent ones.`});
  if(e.switchCost!=null)out.push({tone:'note',text:`Task-switch cost: ${R(e.switchCost)} (rule switch vs repeat, matched incongruent trials).`});}
 if(m==='nback'&&e.visualAcc!=null&&e.audioAcc!=null&&Math.abs(e.visualAcc-e.audioAcc)>=0.15){const w=e.visualAcc<e.audioAcc?'Visual':'Audio';
  out.push({tone:'note',text:`${w} accuracy is ${Math.round(Math.abs(e.visualAcc-e.audioAcc)*100)} points below the other modality.`});}
 if(tier?.key==='excellent')out.push({tone:'note',text:r.peakLevel>=LEVEL_MAX[m]?'At the maximum level for this task; accuracy stays high.':'Accuracy is high enough that the engine will probably raise difficulty next session.'});
 if(tier?.key==='low')out.push({tone:'warn',text:'Accuracy was well below target. Fatigue, distractions or a different input method can explain this; the engine lowers difficulty if it continues.'});
 return out.slice(0,5);}
export function buildFeedback(s:SessionRecord,sessions:SessionRecord[],trials:TrialRecord[]):SessionFeedback{
 const g=groupOf(s),o={group:g,exclude:s.id,before:s.startedAt};
 const modules=s.results.map(r=>{
  const ok=enough(r),acc=ok?r.accuracy:null,tier=tierOf(r.moduleId,acc),ha=history(sessions,r.moduleId,'accuracy',o),hr=history(sessions,r.moduleId,'medianRt',o);
  const ab=vsBaseline(ha,acc===null?null:acc*100,true),rb=vsBaseline(hr,ok?r.medianRt:null,false),rank=rankAmong(ha,acc===null?null:acc*100,true);
  const insights:Insight[]=ok?moduleInsights(r,tier,ab,rb,rank):[{tone:'note',text:`Only ${r.validTrials} valid trials (at least ${MIN_VALID[r.moduleId]} needed): too few for a reliable score, so no classification or comparison is shown.`}];
  if(ok&&ab.state==='building')insights.push({tone:'note',text:`Building your personal baseline: ${ab.n} of 5 earlier sessions.`});
  return{moduleId:r.moduleId,result:r,enough:ok,tier,accBase:ab,rtBase:rb,rank,insights};});
 const sc=trials.filter(t=>t.valid&&t.isCorrect!==null),pooled=sc.length?sc.filter(t=>t.isCorrect).length/sc.length:null;
 const quality:Insight[]=[],bad=trials.filter(t=>!t.valid).length;
 if(trials.length&&bad/trials.length>0.1)quality.push({tone:'warn',text:`${bad} of ${trials.length} trials (${P(bad/trials.length)}) were invalid (interrupted or implausibly fast) and are excluded from scores.`});
 if(s.interruptions.length)quality.push({tone:'note',text:`${s.interruptions.length} interruption${s.interruptions.length>1?'s':''} (page hidden or refreshed); the clock was paused.`});
 if(new Set(trials.map(t=>t.input).filter(x=>x&&x!=='none')).size>1)quality.push({tone:'note',text:'Keyboard and touch input were both used. Reaction times from the two are not like-for-like.'});
 if(!s.completed)quality.push({tone:'note',text:'The session ended early, so some module time slots were cut short.'});
 return{pooledAcc:pooled,scored:sc.length,tier:pooled===null?null:tierOf('nback',pooled),modules,quality};}
