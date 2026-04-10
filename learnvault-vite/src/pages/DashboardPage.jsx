import React from 'react';
import { theme } from '../styles/theme';
import { Card, Button, ProgressBar, Stat, Badge } from '../components/common';
import { useApp } from '../context/AppContext';
import { COURSES, LIVE_CLASSES, WEEK_ACTIVITY, DAYS } from '../data/mockData';

const DashboardPage = ({ onNavigate, onViewCourse }) => {
  const { user, enrolled, getCourseProgress } = useApp();
  const safeEnrolled = Array.isArray(enrolled) ? enrolled : [];
  const enrolledCourses = COURSES.filter(c => safeEnrolled.includes(c.id));
  const maxAct = Math.max(...WEEK_ACTIVITY);

  // Role-based dashboard
  if (user?.role === 'instructor') {
    const myCourses = COURSES.filter(c => c.instructorId === user.id);
    return (
      <div className="page-wrapper">
        <div style={{ background:`linear-gradient(135deg,${theme.accent}20,${theme.accentAmber}10)`, border:`1px solid ${theme.accent}30`, borderRadius:20, padding:'24px 28px', marginBottom:24 }}>
          <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:4 }}>Instructor Dashboard 📚</h2>
          <p style={{ color:theme.textMuted }}>Welcome back, {user.name.split(' ')[0]}!</p>
        </div>
        <div className="grid-4" style={{ marginBottom:24 }}>
          <Stat label="My Courses"    value={myCourses.length}                           icon="📚" color={theme.accent} />
          <Stat label="Total Students"value={myCourses.reduce((a,c)=>a+c.students,0).toLocaleString()} icon="👥" color={theme.accentGreen} />
          <Stat label="Avg Rating"    value={(myCourses.reduce((a,c)=>a+c.rating,0)/Math.max(myCourses.length,1)).toFixed(1)} icon="⭐" color={theme.accentAmber} />
          <Stat label="Points"        value={user.points.toLocaleString()}                icon="🏆" color={theme.accentAlt} />
        </div>
        <div style={{ display:'flex', gap:12, marginBottom:24 }}>
          <Button onClick={()=>onNavigate('create-course')}>➕ Create Course</Button>
          <Button variant="secondary" onClick={()=>onNavigate('live-classes')}>🎥 Schedule Class</Button>
          <Button variant="secondary" onClick={()=>onNavigate('assignments')}>📂 View Submissions</Button>
        </div>
        <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700, marginBottom:16 }}>My Courses</h3>
        {myCourses.length === 0 ? (
          <Card style={{ textAlign:'center', padding:40 }}>
            <div style={{ fontSize:48, marginBottom:12 }}>📭</div>
            <p style={{ color:theme.textMuted, marginBottom:16 }}>No courses yet.</p>
            <Button onClick={()=>onNavigate('create-course')}>Create Your First Course</Button>
          </Card>
        ) : (
          <div className="grid-2">
            {myCourses.map(course=>(
              <Card key={course.id} onClick={()=>onViewCourse(course)} style={{ padding:20 }}>
                <div style={{ display:'flex', gap:14, alignItems:'center' }}>
                  <div style={{ width:52, height:52, borderRadius:12, background:`${course.color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, flexShrink:0 }}>{course.thumbnail}</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>{course.title}</div>
                    <div style={{ fontSize:12, color:theme.textMuted }}>{course.students.toLocaleString()} students · ⭐ {course.rating}</div>
                    <div style={{ marginTop:6 }}><Badge color={course.approved?theme.accentGreen:theme.accentAmber}>{course.approved?'Approved':'Pending Approval'}</Badge></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Welcome */}
      <div style={{ background:`linear-gradient(135deg,${theme.accent}20,${theme.accentPurple}10)`, border:`1px solid ${theme.accent}30`, borderRadius:20, padding:'28px 32px', marginBottom:28, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-20, right:-10, fontSize:120, opacity:0.05 }}>🎓</div>
        <h2 style={{ fontFamily:theme.fontDisplay, fontSize:26, fontWeight:800, marginBottom:6 }}>Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
        <p style={{ color:theme.textMuted, fontSize:15, marginBottom:16 }}>
          You're on a <span style={{ color:theme.accentGreen, fontWeight:700 }}>{user?.streak}-day streak!</span> Keep it up.
        </p>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          <div style={{ background:`${theme.accent}20`, border:`1px solid ${theme.accent}33`, borderRadius:10, padding:'10px 18px', fontSize:13 }}>
            <span style={{ color:theme.accent, fontWeight:700 }}>{user?.points?.toLocaleString()}</span> <span style={{ color:theme.textMuted }}>points</span>
          </div>
          <div style={{ background:`${theme.accentGreen}20`, border:`1px solid ${theme.accentGreen}33`, borderRadius:10, padding:'10px 18px', fontSize:13 }}>
            <span style={{ color:theme.accentGreen, fontWeight:700 }}>{enrolledCourses.length}</span> <span style={{ color:theme.textMuted }}>courses enrolled</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom:28 }}>
        <Stat label="Enrolled"    value={enrolledCourses.length}  icon="📚" color={theme.accent}      trend={12} />
        <Stat label="Completed"   value="24 lessons"              icon="✅" color={theme.accentGreen}  trend={8}  />
        <Stat label="Quiz Avg"    value="87%"                     icon="📝" color={theme.accentAmber}  trend={5}  />
        <Stat label="Points"      value={(user?.points||0).toLocaleString()} icon="⭐" color={theme.accentAlt} trend={20} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:24 }}>
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700 }}>Continue Learning</h3>
            <Button variant="ghost" size="sm" onClick={()=>onNavigate('my-courses')}>View all →</Button>
          </div>
          {enrolledCourses.length === 0 ? (
            <Card style={{ textAlign:'center', padding:40 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>📭</div>
              <p style={{ color:theme.textMuted, marginBottom:20 }}>No courses yet. Start learning!</p>
              <Button onClick={()=>onNavigate('courses')}>Browse Courses</Button>
            </Card>
          ) : (
            enrolledCourses.slice(0,3).map(course=>{
              const prog = getCourseProgress(course.id);
              return (
                <Card key={course.id} style={{ marginBottom:12, padding:'16px 20px' }} onClick={()=>onViewCourse(course)}>
                  <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                    <div style={{ width:52, height:52, borderRadius:14, flexShrink:0, background:`${course.color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:30 }}>{course.thumbnail}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:600, fontSize:14, marginBottom:6, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{course.title}</div>
                      <ProgressBar value={prog} color={course.color} showLabel height={6} />
                    </div>
                  </div>
                </Card>
              );
            })
          )}

          {/* Weekly chart */}
          <div style={{ marginTop:24 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700, marginBottom:16 }}>Weekly Activity</h3>
            <Card style={{ padding:'20px 24px' }}>
              <div style={{ display:'flex', alignItems:'flex-end', gap:10, height:120, marginBottom:12 }}>
                {WEEK_ACTIVITY.map((val,i)=>(
                  <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                    <div style={{ width:'100%', height:Math.round((val/maxAct)*110), background:i===4?theme.gradient:`${theme.accent}44`, borderRadius:'6px 6px 3px 3px', minHeight:4 }} />
                    <span style={{ fontSize:10, color:i===4?theme.accent:theme.textMuted }}>{DAYS[i]}</span>
                  </div>
                ))}
              </div>
              <div style={{ fontSize:12, color:theme.textMuted, textAlign:'center' }}>
                Total: <strong style={{ color:theme.text }}>{WEEK_ACTIVITY.reduce((a,b)=>a+b,0)} min</strong> this week
              </div>
            </Card>
          </div>
        </div>

        <div>
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700, marginBottom:16 }}>Upcoming Classes</h3>
          {LIVE_CLASSES.slice(0,2).map(cls=>(
            <Card key={cls.id} style={{ marginBottom:12, padding:'16px 18px' }}>
              <div style={{ fontSize:13, fontWeight:600, marginBottom:4 }}>{cls.title}</div>
              <div style={{ fontSize:12, color:theme.textMuted, marginBottom:8 }}>{cls.date} · {cls.time}</div>
              <Button variant="success" size="sm" fullWidth onClick={()=>window.open(cls.link,'_blank')}>Join →</Button>
            </Card>
          ))}
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, margin:'20px 0 12px' }}>Quick Actions</h3>
          {[{icon:'🤖',label:'AI Assistant',page:'ai-chat'},{icon:'📝',label:'Take Quiz',page:'quiz'},{icon:'🏆',label:'Leaderboard',page:'leaderboard'},{icon:'💬',label:'Discussion',page:'forum'}].map(item=>(
            <button key={item.page} onClick={()=>onNavigate(item.page)} style={{ width:'100%', display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:12, background:theme.bgElevated, border:`1px solid ${theme.border}`, color:theme.text, fontSize:14, fontWeight:500, cursor:'pointer', transition:theme.transition, fontFamily:theme.fontBody, textAlign:'left', marginBottom:8 }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=theme.accent;e.currentTarget.style.color=theme.accent;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=theme.border;e.currentTarget.style.color=theme.text;}}>
              <span style={{ fontSize:20 }}>{item.icon}</span>{item.label}<span style={{ marginLeft:'auto', color:theme.textDim }}>→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
export default DashboardPage;
