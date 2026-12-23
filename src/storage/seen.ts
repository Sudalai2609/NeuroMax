const K='coglab.seen';
/** Tags a structural fingerprint; keeps the latest 500. */
export function tagStructure(fp:string):'fresh'|'seen'{
 try{const a:string[]=JSON.parse(localStorage.getItem(K)??'[]');if(a.includes(fp))return'seen';localStorage.setItem(K,JSON.stringify([...a,fp].slice(-500)));}catch{/* storage unavailable */}
 return'fresh';}
