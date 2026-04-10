import React from 'react';
import { theme } from '../../styles/theme';
import { Button } from '../common';

const CertificateModal = ({ isOpen, onClose, course, user }) => {
  if (!isOpen||!course||!user) return null;
  const today = new Date().toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'});
  const certId = `LV-${course.id}-${user.id}-${Date.now().toString(36).toUpperCase()}`;

  const handleDownload = () => {
    const content = `
LEARNVAULT CERTIFICATE OF COMPLETION

This is to certify that
${user.name}
has successfully completed the course
"${course.title}"
on ${today}

Course Duration: ${course.duration}
Total Lessons: ${course.lessons}
Instructor: ${course.instructor}
Certificate ID: ${certId}

This certificate is awarded in recognition of the dedication
and effort put into completing this course.

LearnVault Learning Platform
https://learnvault.edu
    `.trim();
    const blob=new Blob([content],{type:'text/plain'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url; a.download=`${course.title.replace(/\s+/g,'-')}-Certificate.txt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <div onClick={e=>{if(e.target===e.currentTarget)onClose();}} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.85)',backdropFilter:'blur(6px)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }}>
      <div className="scale-in" style={{ width:'100%',maxWidth:680 }}>
        {/* Certificate */}
        <div style={{ background:'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)',border:'3px solid #6C63FF',borderRadius:20,padding:'48px 56px',position:'relative',overflow:'hidden',boxShadow:'0 0 60px rgba(108,99,255,0.3)' }}>
          {/* Corners */}
          {[{top:16,left:16},{top:16,right:16},{bottom:16,left:16},{bottom:16,right:16}].map((pos,i)=>(
            <div key={i} style={{ position:'absolute',...pos,width:40,height:40,border:'2px solid #6C63FF44',borderRadius:4 }} />
          ))}
          <div style={{ position:'absolute',top:-60,right:-60,width:200,height:200,borderRadius:'50%',background:'rgba(108,99,255,0.08)',pointerEvents:'none' }} />
          <div style={{ position:'absolute',bottom:-40,left:-40,width:160,height:160,borderRadius:'50%',background:'rgba(0,217,163,0.06)',pointerEvents:'none' }} />

          {/* Header */}
          <div style={{ textAlign:'center',marginBottom:32 }}>
            <div style={{ fontSize:48,marginBottom:8 }}>🎓</div>
            <div style={{ fontSize:12,color:'#6C63FF',fontWeight:700,letterSpacing:'4px',textTransform:'uppercase',marginBottom:4 }}>LearnVault</div>
            <div style={{ fontSize:10,color:'#6B6B8A',letterSpacing:'6px',textTransform:'uppercase' }}>Certificate of Completion</div>
          </div>

          <div style={{ height:1,background:'linear-gradient(90deg,transparent,#6C63FF,transparent)',marginBottom:32 }} />

          <div style={{ textAlign:'center',marginBottom:32 }}>
            <p style={{ color:'#8888AA',fontSize:14,marginBottom:12 }}>This is to certify that</p>
            <h2 style={{ fontFamily:"'Syne',sans-serif",fontSize:32,fontWeight:800,color:'#E8E8F0',marginBottom:12,letterSpacing:'-0.5px' }}>{user.name}</h2>
            <p style={{ color:'#8888AA',fontSize:14,marginBottom:16 }}>has successfully completed the course</p>
            <h3 style={{ fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:'#6C63FF',marginBottom:16,lineHeight:1.3 }}>{course.title}</h3>
            <div style={{ display:'flex',justifyContent:'center',gap:20 }}>
              <span style={{ fontSize:12,color:'#6B6B8A' }}>📅 {today}</span>
              <span style={{ fontSize:12,color:'#6B6B8A' }}>⏱ {course.duration}</span>
              <span style={{ fontSize:12,color:'#6B6B8A' }}>🏆 {course.lessons} lessons</span>
            </div>
            <div style={{ marginTop:12,padding:'6px 16px',background:'rgba(108,99,255,0.15)',borderRadius:20,display:'inline-block' }}>
              <span style={{ fontSize:11,color:'#6C63FF',fontFamily:'monospace' }}>ID: {certId}</span>
            </div>
          </div>

          <div style={{ height:1,background:'linear-gradient(90deg,transparent,#6C63FF44,transparent)',marginBottom:28 }} />

          <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-end' }}>
            <div>
              <div style={{ fontSize:14,fontWeight:700,color:'#E8E8F0',marginBottom:4 }}>{course.instructor}</div>
              <div style={{ fontSize:11,color:'#6B6B8A',borderTop:'1px solid #2A2A3E',paddingTop:6,width:140,textAlign:'center' }}>Course Instructor</div>
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize:32,marginBottom:4 }}>✦</div>
              <div style={{ fontSize:9,color:'#6B6B8A',letterSpacing:'2px',textTransform:'uppercase' }}>Verified</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:14,fontWeight:700,color:'#E8E8F0',marginBottom:4 }}>LearnVault</div>
              <div style={{ fontSize:11,color:'#6B6B8A',borderTop:'1px solid #2A2A3E',paddingTop:6,width:140,textAlign:'center' }}>Platform Director</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display:'flex',gap:12,justifyContent:'center',marginTop:20 }}>
          <Button onClick={handleDownload}>⬇ Download Certificate</Button>
          <Button variant="secondary" onClick={()=>alert('Share feature — coming soon!')}>📤 Share</Button>
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};
export default CertificateModal;
