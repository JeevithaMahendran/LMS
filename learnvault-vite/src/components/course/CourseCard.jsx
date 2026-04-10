import React, { useState } from 'react';
import { theme } from '../../styles/theme';
import { Badge, Button, StarRating } from '../common';
import { formatPrice, getDiscount } from '../../utils/helpers';

const CourseCard = ({ course, enrolled, wishlisted, onEnroll, onView, onWishlist }) => {
  const [hover, setHover] = useState(false);
  const discount = getDiscount(course.price, course.originalPrice);

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ background:theme.bgCard, border:`1px solid ${hover?theme.borderLight:theme.border}`, borderRadius:theme.radiusLg, overflow:'hidden', transition:theme.transition, transform:hover?'translateY(-4px)':'none', boxShadow:hover?theme.shadowMd:'none', cursor:'pointer', display:'flex', flexDirection:'column' }}
      onClick={() => onView && onView(course)}
    >
      {/* Thumbnail */}
      <div style={{ height:150, background:`linear-gradient(135deg,${course.color}33,${course.color}11)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:68, position:'relative' }}>
        {course.thumbnail}
        {course.bestseller && (
          <div style={{ position:'absolute', top:12, left:12, background:theme.accentAmber, color:'#000', fontSize:10, fontWeight:700, padding:'3px 8px', borderRadius:6, letterSpacing:'0.5px' }}>BESTSELLER</div>
        )}
        <button
          onClick={e => { e.stopPropagation(); onWishlist && onWishlist(course.id); }}
          style={{ position:'absolute', top:10, right:12, background:wishlisted?`${theme.accentAlt}33`:'rgba(10,10,15,0.7)', border:`1px solid ${wishlisted?theme.accentAlt:theme.border}`, borderRadius:8, padding:'6px 9px', fontSize:15, color:wishlisted?theme.accentAlt:theme.textMuted, cursor:'pointer', transition:theme.transition }}
          onMouseEnter={e => e.currentTarget.style.transform='scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
        >
          {wishlisted ? '♥' : '♡'}
        </button>
        {discount > 0 && (
          <div style={{ position:'absolute', bottom:10, right:12, background:theme.accentGreen, color:'#000', fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:6 }}>-{discount}%</div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding:'16px 18px', flex:1, display:'flex', flexDirection:'column' }}>
        <div style={{ display:'flex', gap:8, marginBottom:10, flexWrap:'wrap' }}>
          <Badge color={course.color}>{course.category}</Badge>
          <Badge color={theme.textMuted}>{course.level}</Badge>
        </div>
        <h3 style={{ fontFamily:theme.fontDisplay, fontSize:15, fontWeight:700, marginBottom:6, lineHeight:1.4, flex:1, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          {course.title}
        </h3>
        <p style={{ fontSize:12, color:theme.textMuted, marginBottom:8 }}>
          {course.instructor} · {course.duration} · {course.lessons} lessons
        </p>
        <div style={{ marginBottom:12 }}>
          <StarRating rating={course.rating} count={course.students} size={12} />
        </div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'auto' }}>
          <div>
            <span style={{ fontSize:18, fontWeight:800, fontFamily:theme.fontDisplay, color:theme.text }}>{formatPrice(course.price)}</span>
            {course.originalPrice > course.price && (
              <span style={{ fontSize:12, color:theme.textMuted, textDecoration:'line-through', marginLeft:8 }}>{formatPrice(course.originalPrice)}</span>
            )}
          </div>
          {enrolled ? (
            <Button size="sm" variant="success" onClick={e => { e.stopPropagation(); onView && onView(course); }}>Continue →</Button>
          ) : (
            <Button size="sm" onClick={e => { e.stopPropagation(); onEnroll && onEnroll(course); }}>Enroll</Button>
          )}
        </div>
      </div>
    </div>
  );
};
export default CourseCard;
