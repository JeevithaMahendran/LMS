import React, { useState, useRef, useEffect } from 'react';
import { theme } from '../styles/theme';
import { Button } from '../components/common';
import { useApp } from '../context/AppContext';

const SUGGESTIONS = ['Explain React useEffect with examples','Difference between var, let, const','How does Python list comprehension work?','What is REST API vs GraphQL?','How do Docker containers work?','Explain async/await in JavaScript'];

const FALLBACKS = {
  useeffect:`**useEffect** runs code after render:\n\`\`\`js\n// Run once on mount\nuseEffect(() => { fetchData(); }, []);\n\n// Run when id changes\nuseEffect(() => { fetchUser(id); }, [id]);\n\n// Cleanup on unmount\nuseEffect(() => {\n  const t = setInterval(tick, 1000);\n  return () => clearInterval(t);\n}, []);\n\`\`\``,
  react:`**React** key concepts:\n• **Components** — reusable UI pieces\n• **Props** — read-only data from parent\n• **State** — mutable local data (useState)\n• **Hooks** — useEffect, useContext, useRef\n\n\`\`\`jsx\nconst Counter = () => {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(c => c+1)}>Count: {count}</button>;\n};\n\`\`\``,
  javascript:`**var vs let vs const:**\n\`\`\`js\nvar x = 1;   // Function scope, hoisted\nlet y = 2;   // Block scope, reassignable\nconst z = 3; // Block scope, not reassignable\n\`\`\`\n\n**Async/Await:**\n\`\`\`js\nconst getData = async () => {\n  try {\n    const res = await fetch('/api/data');\n    return await res.json();\n  } catch (err) {\n    console.error(err);\n  }\n};\n\`\`\``,
  python:`**Python list comprehension:**\n\`\`\`python\nsquares = [x**2 for x in range(10)]\nevens   = [x for x in range(20) if x%2 == 0]\nmatrix  = [[i*j for j in range(3)] for i in range(3)]\n\`\`\`\n\n**Pandas:**\n\`\`\`python\ndf = pd.read_csv('data.csv')\ndf.head()           # First 5 rows\ndf['col'].mean()    # Column average\ndf.groupby('cat').sum()\n\`\`\``,
  api:`**REST vs GraphQL:**\n| Feature | REST | GraphQL |\n|---------|------|---------|\n| Endpoints | Multiple | Single |\n| Data | Fixed | Flexible |\n| Over-fetching | Common | Never |\n\n**REST:** GET /users/1, POST /users\n**GraphQL:** POST /graphql with query`,
  docker:`**Docker basics:**\n\`\`\`dockerfile\nFROM node:18-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install\nCOPY . .\nEXPOSE 3000\nCMD ["npm","start"]\n\`\`\`\n\`\`\`bash\ndocker build -t my-app .\ndocker run -p 3000:3000 my-app\ndocker-compose up -d\n\`\`\``,
  default:`I'm your AI learning assistant! I can help with:\n• **React** — hooks, state, context, routing\n• **JavaScript** — ES6+, async/await, closures\n• **Python** — Pandas, NumPy, ML basics\n• **Node.js** — Express APIs, MongoDB\n• **DevOps** — Docker, CI/CD, AWS\n\nTry one of the suggestions above!`,
};

const getFallback = m => {
  const s = m.toLowerCase();
  if(s.includes('useeffect')||s.includes('lifecycle')) return FALLBACKS.useeffect;
  if(s.includes('react')||s.includes('hook')||s.includes('jsx')) return FALLBACKS.react;
  if(s.includes('var')||s.includes('let')||s.includes('const')||s.includes('async')||s.includes('javascript')) return FALLBACKS.javascript;
  if(s.includes('python')||s.includes('pandas')||s.includes('list comp')) return FALLBACKS.python;
  if(s.includes('rest')||s.includes('graphql')||s.includes('api')) return FALLBACKS.api;
  if(s.includes('docker')||s.includes('container')||s.includes('devops')) return FALLBACKS.docker;
  return FALLBACKS.default;
};

