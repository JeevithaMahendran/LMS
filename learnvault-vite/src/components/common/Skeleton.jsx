import React from 'react';
import { theme } from '../../styles/theme';
const Skeleton = ({ width='100%',height=16,borderRadius=8,style:s={} }) => (
  <div style={{ width,height,borderRadius,background:`linear-gradient(90deg,${theme.bgElevated} 25%,${theme.border} 50%,${theme.bgElevated} 75%)`,backgroundSize:'200% 100%',animation:'shimmer 1.4s ease-in-out infinite',...s }} />
);
export const CourseCardSkeleton = () => (
  <div style={{ background:theme.bgCard,border:`1px solid ${theme.border}`,borderRadius:16,overflow:'hidden' }}>
    <Skeleton height={150} borderRadius={0} />
    <div style={{ padding:'16px 18px' }}>
      <div style={{ display:'flex',gap:8,marginBottom:12 }}><Skeleton width={70} height={20} /><Skeleton width={80} height={20} /></div>
      <Skeleton height={18} style={{ marginBottom:8 }} /><Skeleton width="60%" height={14} style={{ marginBottom:12 }} />
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}><Skeleton width={80} height={24} /><Skeleton width={80} height={32} borderRadius={10} /></div>
    </div>
  </div>
);
export default Skeleton;
