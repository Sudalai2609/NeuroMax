import {describe,expect,it} from 'vitest';
import {contrast,PALETTES,SIGNALS,SKINS,skinOf} from './themes';
describe('prebuilt themes',()=>{
 it('text and controls are legible on every skin',()=>{for(const [,a,,bg,sf] of Object.values(SKINS))for(const b of [bg,sf]){
  expect(contrast('#F8FAFC',b)).toBeGreaterThanOrEqual(4.5);expect(contrast('#94A3B8',b)).toBeGreaterThanOrEqual(4.5);expect(contrast(a,b)).toBeGreaterThanOrEqual(3);expect(contrast('#06202e',a)).toBeGreaterThanOrEqual(4.5);}});
 it('stimuli reach 3:1',()=>{const c=[...Object.values(PALETTES).flat(),...Object.values(SIGNALS).filter((x):x is string=>!!x)];
  for(const [,,,bg,sf] of Object.values(SKINS))for(const x of c)for(const b of [bg,sf])expect(contrast(x,b)).toBeGreaterThanOrEqual(3);});
 it('unknown skin falls back',()=>expect(skinOf('__proto__')[0]).toBe('Sapphire'));
});
