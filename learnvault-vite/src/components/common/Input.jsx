import React, { useState } from 'react';
import { theme } from '../../styles/theme';
const Input = ({ label,type='text',value,onChange,placeholder,rows,error,icon,style:s={},required=false,disabled=false }) => {
  const [focused,setFocused]=useState(false);
  const iStyle = { width:'100%',background:theme.bgElevated,border:`1px solid ${error?theme.accentAlt:focused?theme.accent:theme.border}`,borderRadius:theme.radiusMd,padding:icon?'10px 14px 10px 40px':'10px 14px',color:theme.text,fontSize:14,fontFamily:theme.fontBody,transition:theme.transition,opacity:disabled?0.5:1,cursor:disabled?'not-allowed':'text' };
  return (
    <div style={{ marginBottom:error?8:16,...s }}>
      {label&&<label style={{ display:'block',fontSize:13,color:focused?theme.accent:theme.textMuted,marginBottom:6,fontWeight:500,transition:theme.transition }}>{label}{required&&<span style={{ color:theme.accentAlt,marginLeft:2 }}>*</span>}</label>}
      <div style={{ position:'relative' }}>
        {icon&&<span style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:16,color:theme.textMuted,pointerEvents:'none' }}>{icon}</span>}
        {rows
          ? <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} disabled={disabled} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={{...iStyle,resize:'vertical',lineHeight:1.6}} />
          : <input type={type} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={iStyle} />
        }
      </div>
      {error&&<p style={{ color:theme.accentAlt,fontSize:12,marginTop:4 }}>⚠ {error}</p>}
    </div>
  );
};
export default Input;
