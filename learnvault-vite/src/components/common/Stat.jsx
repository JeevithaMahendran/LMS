import React from 'react';
import { theme } from '../../styles/theme';
const Stat = ({ label, value, icon, color=theme.accent, trend, style:s={} }) => (
  <div style={{ background:theme.bgElevated, borderRadius:theme.radiusMd, padding:'18px 20px', border:`1px solid ${theme.border}`, transition:theme.transition, ...s }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontSize:20 }}>{icon}</span>
        <span style={{ fontSize:12, color:theme.textMuted, fontWeight:500, textTransform:'uppercase', letterSpacing:'0.5px' }}>{label}</span>
      </div>
      {trend!==undefined&&<span style={{ fontSize:12, color:trend>=0?theme.accentGreen:theme.accentAlt, fontWeight:600 }}>{trend>=0?'▲':'▼'} {Math.abs(trend)}%</span>}
    </div>
    <div style={{ fontSize:28, fontWeight:800, fontFamily:theme.fontDisplay, color }}>{value}</div>
  </div>
);
export default Stat;
