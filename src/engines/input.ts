import {stamp} from './timing';import type {InputKind} from '../types';
/** Records input modality with performance.now() stamps (capture phase, so before React handlers) so keyboard and touch RTs can be analysed separately. */
const log:[number,InputKind][]=[];
const push=(k:InputKind)=>{log.push([stamp(),k]);if(log.length>40)log.shift();};
document.addEventListener('keydown',()=>push('keyboard'),true);
document.addEventListener('pointerdown',e=>push(e.pointerType==='touch'?'touch':e.pointerType==='pen'?'pen':'mouse'),true);
export const inputAt=(from:number,to:number):InputKind=>{for(let i=log.length-1;i>=0;i--){const [t,k]=log[i]!;if(t<=to+5&&t>=from-5)return k;}return 'none';};
