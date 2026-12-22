import {stamp} from './timing';
/** Tracks when the page was hidden (performance.now() timebase) so trials overlapping a hidden period can be flagged invalid. */
const spans:[number,number][]=[];let hideAt:number|null=document.hidden?stamp():null;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)hideAt=stamp();
 else if(hideAt!==null){spans.push([hideAt,stamp()]);hideAt=null;if(spans.length>200)spans.shift();}});
export const hiddenDuring=(a:number,b:number)=>(hideAt!==null&&hideAt<=b)||spans.some(([s,e])=>s<=b&&e>=a);
