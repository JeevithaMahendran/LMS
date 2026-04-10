export const theme = {
  bg:'#0A0A0F', bgCard:'#111118', bgElevated:'#16161E',
  border:'#1E1E2E', borderLight:'#2A2A3E',
  accent:'#6C63FF', accentAlt:'#FF6B6B', accentGreen:'#00D9A3', accentAmber:'#FFB347', accentPurple:'#A855F7', accentPink:'#EC4899',
  text:'#E8E8F0', textMuted:'#6B6B8A', textDim:'#3A3A55',
  gradient:'linear-gradient(135deg,#6C63FF 0%,#A855F7 50%,#EC4899 100%)',
  gradientAlt:'linear-gradient(135deg,#00D9A3 0%,#6C63FF 100%)',
  fontDisplay:"'Syne',sans-serif", fontBody:"'DM Sans',sans-serif",
  radiusSm:'8px', radiusMd:'12px', radiusLg:'16px', radiusXl:'20px', radiusFull:'9999px',
  shadowSm:'0 2px 8px rgba(0,0,0,0.3)', shadowMd:'0 8px 24px rgba(0,0,0,0.4)', shadowLg:'0 20px 60px rgba(0,0,0,0.5)',
  transition:'all 0.2s ease', transitionSlow:'all 0.4s ease',
};
export const roleColors = { admin:theme.accentAlt, instructor:theme.accentAmber, student:theme.accent };
export const categoryColors = { 'Web Dev':theme.accent, 'Data Science':theme.accentGreen, 'Design':theme.accentAlt, 'DevOps':theme.accentPurple, 'AI/ML':theme.accentPink };
export default theme;
