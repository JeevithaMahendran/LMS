import React from 'react';
import { theme } from '../../styles/theme';
import Button from './Button';
const EmptyState = ({ icon='📭',title='Nothing here yet',description='',actionLabel,onAction,style:s={} }) => (
  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'64px 32px',textAlign:'center',...s }}>
    <div style={{ fontSize:64,marginBottom:20,animation:'float 3s ease-in-out infinite' }}>{icon}</div>
    <h3 style={{ fontFamily:theme.fontDisplay,fontSize:20,fontWeight:700,marginBottom:8 }}>{title}</h3>
    {description&&<p style={{ color:theme.textMuted,fontSize:14,maxWidth:320,lineHeight:1.7,marginBottom:24 }}>{description}</p>}
    {actionLabel&&onAction&&<Button onClick={onAction}>{actionLabel}</Button>}
  </div>
);
export default EmptyState;
