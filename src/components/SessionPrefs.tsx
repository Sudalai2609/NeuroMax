import {useEffect,useState} from 'react';import {applyContrast,getPrefs,setPrefs,type Prefs} from '../storage/prefs';
import {DEFAULT_KEYS,keyLabel,keyProblem} from '../engines/keys';import {LETTER_SETS} from '../modules/nback/logic';
export function SessionPrefs(){
 const [p,set]=useState(getPrefs),[err,setErr]=useState(''),[voices,setV]=useState<SpeechSynthesisVoice[]>([]);
 const up=(x:Partial<Prefs>)=>{setPrefs(x);applyContrast();set(getPrefs());};
 useEffect(()=>{if(typeof speechSynthesis==='undefined')return;const f=()=>setV(speechSynthesis.getVoices());f();speechSynthesis.addEventListener?.('voiceschanged',f);return()=>speechSynthesis.removeEventListener?.('voiceschanged',f);},[]);
 const range=(t:string,k:'rate'|'pauseMs'|'scale',min:number,max:number,step:number)=><label className="block text-sm">{t}: <span className="num">{p[k]}</span><input className="w-full" type="range" min={min} max={max} step={step} value={p[k]} onChange={e=>up({[k]:Number(e.target.value)})}/></label>;
 const check=(t:string,k:'audioCues'|'mirror'|'distractionFree')=><label className="flex gap-2 text-sm"><input type="checkbox" checked={p[k]} onChange={e=>up({[k]:e.target.checked})}/>{t}</label>;
 return(<div className="card p-3 space-y-3"><h3 className="font-semibold text-sm">Session, input and audio</h3>
  <label className="block text-sm">N-Back letters <select className="opt" value={p.letterSet} onChange={e=>up({letterSet:e.target.value})}>{Object.entries(LETTER_SETS).map(([k,v])=><option key={k} value={k}>{k}: {v.join(' ')}</option>)}</select></label>
  <label className="block text-sm">Voice <select className="opt max-w-full" value={p.voice} onChange={e=>up({voice:e.target.value})}><option value="">System default</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}</select></label>
  {range('Speech rate','rate',0.7,1.8,0.1)}{range('Extra rest between trials (ms)','pauseMs',0,3000,250)}{range('Task size','scale',0.8,1.3,0.05)}
  {check('Go/No-Go start and end tones','audioCues')}{check('Mirror response buttons (left-handed)','mirror')}{check('Distraction-free: hide timers, level and counters','distractionFree')}
  <details><summary className="text-sm cursor-pointer">Keybindings</summary><p className="text-xs text-muted">Focus a box, then press a key.</p>
   <div className="grid grid-cols-2 gap-2 mt-2">{Object.keys(DEFAULT_KEYS).map(a=><label key={a} className="text-xs flex justify-between items-center gap-2">{a.replace('.',' ')}<input readOnly className="opt w-20 text-center" value={keyLabel(a)} onKeyDown={e=>{if(e.key==='Tab')return;e.preventDefault();const bad=keyProblem(a,e.key);setErr(bad??'');if(!bad)up({keys:{...p.keys,[a]:e.key.toLowerCase()}});}}/></label>)}</div>
   <p className="text-xs text-err" role="alert">{err}</p><button className="btn btn-ghost" onClick={()=>{up({keys:{}});setErr('');}}>Reset keys</button></details></div>);}