const MD = ({ text }) => {
  const lines = text.split('\n');
  const result = []; let cb=false,lang='',cl=[];
  const bold = str => str.split(/\*\*(.*?)\*\*/g).map((p,i)=>i%2===1?<strong key={i} style={{ color:theme.text }}>{p}</strong>:p);
  lines.forEach((line,i)=>{
    if(line.startsWith('```')){ if(!cb){cb=true;lang=line.slice(3);cl=[];}else{result.push(<div key={`c${i}`} style={{ background:'#0a0a14',border:`1px solid ${theme.borderLight}`,borderRadius:10,padding:'14px 16px',margin:'10px 0',overflowX:'auto' }}>{lang&&<div style={{ fontSize:10,color:theme.textDim,marginBottom:8,textTransform:'uppercase',letterSpacing:'1px' }}>{lang}</div>}<pre style={{ fontFamily:'monospace',fontSize:13,color:'#a8d8f0',lineHeight:1.8,margin:0,whiteSpace:'pre-wrap' }}>{cl.join('\n')}</pre></div>);cb=false;lang='';cl=[];} return;}
    if(cb){cl.push(line);return;}
    if(!line.trim()){result.push(<div key={i} style={{ height:6 }} />);}
    else if(line.startsWith('• ')||line.startsWith('- ')){result.push(<div key={i} style={{ display:'flex',gap:8,marginBottom:5 }}><span style={{ color:theme.accent,flexShrink:0,marginTop:1 }}>•</span><span style={{ color:theme.textMuted,lineHeight:1.6 }}>{bold(line.slice(2))}</span></div>);}
    else if(line.startsWith('|')&&line.endsWith('|')){const cells=line.slice(1,-1).split('|');if(!cells.every(c=>/^[-:\s]+$/.test(c))){result.push(<div key={i} style={{ display:'flex',gap:0,margin:'2px 0' }}>{cells.map((c,ci)=><div key={ci} style={{ flex:1,padding:'6px 10px',background:ci===0?theme.bgElevated:'transparent',border:`1px solid ${theme.border}`,fontSize:12,color:theme.textMuted }}>{bold(c.trim())}</div>)}</div>);}}
    else{result.push(<p key={i} style={{ lineHeight:1.8,marginBottom:2,color:theme.textMuted }}>{bold(line)}</p>);}
  });
  return <div>{result}</div>;
};

