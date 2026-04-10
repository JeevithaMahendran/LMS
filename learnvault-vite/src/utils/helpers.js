export const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN')}`;

export const formatNumber = (num) => {
  if (num >= 1000000) return `${(num/1000000).toFixed(1)}M`;
  if (num >= 1000)    return `${(num/1000).toFixed(1)}K`;
  return String(num);
};

export const getDiscount = (price, original) =>
  original > price ? Math.round((1 - price / original) * 100) : 0;

export const getProgressColor = (p) => {
  if (p >= 100) return '#00D9A3';
  if (p >= 60)  return '#6C63FF';
  if (p >= 30)  return '#FFB347';
  return '#FF6B6B';
};

export const getProgressLabel = (p) => {
  if (p >= 100) return 'Completed';
  if (p >= 60)  return 'In Progress';
  if (p >  0)   return 'Just Started';
  return 'Not Started';
};

export const getGrade = (pct) => {
  if (pct >= 90) return { grade:'A+', color:'#00D9A3' };
  if (pct >= 80) return { grade:'A',  color:'#00D9A3' };
  if (pct >= 70) return { grade:'B',  color:'#6C63FF' };
  if (pct >= 60) return { grade:'C',  color:'#FFB347' };
  return { grade:'F', color:'#FF6B6B' };
};

export const filterCourses = (courses, { search='', category='All', level='All', sortBy='popular' }) => {
  const arr = Array.isArray(courses) ? courses : [];
  let filtered = arr.filter(c => {
    const matchSearch = !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor.toLowerCase().includes(search.toLowerCase()) ||
      (Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase().includes(search.toLowerCase())));
    const matchCat   = category === 'All' || c.category === category;
    const matchLevel = level    === 'All' || c.level    === level;
    return matchSearch && matchCat && matchLevel;
  });
  switch (sortBy) {
    case 'popular':  filtered.sort((a,b)=>b.students-a.students); break;
    case 'rating':   filtered.sort((a,b)=>b.rating-a.rating);     break;
    case 'newest':   filtered.sort((a,b)=>new Date(b.lastUpdated)-new Date(a.lastUpdated)); break;
    case 'price-lo': filtered.sort((a,b)=>a.price-b.price);       break;
    case 'price-hi': filtered.sort((a,b)=>b.price-a.price);       break;
    default: break;
  }
  return filtered;
};

export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const truncate = (text, max=80) => text.length > max ? `${text.slice(0,max)}…` : text;
export const getInitials = (name) => name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'});
