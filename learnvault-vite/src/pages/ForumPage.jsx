import React, { useState, useRef } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Badge } from '../components/common';
import { useApp } from '../context/AppContext';

const ForumPage = () => {
  const { user, forumPosts, addForumPost, deleteForumPost, likeForumPost, addForumReply } = useApp();
  const safePosts = Array.isArray(forumPosts) ? forumPosts : [];

  const [newPost,  setNewPost]  = useState('');
  const [filter,   setFilter]   = useState('all');
  const [replyTo,  setReplyTo]  = useState(null);
  const [reply,    setReply]    = useState('');
  const [expanded, setExpanded] = useState(new Set());
  const [liked,    setLiked]    = useState(new Set());

  const likedRef = useRef(liked);
  likedRef.current = liked;

  const COURSES_FILTER = [
    {id:'all',label:'All',color:theme.accent},
    {id:'1',  label:'⚛️ React',       color:'#6C63FF'},
    {id:'2',  label:'🐍 Python',      color:'#00D9A3'},
    {id:'3',  label:'🎨 Design',      color:'#FF6B6B'},
    {id:'4',  label:'🟢 Node.js',     color:'#FFB347'},
  ];

  const filtered = filter === 'all' ? safePosts : safePosts.filter(p => p.courseId === Number(filter));

  const handlePost = () => {
    const text = newPost.trim();
    if (!text) return;
    addForumPost({
      id: Date.now(),
      courseId: filter !== 'all' ? Number(filter) : 1,
      user: user.name,
      avatar: user.avatar,
      text,
      likes: 0,
      replies: 0,
      replyList: [],
      time: new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),
    });
    setNewPost('');
  };

  const handleLike = id => likeForumPost(id, likedRef.current, setLiked);
  const handleReply = postId => {
    if (!reply.trim()) return;
    addForumReply(postId, reply.trim(), user);
    setReply(''); setReplyTo(null);
    setExpanded(p => new Set([...p, postId]));
  };
  const toggleExpand = id => setExpanded(p => { const n=new Set(p); n.has(id)?n.delete(id):n.add(id); return n; });
  const handleDelete = post => {
    if (post.user !== user.name && user.role !== 'admin') return;
    if (window.confirm('Delete this post?')) deleteForumPost(post.id, post.user, user.name);
  };

  return (
    <div className="page-wrapper">
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:28 }}>
        <div>
          <div style={{ marginBottom:20 }}>
            <h2 style={{ fontFamily:theme.fontDisplay, fontSize:22, fontWeight:800, marginBottom:4 }}>💬 Discussion Forum</h2>
            <p style={{ color:theme.textMuted, fontSize:14 }}>{safePosts.length} discussions · Posts persist after refresh</p>
          </div>

          {/* Filters */}
          <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
            {COURSES_FILTER.map(f=>(
              <button key={f.id} onClick={()=>setFilter(f.id)} style={{ padding:'6px 16px', borderRadius:20, border:`1px solid ${filter===f.id?f.color:theme.border}`, background:filter===f.id?`${f.color}20`:'transparent', color:filter===f.id?f.color:theme.textMuted, fontSize:13, cursor:'pointer', fontFamily:theme.fontBody, fontWeight:filter===f.id?600:400, transition:theme.transition }}>{f.label}</button>
            ))}
          </div>

          {/* New Post */}
          <Card style={{ marginBottom:20, padding:20 }}>
            <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
              <div style={{ width:40, height:40, borderRadius:'50%', background:`${theme.accent}20`, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:14, color:theme.accent, fontFamily:theme.fontDisplay }}>{user.avatar}</div>
              <div style={{ flex:1 }}>
                <textarea value={newPost} onChange={e=>setNewPost(e.target.value)}
                  onKeyDown={e=>{if(e.key==='Enter'&&e.ctrlKey)handlePost();}}
                  placeholder="Share a doubt, tip, or insight… (Ctrl+Enter to post)"
                  rows={3}
                  style={{ width:'100%', background:theme.bgElevated, border:`1px solid ${theme.borderLight}`, borderRadius:12, padding:'12px 14px', color:theme.text, fontSize:14, fontFamily:theme.fontBody, resize:'none', marginBottom:10, transition:'border-color 0.2s' }}
                  onFocus={e=>e.target.style.borderColor=theme.accent}
                  onBlur={e=>e.target.style.borderColor=theme.borderLight} />
                <div style={{ display:'flex', justifyContent:'flex-end', gap:8 }}>
                  {newPost && <Button variant="ghost" size="sm" onClick={()=>setNewPost('')}>Cancel</Button>}
                  <Button size="sm" onClick={handlePost} disabled={!newPost.trim()}>Post →</Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Posts */}
          {filtered.length === 0
            ? <div style={{ textAlign:'center', padding:'48px 0' }}><div style={{ fontSize:56, marginBottom:14 }}>💬</div><p style={{ color:theme.textMuted }}>No posts yet. Start the discussion!</p></div>
            : filtered.map(post => {
              const isOwn    = post.user === user.name;
              const canDelete = isOwn || user.role === 'admin';
              const isLiked  = liked.has(post.id);
              const isExpanded = expanded.has(post.id);
              return (
                <Card key={post.id} style={{ marginBottom:16, padding:'18px 20px' }}>
                  <div style={{ display:'flex', gap:12, marginBottom:12, alignItems:'flex-start' }}>
                    <div style={{ width:42, height:42, borderRadius:'50%', background:`${theme.accent}20`, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:14, color:theme.accent, fontFamily:theme.fontDisplay }}>
                      {post.avatar||post.user?.[0]||'?'}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                        <span style={{ fontWeight:600, fontSize:14 }}>{post.user}</span>
                        {isOwn && <Badge color={theme.accent} size="sm">You</Badge>}
                      </div>
                      <div style={{ fontSize:11, color:theme.textMuted, marginTop:2 }}>{post.time}</div>
                    </div>
                    {canDelete && (
                      <button onClick={()=>handleDelete(post)} title="Delete" style={{ background:'none', border:'none', color:theme.textDim, cursor:'pointer', fontSize:16, padding:'4px 6px', borderRadius:6, transition:theme.transition }}
                        onMouseEnter={e=>{e.currentTarget.style.color=theme.accentAlt;e.currentTarget.style.background=`${theme.accentAlt}15`;}}
                        onMouseLeave={e=>{e.currentTarget.style.color=theme.textDim;e.currentTarget.style.background='none';}}>🗑</button>
                    )}
                  </div>

                  <p style={{ fontSize:14, color:theme.text, lineHeight:1.75, marginBottom:14 }}>{post.text}</p>

                  <div style={{ display:'flex', gap:14, alignItems:'center', paddingTop:10, borderTop:`1px solid ${theme.border}` }}>
                    <button onClick={()=>handleLike(post.id)} style={{ display:'flex', alignItems:'center', gap:5, background:isLiked?`${theme.accentAlt}15`:'none', border:`1px solid ${isLiked?theme.accentAlt+'44':'transparent'}`, borderRadius:20, padding:'4px 12px', color:isLiked?theme.accentAlt:theme.textMuted, fontSize:13, cursor:'pointer', fontFamily:theme.fontBody, transition:theme.transition }}>
                      {isLiked?'❤️':'🤍'} {post.likes}
                    </button>
                    <button onClick={()=>setReplyTo(replyTo===post.id?null:post.id)} style={{ display:'flex', alignItems:'center', gap:5, background:replyTo===post.id?`${theme.accent}15`:'none', border:`1px solid ${replyTo===post.id?theme.accent+'44':'transparent'}`, borderRadius:20, padding:'4px 12px', color:replyTo===post.id?theme.accent:theme.textMuted, fontSize:13, cursor:'pointer', fontFamily:theme.fontBody, transition:theme.transition }}>
                      💬 {post.replies||0} replies
                    </button>
                    {(post.replyList?.length>0) && (
                      <button onClick={()=>toggleExpand(post.id)} style={{ background:'none', border:'none', color:theme.textMuted, fontSize:12, cursor:'pointer', fontFamily:theme.fontBody, marginLeft:'auto' }}>
                        {isExpanded?'▲ Hide':`▼ ${post.replyList.length} replies`}
                      </button>
                    )}
                  </div>

                  {/* Reply Input */}
                  {replyTo === post.id && (
                    <div style={{ marginTop:14, paddingTop:14, borderTop:`1px solid ${theme.border}`, display:'flex', gap:10 }}>
                      <div style={{ width:30, height:30, borderRadius:'50%', background:`${theme.accentGreen}20`, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:theme.accentGreen, fontFamily:theme.fontDisplay }}>{user.avatar[0]}</div>
                      <textarea value={reply} onChange={e=>setReply(e.target.value)}
                        onKeyDown={e=>{if(e.key==='Enter'&&e.ctrlKey)handleReply(post.id);}}
                        placeholder="Write a reply… (Ctrl+Enter)" rows={2}
                        style={{ flex:1, background:theme.bgElevated, border:`1px solid ${theme.border}`, borderRadius:10, padding:'10px 12px', color:theme.text, fontSize:13, fontFamily:theme.fontBody, resize:'none' }} />
                      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                        <Button size="sm" onClick={()=>handleReply(post.id)} disabled={!reply.trim()}>Reply</Button>
                        <Button size="sm" variant="ghost" onClick={()=>{setReplyTo(null);setReply('');}}>Cancel</Button>
                      </div>
                    </div>
                  )}

                  {/* Replies */}
                  {isExpanded && post.replyList?.length > 0 && (
                    <div style={{ marginTop:14, paddingTop:12, borderTop:`1px solid ${theme.border}` }}>
                      {post.replyList.map(r=>(
                        <div key={r.id} style={{ display:'flex', gap:10, marginBottom:12, paddingLeft:12 }}>
                          <div style={{ width:30, height:30, borderRadius:'50%', background:`${theme.accent}15`, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:theme.accent, fontFamily:theme.fontDisplay }}>{r.avatar?.[0]||r.user?.[0]||'?'}</div>
                          <div style={{ background:theme.bgElevated, borderRadius:10, padding:'10px 14px', flex:1 }}>
                            <div style={{ display:'flex', gap:8, marginBottom:4, alignItems:'center' }}>
                              <span style={{ fontWeight:600, fontSize:12, color:theme.text }}>{r.user}</span>
                              <span style={{ fontSize:11, color:theme.textMuted }}>{r.time}</span>
                            </div>
                            <p style={{ fontSize:13, color:theme.text, lineHeight:1.6 }}>{r.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })
          }
        </div>

        {/* Sidebar */}
        <div>
          <Card style={{ marginBottom:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:16 }}>📊 Forum Stats</h3>
            {[{l:'Total Discussions',v:safePosts.length,i:'💬'},{l:'Active Members',v:312,i:'👥'},{l:'Your Posts',v:safePosts.filter(p=>p.user===user.name).length,i:'✍️'},{l:'Persisted',v:'✅ Yes',i:'💾'}].map(s=>(
              <div key={s.l} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:`1px solid ${theme.border}` }}>
                <span style={{ fontSize:13, color:theme.textMuted }}>{s.i} {s.l}</span>
                <span style={{ fontSize:14, fontWeight:700, color:theme.text }}>{s.v}</span>
              </div>
            ))}
          </Card>
          <Card>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:14 }}>🔥 Trending Topics</h3>
            {[['React Hooks',11],['Python DataFrames',9],['CSS Grid',9],['JWT Auth',35],['Docker',37],['TypeScript',14]].map(([tag,n])=>(
              <div key={tag} style={{ display:'flex', justifyContent:'space-between', padding:'9px 0', borderBottom:`1px solid ${theme.border}` }}>
                <span style={{ fontSize:13, color:theme.textMuted, cursor:'pointer' }} onClick={()=>setNewPost(p=>p+` #${tag}`)}># {tag}</span>
                <span style={{ fontSize:12, color:theme.textDim }}>{n}</span>
              </div>
            ))}
          </Card>
          <Card style={{ marginTop:20 }}>
            <h3 style={{ fontFamily:theme.fontDisplay, fontSize:13, fontWeight:700, marginBottom:10 }}>💡 Tips</h3>
            {['Posts auto-save to localStorage','Ctrl+Enter to submit','Only you (or admin) can delete your posts','Click topics to add hashtags'].map(tip=>(
              <p key={tip} style={{ fontSize:12, color:theme.textMuted, marginBottom:7, lineHeight:1.5 }}>• {tip}</p>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};
export default ForumPage;
