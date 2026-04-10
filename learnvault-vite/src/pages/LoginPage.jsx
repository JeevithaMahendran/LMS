import React, { useState } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Input } from '../components/common';
import { useApp } from '../context/AppContext';
import { isValidEmail } from '../utils/helpers';

const LoginPage = () => {
  const { login, users } = useApp();
  const [mode,       setMode]       = useState('login');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [regName,    setRegName]    = useState('');
  const [regEmail,   setRegEmail]   = useState('');
  const [regPass,    setRegPass]    = useState('');
  const [regRole,    setRegRole]    = useState('student');
  const [success,    setSuccess]    = useState('');

  const safeUsers = Array.isArray(users) ? users : [];

  const handleLogin = () => {
    setError('');
    if (!email||!password) { setError('Enter your email and password.'); return; }
    setLoading(true);
    setTimeout(()=>{
      const user = safeUsers.find(u=>u.email===email&&u.password===password);
      if (!user) { setError('Invalid email or password.'); setLoading(false); return; }
      if (user.blocked) { setError('Your account has been blocked. Contact admin.'); setLoading(false); return; }
      login(user);
    }, 600);
  };

  const handleSignup = () => {
    setError('');
    if (!regName||!regEmail||!regPass) { setError('Fill all fields.'); return; }
    if (!isValidEmail(regEmail)) { setError('Invalid email.'); return; }
    if (regPass.length<3) { setError('Password too short (min 3).'); return; }
    if (safeUsers.find(u=>u.email===regEmail)) { setError('Email already registered.'); return; }
    setLoading(true);
    setTimeout(()=>{
      setLoading(false);
      setSuccess('Account created! Please sign in.');
      setMode('login');
      setEmail(regEmail);
    }, 600);
  };

  return (
    <div style={{ minHeight:'100vh', background:theme.bg, display:'flex', alignItems:'center', justifyContent:'center', padding:24, position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:-120, right:-120, width:500, height:500, borderRadius:'50%', background:`${theme.accent}12`, filter:'blur(100px)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:-80, left:-80, width:400, height:400, borderRadius:'50%', background:`${theme.accentAlt}0D`, filter:'blur(80px)', pointerEvents:'none' }} />

      <div className="fade-in" style={{ width:'100%', maxWidth:440, position:'relative', zIndex:1 }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div className="float" style={{ fontSize:56, marginBottom:10 }}>🎓</div>
          <h1 style={{ fontFamily:theme.fontDisplay, fontSize:36, fontWeight:800, background:theme.gradient, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>LearnVault</h1>
          <p style={{ color:theme.textMuted, fontSize:15, marginTop:6 }}>Your gateway to knowledge 🚀</p>
        </div>

        <Card style={{ padding:32 }}>
          <div style={{ display:'flex', marginBottom:28, background:theme.bgElevated, borderRadius:12, padding:4 }}>
            {['login','signup'].map(m=>(
              <button key={m} onClick={()=>{setMode(m);setError('');setSuccess('');}} style={{ flex:1, padding:'9px 0', borderRadius:9, border:'none', background:mode===m?theme.accent:'transparent', color:mode===m?'#fff':theme.textMuted, fontWeight:600, fontSize:14, cursor:'pointer', transition:theme.transition, fontFamily:theme.fontBody, boxShadow:mode===m?'0 4px 12px rgba(108,99,255,0.35)':'none' }}>
                {m==='login'?'Sign In':'Sign Up'}
              </button>
            ))}
          </div>

          {success && <div style={{ background:`${theme.accentGreen}18`, border:`1px solid ${theme.accentGreen}44`, borderRadius:10, padding:'10px 14px', color:theme.accentGreen, fontSize:13, marginBottom:16 }}>✅ {success}</div>}
          {error   && <div style={{ background:`${theme.accentAlt}15`,  border:`1px solid ${theme.accentAlt}44`,  borderRadius:10, padding:'10px 14px', color:theme.accentAlt,   fontSize:13, marginBottom:16 }}>⚠ {error}</div>}

          {mode === 'login' ? (
            <>
              <Input label="Email" type="email" icon="📧" value={email} onChange={e=>setEmail(e.target.value)} placeholder="student@lms.com" />
              <Input label="Password" type="password" icon="🔑" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
              <Button onClick={handleLogin} fullWidth loading={loading} style={{ marginTop:4, padding:'13px' }} size="lg">Sign In →</Button>
              <div style={{ marginTop:22, padding:'14px 16px', background:theme.bgElevated, borderRadius:12, border:`1px solid ${theme.border}` }}>
                <p style={{ fontSize:12, color:theme.textMuted, marginBottom:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>Demo Accounts</p>
                {[{icon:'🎓',label:'Student',email:'student@lms.com'},{icon:'📚',label:'Instructor',email:'instructor@lms.com'},{icon:'🛡️',label:'Admin',email:'admin@lms.com'}].map(acc=>(
                  <button key={acc.email} onClick={()=>{setEmail(acc.email);setPassword('123');setError('');}} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', borderRadius:8, background:'transparent', border:'none', color:theme.textMuted, fontSize:13, cursor:'pointer', transition:theme.transition, fontFamily:theme.fontBody, textAlign:'left' }}
                    onMouseEnter={e=>e.currentTarget.style.background=theme.border} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <span>{acc.icon}</span><span style={{ color:theme.text, fontWeight:500 }}>{acc.label}</span><span style={{ marginLeft:'auto', color:theme.accent, fontFamily:'monospace', fontSize:12 }}>{acc.email}</span>
                  </button>
                ))}
                <p style={{ fontSize:11, color:theme.textDim, marginTop:8, paddingLeft:10 }}>Password: <code style={{ color:theme.accent }}>123</code></p>
              </div>
            </>
          ) : (
            <>
              <Input label="Full Name" icon="👤" value={regName} onChange={e=>setRegName(e.target.value)} placeholder="Your full name" />
              <Input label="Email" type="email" icon="📧" value={regEmail} onChange={e=>setRegEmail(e.target.value)} placeholder="you@email.com" />
              <Input label="Password" type="password" icon="🔑" value={regPass} onChange={e=>setRegPass(e.target.value)} placeholder="Create a password" />
              <div style={{ marginBottom:20 }}>
                <label style={{ display:'block', fontSize:13, color:theme.textMuted, marginBottom:6, fontWeight:500 }}>I am a...</label>
                <div style={{ display:'flex', gap:10 }}>
                  {['student','instructor'].map(role=>(
                    <button key={role} onClick={()=>setRegRole(role)} style={{ flex:1, padding:'10px 16px', borderRadius:10, border:`2px solid ${regRole===role?theme.accent:theme.border}`, background:regRole===role?`${theme.accent}18`:'transparent', color:regRole===role?theme.accent:theme.textMuted, fontFamily:theme.fontBody, fontWeight:600, fontSize:14, cursor:'pointer', transition:theme.transition, textTransform:'capitalize' }}>
                      {role==='student'?'🎓':'📚'} {role}
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={handleSignup} fullWidth loading={loading} style={{ padding:'13px' }} size="lg">Create Account →</Button>
            </>
          )}
        </Card>

        <div style={{ textAlign:'center', marginTop:16 }}>
          <button onClick={()=>{['lms_enrolled','lms_progress','lms_completed_lessons','lms_wishlist','lms_version','lms_user','lms_notes','lms_forum','lms_notifications','lms_courses','lms_live_classes','lms_assignments_sub','lms_users'].forEach(k=>localStorage.removeItem(k));window.location.reload();}} style={{ fontSize:11, color:theme.textDim, background:'none', border:'none', cursor:'pointer', textDecoration:'underline' }}>
            🔄 Reset app data (fix errors)
          </button>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
