import React, { useState, useRef, useEffect } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Badge, StarRating, ProgressBar } from '../components/common';
import LessonList from '../components/course/LessonList';
import { useApp } from '../context/AppContext';
import { LESSONS, DISCUSSIONS } from '../data/mockData';
import { formatPrice, getDiscount } from '../utils/helpers';

// ─── VIDEO PLAYER ─────────────────────────────────────────────────────────────
const VideoPlayer = ({ lesson, course, onBack, onMarkComplete, isComplete, onNext, hasNext }) => {
  const ctx = useApp();
  const saveNote = ctx.saveNote || (() => {});
  const getNote  = ctx.getNote  || (() => '');
  const showToast = ctx.showToast || (() => {});

  const [note,      setNote]      = useState(() => getNote(lesson.id));
  const [noteSaved, setNoteSaved] = useState(false);
  const [playing,   setPlaying]   = useState(false);
  const [elapsed,   setElapsed]   = useState(0);
  const [marked,    setMarked]    = useState(!!isComplete);
  const timerRef  = useRef(null);
  const noteTimer = useRef(null);

  useEffect(() => {
    setNote(getNote(lesson.id));
    setMarked(!!isComplete);
    setPlaying(false);
    setElapsed(0);
    return () => { clearInterval(timerRef.current); clearTimeout(noteTimer.current); };
  }, [lesson.id]);

  useEffect(() => { setMarked(!!isComplete); }, [isComplete]);

  const getDurSecs = (d) => { if(!d) return 600; if(d.includes('min')) return parseInt(d)*60; const p=d.split(':').map(Number); return p[0]*60+(p[1]||0); };
  const total = getDurSecs(lesson.duration);

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setElapsed(p => { if(p>=total){clearInterval(timerRef.current);setPlaying(false);return total;} return p+1; });
      }, 200); // 5× speed for demo
    } else { clearInterval(timerRef.current); }
    return () => clearInterval(timerRef.current);
  }, [playing, total]);

  const pct = total>0 ? Math.round((elapsed/total)*100) : 0;
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const handleSeek = e => { const r=e.currentTarget.getBoundingClientRect(); setElapsed(Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*total)); };
  const handleNoteChange = v => {
    setNote(v); setNoteSaved(false);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => { saveNote(lesson.id, v); setNoteSaved(true); }, 1200);
  };
  const handleMarkComplete = () => { setMarked(true); if(typeof onMarkComplete==='function') onMarkComplete(lesson); };
  const downloadNotes = () => {
    const blob=new Blob([`Lesson: ${lesson.title}\n\n${note||'No notes.'}`],{type:'text/plain'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url; a.download=`${lesson.title.replace(/\s+/g,'-')}-notes.txt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <div className="page-wrapper">
      <Button variant="ghost" onClick={onBack} style={{ marginBottom:20 }}>← Back to Course</Button>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:24 }}>
        <div>
          {/* Video Screen */}
          <div onClick={()=>setPlaying(p=>!p)} style={{ background:'#000', borderRadius:'16px 16px 0 0', aspectRatio:'16/9', display:'flex', alignItems:'center', justifyContent:'center', border:`1px solid ${theme.border}`, borderBottom:'none', position:'relative', overflow:'hidden', cursor:'pointer', userSelect:'none' }}>
            <div style={{ position:'absolute', inset:0, background:`linear-gradient(135deg,${course.color}22,#00000088)` }} />
            <div style={{ textAlign:'center', zIndex:1 }}>
              {playing ? (
                <div>
                  <div style={{ fontSize:80, marginBottom:10 }}>{course.thumbnail}</div>
                  <div style={{ background:'rgba(0,0,0,0.6)', color:'#fff', padding:'6px 20px', borderRadius:20, fontSize:13 }}>⏸ Click to pause</div>
                </div>
              ) : (
                <div>
                  <div style={{ width:72, height:72, borderRadius:'50%', background:`${theme.accent}DD`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, margin:'0 auto 16px', boxShadow:`0 0 40px ${theme.accent}88` }}>▶</div>
                  <p style={{ color:'rgba(255,255,255,0.85)', fontSize:15, fontWeight:600 }}>{lesson.title}</p>
                  <p style={{ color:'rgba(255,255,255,0.4)', fontSize:12, marginTop:6 }}>{fmt(elapsed)} / {lesson.duration||'00:00'}</p>
                </div>
              )}
            </div>
            {marked && <div style={{ position:'absolute', top:14, right:14, background:`${theme.accentGreen}EE`, borderRadius:20, padding:'5px 14px', fontSize:12, fontWeight:700, color:'#000' }}>✓ Completed</div>}
          </div>

          {/* Controls */}
          <div style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderTop:'none', borderRadius:'0 0 16px 16px', padding:'12px 16px', marginBottom:20 }}>
            <div onClick={handleSeek} style={{ height:5, background:theme.border, borderRadius:4, cursor:'pointer', marginBottom:10, position:'relative' }}>
              <div style={{ width:`${pct}%`, height:'100%', background:theme.accent, borderRadius:4, transition:'width 0.2s linear' }} />
              {pct>0 && <div style={{ position:'absolute', top:'50%', left:`${pct}%`, transform:'translate(-50%,-50%)', width:12, height:12, borderRadius:'50%', background:theme.accent, boxShadow:`0 0 6px ${theme.accent}` }} />}
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <button onClick={()=>setPlaying(p=>!p)} style={{ background:theme.accent, border:'none', borderRadius:8, padding:'7px 18px', color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:theme.fontBody }}>{playing?'⏸ Pause':'▶ Play'}</button>
              <button onClick={()=>{setElapsed(0);setPlaying(false);}} style={{ background:theme.bgCard, border:`1px solid ${theme.border}`, borderRadius:8, padding:'7px 12px', color:theme.textMuted, fontSize:13, cursor:'pointer', fontFamily:theme.fontBody }}>↺</button>
              <span style={{ fontSize:12, color:theme.textMuted, marginLeft:4 }}>{fmt(elapsed)} / {lesson.duration}</span>
            </div>
          </div>

          <h2 style={{ fontFamily:theme.fontDisplay, fontSize:20, fontWeight:700, marginBottom:16 }}>{lesson.title}</h2>

          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:20 }}>
            <button onClick={handleMarkComplete} style={{ padding:'8px 18px', borderRadius:10, border:`2px solid ${marked?theme.accentGreen:theme.borderLight}`, background:marked?`${theme.accentGreen}22`:'transparent', color:marked?theme.accentGreen:theme.textMuted, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:theme.fontBody, transition:'all 0.2s' }}>
              {marked ? '✓ Completed' : '○ Mark as Complete'}
            </button>
            {hasNext && <Button variant="secondary" size="sm" onClick={onNext}>Next Lesson →</Button>}
            <Button variant="secondary" size="sm" onClick={()=>showToast('⬇ Download started!','info')}>⬇ Download</Button>
            <Button variant="secondary" size="sm" onClick={downloadNotes}>📄 Notes</Button>
          </div>

          <div style={{ padding:'14px 18px', background:theme.bgElevated, borderRadius:12, display:'flex', gap:28, border:`1px solid ${theme.border}` }}>
            {[['Type',lesson.type||'video'],['Duration',lesson.duration||'—'],['Section',lesson.section||'—']].map(([k,v])=>(
              <div key={k}><div style={{ fontSize:10, color:theme.textDim, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 }}>{k}</div><div style={{ fontSize:14, fontWeight:600, textTransform:'capitalize', color:theme.text }}>{v}</div></div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700 }}>📝 My Notes</h3>
            <span style={{ fontSize:12, color:noteSaved?theme.accentGreen:theme.textDim }}>{noteSaved?'✅ Saved':'Auto-saves...'}</span>
          </div>
          <textarea value={note} onChange={e=>handleNoteChange(e.target.value)}
            placeholder={`Notes for "${lesson.title}"...\n\n• Key concepts\n• Code snippets\n• Questions`}
            rows={16} style={{ width:'100%', background:theme.bgCard, border:`1px solid ${theme.border}`, borderRadius:12, padding:14, color:theme.text, fontSize:14, fontFamily:theme.fontBody, resize:'none', lineHeight:1.7 }} />
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
            <span style={{ fontSize:12, color:theme.textDim }}>{note.length} chars</span>
            <div style={{ display:'flex', gap:8 }}>
              <Button variant="secondary" size="sm" onClick={downloadNotes}>⬇ Export</Button>
              <Button size="sm" variant="success" onClick={()=>{saveNote(lesson.id,note);setNoteSaved(true);}}>💾 Save</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── COURSE DETAIL PAGE ───────────────────────────────────────────────────────
const CourseDetailPage = ({ course, onBack, onEnroll, onCertificate }) => {
  const ctx = useApp();
  const isEnrolled           = ctx.isEnrolled           || (() => false);
  const getCourseProgress    = ctx.getCourseProgress    || (() => 0);
  const isLessonComplete     = ctx.isLessonComplete     || (() => false);
  const toggleLessonComplete = ctx.toggleLessonComplete || (() => {});
  const showToast            = ctx.showToast            || (() => {});

  const [tab,          setTab]          = useState('lessons');
  const [activeLesson, setActiveLesson] = useState(null);
  const [postText,     setPostText]     = useState('');

  const enrolled    = isEnrolled(course.id);
  const progressPct = getCourseProgress(course.id);
  const rawLessons  = LESSONS[course.id] || [];
  const lessons     = rawLessons.map(l => ({ ...l, completed: isLessonComplete(course.id, l.id) }));
  const completedCount = lessons.filter(l => l.completed).length;
  const discount    = getDiscount(course.price, course.originalPrice);
  const discussions = DISCUSSIONS.filter(d => d.courseId === course.id);

  const handleMarkComplete = l => toggleLessonComplete(course.id, l.id, rawLessons.length);
  const handleSelectLesson = l => {
    if (!enrolled) { showToast('⚠ Please enroll to access lessons','warning'); return; }
    setActiveLesson(l);
    window.scrollTo(0,0);
  };
  const handleNextLesson = () => {
    const idx = lessons.findIndex(l => l.id === activeLesson?.id);
    if (idx !== -1 && idx < lessons.length-1) setActiveLesson(lessons[idx+1]);
    else { showToast('🎓 All lessons done!','success'); setActiveLesson(null); }
  };

  if (activeLesson) {
    const idx = lessons.findIndex(l => l.id === activeLesson.id);
    return (
      <VideoPlayer key={activeLesson.id} lesson={activeLesson} course={course}
        onBack={()=>setActiveLesson(null)} onMarkComplete={handleMarkComplete}
        isComplete={isLessonComplete(course.id, activeLesson.id)}
        onNext={handleNextLesson} hasNext={idx < lessons.length-1} />
    );
  }

  const TABS = [{id:'lessons',label:'Curriculum'},{id:'overview',label:'Overview'},{id:'discussion',label:'Discussion'},{id:'resources',label:'Resources'}];

  return (
    <div className="page-wrapper">
      <Button variant="ghost" onClick={onBack} style={{ marginBottom:20 }}>← Back to Courses</Button>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:32 }}>
        <div>
          <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap' }}>
            <Badge color={course.color}>{course.category}</Badge>
            <Badge color={theme.textMuted}>{course.level}</Badge>
            {course.bestseller && <Badge color={theme.accentAmber}>🔥 Bestseller</Badge>}
            <Badge color={theme.accentGreen}>🏆 Certificate</Badge>
          </div>
          <h1 style={{ fontFamily:theme.fontDisplay, fontSize:28, fontWeight:800, lineHeight:1.3, marginBottom:14 }}>{course.title}</h1>
          <p style={{ color:theme.textMuted, fontSize:15, lineHeight:1.8, marginBottom:20 }}>{course.description}</p>
          <div style={{ display:'flex', gap:20, marginBottom:16, flexWrap:'wrap' }}>
            {[['👤',course.instructor],['⏱',course.duration],['📖',`${course.lessons} lessons`],['👥',`${course.students.toLocaleString()} students`],['🌐',course.language||'English']].map(([i,v])=>(
              <span key={v} style={{ fontSize:13, color:theme.textMuted }}>{i} {v}</span>
            ))}
          </div>
          <StarRating rating={course.rating} count={course.students} />
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:16 }}>
            {(course.tags||[]).map(tag=>(
              <span key={tag} style={{ padding:'4px 12px', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:8, fontSize:12, color:theme.textMuted }}>#{tag}</span>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display:'flex', marginTop:28, borderBottom:`1px solid ${theme.border}` }}>
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} style={{ padding:'11px 22px', border:'none', borderBottom:`2px solid ${tab===t.id?theme.accent:'transparent'}`, background:'transparent', color:tab===t.id?theme.accent:theme.textMuted, fontWeight:tab===t.id?600:400, cursor:'pointer', fontFamily:theme.fontBody, fontSize:14, transition:theme.transition }}>{t.label}</button>
            ))}
          </div>

          <div style={{ marginTop:24 }}>
            {tab === 'lessons' && (
              <LessonList lessons={lessons} enrolled={enrolled} progress={progressPct}
                onSelectLesson={handleSelectLesson} onMarkComplete={handleMarkComplete}
                activeLessonId={activeLesson?.id} />
            )}
            {tab === 'overview' && (
              <div>
                <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:14 }}>What you'll learn</h3>
                <div className="grid-2" style={{ marginBottom:24 }}>
                  {['Build real-world projects','Modern best practices','Industry-level code quality','Deployment skills','Testing & debugging','Performance optimization'].map(item=>(
                    <div key={item} style={{ display:'flex', gap:10, fontSize:14 }}><span style={{ color:theme.accentGreen, flexShrink:0 }}>✓</span><span style={{ color:theme.textMuted }}>{item}</span></div>
                  ))}
                </div>
                <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:12 }}>Requirements</h3>
                {['Basic HTML & CSS','JavaScript fundamentals','A computer with internet'].map(r=>(
                  <p key={r} style={{ fontSize:14, color:theme.textMuted, marginBottom:8 }}>• {r}</p>
                ))}
              </div>
            )}
            {tab === 'discussion' && (
              <div>
                {discussions.length === 0
                  ? <p style={{ color:theme.textMuted, textAlign:'center', padding:'32px 0' }}>No discussions yet. Start the first one!</p>
                  : discussions.map(d=>(
                    <Card key={d.id} style={{ marginBottom:14, padding:'16px 18px' }}>
                      <div style={{ display:'flex', gap:12, marginBottom:10 }}>
                        <div style={{ width:36, height:36, borderRadius:'50%', background:`${theme.accent}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, flexShrink:0, color:theme.accent, fontFamily:theme.fontDisplay }}>{d.avatar}</div>
                        <div><div style={{ fontWeight:600, fontSize:13 }}>{d.user}</div><div style={{ fontSize:11, color:theme.textMuted }}>{d.time}</div></div>
                      </div>
                      <p style={{ fontSize:14, color:theme.text, lineHeight:1.7, marginBottom:12 }}>{d.text}</p>
                      <div style={{ display:'flex', gap:16 }}>
                        <button style={{ background:'none', border:'none', color:theme.textMuted, fontSize:13, cursor:'pointer' }}>❤️ {d.likes}</button>
                        <button style={{ background:'none', border:'none', color:theme.textMuted, fontSize:13, cursor:'pointer' }}>💬 {d.replies} replies</button>
                      </div>
                    </Card>
                  ))
                }
                <div style={{ marginTop:16 }}>
                  <textarea value={postText} onChange={e=>setPostText(e.target.value)} placeholder="Ask a question..." rows={3}
                    style={{ width:'100%', background:theme.bgCard, border:`1px solid ${theme.border}`, borderRadius:12, padding:14, color:theme.text, fontSize:14, fontFamily:theme.fontBody, resize:'none', marginBottom:10 }} />
                  <Button size="sm" onClick={()=>{ if(postText.trim()){showToast('💬 Post published!','success');setPostText('');} }}>Post</Button>
                </div>
              </div>
            )}
            {tab === 'resources' && (
              <div>
                {['📄 Course Slides.pdf','💻 Code Examples.zip','📊 Reference Sheet.pdf','🎨 Design Assets.zip'].map(r=>(
                  <div key={r} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', background:theme.bgCard, border:`1px solid ${theme.border}`, borderRadius:12, marginBottom:8 }}>
                    <span style={{ fontSize:14 }}>{r}</span>
                    <Button size="sm" variant="secondary" onClick={()=>showToast('⬇ Download started!','info')}>⬇ Download</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Enrollment Card */}
        <div>
          <div style={{ position:'sticky', top:80 }}>
            <Card>
              <div style={{ height:130, background:`linear-gradient(135deg,${course.color}28,${course.color}10)`, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:72, marginBottom:20 }}>{course.thumbnail}</div>
              <div style={{ marginBottom:20 }}>
                <div style={{ fontFamily:theme.fontDisplay, fontSize:30, fontWeight:800 }}>{formatPrice(course.price)}</div>
                <div style={{ display:'flex', gap:10, alignItems:'center', marginTop:4 }}>
                  {course.originalPrice > course.price && <span style={{ fontSize:14, color:theme.textMuted, textDecoration:'line-through' }}>{formatPrice(course.originalPrice)}</span>}
                  {discount > 0 && <Badge color={theme.accentGreen}>{discount}% OFF</Badge>}
                </div>
              </div>
              {enrolled ? (
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {progressPct >= 100
                    ? <Button variant="success" fullWidth onClick={()=>onCertificate&&onCertificate(course)}>📜 View Certificate</Button>
                    : <Button fullWidth onClick={()=>{ const next=lessons.find(l=>!l.completed)||lessons[0]; if(next) handleSelectLesson(next); }}>{completedCount===0?'▶ Start Learning':'▶ Continue Learning'}</Button>
                  }
                  <div style={{ marginTop:4 }}>
                    <ProgressBar value={progressPct} showLabel height={8} />
                    <p style={{ fontSize:12, color:theme.textMuted, marginTop:6 }}>{completedCount} / {rawLessons.length} lessons completed</p>
                  </div>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  <Button fullWidth size="lg" onClick={()=>onEnroll(course)}>Enroll Now</Button>
                  <Button variant="secondary" fullWidth>💳 Buy Now</Button>
                </div>
              )}
              <div style={{ marginTop:20, borderTop:`1px solid ${theme.border}`, paddingTop:16 }}>
                <p style={{ fontSize:12, color:theme.textMuted, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:12 }}>This course includes:</p>
                {[`📖 ${course.lessons} lessons`,`⏱ ${course.duration}`,'♾ Lifetime access','📱 Mobile & desktop','📄 Resources','🏆 Certificate'].map(f=>(
                  <div key={f} style={{ fontSize:13, color:theme.textMuted, marginBottom:7 }}>{f}</div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CourseDetailPage;
