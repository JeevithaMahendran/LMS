import React, { useState } from 'react';
import { theme, roleColors } from '../styles/theme';
import { Card, Button, Input, Badge, Avatar } from '../components/common';
import { useApp } from '../context/AppContext';
import { COURSES } from '../data/mockData';
import { formatDate } from '../utils/helpers';

const ACHIEVEMENTS = [
  {icon:'🚀',label:'Quick Learner',desc:'Complete 3 lessons in a day'},
  {icon:'🔥',label:'Streak Master',desc:'7-day learning streak'},
  {icon:'⭐',label:'Top Rated',desc:'Received 5-star rating'},
  {icon:'🎯',label:'Goal Setter',desc:'Set and completed a goal'},
  {icon:'💯',label:'Perfect Score',desc:'Score 100% on a quiz'},
  {icon:'🏆',label:'Champion',desc:'Complete your first course'},
];

const ProfilePage = () => {
  const { user, enrolled } = useApp();
  const [editing, setEditing] = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [form, setForm] = useState({ name:user?.name||'', email:user?.email||'', phone:user?.phone||'', bio:user?.bio||'' });

  const safeEnrolled = Array.isArray(enrolled) ? enrolled : [];
  const enrolledCourses = COURSES.filter(c=>safeEnrolled.includes(c.id));
  const upd = f => e => setForm(p=>({...p,[f]:e.target.value}));

  const handleSave = () => { setSaved(true); setEditing(false); setTimeout(()=>setSaved(false),3000); };

  return (
    <div className="page-wrapper">
      <div style={{ display:'grid', gridTemplateColumns:'320px 1fr', gap:28, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          <Card style={{ textAlign:'center', padding:32 }}>
            <div style={{ display:'flex', justifyContent:'center', marginBottom:16 }}>
              <div style={{ position:'relative', display:'inline-block' }}>
                <Avatar initials={user?.avatar||'?'} size={88} color={roleColors[user?.role]||theme.accent} />
                <button style={{ position:'absolute', bottom:0, right:0, width:26, height:26, borderRadius:'50%', background:theme.accent, border:`2px solid ${theme.bgCard}`, color:'#fff', fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>✏</button>
              </div>
            </div>
            <h2 style={{ fontFamily:theme.fontDisplay, fontSize:20, fontWeight:800, marginBottom:6 }}>{form.name}</h2>
            <div style={{ marginBottom:12 }}><Badge color={roleColors[user?.role]||theme.accent} size="lg">{user?.role}</Badge></div>
            <p style={{ color:theme.textMuted, fontSize:13, lineHeight:1.7, marginBottom:20 }}>{form.bio||'No bio added yet.'}</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {[{label:'Points',value:(user?.points||0).toLocaleString(),color:theme.accent},{label:'Streak',value:`${user?.streak||0}🔥`,color:theme.accentAmber},{label:'Courses',value:enrolledCourses.length,color:theme.accentGreen},{label:'Rank',value:'#4',color:theme.accentAlt}].map(s=>(
                <div key={s.label} style={{ background:theme.bgElevated, borderRadius:12, padding:'12px 14px', textAlign:'center' }}>
                  <div style={{ fontFamily:theme.fontDisplay, fontSize:20, fontWeight:800, color:s.color }}>{s.value}</div>
                  <div style={{ fontSize:11, color:theme.textMuted }}>{s.label}</div>
                </div>
              ))}
            </div>
            <p style={{ fontSize:12, color:theme.textDim, marginTop:16 }}>Member since {formatDate(user?.joinedDate||'2025-01-01')}</p>
          </Card>

          <Card>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:16 }}>Achievements</h3>
            <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
              {ACHIEVEMENTS.map((a,i)=>(
                <div key={i} title={a.desc} style={{ background:theme.bgElevated, border:`1px solid ${theme.borderLight}`, borderRadius:12, padding:'10px 14px', textAlign:'center', flex:'0 0 calc(33% - 6px)', cursor:'default', transition:theme.transition }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor=theme.accent}
                  onMouseLeave={e=>e.currentTarget.style.borderColor=theme.borderLight}>
                  <div style={{ fontSize:26, marginBottom:4 }}>{a.icon}</div>
                  <div style={{ fontSize:10, color:theme.textMuted, lineHeight:1.3 }}>{a.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          <Card>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700 }}>Profile Details</h3>
              <div style={{ display:'flex', gap:10 }}>
                {editing&&<Button size="sm" variant="ghost" onClick={()=>setEditing(false)}>Cancel</Button>}
                <Button size="sm" variant={editing?'primary':'secondary'} onClick={editing?handleSave:()=>setEditing(true)}>{editing?'💾 Save':'✏️ Edit'}</Button>
              </div>
            </div>
            {saved&&<div style={{ background:`${theme.accentGreen}15`, border:`1px solid ${theme.accentGreen}44`, borderRadius:10, padding:'10px 14px', color:theme.accentGreen, fontSize:13, marginBottom:20 }}>✅ Profile updated!</div>}
            <div className="grid-2">
              <Input label="Full Name" icon="👤" value={form.name} onChange={upd('name')} disabled={!editing} />
              <Input label="Email" type="email" icon="📧" value={form.email} onChange={upd('email')} disabled={!editing} />
              <Input label="Phone" icon="📱" value={form.phone} onChange={upd('phone')} placeholder="Phone number" disabled={!editing} />
              <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:16 }}>
                <label style={{ fontSize:13, color:theme.textMuted, fontWeight:500 }}>Role</label>
                <div style={{ padding:'10px 14px', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:12, fontSize:14, color:theme.textMuted, textTransform:'capitalize' }}>🔒 {user?.role}</div>
              </div>
            </div>
            <Input label="Bio" value={form.bio} onChange={upd('bio')} placeholder="Tell the community about yourself..." rows={4} disabled={!editing} />
          </Card>

          {enrolledCourses.length > 0 && (
            <Card>
              <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:16 }}>Enrolled Courses</h3>
              {enrolledCourses.map(c=>(
                <div key={c.id} style={{ display:'flex', gap:12, alignItems:'center', padding:'10px 0', borderBottom:`1px solid ${theme.border}` }}>
                  <span style={{ fontSize:28 }}>{c.thumbnail}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:600, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{c.title}</div>
                    <div style={{ fontSize:11, color:theme.textMuted }}>{c.instructor}</div>
                  </div>
                  <Badge color={c.color} size="sm">{c.level}</Badge>
                </div>
              ))}
            </Card>
          )}

          <Card>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:16 }}>Security</h3>
            <Input label="Current Password" type="password" placeholder="••••••••" />
            <Input label="New Password" type="password" placeholder="••••••••" />
            <Input label="Confirm Password" type="password" placeholder="••••••••" />
            <Button size="sm" onClick={()=>alert('Password update would be implemented with a real backend.')}>Update Password</Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
