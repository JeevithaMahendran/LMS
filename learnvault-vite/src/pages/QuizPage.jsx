import React, { useState, useEffect, useRef } from 'react';
import { theme } from '../styles/theme';
import { Card, Button, Badge } from '../components/common';
import { useApp } from '../context/AppContext';
import { QUIZZES, COURSES } from '../data/mockData';
import { getGrade } from '../utils/helpers';

const QuizPage = () => {
  const { showToast } = useApp();
  const [screen,  setScreen]  = useState('list'); // list | quiz | results
  const [quiz,    setQuiz]    = useState(null);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [timer,   setTimer]   = useState(0);
  const intervalRef = useRef(null);

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lms_quiz_history')||'[]'); } catch { return []; }
  });

  const saveHistory = entry => {
    const updated = [entry, ...history];
    setHistory(updated);
    localStorage.setItem('lms_quiz_history', JSON.stringify(updated));
  };

  useEffect(() => {
    if (screen !== 'quiz' || !quiz) return;
    setTimer(quiz.duration * 60);
    intervalRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { clearInterval(intervalRef.current); handleSubmit(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [screen, quiz]);

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const startQuiz = q => { setQuiz(q); setAnswers({}); setResults(null); setScreen('quiz'); };

  const handleSubmit = (auto=false) => {
    clearInterval(intervalRef.current);
    if (!quiz) return;
    const score = quiz.questions.reduce((acc,q,i)=>acc+(answers[i]===q.answer?1:0), 0);
    const pct   = Math.round((score/quiz.questions.length)*100);
    const entry = { quizId:quiz.id, quizTitle:quiz.title, score:pct, correct:score, total:quiz.questions.length, passed:pct>=quiz.passMark, date:new Date().toLocaleDateString('en-IN'), time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) };
    saveHistory(entry);
    setResults({...entry, auto, savedAnswers:{...answers}});
    setScreen('results');
    if (auto) showToast('⏰ Time up! Auto-submitted.','warning');
    else showToast(pct>=quiz.passMark?`🎉 Passed with ${pct}%!`:`📚 Score: ${pct}%. Keep practicing!`, pct>=quiz.passMark?'success':'info');
  };

  const quizList = Object.values(QUIZZES);
  const answered = Object.keys(answers).length;

  // ── List ──────────────────────────────────────────────────────────────────
  if (screen === 'list') return (
    <div className="page-wrapper">
      <h2 style={{ fontFamily:theme.fontDisplay, fontSize:22, fontWeight:800, marginBottom:6 }}>📝 Quizzes & Assessments</h2>
      <p style={{ color:theme.textMuted, marginBottom:28 }}>Test your knowledge and earn points</p>
      <div className="grid-2" style={{ marginBottom:32 }}>
        {quizList.map(q => {
          const course   = COURSES.find(c=>c.id===q.courseId);
          const attempts = history.filter(h=>h.quizId===q.id);
          const best     = attempts.length ? Math.max(...attempts.map(h=>h.score)) : null;
          return (
            <Card key={q.id} style={{ padding:24 }}>
              <div style={{ display:'flex', gap:14, marginBottom:16 }}>
                <div style={{ width:54, height:54, borderRadius:14, background:`${course?.color||theme.accent}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, flexShrink:0 }}>{course?.thumbnail||'📝'}</div>
                <div>
                  <h3 style={{ fontFamily:theme.fontDisplay, fontSize:16, fontWeight:700, marginBottom:4 }}>{q.title}</h3>
                  <p style={{ fontSize:12, color:theme.textMuted }}>{course?.title||'General'}</p>
                </div>
              </div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16 }}>
                <Badge color={theme.accent}>{q.questions.length} Questions</Badge>
                <Badge color={theme.accentAmber}>{q.duration} min</Badge>
                <Badge color={theme.accentGreen}>Pass: {q.passMark}%</Badge>
                {best!==null&&<Badge color={best>=q.passMark?theme.accentGreen:theme.accentAlt}>Best: {best}%</Badge>}
              </div>
              {attempts.length>0&&<p style={{ fontSize:12, color:theme.textMuted, marginBottom:12 }}>{attempts.length} attempt{attempts.length>1?'s':''} · Last: {attempts[0].date}</p>}
              <Button fullWidth onClick={()=>startQuiz(q)}>{attempts.length>0?'🔄 Retake Quiz':'▶ Start Quiz'}</Button>
            </Card>
          );
        })}
      </div>
      {history.length > 0 && (
        <div>
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700, marginBottom:16 }}>📋 Attempt History</h3>
          <Card style={{ padding:0, overflow:'hidden' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr style={{ background:theme.bgElevated }}>{['Quiz','Score','Grade','Result','Date'].map(h=><th key={h} style={{ padding:'12px 20px', textAlign:'left', fontSize:12, color:theme.textMuted, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>)}</tr></thead>
              <tbody>
                {history.map((h,i) => {
                  const {grade,color} = getGrade(h.score);
                  return (
                    <tr key={i} style={{ borderTop:`1px solid ${theme.border}` }}>
                      <td style={{ padding:'12px 20px', fontSize:13 }}>{h.quizTitle}</td>
                      <td style={{ padding:'12px 20px' }}><span style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:800, color }}>{h.score}%</span><span style={{ fontSize:12, color:theme.textMuted, marginLeft:6 }}>({h.correct}/{h.total})</span></td>
                      <td style={{ padding:'12px 20px' }}><Badge color={color}>{grade}</Badge></td>
                      <td style={{ padding:'12px 20px' }}><Badge color={h.passed?theme.accentGreen:theme.accentAlt}>{h.passed?'✅ Passed':'❌ Failed'}</Badge></td>
                      <td style={{ padding:'12px 20px', fontSize:13, color:theme.textMuted }}>{h.date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );

  // ── Quiz ──────────────────────────────────────────────────────────────────
  if (screen === 'quiz' && quiz) {
    const isLow = timer <= 60;
    return (
      <div className="page-wrapper">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
          <div>
            <h2 style={{ fontFamily:theme.fontDisplay, fontSize:20, fontWeight:700 }}>{quiz.title}</h2>
            <p style={{ color:theme.textMuted, fontSize:13, marginTop:2 }}>{answered} of {quiz.questions.length} answered</p>
          </div>
          <div style={{ display:'flex', gap:12, alignItems:'center' }}>
            <div style={{ background:isLow?`${theme.accentAlt}20`:theme.bgElevated, border:`2px solid ${isLow?theme.accentAlt:theme.border}`, borderRadius:12, padding:'10px 20px', fontFamily:theme.fontDisplay, fontSize:22, fontWeight:800, color:isLow?theme.accentAlt:theme.text, animation:isLow?'pulse 1s infinite':'none' }}>
              ⏱ {fmt(timer)}
            </div>
            <Button variant="secondary" size="sm" onClick={()=>{clearInterval(intervalRef.current);setScreen('list');}}>✕ Exit</Button>
          </div>
        </div>
        <div style={{ background:theme.bgElevated, height:6, borderRadius:4, marginBottom:28, overflow:'hidden' }}>
          <div style={{ width:`${(answered/quiz.questions.length)*100}%`, height:'100%', background:theme.gradient, transition:'width 0.3s ease' }} />
        </div>
        <div style={{ maxWidth:660, margin:'0 auto' }}>
          {quiz.questions.map((q,qi)=>(
            <Card key={qi} style={{ marginBottom:24 }}>
              <div style={{ display:'flex', gap:12, marginBottom:20, alignItems:'flex-start' }}>
                <div style={{ width:32, height:32, borderRadius:'50%', flexShrink:0, background:answers[qi]!==undefined?`${theme.accentGreen}20`:theme.bgElevated, border:`2px solid ${answers[qi]!==undefined?theme.accentGreen:theme.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:theme.fontDisplay, fontWeight:700, fontSize:13, color:answers[qi]!==undefined?theme.accentGreen:theme.textMuted, transition:theme.transition }}>
                  {answers[qi]!==undefined?'✓':qi+1}
                </div>
                <p style={{ fontWeight:600, fontSize:15, lineHeight:1.5, color:theme.text }}>{q.q}</p>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {q.options.map((opt,oi)=>{
                  const sel = answers[qi]===oi;
                  return (
                    <button key={oi} onClick={()=>setAnswers(p=>({...p,[qi]:oi}))}
                      style={{ padding:'13px 16px', borderRadius:12, border:`2px solid ${sel?theme.accent:theme.border}`, background:sel?`${theme.accent}18`:theme.bgElevated, color:sel?theme.accent:theme.text, cursor:'pointer', fontFamily:theme.fontBody, fontSize:14, textAlign:'left', transition:theme.transition, fontWeight:sel?600:400 }}
                      onMouseEnter={e=>{if(!sel)e.currentTarget.style.borderColor=theme.borderLight;}}
                      onMouseLeave={e=>{if(!sel)e.currentTarget.style.borderColor=theme.border;}}>
                      <span style={{ color:theme.textDim, marginRight:8, fontWeight:700 }}>{String.fromCharCode(65+oi)}.</span>{opt}
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}
          <Button fullWidth size="lg" onClick={()=>handleSubmit(false)} disabled={answered===0} style={{ marginTop:8 }}>
            {answered<quiz.questions.length?`Submit Quiz (${answered}/${quiz.questions.length} answered)`:'Submit Quiz ✓'}
          </Button>
          {answered===0&&<p style={{ textAlign:'center', color:theme.textMuted, fontSize:12, marginTop:8 }}>Answer at least one question to submit</p>}
        </div>
      </div>
    );
  }

  // ── Results ───────────────────────────────────────────────────────────────
  if (screen === 'results' && results && quiz) {
    const {grade,color} = getGrade(results.score);
    return (
      <div className="page-wrapper">
        <div style={{ maxWidth:580, margin:'0 auto' }}>
          <Card style={{ textAlign:'center', padding:40, marginBottom:24 }}>
            <div style={{ fontSize:80, marginBottom:16 }}>{results.score>=90?'🏆':results.score>=70?'🎯':results.score>=50?'👍':'📚'}</div>
            <h2 style={{ fontFamily:theme.fontDisplay, fontSize:26, fontWeight:800, marginBottom:8 }}>{results.passed?'Well Done!':'Keep Practicing!'}</h2>
            {results.auto&&<p style={{ color:theme.accentAmber, fontSize:14, marginBottom:12 }}>⏰ Time expired — auto-submitted</p>}
            <div style={{ fontFamily:theme.fontDisplay, fontSize:72, fontWeight:800, color, marginBottom:12 }}>{results.score}%</div>
            <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
              <Badge color={color} size="lg">Grade: {grade}</Badge>
              <Badge color={results.passed?theme.accentGreen:theme.accentAlt} size="lg">{results.passed?'✅ Passed':'❌ Failed'}</Badge>
              <Badge color={theme.accent} size="lg">{results.correct}/{results.total} correct</Badge>
            </div>
          </Card>
          <h3 style={{ fontFamily:theme.fontDisplay, fontSize:18, fontWeight:700, marginBottom:16 }}>Answer Review</h3>
          {quiz.questions.map((q,i)=>{
            const ua = results.savedAnswers[i];
            const ok = ua===q.answer;
            return (
              <Card key={i} style={{ marginBottom:12, padding:'16px 18px', borderColor:ok?`${theme.accentGreen}55`:`${theme.accentAlt}55` }}>
                <p style={{ fontWeight:600, fontSize:14, marginBottom:10 }}>Q{i+1}. {q.q}</p>
                {ua===undefined?<span style={{ fontSize:13, color:theme.accentAmber }}>⏭ Not answered</span>:<span style={{ fontSize:13, color:ok?theme.accentGreen:theme.accentAlt }}>{ok?'✓':'✗'} Your answer: <strong>"{q.options[ua]}"</strong></span>}
                {!ok&&ua!==undefined&&<p style={{ fontSize:13, color:theme.accentGreen, marginTop:4 }}>✓ Correct: <strong>"{q.options[q.answer]}"</strong></p>}
              </Card>
            );
          })}
          <div style={{ display:'flex', gap:12, marginTop:16, justifyContent:'center' }}>
            <Button onClick={()=>startQuiz(quiz)}>🔄 Retake</Button>
            <Button variant="secondary" onClick={()=>setScreen('list')}>← All Quizzes</Button>
          </div>
        </div>
      </div>
    );
  }
  return null;
};
export default QuizPage;
