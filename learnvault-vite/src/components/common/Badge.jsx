import React from 'react';
import { theme } from '../../styles/theme';
const Badge = ({ children, color=theme.accent, size='md', style:s={} }) => {
  const sizes={sm:{padding:'1px 7px',fontSize:10},md:{padding:'2px 10px',fontSize:11},lg:{padding:'4px 14px',fontSize:13}};
  return <span style={{ ...sizes[size],background:`${color}22`,color,border:`1px solid ${color}44`,borderRadius:6,fontWeight:600,letterSpacing:'0.4px',textTransform:'uppercase',whiteSpace:'nowrap',display:'inline-block',fontFamily:theme.fontBody,...s }}>{children}</span>;
};
export default Badge;
