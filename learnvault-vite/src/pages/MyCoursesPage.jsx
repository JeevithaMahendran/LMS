import React from 'react';
import { theme } from '../styles/theme';
import { Card, Button, ProgressBar, Badge } from '../components/common';
import { CircularProgress } from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import { getProgressColor, getProgressLabel } from '../utils/helpers';

const MyCoursesPage = ({ onViewCourse, onCertificate }) => {
  const { enrolled, courses, getCourseProgress } = useApp();
  const safeEnrolled = Array.isArray(enrolled) ? enrolled : [];
  const safeCourses  = Array.isArray(courses)  ? courses  : [];
  const enrolledCourses = safeCourses.filter(c => safeEnrolled.includes(c.id));

  const avgProgress = enrolledCourses.length
    ? Math.round(enrolledCourses.reduce((a,c)=>a+getCourseProgress(c.id),0)/enrolledCourses.length)
    : 0;
  const completedCount = enrolledCourses.filter(c=>getCourseProgress(c.id)>=100).length;

  return (
    <div className="page-wrapper">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:4 }}>My Learning</h2>
          <p style={{ color:theme.textMuted }}>{enrolledCourses.length} course{enrolledCourses.length!==1?'s':''} enrolled</p>
        </div>
        <div style={{ display:'flex', gap:16, alignItems:'center' }}>
          <div style={{ textAlign:'center' }}>
            <CircularProgress value={avgProgress} size={72} color={theme.accent} />
            <p style={{ fontSize:11, color:theme.textMuted, marginTop:6 }}>Avg Progress</p>
          </div>
          <div style={{ background:theme.bgCard, border:`1px solid ${theme.border}`, borderRadius:14, padding:'14px 20px' }}>
            <div style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, color:theme.accentGreen }}>{completedCount}</div>
            <div style={{ fontSize:12, color:theme.textMuted }}>Completed</div>
          </div>
        </div>
      </div>

      {enrolledCourses.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px 0' }}>
          <div style={{ fontSize:72, marginBottom:20 }}>📭</div>
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:22, marginBottom:10 }}>No courses yet</h3>
          <p style={{ color:theme.textMuted }}>Enroll in a course to start learning.</p>
        </div>
      ) : (
        <div className="grid-2">
          {enrolledCourses.map(course=>{
            const prog = getCourseProgress(course.id);
            const isComplete = prog >= 100;
            const lessonsComplete = Math.round((prog/100)*course.lessons);
            return (
              <Card key={course.id} onClick={()=>onViewCourse(course)} style={{ padding:22 }}>
                <div style={{ display:'flex', gap:16, marginBottom:16 }}>
                  <div style={{ width:68, height:68, borderRadius:16, flexShrink:0, background:`${course.color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:38 }}>{course.thumbnail}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <h3 style={{ fontFamily:theme.fontDisplay, fontSize:15, fontWeight:700, marginBottom:4, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>{course.title}</h3>
                    <p style={{ fontSize:12, color:theme.textMuted, marginBottom:8 }}>{course.instructor}</p>
                    <div style={{ display:'flex', gap:8 }}>
                      <Badge color={course.color} size="sm">{course.level}</Badge>
                      <Badge color={getProgressColor(prog)} size="sm">{getProgressLabel(prog)}</Badge>
                    </div>
                  </div>
                </div>
                <ProgressBar value={prog} color={isComplete?theme.accentGreen:course.color} showLabel height={7} />
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:14 }}>
                  <span style={{ fontSize:12, color:theme.textMuted }}>{lessonsComplete} / {course.lessons} lessons</span>
                  {isComplete
                    ? <Button size="sm" variant="success" onClick={e=>{e.stopPropagation();onCertificate&&onCertificate(course);}}>📜 Certificate</Button>
                    : <Button size="sm">Continue →</Button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default MyCoursesPage;
