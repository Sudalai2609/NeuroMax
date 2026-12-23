import {useState} from 'react';import {Timing} from './Timing';import {getPrefs,setPrefs,applyContrast,type Prefs} from '../storage/prefs';
const ITEMS:[keyof Prefs,string,string][]=[['colourBlind','Colour-blind Stroop mode','Adds a shape to each ink colour. The shape is an extra cue, so compare these scores only with others from this mode.'],
 ['highContrast','High contrast','Brighter text and stronger borders.'],
 ['showKeyMapping','Show key mapping','Shows keyboard hints during tasks.']];
export function Settings(){const [p,set]=useState(getPrefs);
 return(<div className="max-w-xl space-y-3"><h2 className="font-semibold">Settings</h2>
  {ITEMS.map(([k,t,d])=><label key={k} className="card p-3 flex gap-3 items-start"><input type="checkbox" className="mt-1" checked={p[k]} onChange={e=>{setPrefs({[k]:e.target.checked});applyContrast();set({...p,[k]:e.target.checked});}}/><span><span className="text-sm">{t}</span><span className="block text-xs text-muted">{d}</span></span></label>)}<Timing/></div>);}
