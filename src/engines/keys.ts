import {getPrefs} from '../storage/prefs';
/** Action ids are `scope.name`; a key must be unique within its scope. */
export const DEFAULT_KEYS:Record<string,string>={'nback.visual':'v','nback.audio':'a','nback.both':'b','nback.neither':'n','stroop.red':'d','stroop.blue':'f','stroop.green':'j','stroop.yellow':'k','gonogo.press':' ',
 ...Object.fromEntries([1,2,3,4,5,6,7,8].map(i=>[`choice.${i}`,String(i)]))};
export const keyFor=(a:string,keys=getPrefs().keys):string=>keys[a]??DEFAULT_KEYS[a]??'';
export const keyLabel=(a:string)=>{const k=keyFor(a);return k===' '?'Space':k.toUpperCase();};
export const actionOf=(scope:string,key:string,keys=getPrefs().keys)=>Object.keys(DEFAULT_KEYS).find(a=>a.startsWith(scope+'.')&&keyFor(a,keys)===key.toLowerCase())?.slice(scope.length+1)??null;
export const keyProblem=(a:string,key:string,keys=getPrefs().keys):string|null=>{const k=key.toLowerCase(),scope=a.split('.')[0]!;
 if(k!==' '&&k.length!==1)return 'Use a single character or Space.';const o=actionOf(scope,k,keys);return o&&`${scope}.${o}`!==a?`Already used by ${o}.`:null;};
