import React from 'react';
import { theme } from '../../styles/theme';

const ProgressBar = ({ value=0, color=theme.accent, height=6, showLabel=false, animated=true, style:s={} }) => {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, ...s }}>
      <div style={{ flex:1, background:theme.bgElevated, borderRadius:999, height, overflow:'hidden' }}>
        <div style={{ width:`${v}%`, height:'100%', background:v===100?`linear-gradient(90deg,${theme.accentGreen},${theme.accent})`:color, borderRadius:999, transition:animated?'width 0.6s ease':'none' }} />
      </div>
      {showLabel&&<span style={{ fontSize:12, color:theme.textMuted, minWidth:34, textAlign:'right', fontWeight:500 }}>{v}%</span>}
    </div>
  );
};

export const CircularProgress = ({ value=0, size=80, color=theme.accent, strokeWidth=6 }) => {
  const r=(size-strokeWidth)/2, c=2*Math.PI*r, off=c-(value/100)*c;
  return (
    <div style={{ position:'relative',width:size,height:size }}>
      <svg width={size} height={size} style={{ transform:'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={theme.bgElevated} strokeWidth={strokeWidth} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round" style={{ transition:'stroke-dashoffset 0.6s ease' }} />
      </svg>
      <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:theme.fontDisplay,fontSize:size*0.22,fontWeight:800,color }}>{value}%</div>
    </div>
  );
};
export default ProgressBar;
