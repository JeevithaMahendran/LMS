import React, { useEffect } from 'react';
import { theme } from '../../styles/theme';
const Modal = ({ isOpen,onClose,title,children,maxWidth=540,footer }) => {
  useEffect(()=>{ const h=e=>{if(e.key==='Escape')onClose();}; if(isOpen)document.addEventListener('keydown',h); return()=>document.removeEventListener('keydown',h); },[isOpen,onClose]);
  useEffect(()=>{ document.body.style.overflow=isOpen?'hidden':''; return()=>{document.body.style.overflow='';}; },[isOpen]);
  if(!isOpen) return null;
  return (
    <div onClick={e=>{if(e.target===e.currentTarget)onClose();}} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',backdropFilter:'blur(4px)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }}>
      <div className="scale-in" style={{ background:theme.bgCard,border:`1px solid ${theme.border}`,borderRadius:theme.radiusXl,width:'100%',maxWidth,maxHeight:'90vh',display:'flex',flexDirection:'column',overflow:'hidden' }}>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 28px',borderBottom:`1px solid ${theme.border}`,flexShrink:0 }}>
          <h2 style={{ fontFamily:theme.fontDisplay,fontSize:20,fontWeight:700 }}>{title}</h2>
          <button onClick={onClose} style={{ background:theme.bgElevated,border:`1px solid ${theme.border}`,color:theme.textMuted,borderRadius:8,padding:'6px 10px',fontSize:16,cursor:'pointer' }}>✕</button>
        </div>
        <div style={{ padding:'24px 28px',overflowY:'auto',flex:1 }}>{children}</div>
        {footer&&<div style={{ padding:'16px 28px',borderTop:`1px solid ${theme.border}`,flexShrink:0 }}>{footer}</div>}
      </div>
    </div>
  );
};
export default Modal;
