import React, {useEffect, useState, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import ShinyText from './react-bits/ShinyText';
function Title({text}) {
 const [quiet,setQuiet]=useState(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const m=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setQuiet(m.matches);m.addEventListener('change',update);return()=>m.removeEventListener('change',update)},[]);
 return <ShinyText text={text} color="#36566e" shineColor="#b8a06a" speed={2.4} trigger="view" glow={0.1} disabled={quiet}/>;
}
// React owns only these title containers; existing application owns all interactions.
for(const heading of document.querySelectorAll('.hero h1')) {
 const lines=heading.innerText.split('\n').filter(Boolean);
 createRoot(heading).render(<>{lines.map((text,i)=><React.Fragment key={i}>{i>0&&<br/>}<Title text={text}/></React.Fragment>)}</>);
}

// React Bits imperative spark layer leaves the existing DOM and click handlers intact.
import ClickSpark from './react-bits/ClickSpark';
function MotionLayer(){
 const sparks=useRef(null);
 const [quiet,setQuiet]=useState(matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setQuiet(media.matches);
  const visibility=()=>document.documentElement.classList.toggle('motion-paused',document.hidden);
  let lastMousePress=0;
  const burst=e=>{
   const card=e.target.closest?.('.card');
   if(!card||media.matches||document.hidden)return;
   if(e.type==='pointerdown'&&(e.button!==0||e.pointerType!=='mouse'))return;
   if(e.type==='pointerdown')lastMousePress=performance.now();
   if(e.type==='click'&&e.detail!==0&&(e.pointerType==='mouse'||performance.now()-lastMousePress<600))return;
   const rect=card.getBoundingClientRect();
   sparks.current?.spark(e.detail===0&&e.type==='click'?rect.left+rect.width/2:e.clientX,e.detail===0&&e.type==='click'?rect.top+rect.height/2:e.clientY);
  };
  media.addEventListener('change',update);document.addEventListener('visibilitychange',visibility);
  document.addEventListener('pointerdown',burst,true);document.addEventListener('click',burst,true);visibility();
  return()=>{media.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('pointerdown',burst,true);document.removeEventListener('click',burst,true)};
 },[]);
 return <ClickSpark ref={sparks} disabled={quiet} sparkColor={['#8bb7d5','#bca16a','#b7c7d7']} shape="star" sparkSize={8} sparkRadius={38} sparkCount={7} duration={520} glow={0.12} ring={true}/>;
}
const motionHost=document.createElement('div');motionHost.className='wardrobe-spark-layer';motionHost.setAttribute('aria-hidden','true');document.body.append(motionHost);createRoot(motionHost).render(<MotionLayer/>);
const flow=document.createElement('div');flow.className='wardrobe-flow';flow.setAttribute('aria-hidden','true');flow.innerHTML='<i></i><i></i><i></i>';document.body.prepend(flow);
