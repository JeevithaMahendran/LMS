import React, { useState } from 'react';
import { theme } from '../../styles/theme';
import { Button, Badge } from '../common';
import { formatPrice, getDiscount } from '../../utils/helpers';

const PaymentModal = ({ course, isOpen, onClose, onSuccess }) => {
  const [step,    setStep]    = useState(1);
  const [method,  setMethod]  = useState('card');
  const [card,    setCard]    = useState({number:'',name:'',expiry:'',cvv:''});
  const [upi,     setUpi]     = useState('');
  const [errors,  setErrors]  = useState({});
  const [processing, setProc] = useState(false);

  if (!isOpen||!course) return null;
  const discount = getDiscount(course.price, course.originalPrice);

  const updCard = f => e => setCard(p=>({...p,[f]:e.target.value}));
  const fmtCard = v => v.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19);
  const fmtExp  = v => v.replace(/\D/g,'').replace(/^(\d{2})(\d)/,'$1/$2').slice(0,5);

  const validate = () => {
    const e={};
    if(method==='card'){
      if(card.number.replace(/\s/g,'').length<16) e.number='Enter valid 16-digit number';
      if(!card.name.trim()) e.name='Name required';
      if(!/^\d{2}\/\d{2}$/.test(card.expiry)) e.expiry='Format: MM/YY';
      if(card.cvv.length<3) e.cvv='Enter 3-digit CVV';
    }
    if(method==='upi'&&!upi.includes('@')) e.upi='Enter valid UPI ID';
    return e;
  };

  const handlePay = () => {
    const errs=validate();
    if(Object.keys(errs).length>0){setErrors(errs);return;}
    setErrors({}); setProc(true); setStep(2);
    setTimeout(()=>{ setStep(3); setTimeout(()=>{ onSuccess(course); onClose(); setStep(1); setCard({number:'',name:'',expiry:'',cvv:''}); setProc(false); },2000); },2000);
  };

  const inputStyle = (err) => ({ width:'100%',background:theme.bgElevated,border:`1px solid ${err?theme.accentAlt:theme.border}`,borderRadius:10,padding:'10px 14px',color:theme.text,fontSize:14,fontFamily:theme.fontBody });
  const labelStyle = { display:'block',fontSize:13,color:theme.textMuted,marginBottom:6,fontWeight:500 };

  return (
    <div onClick={e=>{if(e.target===e.currentTarget&&step!==2)onClose();}} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.78)',backdropFilter:'blur(4px)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }}>
      <div className="scale-in" style={{ background:theme.bgCard,border:`1px solid ${theme.border}`,borderRadius:20,width:'100%',maxWidth:500,overflow:'hidden' }}>

        {/* Processing */}
        {step===2&&(
          <div style={{ padding:'60px 40px',textAlign:'center' }}>
            <div style={{ width:64,height:64,borderRadius:'50%',border:`4px solid ${theme.accent}`,borderTopColor:'transparent',animation:'spin 0.8s linear infinite',margin:'0 auto 24px' }} />
            <h3 style={{ fontFamily:theme.fontDisplay,fontSize:20,fontWeight:700,marginBottom:8 }}>Processing Payment...</h3>
            <p style={{ color:theme.textMuted }}>Please do not close this window</p>
          </div>
        )}

        {/* Success */}
        {step===3&&(
          <div style={{ padding:'60px 40px',textAlign:'center' }}>
            <div style={{ fontSize:72,marginBottom:16,animation:'float 3s ease-in-out infinite' }}>🎉</div>
            <h3 style={{ fontFamily:theme.fontDisplay,fontSize:24,fontWeight:800,marginBottom:8 }}>Payment Successful!</h3>
            <p style={{ color:theme.textMuted }}>Enrolled in <strong style={{ color:theme.text }}>{course.title}</strong>. Redirecting...</p>
          </div>
        )}

        {/* Form */}
        {step===1&&(
          <>
            <div style={{ padding:'20px 28px',borderBottom:`1px solid ${theme.border}`,display:'flex',justifyContent:'space-between',alignItems:'center' }}>
              <div>
                <h2 style={{ fontFamily:theme.fontDisplay,fontSize:18,fontWeight:700 }}>💳 Secure Checkout</h2>
                <p style={{ fontSize:12,color:theme.textMuted,marginTop:2 }}>🔒 SSL Encrypted · 100% Secure</p>
              </div>
              <button onClick={onClose} style={{ background:theme.bgElevated,border:`1px solid ${theme.border}`,borderRadius:8,padding:'6px 10px',color:theme.textMuted,fontSize:16,cursor:'pointer' }}>✕</button>
            </div>

            <div style={{ padding:'24px 28px' }}>
              {/* Order Summary */}
              <div style={{ background:theme.bgElevated,borderRadius:14,padding:16,marginBottom:24 }}>
                <div style={{ display:'flex',gap:12,alignItems:'center' }}>
                  <span style={{ fontSize:36,flexShrink:0 }}>{course.thumbnail}</span>
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ fontWeight:600,fontSize:14,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis' }}>{course.title}</div>
                    <div style={{ fontSize:12,color:theme.textMuted,marginTop:2 }}>{course.instructor} · {course.lessons} lessons</div>
                  </div>
                  <div style={{ textAlign:'right',flexShrink:0 }}>
                    <div style={{ fontFamily:theme.fontDisplay,fontSize:20,fontWeight:800 }}>{formatPrice(course.price)}</div>
                    {discount>0&&<Badge color={theme.accentGreen} size="sm">{discount}% off</Badge>}
                  </div>
                </div>
              </div>

              {/* Method */}
              <div style={{ marginBottom:20 }}>
                <p style={{ fontSize:13,color:theme.textMuted,fontWeight:600,marginBottom:12 }}>Payment Method</p>
                <div style={{ display:'flex',gap:10 }}>
                  {[{id:'card',icon:'💳',label:'Card'},{id:'upi',icon:'📱',label:'UPI'},{id:'netbank',icon:'🏦',label:'Netbank'}].map(m=>(
                    <button key={m.id} onClick={()=>setMethod(m.id)} style={{ flex:1,padding:'10px 0',borderRadius:10,border:`2px solid ${method===m.id?theme.accent:theme.border}`,background:method===m.id?`${theme.accent}15`:'transparent',color:method===m.id?theme.accent:theme.textMuted,cursor:'pointer',fontFamily:theme.fontBody,fontSize:13,fontWeight:600,transition:theme.transition }}>
                      {m.icon} {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card */}
              {method==='card'&&(
                <div>
                  <div style={{ marginBottom:14 }}>
                    <label style={labelStyle}>Card Number</label>
                    <input value={card.number} onChange={e=>updCard('number')({target:{value:fmtCard(e.target.value)}})} placeholder="4242 4242 4242 4242" maxLength={19} style={{...inputStyle(errors.number),fontFamily:'monospace'}} />
                    {errors.number&&<p style={{ color:theme.accentAlt,fontSize:12,marginTop:4 }}>⚠ {errors.number}</p>}
                  </div>
                  <div style={{ marginBottom:14 }}>
                    <label style={labelStyle}>Cardholder Name</label>
                    <input value={card.name} onChange={updCard('name')} placeholder="Name on card" style={inputStyle(errors.name)} />
                    {errors.name&&<p style={{ color:theme.accentAlt,fontSize:12,marginTop:4 }}>⚠ {errors.name}</p>}
                  </div>
                  <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
                    <div>
                      <label style={labelStyle}>Expiry</label>
                      <input value={card.expiry} onChange={e=>updCard('expiry')({target:{value:fmtExp(e.target.value)}})} placeholder="MM/YY" maxLength={5} style={{...inputStyle(errors.expiry),fontFamily:'monospace'}} />
                      {errors.expiry&&<p style={{ color:theme.accentAlt,fontSize:12,marginTop:4 }}>⚠ {errors.expiry}</p>}
                    </div>
                    <div>
                      <label style={labelStyle}>CVV</label>
                      <input value={card.cvv} onChange={updCard('cvv')} placeholder="123" maxLength={4} type="password" style={{...inputStyle(errors.cvv),fontFamily:'monospace'}} />
                      {errors.cvv&&<p style={{ color:theme.accentAlt,fontSize:12,marginTop:4 }}>⚠ {errors.cvv}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* UPI */}
              {method==='upi'&&(
                <div>
                  <label style={labelStyle}>UPI ID</label>
                  <input value={upi} onChange={e=>setUpi(e.target.value)} placeholder="yourname@paytm" style={inputStyle(errors.upi)} />
                  {errors.upi&&<p style={{ color:theme.accentAlt,fontSize:12,marginTop:4 }}>⚠ {errors.upi}</p>}
                  <p style={{ fontSize:12,color:theme.textMuted,marginTop:10 }}>Supported: PhonePe, GPay, Paytm, BHIM</p>
                </div>
              )}

              {/* Netbank */}
              {method==='netbank'&&(
                <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10 }}>
                  {['SBI','HDFC','ICICI','Axis','Kotak','PNB'].map(bank=>(
                    <button key={bank} style={{ padding:'12px 0',borderRadius:10,background:theme.bgElevated,border:`1px solid ${theme.border}`,color:theme.text,fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:theme.fontBody,transition:theme.transition }}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=theme.accent;e.currentTarget.style.color=theme.accent;}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=theme.border;e.currentTarget.style.color=theme.text;}}>
                      🏦 {bank}
                    </button>
                  ))}
                </div>
              )}

              <Button onClick={handlePay} fullWidth size="lg" style={{ marginTop:24 }}>Pay {formatPrice(course.price)} →</Button>
              <div style={{ display:'flex',justifyContent:'center',gap:20,marginTop:14 }}>
                {['🔒 SSL','✅ Razorpay','💳 Stripe'].map(b=><span key={b} style={{ fontSize:11,color:theme.textDim }}>{b}</span>)}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default PaymentModal;
