import React, { useState } from 'react';
import { theme } from '../styles/theme';
import { Button, Badge } from '../components/common';
import CourseCard from '../components/course/CourseCard';
import { useApp } from '../context/AppContext';
import { filterCourses } from '../utils/helpers';

const CATEGORIES = ['All','Web Dev','Data Science','Design','DevOps','AI/ML'];
const LEVELS     = ['All','Beginner','Intermediate','Advanced'];
const SORTS      = [{value:'popular',label:'Most Popular'},{value:'rating',label:'Highest Rated'},{value:'newest',label:'Newest'},{value:'price-lo',label:'Price ↑'},{value:'price-hi',label:'Price ↓'}];

const CoursesPage = ({ onEnroll, onViewCourse }) => {
  const { courses, isEnrolled, isWishlisted, toggleWishlist } = useApp();
  const safeCourses = Array.isArray(courses) ? courses.filter(c=>c.approved) : [];
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('All');
  const [level,    setLevel]    = useState('All');
  const [sortBy,   setSortBy]   = useState('popular');

  const filtered = filterCourses(safeCourses, { search, category, level, sortBy });

  return (
    <div className="page-wrapper">
      {/* Hero */}
      <div style={{ background:`linear-gradient(135deg,${theme.accent}18,${theme.accentPurple}10)`, border:`1px solid ${theme.accent}28`, borderRadius:20, padding:'28px 32px', marginBottom:24 }}>
        <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:6 }}>Explore Courses 📚</h2>
        <p style={{ color:theme.textMuted, marginBottom:18 }}>{safeCourses.length} expert-led courses to accelerate your career</p>
        <div style={{ position:'relative', maxWidth:560 }}>
          <span style={{ position:'absolute', left:16, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none' }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search courses, topics, instructors..."
            style={{ width:'100%', background:theme.bgCard, border:`1px solid ${theme.borderLight}`, borderRadius:14, padding:'13px 18px 13px 48px', color:theme.text, fontSize:15, fontFamily:theme.fontBody }} />
          {search && <button onClick={()=>setSearch('')} style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:theme.textMuted, fontSize:18, cursor:'pointer' }}>✕</button>}
        </div>
      </div>

      {/* Filters */}
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:10 }}>
          <span style={{ fontSize:12, color:theme.textMuted, alignSelf:'center', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>Category:</span>
          {CATEGORIES.map(c=>(
            <button key={c} onClick={()=>setCategory(c)} style={{ padding:'6px 16px', borderRadius:20, border:`1px solid ${category===c?theme.accent:theme.border}`, background:category===c?`${theme.accent}20`:'transparent', color:category===c?theme.accent:theme.textMuted, fontSize:13, fontWeight:category===c?600:400, cursor:'pointer', transition:theme.transition, fontFamily:theme.fontBody }}>{c}</button>
          ))}
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:12, color:theme.textMuted, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>Level:</span>
          {LEVELS.map(l=>(
            <button key={l} onClick={()=>setLevel(l)} style={{ padding:'6px 16px', borderRadius:20, border:`1px solid ${level===l?theme.accentAmber:theme.border}`, background:level===l?`${theme.accentAmber}18`:'transparent', color:level===l?theme.accentAmber:theme.textMuted, fontSize:13, cursor:'pointer', transition:theme.transition, fontFamily:theme.fontBody, fontWeight:level===l?600:400 }}>{l}</button>
          ))}
          <span style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:12, color:theme.textMuted }}>Sort:</span>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{ background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:8, padding:'6px 12px', color:theme.text, fontSize:13, fontFamily:theme.fontBody, cursor:'pointer' }}>
              {SORTS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </span>
        </div>
      </div>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
        <p style={{ fontSize:14, color:theme.textMuted }}>Showing <strong style={{ color:theme.text }}>{filtered.length}</strong> courses</p>
        {(search||category!=='All'||level!=='All') && (
          <Button variant="ghost" size="sm" onClick={()=>{setSearch('');setCategory('All');setLevel('All');}}>Clear filters ✕</Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 0' }}>
          <div style={{ fontSize:64, marginBottom:16 }}>🔍</div>
          <h3 style={{ fontFamily:theme.fontDisplay, marginBottom:8 }}>No courses found</h3>
          <p style={{ color:theme.textMuted }}>Try a different search or filter.</p>
          <Button style={{ marginTop:20 }} onClick={()=>{setSearch('');setCategory('All');setLevel('All');}}>Clear Filters</Button>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(course=>(
            <CourseCard key={course.id} course={course} enrolled={isEnrolled(course.id)} wishlisted={isWishlisted(course.id)} onEnroll={onEnroll} onView={onViewCourse} onWishlist={toggleWishlist} />
          ))}
        </div>
      )}
    </div>
  );
};
export default CoursesPage;
