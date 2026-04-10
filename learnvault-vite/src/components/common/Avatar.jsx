import React from 'react';
import { theme } from '../../styles/theme';
const Avatar = ({ initials, size=36, color=theme.accent, src, style:s={} }) => {
  if (src) return <img src={src} alt={initials} style={{ width:size,height:size,borderRadius:'50%',objectFit:'cover',flexShrink:0,border:`2px solid ${color}44`,...s }} />;
  return (
    <div style={{ width:size,height:size,borderRadius:'50%',background:`linear-gradient(135deg,${color}CC,${color}66)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:size*0.35,fontWeight:700,color:'#fff',fontFamily:theme.fontDisplay,flexShrink:0,border:`1.5px solid ${color}44`,userSelect:'none',...s }}>
      {initials}
    </div>
  );
};
export default Avatar;
