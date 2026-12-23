import type {Cell} from './logic';
const FILL=[0,0.3,0.65,1],SIDES=[0,3,4,5,6];
const POS:Record<number,[number,number][]>={1:[[50,50]],2:[[30,50],[70,50]],3:[[50,28],[30,68],[70,68]],4:[[30,30],[70,30],[30,70],[70,70]]};
const poly=(cx:number,cy:number,r:number,k:number)=>Array.from({length:k},(_,i)=>{const a=(-90+360*i/k)*Math.PI/180;return `${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`;}).join(' ');
export function Tile({cell,size=96}:{cell:Cell|null;size?:number}){
 return(<svg data-task="raven" role="img" aria-label={cell?`Tile: count ${cell.count}, shape ${cell.shape}, size ${cell.size}, fill ${cell.fill}, rotation ${cell.rot*45}, lines ${cell.mask}`:"Missing tile"} viewBox="0 0 100 100" width={size} height={size} className="bg-surface border border-line">
  {cell&&['M4 50H96','M50 4V96','M4 4L96 96','M96 4L4 96'].map((d,i)=>cell.mask&(1<<i)?<path key={d} d={d} style={{stroke:'var(--stim-raven,#FBBF24)'}} strokeWidth="4"/>:null)}
  {cell===null?<text x="50" y="62" textAnchor="middle" fontSize="40" fill="#94A3B8">?</text>:(POS[cell.count]??[]).map(([cx,cy],i)=>{
   const r=(cell.count===1?30:cell.count===2?17:14)*[0.55,0.75,1][cell.size]!,sides=SIDES[cell.shape]!;
   return(<g key={i} transform={`rotate(${cell.rot*45} ${cx} ${cy})`}>
    {sides===0?<circle cx={cx} cy={cy} r={r} style={{fill:'var(--stim-shape,#38BDF8)'}} fillOpacity={FILL[cell.fill]} stroke="#F8FAFC" strokeWidth="2"/>
     :<polygon points={poly(cx,cy,r,sides)} style={{fill:'var(--stim-shape,#38BDF8)'}} fillOpacity={FILL[cell.fill]} stroke="#F8FAFC" strokeWidth="2"/>}
    <circle cx={cx} cy={cy-r*0.55} r={Math.max(2,r*0.14)} fill="#F8FAFC"/></g>);})}</svg>);}
