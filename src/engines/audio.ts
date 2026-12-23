import {getPrefs} from '../storage/prefs';
let ctx:AudioContext|null=null;
/** Short transition tone, never tied to a stimulus. Silent unless enabled or Web Audio is missing. */
export function cue(hz:number){if(!getPrefs().audioCues)return;try{ctx??=new AudioContext();void ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
 o.frequency.value=hz;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.26);}catch{/* audio unavailable */}}
