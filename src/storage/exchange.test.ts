import {describe,it,expect} from 'vitest';
import {buildBackup,modulesCsv,planImport,sessionsCsv,trialsCsv} from './exchange';import type {SessionRecord,TrialRecord} from '../types';
const S=(id:string):SessionRecord=>({id,mode:'daily',startedAt:'2026-12-20T10:00:00Z',slots:['gonogo'],slotMs:180000,activeMs:180000,completed:true,interruptions:[],device:null,
 results:[{moduleId:'gonogo',accuracy:0.9,medianRt:300,trials:2,validTrials:2,levelChanges:[],peakLevel:1,extra:{lapses:1}}]});
const T=(sid:string,o:Partial<TrialRecord>={}):TrialRecord=>({sessionId:sid,moduleId:'gonogo',trial:1,level:1,stimulus:{kind:'go'},correct:'press',response:'press',isCorrect:true,onsetMs:10,responseMs:310,rtMs:300,valid:true,error:'none',...o});
describe('import validation',()=>{
 const b=buildBackup([S('a'),S('b')],[T('a'),T('a',{trial:2}),T('b')],[{moduleId:'gonogo',level:2}],{showKeyMapping:true});
 it('round-trips a backup into an empty store',()=>{const p=planImport(JSON.parse(JSON.stringify(b)),new Set(),new Set());
  if('error' in p)throw new Error(p.error);expect(p.sessions).toHaveLength(2);expect(p.trials).toHaveLength(3);expect(p.profiles).toHaveLength(1);expect(p.duplicates).toBe(0);});
 it('never replaces existing sessions or profiles, and skips their trials',()=>{const p=planImport(JSON.parse(JSON.stringify(b)),new Set(['a']),new Set(['gonogo']));
  if('error' in p)throw new Error(p.error);expect(p.sessions.map(s=>s.id)).toEqual(['b']);expect(p.trials).toHaveLength(1);expect(p.duplicates).toBe(1);expect(p.profiles).toHaveLength(0);expect(p.skippedProfiles).toBe(1);});
 it('rejects corrupted records individually and rejects foreign files',()=>{
  const bad:any=JSON.parse(JSON.stringify(b));bad.sessions[0].mode='weird';bad.trials[1].rtMs='fast';
  const p=planImport(bad,new Set(),new Set());if('error' in p)throw new Error(p.error);
  expect(p.invalidSessions).toBe(1);expect(p.invalidTrials).toBe(1);expect(p.sessions.map(s=>s.id)).toEqual(['b']);
  expect('error' in planImport({hello:1},new Set(),new Set())).toBe(true);expect('error' in planImport({...b,version:99},new Set(),new Set())).toBe(true);});
});
describe('csv',()=>{
 it('escapes commas, quotes and newlines, and includes headers',()=>{
  const c=trialsCsv([T('a',{response:'he said "hi", ok\nbye'})]);expect(c.split('\r\n')[0]).toContain('sessionId,moduleId,trial');expect(c).toContain('"he said ""hi"", ok\nbye"');});
 it('session and module csv have one row per record',()=>{expect(sessionsCsv([S('a'),S('b')]).trim().split('\r\n')).toHaveLength(3);
  const m=modulesCsv([S('a')]).trim().split('\r\n');expect(m).toHaveLength(2);expect(m[0]).toContain('lapses');expect(m[1]).toContain('gonogo');});
});
