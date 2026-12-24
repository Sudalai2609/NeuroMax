import {expect,test} from 'vitest';import {milestones,newlyEarned,upcoming} from './milestones';
const s=(id:string,day:number)=>({id,startedAt:`2026-12-${day}T10:00:00Z`,activeMs:60000,completed:true,results:[]}) as any;
test('earned once, from history only',()=>{const a=s('a',20),b=s('b',21);
 expect(newlyEarned(a,[a,b])).toContain('1 completed session');expect(newlyEarned(b,[a,b])).toEqual([]);
 expect(upcoming(milestones([]))).toHaveLength(3);});
