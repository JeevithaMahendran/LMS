import React from 'react';
import { theme } from '../../styles/theme';
import { useApp } from '../../context/AppContext';

const STYLES = {
  success: { bg:theme.accentGreen,  icon:'✅' },
  error:   { bg:theme.accentAlt,    icon:'❌' },
  info:    { bg:theme.accent,       icon:'ℹ️' },
  warning: { bg:theme.accentAmber,  icon:'⚠️' },
};

const ToastItem = ({ toast, onRemove }) => {
  const s = STYLES[toast.type] || STYLES.success;
  return (
    <div className="slide-in-right" onClick={()=>onRemove(toast.id)} style={{ display:'flex', alignItems:'center', gap:12, padding:'13px 18px', background:theme.bgCard, border:`1px solid ${s.bg}55`, borderLeft:`4px solid ${s.bg}`, borderRadius:12, boxShadow:'0 8px 32px rgba(0,0,0,0.4)', minWidth:280, maxWidth:380, cursor:'pointer', transition:theme.transition }}
      onMouseEnter={e=>e.currentTarget.style.transform='translateX(-4px)'}
      onMouseLeave={e=>e.currentTarget.style.transform='translateX(0)'}>
      <span style={{ fontSize:18,flexShrink:0 }}>{s.icon}</span>
      <span style={{ fontSize:14,color:theme.text,flex:1,lineHeight:1.4 }}>{toast.message}</span>
      <span style={{ color:theme.textDim,fontSize:16,flexShrink:0 }}>✕</span>
    </div>
  );
};

const ToastContainer = () => {
  const { toasts, removeToast } = useApp();
  if (!toasts||!toasts.length) return null;
  return (
    <div style={{ position:'fixed',bottom:24,right:24,display:'flex',flexDirection:'column',gap:10,zIndex:9999 }}>
      {toasts.map(t=><ToastItem key={t.id} toast={t} onRemove={removeToast} />)}
    </div>
  );
};
export default ToastContainer;
