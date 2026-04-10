import React, { useState } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Input, Badge } from '../components/common';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['Web Dev','Data Science','Design','DevOps','AI/ML'];
const LEVELS     = ['Beginner','Intermediate','Advanced'];
const THUMBS     = ['⚛️','🐍','🎨','🟢','☁️','🤖','📱','🔐','📊','🎯','🦀','🔵'];
const STEPS      = [{id:1,label:'Basic Info',icon:'📝'},{id:2,label:'Curriculum',icon:'📚'},{id:3,label:'Pricing',icon:'💰'},{id:4,label:'Publish',icon:'🚀'}];

const CreateCoursePage = ({ onNavigate }) => {
  const { user, addCourse, showToast, courses } = useApp();
  const [step,    setStep]    = useState(1);
  const [form,    setForm]    = useState({ title:'', description:'', category:'Web Dev', level:'Beginner', thumbnail:'⚛️', color:'#6C63FF', price:'', originalPrice:'', language:'English' });
  const [lessons, setLessons] = useState([{ id:1, title:'Introduction', type:'video', duration:'10:00', section:'Getting Started', videoUrl:'' }]);
  const [newL,    setNewL]    = useState({ title:'', type:'video', duration:'', section:'', videoUrl:'' });
  const [published, setPub]   = useState(false);
  const [editMode,  setEdit]  = useState(null); // courseId being edited

  const upd = f => e => setForm(p=>({...p,[f]:e.target.value}));

  const addLesson = () => {
    if (!newL.title.trim()) return;
    setLessons(p=>[...p,{...newL,id:Date.now()}]);
    setNewL({title:'',type:'video',duration:'',section:'',videoUrl:''});
  };
  const removeLesson = id => setLessons(p=>p.filter(l=>l.id!==id));

  const handlePublish = () => {
    const course = {
      id: Date.now(),
      ...form,
      price: Number(form.price)||0,
      originalPrice: Number(form.originalPrice)||0,
      instructor: user.name,
      instructorId: user.id,
      students: 0,
      rating: 0,
      lessons: lessons.length,
      tags: [form.category],
      bestseller: false,
      approved: false, // needs admin approval
      lastUpdated: new Date().toISOString().slice(0,10),
      certificate: true,
    };
    addCourse(course);
    setPub(true);
    setStep(4);
  };

  // List of instructor's own courses
  const safeCourses = Array.isArray(courses) ? courses : [];
  const myCourses = safeCourses.filter(c=>c.instructorId===user?.id);

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:4 }}>Course Management</h2>
        <p style={{ color:theme.textMuted }}>Create and manage your courses</p>
      </div>

      {/* My Courses List */}
      {myCourses.length > 0 && step === 1 && (
        <div style={{ marginBottom:32 }}>
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:14 }}>My Courses</h3>
          <div className="grid-2" style={{ marginBottom:20 }}>
            {myCourses.map(c=>(
              <Card key={c.id} style={{ padding:18 }}>
                <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                  <span style={{ fontSize:30 }}>{c.thumbnail}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:4, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{c.title}</div>
                    <Badge color={c.approved?theme.accentGreen:theme.accentAmber}>{c.approved?'✅ Approved':'⏳ Pending Approval'}</Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div style={{ borderTop:`1px solid ${theme.border}`, paddingTop:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:14 }}>Create New Course</h3>
          </div>
        </div>
      )}

      {/* Step Indicator */}
      <div style={{ display:'flex', gap:0, marginBottom:32, position:'relative' }}>
        <div style={{ position:'absolute', top:20, left:'10%', right:'10%', height:2, background:theme.border, zIndex:0 }} />
        <div style={{ position:'absolute', top:20, left:'10%', width:`${((step-1)/(STEPS.length-1))*80}%`, height:2, background:theme.gradient, zIndex:1, transition:'width 0.4s ease' }} />
        {STEPS.map(s=>{
          const isActive=s.id===step, isDone=s.id<step;
          return (
            <div key={s.id} onClick={()=>isDone&&setStep(s.id)} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:8, cursor:isDone?'pointer':'default', position:'relative', zIndex:2 }}>
              <div style={{ width:40, height:40, borderRadius:'50%', background:isDone?theme.accentGreen:isActive?theme.accent:theme.bgElevated, border:`2px solid ${isDone?theme.accentGreen:isActive?theme.accent:theme.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:isDone?16:20, transition:theme.transition, boxShadow:isActive?`0 0 20px ${theme.accent}44`:'none' }}>
                {isDone?'✓':s.icon}
              </div>
              <span style={{ fontSize:12, color:isActive?theme.accent:isDone?theme.accentGreen:theme.textMuted, fontWeight:isActive?700:400 }}>{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Step 1: Basic Info */}
      {step === 1 && (
        <div style={{ maxWidth:720 }}>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:20 }}>Course Information</h3>
            <Input label="Course Title *" value={form.title} onChange={upd('title')} placeholder="e.g. Complete TypeScript Bootcamp" required />
            <Input label="Description *" value={form.description} onChange={upd('description')} placeholder="What will students learn?" rows={4} required />
            <div className="grid-2">
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontSize:13, color:theme.textMuted, marginBottom:6, fontWeight:500 }}>Category</label>
                <select value={form.category} onChange={upd('category')} style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:12, padding:'10px 14px', color:theme.text, fontFamily:theme.fontBody, fontSize:14 }}>
                  {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontSize:13, color:theme.textMuted, marginBottom:6, fontWeight:500 }}>Level</label>
                <select value={form.level} onChange={upd('level')} style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:12, padding:'10px 14px', color:theme.text, fontFamily:theme.fontBody, fontSize:14 }}>
                  {LEVELS.map(l=><option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <Input label="Language" value={form.language} onChange={upd('language')} placeholder="English" />
          </Card>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:14 }}>Thumbnail Emoji</h3>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              {THUMBS.map(t=>(
                <button key={t} onClick={()=>setForm(p=>({...p,thumbnail:t}))} style={{ width:52, height:52, borderRadius:14, fontSize:26, background:form.thumbnail===t?`${theme.accent}20`:theme.bgElevated, border:`2px solid ${form.thumbnail===t?theme.accent:theme.border}`, cursor:'pointer', transition:theme.transition, transform:form.thumbnail===t?'scale(1.1)':'scale(1)' }}>{t}</button>
              ))}
            </div>
          </Card>
          <div style={{ display:'flex', gap:12 }}>
            <Button onClick={()=>setStep(2)} disabled={!form.title||!form.description}>Next: Curriculum →</Button>
          </div>
        </div>
      )}

      {/* Step 2: Curriculum */}
      {step === 2 && (
        <div style={{ maxWidth:720 }}>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:20 }}>Course Curriculum ({lessons.length} lessons)</h3>
            {lessons.map((l,i)=>(
              <div key={l.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:12, marginBottom:8 }}>
                <span style={{ color:theme.textMuted, fontSize:14, width:24, textAlign:'center' }}>{i+1}</span>
                <span style={{ fontSize:16 }}>{l.type==='video'?'▶':l.type==='quiz'?'📝':'🛠'}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:500 }}>{l.title}</div>
                  {l.section && <div style={{ fontSize:11, color:theme.textMuted }}>{l.section} · {l.duration}</div>}
                </div>
                <Badge color={theme.accent} size="sm">{l.type}</Badge>
                <button onClick={()=>removeLesson(l.id)} style={{ background:'none', border:'none', color:theme.textMuted, cursor:'pointer', fontSize:16 }}>✕</button>
              </div>
            ))}
            <div style={{ marginTop:20, padding:20, background:theme.bg, borderRadius:14, border:`1px dashed ${theme.borderLight}` }}>
              <h4 style={{ fontFamily:theme.fontDisplay, fontSize:13, fontWeight:700, marginBottom:14, color:theme.textMuted }}>+ Add Lesson</h4>
              <div className="grid-2">
                <input value={newL.title} onChange={e=>setNewL(p=>({...p,title:e.target.value}))} placeholder="Lesson title" style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'9px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody, width:'100%' }} />
                <input value={newL.section} onChange={e=>setNewL(p=>({...p,section:e.target.value}))} placeholder="Section name" style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'9px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody, width:'100%' }} />
                <input value={newL.duration} onChange={e=>setNewL(p=>({...p,duration:e.target.value}))} placeholder="Duration (e.g. 12:30)" style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'9px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody, width:'100%' }} />
                <input value={newL.videoUrl} onChange={e=>setNewL(p=>({...p,videoUrl:e.target.value}))} placeholder="YouTube embed URL (optional)" style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'9px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody, width:'100%' }} />
                <select value={newL.type} onChange={e=>setNewL(p=>({...p,type:e.target.value}))} style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'9px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody }}>
                  {['video','quiz','project','assignment'].map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <Button size="sm" style={{ marginTop:12 }} onClick={addLesson} disabled={!newL.title.trim()}>+ Add Lesson</Button>
            </div>
          </Card>
          <div style={{ display:'flex', gap:12 }}>
            <Button variant="secondary" onClick={()=>setStep(1)}>← Back</Button>
            <Button onClick={()=>setStep(3)} disabled={lessons.length===0}>Next: Pricing →</Button>
          </div>
        </div>
      )}

      {/* Step 3: Pricing */}
      {step === 3 && (
        <div style={{ maxWidth:520 }}>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:17, fontWeight:700, marginBottom:20 }}>Pricing</h3>
            <Input label="Course Price (₹) *" type="number" value={form.price} onChange={upd('price')} placeholder="e.g. 1299" required />
            <Input label="Original Price (₹)" type="number" value={form.originalPrice} onChange={upd('originalPrice')} placeholder="e.g. 3999 (for showing discount)" />
            {form.price && form.originalPrice && Number(form.price) < Number(form.originalPrice) && (
              <div style={{ background:`${theme.accentGreen}15`, border:`1px solid ${theme.accentGreen}33`, borderRadius:12, padding:'12px 16px', marginBottom:16 }}>
                <p style={{ fontSize:14, color:theme.accentGreen }}>🎉 Students get <strong>{Math.round((1-form.price/form.originalPrice)*100)}% discount!</strong></p>
              </div>
            )}
          </Card>
          <div style={{ display:'flex', gap:12 }}>
            <Button variant="secondary" onClick={()=>setStep(2)}>← Back</Button>
            <Button onClick={handlePublish} disabled={!form.price}>🚀 Submit for Approval</Button>
          </div>
        </div>
      )}

      {/* Step 4: Published */}
      {step === 4 && (
        <div style={{ maxWidth:520, textAlign:'center' }}>
          <Card style={{ padding:48 }}>
            <div style={{ fontSize:80, marginBottom:20, animation:'float 3s ease-in-out infinite' }}>🎉</div>
            <h2 style={{ fontFamily:theme.fontDisplay, fontSize:26, fontWeight:800, marginBottom:12 }}>Course Submitted!</h2>
            <p style={{ color:theme.textMuted, lineHeight:1.7, marginBottom:28 }}>
              <strong style={{ color:theme.text }}>"{form.title}"</strong> has been submitted for admin approval. You'll be notified once it's live.
            </p>
            <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
              <Button onClick={()=>{ setStep(1); setForm({title:'',description:'',category:'Web Dev',level:'Beginner',thumbnail:'⚛️',color:'#6C63FF',price:'',originalPrice:'',language:'English'}); setLessons([{id:1,title:'Introduction',type:'video',duration:'10:00',section:'Getting Started',videoUrl:''}]); setPub(false); }}>
                Create Another
              </Button>
              <Button variant="secondary" onClick={()=>onNavigate&&onNavigate('dashboard')}>Dashboard</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
export default CreateCoursePage;
