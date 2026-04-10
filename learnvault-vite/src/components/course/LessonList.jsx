import React, { useState } from 'react';
import { theme } from '../../styles/theme';
import ProgressBar from '../common/ProgressBar';

const typeIcons = { video:'▶', quiz:'📝', project:'🛠', assignment:'📂' };

const LessonItem = ({ lesson, onClick, locked, onMarkComplete, isActive }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display:'flex', alignItems:'center', gap:12, padding:'13px 14px', background:isActive?`${theme.accent}12`:lesson.completed?`${theme.accentGreen}08`:hovered?theme.bgElevated:theme.bgCard, border:`1px solid ${isActive?theme.accent+'55':lesson.completed?theme.accentGreen+'33':hovered?theme.borderLight:theme.border}`, borderRadius:12, marginBottom:8, cursor:locked?'not-allowed':'pointer', opacity:locked?0.5:1, transition:theme.transition }}
    >
      {/* Completion toggle */}
      <button
        onClick={e => { e.stopPropagation(); if (!locked && onMarkComplete) onMarkComplete(lesson); }}
        disabled={locked}
        title={lesson.completed ? 'Mark incomplete' : 'Mark complete'}
        style={{ width:34, height:34, borderRadius:'50%', flexShrink:0, background:lesson.completed?theme.accentGreen:'transparent', border:`2px solid ${lesson.completed?theme.accentGreen:hovered?theme.accent:theme.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:lesson.completed?14:15, color:lesson.completed?'#000':hovered?theme.accent:theme.textMuted, cursor:locked?'not-allowed':'pointer', transition:theme.transition, fontFamily:theme.fontDisplay, fontWeight:700 }}
      >
        {locked ? '🔒' : lesson.completed ? '✓' : typeIcons[lesson.type] || '▶'}
      </button>

      {/* Click to watch */}
      <div style={{ flex:1, minWidth:0 }} onClick={() => !locked && onClick && onClick(lesson)}>
        <div style={{ fontSize:14, fontWeight:lesson.completed?400:600, color:lesson.completed?theme.textMuted:isActive?theme.accent:theme.text, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', textDecoration:lesson.completed?'line-through':'none' }}>
          {lesson.title}
        </div>
        <div style={{ fontSize:11, color:theme.textDim, marginTop:2 }}>{lesson.section} · {lesson.duration}</div>
      </div>

      {/* Type badge */}
      {lesson.type !== 'video' && (
        <span style={{ fontSize:10, color:theme.accent, background:`${theme.accent}15`, padding:'3px 8px', borderRadius:6, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.4px', flexShrink:0 }}>{lesson.type}</span>
      )}

      {/* Play arrow on hover */}
      {!locked && !lesson.completed && hovered && (
        <span style={{ fontSize:12, color:theme.accent, flexShrink:0 }}>▶</span>
      )}
    </div>
  );
};

const LessonList = ({ lessons, onSelectLesson, onMarkComplete, enrolled, progress, activeLessonId }) => {
  const safeL = Array.isArray(lessons) ? lessons : [];
  const completed = safeL.filter(l => l.completed).length;

  // Group by section
  const sections = safeL.reduce((acc, l) => {
    const sec = l.section || 'Course Content';
    if (!acc[sec]) acc[sec] = [];
    acc[sec].push(l);
    return acc;
  }, {});

  return (
    <div>
      {enrolled && (
        <div style={{ marginBottom:20, padding:'14px 16px', background:theme.bgElevated, borderRadius:12, border:`1px solid ${theme.border}` }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
            <span style={{ fontSize:13, color:theme.textMuted }}>Course Progress</span>
            <span style={{ fontSize:13, fontWeight:700, color:theme.accent }}>{completed} / {safeL.length} lessons</span>
          </div>
          <ProgressBar value={Math.round((completed / Math.max(safeL.length, 1)) * 100)} height={8} showLabel />
          <p style={{ fontSize:11, color:theme.textDim, marginTop:6 }}>💡 Click ✓ circle to mark complete · Click title to watch</p>
        </div>
      )}

      {Object.entries(sections).map(([section, sectionLessons]) => (
        <div key={section} style={{ marginBottom:24 }}>
          <h4 style={{ fontFamily:theme.fontDisplay, fontSize:12, fontWeight:700, color:theme.textMuted, textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:10, paddingLeft:4, display:'flex', justifyContent:'space-between' }}>
            <span>{section}</span>
            <span style={{ color:theme.textDim, fontWeight:400 }}>{sectionLessons.filter(l=>l.completed).length}/{sectionLessons.length}</span>
          </h4>
          {sectionLessons.map((lesson, i) => (
            <LessonItem
              key={lesson.id}
              lesson={lesson}
              locked={!enrolled && i > 1}
              isActive={lesson.id === activeLessonId}
              onClick={onSelectLesson}
              onMarkComplete={onMarkComplete}
            />
          ))}
        </div>
      ))}

      {!enrolled && (
        <p style={{ textAlign:'center', color:theme.textMuted, fontSize:13, marginTop:8 }}>
          🔒 Enroll to unlock all {safeL.length} lessons
        </p>
      )}
    </div>
  );
};
export default LessonList;
