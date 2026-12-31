import { T, F } from "./theme.js";

export default function Wordmark({size=22,inverted=false,iconOnly=false}){
  const c=inverted?"#fff":T.textPrimary;
  return(<div style={{display:"flex",alignItems:"center",gap:Math.round(size*.42),userSelect:"none",flexShrink:0}}>
    <div style={{width:size*1.36,height:size*1.36,background:inverted?"#fff":T.brand,color:inverted?T.brand:"#fff",borderRadius:Math.round(size*.4),display:"flex",alignItems:"center",justifyContent:"center"}}>
      <svg width={size*.74} height={size*.74} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 2.5h5.5L12 5v8.5H4z"/><path d="M6.3 9.2l1.3 1.3 2.4-2.6"/>
      </svg>
    </div>
    {!iconOnly&&<span style={{fontFamily:F.ui,fontSize:size*.86,fontWeight:650,color:c,letterSpacing:"-.02em"}}>invoiq</span>}
  </div>);
}
