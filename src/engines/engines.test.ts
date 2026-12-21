import {describe,it,expect} from 'vitest';
import {Staircase} from './staircase';import {median} from './timing';
describe('staircase',()=>{
 it('rises after 3 correct',()=>{const s=new Staircase({min:1,max:5,start:2});s.record(true);s.record(true);expect(s.record(true)?.to).toBe(3);});
 it('falls after 2 errors in window',()=>{const s=new Staircase({min:1,max:5,start:3});s.record(false);expect(s.record(false)?.to).toBe(2);});
 it('respects bounds',()=>{const s=new Staircase({min:1,max:2,start:2});for(let i=0;i<9;i++)s.record(true);expect(s.level).toBe(2);});
 it('median',()=>{expect(median([3,1,2])).toBe(2);expect(median([])).toBeNull();});});
