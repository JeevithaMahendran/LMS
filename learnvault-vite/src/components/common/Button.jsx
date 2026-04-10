import React, { useState } from 'react';
import { theme } from '../../styles/theme';
const Button = ({ children, onClick, variant='primary', size='md', style:s={}, disabled=false, fullWidth=false, loading=false }) => {
  const [hovered, setHovered] = useState(false);
  const sizes = { sm:{padding:'6px 14px',fontSize:13,borderRadius:8}, md:{padding:'10px 20px',fontSize:14,borderRadius:10}, lg:{padding:'14px 28px',fontSize:15,borderRadius:12} };
  const variants = {
    primary:   { background:theme.gradient, color:'#fff', border:'none', boxShadow:hovered?'0 4px 20px rgba(108,99,255,0.4)':'none' },
    secondary: { background:'transparent', color:theme.text, border:`1px solid ${hovered?theme.accent:theme.borderLight}` },
    ghost:     { background:hovered?theme.bgElevated:'transparent', color:theme.textMuted, border:'none' },
    danger:    { background:`${theme.accentAlt}22`, color:theme.accentAlt, border:`1px solid ${theme.accentAlt}44` },
    success:   { background:`${theme.accentGreen}22`, color:theme.accentGreen, border:`1px solid ${theme.accentGreen}44` },
    warning:   { background:`${theme.accentAmber}22`, color:theme.accentAmber, border:`1px solid ${theme.accentAmber}44` },
    info:      { background:`${theme.accent}22`, color:theme.accent, border:`1px solid ${theme.accent}44` },
  };
  return (
    <button onClick={onClick} disabled={disabled||loading} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
      style={{ ...sizes[size], ...(variants[variant]||variants.primary), fontFamily:theme.fontBody, fontWeight:600, cursor:(disabled||loading)?'not-allowed':'pointer', opacity:(disabled||loading)?0.5:1, transition:theme.transition, display:'inline-flex', alignItems:'center', justifyContent:'center', gap:8, transform:hovered&&!disabled?'translateY(-1px)':'translateY(0)', width:fullWidth?'100%':'auto', ...s }}>
      {loading?(<><span style={{ width:14,height:14,border:'2px solid currentColor',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.6s linear infinite',display:'inline-block' }} />Loading...</>):children}
    </button>
  );
};
export default Button;
