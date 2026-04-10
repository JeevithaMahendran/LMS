import React, { useState } from 'react';
import { theme } from '../../styles/theme';
const Card = ({ children, style:s={}, onClick, hover=true, padding=24, noBorder=false }) => {
  const [hovered,setHovered]=useState(false);
  const isClick=!!onClick;
  return (
    <div onClick={onClick} onMouseEnter={()=>isClick&&hover&&setHovered(true)} onMouseLeave={()=>isClick&&hover&&setHovered(false)}
      style={{ background:theme.bgCard,border:noBorder?'none':`1px solid ${hovered?theme.borderLight:theme.border}`,borderRadius:theme.radiusLg,padding,transition:theme.transition,cursor:isClick?'pointer':'default',transform:hovered&&isClick?'translateY(-3px)':'translateY(0)',boxShadow:hovered&&isClick?theme.shadowMd:'none',...s }}>
      {children}
    </div>
  );
};
export default Card;
