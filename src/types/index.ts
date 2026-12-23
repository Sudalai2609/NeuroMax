export type ModuleId='nback'|'stroop'|'logic'|'gonogo'|'rotation'|'raven';
export type ErrorClass='none'|'wrong'|'omission'|'commission'|'anticipatory'|'interrupted'|'warmup';
export interface TrialRecord{sessionId:string;moduleId:ModuleId;trial:number;level:number;stimulus:unknown;correct:unknown;response:unknown;isCorrect:boolean|null;onsetMs:number;responseMs:number|null;rtMs:number|null;valid:boolean;error:ErrorClass;input?:InputKind;}
export interface LevelChange{atTrial:number;from:number;to:number;reason:string}
export interface ModuleResult{moduleId:ModuleId;accuracy:number|null;medianRt:number|null;trials:number;validTrials:number;levelChanges:LevelChange[];peakLevel:number;extra?:Record<string,number|null>}
/** Every cognitive module implements this; logic is UI-independent. */
export interface CognitiveModule<Cfg,Trial,Resp>{
 id:ModuleId;init(level:number,seed:number):void;configFor(level:number):Cfg;
 nextTrial():Trial;validate(t:Trial,r:Resp|null):{isCorrect:boolean|null;error:ErrorClass};
 finish():ModuleResult;}
export type Mode='daily'|'focused'|'assessment'|'custom';
export interface Step{m:ModuleId;min:number;warm:number}
export interface SessionMeta{v:number;skin:string;themeHash:string;config:string;modules:Record<string,string>;modality?:'keyboard'|'touch'|'pointer'|'mixed'|'none';pattern?:'fresh'|'seen'|'mixed'|null}
export interface SessionRecord{meta?:SessionMeta;id:string;mode:Mode;startedAt:string;slots:ModuleId[];slotMs:number;plan?:Step[];activeMs:number;completed:boolean;interruptions:{at:number;ms:number}[];results:ModuleResult[];device:unknown;feedback?:{alertness:number;note:string}}
/** Props every module view receives. Views log each trial via onTrial and each staircase step via onLevel.
 * On unmount (slot boundary) a view must log any in-flight trial as valid:false, error:'interrupted'. */
export interface ModuleViewProps{sessionId:string;level:number;adaptive:boolean;onTrial:(t:TrialRecord)=>void;onLevel:(c:LevelChange)=>void}
export type InputKind='keyboard'|'touch'|'mouse'|'pen'|'none';
export interface Adjustment extends LevelChange{sessionId:string;at:string}
/** Persistent per-module difficulty profile. highestCompleted = highest level from which the user earned a step up. */
export interface DifficultyProfile{moduleId:ModuleId;level:number;peak:number;highestCompleted:number;adjustments:Adjustment[]}
