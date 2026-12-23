import {applyLook} from './themes';
export interface Prefs{showKeyMapping:boolean;colourBlind:boolean;highContrast:boolean;skin:string;palette:string;signal:string;taskSignal:Record<string,string>;corners:string;pattern:boolean;lineTags:boolean;reducedMotion:boolean}
const K='coglab.prefs',D:Prefs={showKeyMapping:true,colourBlind:false,highContrast:false,skin:'sapphire',palette:'Default',signal:'Classic',taskSignal:{},corners:'hex',pattern:true,lineTags:false,reducedMotion:false};
export const getPrefs=():Prefs=>{try{return{...D,...JSON.parse(localStorage.getItem(K)??'{}')};}catch{return D;}};
export const setPrefs=(p:Partial<Prefs>)=>{try{localStorage.setItem(K,JSON.stringify({...getPrefs(),...p}));}catch{/* storage unavailable */}};
const B='coglab.lastBackup';
export const lastBackup=()=>{try{return Number(localStorage.getItem(B))||0;}catch{return 0;}};
export const markBackup=()=>{try{localStorage.setItem(B,String(Date.now()));}catch{/* storage unavailable */}};
export const applyContrast=()=>{const c=document.documentElement.classList,p=getPrefs();c.toggle('hc',p.highContrast);applyLook(p);c.toggle('nokeys',!p.showKeyMapping);};
