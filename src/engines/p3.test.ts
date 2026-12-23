import {describe,expect,it} from 'vitest';
import {Scheduler} from './scheduler';import {actionOf,keyProblem} from './keys';import {generateBlock,LETTER_SETS} from '../modules/nback/logic';
describe('P3',()=>{
 it('sums uneven slot durations',()=>{const s=new Scheduler(['nback','raven'],60000,90000,[],[60000,120000]);expect([s.total,s.slotIndex(),s.slotRemainingMs()]).toEqual([180000,1,90000]);});
 it('remaps keys and rejects conflicts',()=>{expect(actionOf('nback','z',{'nback.visual':'z'})).toBe('visual');expect(keyProblem('nback.visual','a',{})).toBeTruthy();expect(keyProblem('stroop.red','a',{})).toBeNull();});
 it('uses only the chosen letters',()=>{for(const set of Object.values(LETTER_SETS))expect(generateBlock(3,7,set).every(t=>set.includes(t.letter))).toBe(true);});
});