const AIChatPage = () => {
  const { user } = useApp();
  const welcome = { role:'assistant', text:`Hi **${user.name.split(' ')[0]}**! 👋 I'm your AI learning assistant.\n\nAsk me anything about React, Python, Node.js, DevOps — I give real explanations with code examples!\n\n*(Live Claude API attempted first. If unavailable, I use built-in responses.)*`, time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) };

  const [messages, setMessages] = useState([welcome]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [mode,     setMode]     = useState('auto');
  const chatRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { if(chatRef.current) chatRef.current.scrollTop=chatRef.current.scrollHeight; }, [messages,loading]);

  const addMsg = (role,text) => setMessages(p=>[...p,{role,text,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}]);

  const send = async (override) => {
    const msg=(override||input).trim();
    if(!msg||loading) return;
    setInput(''); addMsg('user',msg); setLoading(true);

    if(mode==='auto'){
      try {
        const ctrl=new AbortController();
        const t=setTimeout(()=>ctrl.abort(),12000);
        const res=await fetch('https://api.anthropic.com/v1/messages',{
          method:'POST', headers:{'Content-Type':'application/json'}, signal:ctrl.signal,
          body:JSON.stringify({ model:'claude-sonnet-4-20250514', max_tokens:1000,
            system:`You are an expert AI tutor for LearnVault LMS. Specialize in React, JavaScript, Python, Node.js, DevOps, ML. Use **bold** for key terms, triple-backtick code blocks with language name, bullet points for lists. Be concise and practical.`,
            messages: messages.filter((_,i)=>i>0).slice(-6).map(m=>({role:m.role,content:m.text})).concat([{role:'user',content:msg}]) }),
        });
        clearTimeout(t);
        if(!res.ok) throw new Error(`HTTP ${res.status}`);
        const data=await res.json();
        const text=data.content?.map(b=>b.text||'').join('')||'';
        if(!text) throw new Error('Empty');
        setLoading(false); addMsg('assistant',text); return;
      } catch { setMode('fallback'); }
    }

    await new Promise(r=>setTimeout(r,700+Math.random()*500));
    setLoading(false); addMsg('assistant',getFallback(msg));
  };

  const clearChat = () => { setMessages([{...welcome,text:'Chat cleared! What would you like to learn? 😊',time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}]); setMode('auto'); };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 64px)', padding:28 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16, flexShrink:0 }}>
        <div>
          <h2 style={{ fontFamily:theme.fontDisplay, fontSize:22, fontWeight:800 }}>🤖 AI Learning Assistant</h2>
          <div style={{ display:'flex', gap:8, alignItems:'center', marginTop:4 }}>
            <div style={{ width:8,height:8,borderRadius:'50%',background:mode==='fallback'?theme.accentAmber:theme.accentGreen,animation:'pulse 2s infinite' }} />
            <p style={{ color:theme.textMuted, fontSize:13 }}>{mode==='fallback'?'⚡ Built-in knowledge mode':'Powered by Claude — live responses'}</p>
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {mode==='fallback'&&<Button variant="secondary" size="sm" onClick={()=>setMode('auto')}>🔄 Retry API</Button>}
          <Button variant="secondary" size="sm" onClick={clearChat}>🗑 Clear</Button>
        </div>
      </div>

      {messages.length <= 2 && (
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16, flexShrink:0 }}>
          <span style={{ fontSize:12, color:theme.textMuted, width:'100%', marginBottom:2 }}>💡 Quick questions:</span>
          {SUGGESTIONS.map(s=>(
            <button key={s} onClick={()=>send(s)} style={{ padding:'6px 14px', borderRadius:20, background:theme.bgElevated, border:`1px solid ${theme.border}`, color:theme.textMuted, fontSize:12, cursor:'pointer', fontFamily:theme.fontBody, transition:theme.transition }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=theme.accent;e.currentTarget.style.color=theme.accent;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=theme.border;e.currentTarget.style.color=theme.textMuted;}}>{s}</button>
          ))}
        </div>
      )}

      <div ref={chatRef} style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:14, marginBottom:16, paddingRight:4 }}>
        {messages.map((m,i)=>(
          <div key={i} style={{ display:'flex', justifyContent:m.role==='user'?'flex-end':'flex-start', gap:10, alignItems:'flex-end', animation:'fadeIn 0.3s ease' }}>
            {m.role==='assistant'&&<div style={{ width:36,height:36,borderRadius:'50%',background:theme.gradient,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0 }}>🤖</div>}
            <div style={{ maxWidth:'74%' }}>
              <div style={{ padding:'13px 18px', borderRadius:m.role==='user'?'18px 18px 4px 18px':'18px 18px 18px 4px', background:m.role==='user'?theme.gradient:theme.bgCard, border:m.role==='user'?'none':`1px solid ${theme.border}`, fontSize:14, fontFamily:theme.fontBody }}>
                {m.role==='assistant'?<MD text={m.text} />:<p style={{ margin:0,lineHeight:1.6,color:'#fff' }}>{m.text}</p>}
              </div>
              <div style={{ fontSize:10,color:theme.textDim,marginTop:4,paddingInline:4,textAlign:m.role==='user'?'right':'left' }}>{m.time}</div>
            </div>
            {m.role==='user'&&<div style={{ width:36,height:36,borderRadius:'50%',background:`${theme.accent}30`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:700,color:theme.accent,fontFamily:theme.fontDisplay,flexShrink:0 }}>{user.avatar[0]}</div>}
          </div>
        ))}
        {loading&&(
          <div style={{ display:'flex', gap:10, alignItems:'flex-end', animation:'fadeIn 0.3s ease' }}>
            <div style={{ width:36,height:36,borderRadius:'50%',background:theme.gradient,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18 }}>🤖</div>
            <div style={{ padding:'14px 20px',borderRadius:'18px 18px 18px 4px',background:theme.bgCard,border:`1px solid ${theme.border}`,display:'flex',gap:6,alignItems:'center' }}>
              {[0,1,2].map(d=><div key={d} style={{ width:8,height:8,borderRadius:'50%',background:theme.accent,animation:`pulse 1.2s ease-in-out ${d*0.25}s infinite` }} />)}
              <span style={{ fontSize:12,color:theme.textMuted,marginLeft:8 }}>AI is thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div style={{ display:'flex', gap:10, flexShrink:0, background:theme.bgCard, border:`1px solid ${theme.borderLight}`, borderRadius:16, padding:'8px 8px 8px 18px', boxShadow:`0 -4px 20px rgba(0,0,0,0.2)` }}>
        <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask about React, Python, DevOps… (Enter to send)" disabled={loading}
          style={{ flex:1,background:'transparent',border:'none',color:theme.text,fontSize:14,fontFamily:theme.fontBody,outline:'none',opacity:loading?0.5:1 }} />
        <Button onClick={()=>send()} disabled={loading||!input.trim()} style={{ padding:'10px 22px',borderRadius:12 }}>{loading?'...':'Send ➤'}</Button>
      </div>
      <p style={{ fontSize:11,color:theme.textDim,textAlign:'center',marginTop:8 }}>{mode==='fallback'?'⚡ Built-in knowledge · Click "Retry API" to reconnect':'🔒 AI responses may be inaccurate. Always verify.'}</p>
    </div>
  );
};
export default AIChatPage;
