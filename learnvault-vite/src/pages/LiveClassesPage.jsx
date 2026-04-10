import React, { useState } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Badge } from '../components/common';
import { useApp } from '../context/AppContext';

const makeCalUrl = (cls) => {
  try {
    const [y,mo,d] = cls.date.split('-').map(Number);
    const t = cls.time.replace(' IST','').replace(' PM','').replace(' AM','');
    const [hStr,mStr] = t.split(':');
    let h = parseInt(hStr); const m = parseInt(mStr||'0');
    if (cls.time.includes('PM')&&h!==12) h+=12;
    if (cls.time.includes('AM')&&h===12) h=0;
    const start = new Date(y,mo-1,d,h,m);
    const dur   = parseFloat(cls.duration.replace('h',''));
    const end   = new Date(start.getTime()+dur*3600000);
    const fmt   = dt => dt.toISOString().replace(/[-:.]/g,'').slice(0,15)+'Z';
    const p     = new URLSearchParams({ action:'TEMPLATE', text:cls.title, dates:`${fmt(start)}/${fmt(end)}`, details:`Instructor: ${cls.instructor}\nPlatform: ${cls.platform}`, location:cls.platform });
    return `https://calendar.google.com/calendar/render?${p}`;
  } catch { return 'https://calendar.google.com'; }
};

const dateLabel = (dateStr) => {
  const d=new Date(dateStr+'T00:00:00'), today=new Date(); today.setHours(0,0,0,0);
  const diff=Math.round((d-today)/86400000);
  if(diff===0) return {label:'Today',urgent:true};
  if(diff===1) return {label:'Tomorrow',urgent:false};
  if(diff>0&&diff<=7) return {label:`In ${diff} days`,urgent:false};
  return {label:d.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}),urgent:false};
};

