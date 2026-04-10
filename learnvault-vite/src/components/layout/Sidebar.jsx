import React from 'react';
import { theme, roleColors } from '../../styles/theme';
import { Avatar, Badge } from '../common';
import { useApp } from '../../context/AppContext';

const NAV = {
  student: [
    {id:'dashboard',    icon:'⊞',  label:'Dashboard'},
    {id:'courses',      icon:'🔍', label:'Explore Courses'},
    {id:'my-courses',   icon:'🎯', label:'My Learning'},
    {id:'live-classes', icon:'🎥', label:'Live Classes'},
    {id:'forum',        icon:'💬', label:'Discussion'},
    {id:'quiz',         icon:'📝', label:'Quizzes'},
    {id:'leaderboard',  icon:'🏆', label:'Leaderboard'},
    {id:'assignments',  icon:'📂', label:'Assignments'},
    {id:'ai-chat',      icon:'🤖', label:'AI Assistant'},
    {id:'profile',      icon:'👤', label:'Profile'},
  ],
  instructor: [
    {id:'dashboard',      icon:'⊞',  label:'Dashboard'},
    {id:'my-courses',     icon:'📚', label:'My Courses'},
    {id:'create-course',  icon:'➕', label:'Create Course'},
    {id:'assignments',    icon:'📂', label:'Assignments'},
    {id:'live-classes',   icon:'🎥', label:'Live Classes'},
    {id:'forum',          icon:'💬', label:'Discussion'},
    {id:'profile',        icon:'👤', label:'Profile'},
  ],
  admin: [
    {id:'admin',      icon:'📊', label:'Admin Dashboard'},
    {id:'courses',    icon:'📚', label:'All Courses'},
    {id:'leaderboard',icon:'🏆', label:'Leaderboard'},
    {id:'profile',    icon:'👤', label:'Profile'},
  ],
};

const Sidebar = ({ activePage, onNavigate }) => {
  const { user, logout } = useApp();
  const navItems = NAV[user?.role] || NAV.student;

  return (
    <aside style={{ width:224, background:theme.bgCard, borderRight:`1px solid ${theme.border}`, height:'100vh', display:'flex', flexDirection:'column', position:'sticky', top:0, flexShrink:0, zIndex:50 }}>
      {/* Logo */}
      <div style={{ padding:'20px 20px 16px', borderBottom:`1px solid ${theme.border}` }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:28, animation:'float 3s ease-in-out infinite' }}>🎓</span>
          <span style={{ fontFamily:theme.fontDisplay, fontSize:20, fontWeight:800, background:theme.gradient, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>LearnVault</span>
        </div>
      </div>

      {/* User */}
      <div style={{ padding:'14px 16px', borderBottom:`1px solid ${theme.border}` }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <Avatar initials={user?.avatar||'?'} size={36} color={roleColors[user?.role]||theme.accent} />
          <div style={{ minWidth:0 }}>
            <div style={{ fontSize:13, fontWeight:600, color:theme.text, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{user?.name?.split(' ')[0]}</div>
            <Badge color={roleColors[user?.role]||theme.accent} size="sm">{user?.role}</Badge>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'10px 8px', overflowY:'auto' }}>
        {navItems.map(item=>{
          const isActive = activePage === item.id;
          return (
            <button key={item.id} onClick={()=>onNavigate(item.id)} style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, background:isActive?`${theme.accent}20`:'transparent', border:`1px solid ${isActive?theme.accent+'44':'transparent'}`, color:isActive?theme.accent:theme.textMuted, fontWeight:isActive?600:400, fontSize:14, cursor:'pointer', transition:theme.transition, marginBottom:2, textAlign:'left', fontFamily:theme.fontBody }}
              onMouseEnter={e=>{ if(!isActive){e.currentTarget.style.background=theme.bgElevated;e.currentTarget.style.color=theme.text;} }}
              onMouseLeave={e=>{ if(!isActive){e.currentTarget.style.background='transparent';e.currentTarget.style.color=theme.textMuted;} }}>
              <span style={{ fontSize:16, flexShrink:0 }}>{item.icon}</span>{item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{ padding:'10px 8px', borderTop:`1px solid ${theme.border}` }}>
        <button onClick={logout} style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, background:'transparent', border:'1px solid transparent', color:theme.textMuted, fontSize:14, cursor:'pointer', fontFamily:theme.fontBody, transition:theme.transition }}
          onMouseEnter={e=>{e.currentTarget.style.background=`${theme.accentAlt}15`;e.currentTarget.style.color=theme.accentAlt;}}
          onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color=theme.textMuted;}}>
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
