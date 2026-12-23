import {describe,expect,it} from 'vitest';
import {contrast,parseTheme,themeWarnings,toHash,validTheme,PRESETS} from './theme';
describe('theme',()=>{
 it('WCAG ratio',()=>{expect(contrast('#000000','#FFFFFF')).toBeCloseTo(21);expect(contrast('#777777','#FFFFFF')).toBeCloseTo(4.48,2);});
 it('hash round trip',()=>{const t={v:1 as const,stim:{go:'#00FF00'},names:['rot','blau','grün','gelb']};expect(parseTheme(toHash(t))).toEqual(t);});
 it('rejects bad input',()=>{for(const x of [{v:2},{v:1,x:1},{v:1,stim:{go:'red'}},{v:1,chrome:{bg:'#000000;}'}},{v:1,names:['a','a','b','c']},{v:1,tasks:{foo:{}}}])expect(validTheme(x)).toBe(false);
  expect(parseTheme('CL1.%%%')).toBeNull();});
 it('warns without altering',()=>{const t={v:1 as const,chrome:{fg:'#111111'}};expect(themeWarnings(t).join()).toContain('text on bg');expect(t.chrome.fg).toBe('#111111');});
 it('has four inks per preset',()=>{Object.values(PRESETS).forEach(p=>expect(p).toHaveLength(4));});
});
