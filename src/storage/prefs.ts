export interface Prefs{showKeyMapping:boolean}
const K='coglab.prefs',D:Prefs={showKeyMapping:true};
export const getPrefs=():Prefs=>{try{return{...D,...JSON.parse(localStorage.getItem(K)??'{}')};}catch{return D;}};
export const setPrefs=(p:Partial<Prefs>)=>{try{localStorage.setItem(K,JSON.stringify({...getPrefs(),...p}));}catch{/* storage unavailable */}};
