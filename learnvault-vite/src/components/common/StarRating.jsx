import React from 'react';
import { theme } from '../../styles/theme';
const StarRating = ({ rating, showCount=true, count, size=13, style:s={} }) => {
  const stars = Array.from({length:5},(_,i)=>({filled:i<Math.floor(rating),half:!false&&i<rating&&i>=Math.floor(rating)}));
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:2, ...s }}>
      {stars.map((s,i)=><span key={i} style={{ color:s.filled||s.half?theme.accentAmber:theme.textDim, fontSize:size, lineHeight:1 }}>★</span>)}
      {showCount&&<span style={{ color:theme.textMuted, fontSize:size-1, marginLeft:4, fontWeight:600 }}>{rating.toFixed(1)}{count&&<span style={{ fontWeight:400, marginLeft:4 }}>({count.toLocaleString()})</span>}</span>}
    </span>
  );
};
export default StarRating;