const RecordingModal = ({ cls, onClose }) => {
  const [playing, setPlaying] = useState(false);
  const [pos, setPos]         = useState(0);
  return (
    <div onClick={e=>{if(e.target===e.currentTarget)onClose();}} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.88)',backdropFilter:'blur(4px)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }}>
      <div className="scale-in" style={{ background:theme.bgCard,border:`1px solid ${theme.border}`,borderRadius:20,width:'100%',maxWidth:700,overflow:'hidden' }}>
        <div onClick={()=>setPlaying(p=>!p)} style={{ background:'#000',aspectRatio:'16/9',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',position:'relative' }}>
          <div style={{ position:'absolute',inset:0,background:'linear-gradient(135deg,rgba(108,99,255,0.15),transparent)' }} />
          <div style={{ textAlign:'center',zIndex:1 }}>
            <div style={{ width:64,height:64,borderRadius:'50%',background:playing?'rgba(255,255,255,0.15)':`${theme.accent}CC`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:26,margin:'0 auto 12px' }}>{playing?'⏸':'▶'}</div>
            <p style={{ color:'rgba(255,255,255,0.8)',fontSize:14,fontWeight:600 }}>{cls.title}</p>
            <p style={{ color:'rgba(255,255,255,0.4)',fontSize:12,marginTop:4 }}>Recorded: {cls.date}</p>
          </div>
          <div onClick={e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();setPos(Math.round(((e.clientX-r.left)/r.width)*100));}} style={{ position:'absolute',bottom:0,left:0,right:0,height:5,background:'rgba(255,255,255,0.15)',cursor:'pointer' }}>
            <div style={{ width:`${pos}%`,height:'100%',background:theme.accent }} />
          </div>
        </div>
        <div style={{ padding:'20px 24px' }}>
          <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14 }}>
            <div><h3 style={{ fontFamily:theme.fontDisplay,fontSize:17,fontWeight:700 }}>{cls.title}</h3><p style={{ color:theme.textMuted,fontSize:13,marginTop:2 }}>{cls.instructor} · {cls.duration}</p></div>
            <Badge color={theme.accentAlt}>🔴 Recording</Badge>
          </div>
          <div style={{ display:'flex',gap:10 }}>
            <Button onClick={()=>setPlaying(p=>!p)} style={{ flex:1,justifyContent:'center' }}>{playing?'⏸ Pause':'▶ Play Recording'}</Button>
            <Button variant="secondary" onClick={()=>alert('Download started (demo)')}>⬇ Download</Button>
            <Button variant="secondary" onClick={onClose}>Close</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const LiveClassesPage = () => {
  const { liveClasses, addLiveClass, showToast, user } = useApp();
  const safeClasses = Array.isArray(liveClasses) ? liveClasses : [];
  const [tab,        setTab]        = useState('upcoming');
  const [recording,  setRecording]  = useState(null);
  const [reminded,   setReminded]   = useState(new Set());
  const [showForm,   setShowForm]   = useState(false);
  const [newClass,   setNewClass]   = useState({ title:'', date:'', time:'', duration:'1h', platform:'Zoom', link:'', courseId:1 });

  const upcoming = safeClasses.filter(c => !c.cancelled);
  const past = [
    { id:10, title:'React State Management Deep Dive', instructor:'Sarah Chen',    date:'2026-03-10', time:'7:00 PM IST', duration:'2h',   platform:'Zoom',       recording:true },
    { id:11, title:'Intro to NumPy & Pandas',          instructor:'Dr. Raj Kumar', date:'2026-03-05', time:'6:00 PM IST', duration:'1.5h', platform:'Google Meet', recording:true },
    { id:12, title:'CSS Grid & Flexbox Masterclass',   instructor:'Maya Patel',    date:'2026-02-28', time:'8:00 PM IST', duration:'1.5h', platform:'Zoom',       recording:false },
  ];

  const pColor = { Zoom:theme.accent, 'Google Meet':theme.accentGreen };
  const pIcon  = { Zoom:'📹', 'Google Meet':'📺' };

  const handleJoin = cls => {
    window.open(cls.link||`https://zoom.us/j/demo${cls.id}`,'_blank','noopener');
    showToast(`🚀 Opening ${cls.platform}...`,'info');
  };
  const handleCalendar = cls => {
    window.open(makeCalUrl(cls),'_blank','noopener');
    showToast('📆 Google Calendar opened!','info');
  };
  const handleReminder = cls => {
    setReminded(p=>{ const n=new Set(p); if(n.has(cls.id)){n.delete(cls.id);showToast('🔕 Reminder cancelled','info');}else{n.add(cls.id);showToast(`🔔 Reminder set for "${cls.title}"!`);} return n; });
  };
  const handleSchedule = () => {
    if (!newClass.title||!newClass.date||!newClass.time) { showToast('Fill all required fields','error'); return; }
    addLiveClass({ id:Date.now(), ...newClass, instructor:user.name, cancelled:false });
    setShowForm(false);
    setNewClass({title:'',date:'',time:'',duration:'1h',platform:'Zoom',link:'',courseId:1});
  };

  return (
    <div className="page-wrapper">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:4 }}>🎥 Live Classes</h2>
          <p style={{ color:theme.textMuted }}>Join live sessions · All buttons open real platforms</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          {user?.role === 'instructor' && <Button onClick={()=>setShowForm(p=>!p)}>➕ Schedule Class</Button>}
          <Badge color={theme.accentGreen}>{upcoming.length} Upcoming</Badge>
        </div>
      </div>

      {/* Schedule Form (instructor) */}
      {showForm && user?.role === 'instructor' && (
        <Card style={{ marginBottom:24, padding:24 }}>
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:16 }}>Schedule New Class</h3>
          <div className="grid-2">
            <div><label style={{ fontSize:13, color:theme.textMuted, display:'block', marginBottom:6 }}>Title *</label>
              <input value={newClass.title} onChange={e=>setNewClass(p=>({...p,title:e.target.value}))} placeholder="Class title" style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }} /></div>
            <div><label style={{ fontSize:13, color:theme.textMuted, display:'block', marginBottom:6 }}>Date *</label>
              <input type="date" value={newClass.date} onChange={e=>setNewClass(p=>({...p,date:e.target.value}))} style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }} /></div>
            <div><label style={{ fontSize:13, color:theme.textMuted, display:'block', marginBottom:6 }}>Time *</label>
              <input value={newClass.time} onChange={e=>setNewClass(p=>({...p,time:e.target.value}))} placeholder="e.g. 7:00 PM IST" style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }} /></div>
            <div><label style={{ fontSize:13, color:theme.textMuted, display:'block', marginBottom:6 }}>Platform</label>
              <select value={newClass.platform} onChange={e=>setNewClass(p=>({...p,platform:e.target.value}))} style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }}>
                <option>Zoom</option><option>Google Meet</option>
              </select></div>
            <div><label style={{ fontSize:13, color:theme.textMuted, display:'block', marginBottom:6 }}>Duration</label>
              <input value={newClass.duration} onChange={e=>setNewClass(p=>({...p,duration:e.target.value}))} placeholder="e.g. 2h" style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }} /></div>
            <div><label style={{ fontSize:13, color:theme.textMuted, display:'block', marginBottom:6 }}>Meeting Link</label>
              <input value={newClass.link} onChange={e=>setNewClass(p=>({...p,link:e.target.value}))} placeholder="https://zoom.us/j/..." style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }} /></div>
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16 }}>
            <Button onClick={handleSchedule}>🚀 Schedule Class</Button>
            <Button variant="secondary" onClick={()=>setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:24, borderBottom:`1px solid ${theme.border}` }}>
        {[{id:'upcoming',label:`Upcoming (${upcoming.length})`},{id:'recordings',label:`Recordings (${past.filter(p=>p.recording).length})`}].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ padding:'10px 24px', border:'none', background:'transparent', borderBottom:`2px solid ${tab===t.id?theme.accent:'transparent'}`, color:tab===t.id?theme.accent:theme.textMuted, fontWeight:tab===t.id?600:400, fontSize:14, cursor:'pointer', fontFamily:theme.fontBody, transition:theme.transition }}>{t.label}</button>
        ))}
      </div>

      {/* Upcoming */}
      {tab === 'upcoming' && (
        <div className="grid-2">
          {upcoming.map(cls=>{
            const {label,urgent} = dateLabel(cls.date);
            const isRem = reminded.has(cls.id);
            const color = pColor[cls.platform]||theme.accent;
            return (
              <Card key={cls.id} style={{ padding:24, borderColor:urgent?`${theme.accentGreen}44`:undefined }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16 }}>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    <Badge color={color}>{cls.platform}</Badge>
                    <Badge color={theme.accentAmber}>{cls.duration}</Badge>
                    {urgent&&<Badge color={theme.accentGreen}>🟢 Today</Badge>}
                  </div>
                  <div style={{ width:10,height:10,borderRadius:'50%',background:theme.accentGreen,animation:'pulse 2s infinite',marginTop:4 }} />
                </div>
                <div style={{ display:'flex', gap:14, marginBottom:16 }}>
                  <div style={{ width:54,height:54,borderRadius:14,flexShrink:0,background:`${color}18`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:26 }}>{pIcon[cls.platform]||'📹'}</div>
                  <div>
                    <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:4, lineHeight:1.3 }}>{cls.title}</h3>
                    <p style={{ fontSize:13, color:theme.textMuted }}>by {cls.instructor}</p>
                  </div>
                </div>
                <div style={{ background:urgent?`${theme.accentGreen}10`:theme.bgElevated, border:`1px solid ${urgent?theme.accentGreen+'44':theme.border}`, borderRadius:12, padding:'12px 16px', marginBottom:18, display:'flex', gap:24 }}>
                  <div><div style={{ fontSize:10,color:theme.textMuted,textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:4 }}>DATE</div><div style={{ fontSize:14,fontWeight:700,color:urgent?theme.accentGreen:theme.text }}>📅 {label}</div></div>
                  <div><div style={{ fontSize:10,color:theme.textMuted,textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:4 }}>TIME</div><div style={{ fontSize:14,fontWeight:700 }}>⏰ {cls.time}</div></div>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <Button variant="success" style={{ flex:1,justifyContent:'center' }} onClick={()=>handleJoin(cls)}>🎥 Join {cls.platform}</Button>
                  <Button variant="secondary" size="sm" title="Add to Google Calendar" onClick={()=>handleCalendar(cls)}>📆</Button>
                  <Button variant={isRem?'success':'secondary'} size="sm" title={isRem?'Cancel reminder':'Set reminder'} onClick={()=>handleReminder(cls)}>{isRem?'🔔':'🔕'}</Button>
                </div>
              </Card>
            );
          })}
          {upcoming.length===0&&<div style={{ gridColumn:'1/-1',textAlign:'center',padding:'48px 0' }}><div style={{ fontSize:56,marginBottom:14 }}>📅</div><p style={{ color:theme.textMuted }}>No upcoming classes scheduled.</p></div>}
        </div>
      )}

      {/* Recordings */}
      {tab === 'recordings' && (
        <div className="grid-2">
          {past.map(cls=>(
            <Card key={cls.id} style={{ padding:24 }}>
              <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
                <Badge color={theme.textMuted}>{cls.platform}</Badge>
                <Badge color={theme.textMuted}>{cls.duration}</Badge>
                {cls.recording?<Badge color={theme.accentAlt}>🔴 Recording Available</Badge>:<Badge color={theme.textDim}>No Recording</Badge>}
              </div>
              <div style={{ display:'flex', gap:14, marginBottom:16 }}>
                <div style={{ width:54,height:54,borderRadius:14,background:theme.bgElevated,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:26 }}>{pIcon[cls.platform]||'📹'}</div>
                <div>
                  <h3 style={{ fontFamily:theme.fontDisplay, fontSize:15, fontWeight:700, marginBottom:4, lineHeight:1.3 }}>{cls.title}</h3>
                  <p style={{ fontSize:13, color:theme.textMuted }}>by {cls.instructor}</p>
                  <p style={{ fontSize:12, color:theme.textMuted, marginTop:4 }}>📅 {cls.date}</p>
                </div>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <Button variant={cls.recording?'primary':'secondary'} style={{ flex:1,justifyContent:'center' }} disabled={!cls.recording} onClick={()=>cls.recording&&setRecording(cls)}>{cls.recording?'▶ Watch Recording':'🚫 Unavailable'}</Button>
                {cls.recording&&<Button variant="secondary" size="sm" onClick={()=>showToast('⬇ Download started!','info')}>⬇</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {recording && <RecordingModal cls={recording} onClose={()=>setRecording(null)} />}
    </div>
  );
};
export default LiveClassesPage;
