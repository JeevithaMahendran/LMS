import React from 'react';
import { theme } from '../styles/theme';
import { Card, Badge } from '../components/common';
import { useApp } from '../context/AppContext';
import { LEADERBOARD } from '../data/mockData';

const LeaderboardPage = () => {
  const { user } = useApp();
  const RANK_COLORS = ['#FFD700','#C0C0C0','#CD7F32'];

  return (
    <div className="page-wrapper">
      <h2 style={{ fontFamily:theme.fontDisplay, fontSize:24, fontWeight:800, marginBottom:6 }}>🏆 Leaderboard</h2>
      <p style={{ color:theme.textMuted, marginBottom:28 }}>Top learners based on points earned this month</p>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:28 }}>
        <div>
          {/* Podium */}
          <div style={{ display:'flex', gap:16, justifyContent:'center', marginBottom:32, alignItems:'flex-end' }}>
            {[LEADERBOARD[1],LEADERBOARD[0],LEADERBOARD[2]].map((entry,pi)=>{
              const ar=[1,0,2]; const ri=ar[pi]; const color=RANK_COLORS[ri]||theme.accent;
              const heights=[120,150,100];
              return (
                <div key={entry.rank} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <div style={{ width:pi===1?56:44,height:pi===1?56:44,borderRadius:'50%',background:`linear-gradient(135deg,${color}CC,${color}66)`,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:pi===1?18:14,color:'#000',fontFamily:theme.fontDisplay }}>{entry.avatar}</div>
                  <div style={{ fontWeight:700,fontSize:pi===1?15:13,textAlign:'center',color:theme.text }}>{entry.name.split(' ')[0]}</div>
                  <div style={{ fontFamily:theme.fontDisplay,fontSize:pi===1?18:15,fontWeight:800,color }}>{entry.points.toLocaleString()}</div>
                  <div style={{ width:pi===1?100:80,height:heights[pi],background:`${color}22`,border:`2px solid ${color}44`,borderRadius:'8px 8px 0 0',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,boxShadow:`0 -4px 20px ${color}44` }}>{entry.badge}</div>
                </div>
              );
            })}
          </div>

          {/* Full list */}
          {LEADERBOARD.map((entry,i)=>{
            const isMe = entry.name === user?.name || entry.name === 'Alex Johnson';
            const rankColor = i<3?RANK_COLORS[i]:theme.textMuted;
            return (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:16, padding:'16px 20px', background:isMe?`${theme.accent}12`:theme.bgCard, border:`1px solid ${isMe?theme.accent+'44':theme.border}`, borderRadius:14, marginBottom:10, transition:theme.transition }}
                onMouseEnter={e=>e.currentTarget.style.transform='translateX(4px)'}
                onMouseLeave={e=>e.currentTarget.style.transform='translateX(0)'}>
                <div style={{ width:36,textAlign:'center',fontFamily:theme.fontDisplay,fontSize:20 }}>{i<3?entry.badge:<span style={{ color:theme.textMuted,fontSize:16 }}>#{entry.rank}</span>}</div>
                <div style={{ width:42,height:42,borderRadius:'50%',background:`linear-gradient(135deg,${isMe?theme.accent:rankColor}CC,${isMe?theme.accent:rankColor}66)`,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:14,color:i<3?'#000':'#fff',fontFamily:theme.fontDisplay,flexShrink:0 }}>{entry.avatar}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600,fontSize:15,display:'flex',alignItems:'center',gap:8 }}>{entry.name}{isMe&&<Badge color={theme.accent} size="sm">You</Badge>}</div>
                  <div style={{ fontSize:12,color:theme.textMuted,marginTop:2 }}>🔥 {entry.streak} day streak · {entry.coursesCompleted} courses</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontFamily:theme.fontDisplay,fontSize:22,fontWeight:800,color:rankColor }}>{entry.points.toLocaleString()}</div>
                  <div style={{ fontSize:11,color:theme.textMuted }}>points</div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:20 }}>Your Stats</h3>
            <div style={{ display:'flex',justifyContent:'center',marginBottom:16 }}>
              <div style={{ width:72,height:72,borderRadius:'50%',background:`${theme.accent}20`,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:24,color:theme.accent,fontFamily:theme.fontDisplay }}>{user?.avatar||'AJ'}</div>
            </div>
            <div style={{ fontFamily:theme.fontDisplay,fontSize:36,fontWeight:800,color:theme.accent,textAlign:'center',marginBottom:4 }}>{(user?.points||0).toLocaleString()}</div>
            <div style={{ color:theme.textMuted,fontSize:13,textAlign:'center',marginBottom:20 }}>total points</div>
            {[{l:'Current Rank',v:'#4',c:theme.accent},{l:'Points to #3',v:'2,400 needed',c:theme.accentAmber},{l:'Streak',v:`${user?.streak||0} days 🔥`,c:theme.accentGreen},{l:'Courses Done',v:'2 completed',c:theme.accentAlt}].map(s=>(
              <div key={s.l} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'11px 14px',background:theme.bgElevated,borderRadius:10,marginBottom:8 }}>
                <span style={{ fontSize:13,color:theme.textMuted }}>{s.l}</span>
                <span style={{ fontSize:13,fontWeight:700,color:s.c }}>{s.v}</span>
              </div>
            ))}
          </Card>

          <Card>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:15, fontWeight:700, marginBottom:14 }}>💡 How to Earn Points</h3>
            {[['✅','Complete a lesson','+10 pts'],['📝','Pass a quiz','+50 pts'],['🎓','Complete a course','+200 pts'],['🔥','7-day streak','+100 pts'],['💬','Post in forum','+5 pts']].map(([i,a,p])=>(
              <div key={a} style={{ display:'flex',gap:10,alignItems:'center',padding:'8px 0',borderBottom:`1px solid ${theme.border}` }}>
                <span style={{ fontSize:18 }}>{i}</span>
                <span style={{ flex:1,fontSize:13,color:theme.textMuted }}>{a}</span>
                <span style={{ fontSize:13,fontWeight:700,color:theme.accentGreen }}>{p}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};
export default LeaderboardPage;
