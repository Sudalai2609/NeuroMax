import {applyLook} from './themes';
export interface Prefs{showKeyMapping:boolean;colourBlind:boolean;highContrast:boolean;skin:string;palette:string;signal:string;taskSignal:Record<string,string>;corners:string;pattern:boolean;lineTags:boolean;reducedMotion:boolean;letterSet:string;voice:string;rate:number;audioCues:boolean;keys:Record<string,string>;mirror:boolean;pauseMs:number;scale:number;distractionFree:boolean;queue:{m:string;min:number;warm:number}[]}
const K='coglab.prefs',D:Prefs={showKeyMapping:true,colourBlind:false,highContrast:false,skin:'sapphire',palette:'Default',signal:'Classic',taskSignal:{},corners:'hex',pattern:true,lineTags:false,reducedMotion:false,letterSet:'Classic',voice:'',rate:1.2,audioCues:false,keys:{},mirror:false,pauseMs:0,scale:1,distractionFree:false,queue:[]};
export const getPrefs=():Prefs=>{try{return{...D,...JSON.parse(localStorage.getItem(K)??'{}')};}catch{return D;}};
export const setPrefs=(p:Partial<Prefs>)=>{try{localStorage.setItem(K,JSON.stringify({...getPrefs(),...p}));}catch{/* storage unavailable */}};
const B='coglab.lastBackup';
export const lastBackup=()=>{try{return Number(localStorage.getItem(B))||0;}catch{return 0;}};
export const markBackup=()=>{try{localStorage.setItem(B,String(Date.now()));}catch{/* storage unavailable */}};
export const applyContrast=()=>{const c=document.documentElement.classList,p=getPrefs();c.toggle('hc',p.highContrast);applyLook(p);c.toggle('nokeys',!p.showKeyMapping);c.toggle('mirror',p.mirror);c.toggle('df',p.distractionFree);document.documentElement.style.setProperty('--task-scale',String(p.scale));};
