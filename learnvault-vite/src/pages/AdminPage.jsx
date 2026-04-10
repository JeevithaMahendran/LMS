import React, { useState } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Badge, Stat, ProgressBar } from '../components/common';
import { useApp } from '../context/AppContext';
import { ADMIN_STATS } from '../data/mockData';

const AdminPage = () => {
  const { users, courses, liveClasses, forumPosts, deleteUser, toggleBlockUser, deleteCourse, approveCourse, cancelLiveClass, deleteForumPost, showToast } = useApp();
  const [tab, setTab] = useState('overview');
  const [filterRole, setFilterRole] = useState('all');
  const [confirm, setConfirm] = useState(null);

  const safeUsers   = Array.isArray(users)      ? users      : [];
  const safeCourses = Array.isArray(courses)     ? courses    : [];
  const safePosts   = Array.isArray(forumPosts)  ? forumPosts : [];
  const safeClasses = Array.isArray(liveClasses) ? liveClasses: [];

  const filteredUsers = filterRole === 'all' ? safeUsers : safeUsers.filter(u => u.role === filterRole);

  const handleConfirm = (action, label) => setConfirm({ action, label });
  const execConfirm = () => { if(confirm) { confirm.action(); setConfirm(null); } };

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const salesData = [120,145,132,168,190,210,185,225,242,215,280,320];
  const maxSales = Math.max(...salesData);

  const TABS = [
    {id:'overview', label:'📊 Overview'},
    {id:'users',    label:'👥 Users'},
    {id:'courses',  label:'📚 Courses'},
    {id:'forum',    label:'💬 Moderation'},
    {id:'classes',  label:'🎥 Live Classes'},
  ];

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:4 }}>Admin Dashboard</h2>
        <p style={{ color:theme.textMuted }}>Manage users, courses, and platform activity</p>
      </div>

      {/* Confirm dialog */}
      {confirm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ background:theme.bgCard, border:`1px solid ${theme.border}`, borderRadius:16, padding:32, maxWidth:360, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:40, marginBottom:12 }}>⚠️</div>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700, marginBottom:8 }}>Confirm Action</h3>
            <p style={{ color:theme.textMuted, marginBottom:20 }}>{confirm.label}</p>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <Button variant="danger" onClick={execConfirm}>Confirm</Button>
              <Button variant="secondary" onClick={()=>setConfirm(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:28, borderBottom:`1px solid ${theme.border}` }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ padding:'10px 20px', border:'none', borderBottom:`2px solid ${tab===t.id?theme.accent:'transparent'}`, background:'transparent', color:tab===t.id?theme.accent:theme.textMuted, fontWeight:tab===t.id?600:400, fontSize:14, cursor:'pointer', fontFamily:theme.fontBody, transition:theme.transition }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <>
          <div className="grid-4" style={{ marginBottom:28 }}>
            <Stat label="Total Users"    value={safeUsers.length}                           icon="👥" color={theme.accent}      trend={8}  />
            <Stat label="Active Courses" value={safeCourses.filter(c=>c.approved).length}  icon="📚" color={theme.accentGreen}  trend={12} />
            <Stat label="Revenue"        value={ADMIN_STATS.totalRevenue}                   icon="💰" color={theme.accentAmber}  trend={18} />
            <Stat label="Completion"     value={`${ADMIN_STATS.completionRate}%`}           icon="✅" color={theme.accentAlt}    trend={3}  />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:24, marginBottom:24 }}>
            <Card>
              <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:20 }}>Monthly Revenue (₹)</h3>
              <div style={{ display:'flex', alignItems:'flex-end', gap:5, height:160 }}>
                {salesData.map((v,i)=>(
                  <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                    <div style={{ width:'100%', height:Math.round((v/maxSales)*140), background:i===2?theme.gradient:`${theme.accent}44`, borderRadius:'5px 5px 3px 3px', minHeight:4 }} />
                    <span style={{ fontSize:9, color:theme.textDim }}>{MONTHS[i]}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:16 }}>Platform Stats</h3>
              {[['New Users Today', ADMIN_STATS.newUsersToday, theme.accentGreen],['Active Sessions', ADMIN_STATS.activeSessions, theme.accent],['Support Tickets', ADMIN_STATS.supportTickets, theme.accentAlt],['Pending Approvals', safeCourses.filter(c=>!c.approved).length, theme.accentAmber]].map(([l,v,c])=>(
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'11px 0', borderBottom:`1px solid ${theme.border}` }}>
                  <span style={{ fontSize:13, color:theme.textMuted }}>{l}</span>
                  <span style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:800, color:c }}>{v}</span>
                </div>
              ))}
            </Card>
          </div>
          <Card>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:20 }}>Top Courses</h3>
            {safeCourses.slice(0,4).map((c,i)=>(
              <div key={c.id} style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
                <span style={{ color:theme.textMuted, fontFamily:theme.fontDisplay, fontWeight:700, width:20 }}>#{i+1}</span>
                <div style={{ width:40, height:40, borderRadius:10, background:`${c.color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{c.thumbnail}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:600, marginBottom:4, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{c.title}</div>
                  <ProgressBar value={Math.round((c.students/25000)*100)} color={c.color} height={5} />
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontSize:13, fontWeight:700 }}>{c.students.toLocaleString()}</div>
                  <div style={{ fontSize:10, color:theme.textMuted }}>students</div>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <>
          <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
            {['all','student','instructor','admin'].map(r=>(
              <button key={r} onClick={()=>setFilterRole(r)} style={{ padding:'6px 16px', borderRadius:20, border:`1px solid ${filterRole===r?theme.accent:theme.border}`, background:filterRole===r?`${theme.accent}20`:'transparent', color:filterRole===r?theme.accent:theme.textMuted, fontSize:13, cursor:'pointer', fontFamily:theme.fontBody, fontWeight:filterRole===r?600:400, textTransform:'capitalize' }}>{r}</button>
            ))}
            <span style={{ marginLeft:'auto', fontSize:13, color:theme.textMuted, alignSelf:'center' }}>{filteredUsers.length} users</span>
          </div>
          <Card style={{ padding:0, overflow:'hidden' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:theme.bgElevated }}>
                  {['User','Email','Role','Status','Actions'].map(h=>(
                    <th key={h} style={{ padding:'12px 20px', textAlign:'left', fontSize:12, color:theme.textMuted, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u=>(
                  <tr key={u.id} style={{ borderTop:`1px solid ${theme.border}` }}>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                        <div style={{ width:34, height:34, borderRadius:'50%', background:`${theme.accent}20`, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:12, color:theme.accent, fontFamily:theme.fontDisplay }}>{u.avatar}</div>
                        <span style={{ fontSize:14, fontWeight:600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:'14px 20px', fontSize:13, color:theme.textMuted }}>{u.email}</td>
                    <td style={{ padding:'14px 20px' }}><Badge color={u.role==='admin'?theme.accentAlt:u.role==='instructor'?theme.accentAmber:theme.accent}>{u.role}</Badge></td>
                    <td style={{ padding:'14px 20px' }}><Badge color={u.blocked?theme.accentAlt:theme.accentGreen}>{u.blocked?'Blocked':'Active'}</Badge></td>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', gap:8 }}>
                        <Button size="sm" variant={u.blocked?'success':'warning'} onClick={()=>handleConfirm(()=>toggleBlockUser(u.id),u.blocked?`Unblock ${u.name}?`:`Block ${u.name}?`)}>
                          {u.blocked?'Unblock':'Block'}
                        </Button>
                        {u.role !== 'admin' && (
                          <Button size="sm" variant="danger" onClick={()=>handleConfirm(()=>deleteUser(u.id),`Delete ${u.name}? This cannot be undone.`)}>Delete</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {/* COURSES */}
      {tab === 'courses' && (
        <>
          <div style={{ fontSize:14, color:theme.textMuted, marginBottom:16 }}>
            {safeCourses.filter(c=>!c.approved).length} pending approval · {safeCourses.filter(c=>c.approved).length} approved
          </div>
          <Card style={{ padding:0, overflow:'hidden' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:theme.bgElevated }}>
                  {['Course','Instructor','Students','Rating','Status','Actions'].map(h=>(
                    <th key={h} style={{ padding:'12px 20px', textAlign:'left', fontSize:12, color:theme.textMuted, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {safeCourses.map(c=>(
                  <tr key={c.id} style={{ borderTop:`1px solid ${theme.border}` }}>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                        <span style={{ fontSize:22 }}>{c.thumbnail}</span>
                        <span style={{ fontSize:13, fontWeight:600, maxWidth:180, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{c.title}</span>
                      </div>
                    </td>
                    <td style={{ padding:'14px 20px', fontSize:13, color:theme.textMuted }}>{c.instructor}</td>
                    <td style={{ padding:'14px 20px', fontSize:13, fontWeight:700 }}>{c.students.toLocaleString()}</td>
                    <td style={{ padding:'14px 20px', fontSize:13, color:theme.accentAmber }}>⭐ {c.rating}</td>
                    <td style={{ padding:'14px 20px' }}><Badge color={c.approved?theme.accentGreen:theme.accentAmber}>{c.approved?'Approved':'Pending'}</Badge></td>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', gap:8 }}>
                        {!c.approved && <Button size="sm" variant="success" onClick={()=>approveCourse(c.id)}>Approve</Button>}
                        <Button size="sm" variant="danger" onClick={()=>handleConfirm(()=>deleteCourse(c.id),`Delete "${c.title}"?`)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {/* FORUM MODERATION */}
      {tab === 'forum' && (
        <div>
          <p style={{ color:theme.textMuted, marginBottom:20 }}>{safePosts.length} total posts</p>
          {safePosts.map(post=>(
            <Card key={post.id} style={{ marginBottom:14, padding:'16px 18px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ display:'flex', gap:10, marginBottom:8 }}>
                    <span style={{ fontWeight:600, fontSize:13 }}>{post.user}</span>
                    <span style={{ fontSize:11, color:theme.textMuted }}>{post.time}</span>
                  </div>
                  <p style={{ fontSize:14, color:theme.text, lineHeight:1.6 }}>{post.text}</p>
                </div>
                <Button size="sm" variant="danger" onClick={()=>handleConfirm(()=>deleteForumPost(post.id,post.user,'admin'),`Delete this post?`)}>🗑 Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* LIVE CLASSES */}
      {tab === 'classes' && (
        <div className="grid-2">
          {safeClasses.map(cls=>(
            <Card key={cls.id} style={{ padding:20 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
                <Badge color={cls.cancelled?theme.accentAlt:theme.accentGreen}>{cls.cancelled?'Cancelled':'Scheduled'}</Badge>
                <Badge color={theme.accent}>{cls.platform}</Badge>
              </div>
              <h3 style={{ fontFamily:theme.fontDisplay, fontSize:15, fontWeight:700, marginBottom:6 }}>{cls.title}</h3>
              <p style={{ fontSize:13, color:theme.textMuted, marginBottom:4 }}>by {cls.instructor}</p>
              <p style={{ fontSize:12, color:theme.textMuted, marginBottom:12 }}>📅 {cls.date} · ⏰ {cls.time}</p>
              {!cls.cancelled && (
                <Button size="sm" variant="danger" fullWidth onClick={()=>handleConfirm(()=>cancelLiveClass(cls.id),`Cancel "${cls.title}"?`)}>Cancel Class</Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
export default AdminPage;
