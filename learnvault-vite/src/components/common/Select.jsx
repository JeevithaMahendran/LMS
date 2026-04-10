import React, { useState } from 'react';
import { theme } from '../../styles/theme';
const Select = ({ label,value,onChange,options=[],style:s={} }) => {
  const [focused,setFocused]=useState(false);
  return (
    <div style={{ marginBottom:16,...s }}>
      {label&&<label style={{ display:'block',fontSize:13,color:theme.textMuted,marginBottom:6,fontWeight:500 }}>{label}</label>}
      <select value={value} onChange={onChange} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={{ width:'100%',background:theme.bgElevated,border:`1px solid ${focused?theme.accent:theme.border}`,borderRadius:theme.radiusMd,padding:'10px 14px',color:theme.text,fontSize:14,fontFamily:theme.fontBody,cursor:'pointer',transition:theme.transition }}>
        {options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}
      </select>
    </div>
  );
};
export default Select;
