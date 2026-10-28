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

import Waves from './react-bits/Waves';
function RibbonWaves(){
 const [quiet,setQuiet]=useState(matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [narrow,setNarrow]=useState(matchMedia('(max-width: 650px)').matches);
 const [hidden,setHidden]=useState(document.hidden);
 useEffect(()=>{
  const m=matchMedia('(prefers-reduced-motion: reduce)'),n=matchMedia('(max-width: 650px)');
  const update=()=>{setQuiet(m.matches);setNarrow(n.matches)},visibility=()=>setHidden(document.hidden);
  m.addEventListener('change',update);n.addEventListener('change',update);document.addEventListener('visibilitychange',visibility);
  return()=>{m.removeEventListener('change',update);n.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility)};
 },[]);
 // Keep the CSS ribbon fallback for reduced motion, mobile and unavailable WebGL.
 return quiet||narrow?null:<Waves lineColor="#82b4d6" accentColor="#bfa36c" spacing={24} lineWidth={1} rotation={-28} amplitude={48} scale={1.2} twist={1.1} speed={0.7} mouseRadius={140} mouseStrength={0.45} clickRipple={false} opacity={0.5} fade={0.4} dpr={1} paused={hidden}/>;
}
const ribbon=document.createElement('div');ribbon.className='wardrobe-ribbons';ribbon.setAttribute('aria-hidden','true');document.body.prepend(ribbon);createRoot(ribbon).render(<RibbonWaves/>);
for(const art of document.querySelectorAll('.heroart')){
 const orbit=document.createElement('div');orbit.className='atelier-orbit';orbit.setAttribute('aria-hidden','true');orbit.innerHTML='<span></span><span></span><span></span>';art.prepend(orbit);
}

import BlurText from './react-bits/BlurText';
function ScrollText({text}){
 const [quiet,setQuiet]=useState(matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)');const f=()=>setQuiet(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
 return quiet?<span>{text}</span>:<BlurText text={text} animateBy="letters" delay={24} direction="bottom" threshold={0.25} rootMargin="0px 0px -20px 0px" stepDuration={0.24} animationFrom={{opacity:0,y:20,filter:'blur(3px)'}} animationTo={[{opacity:1,y:-4,filter:'blur(0px)'},{opacity:1,y:0,filter:'blur(0px)'}]} className="wardrobe-scroll-text"/>;
}
const scrollRoots=new Map();
function mountScrollText(){
 for(const [el,root] of scrollRoots){if(!el.isConnected){root.unmount();scrollRoots.delete(el)}}
 for(const el of document.querySelectorAll('.hero p,.section-toolbar h2,.form h2,.chatbox h2,.card h3,.question')){
  if(scrollRoots.has(el))continue;
  const text=el.textContent.trim();if(!text)continue;
  // Keep a continuous accessible label instead of announcing individual characters.
  el.setAttribute('aria-label',text);const host=document.createElement('span');host.setAttribute('aria-hidden','true');el.replaceChildren(host);
  const root=createRoot(host);scrollRoots.set(el,root);root.render(<ScrollText text={text}/>);
 }
}
mountScrollText();
const cardTextObserver=new MutationObserver(mountScrollText);
for(const grid of document.querySelectorAll('#garment-grid,#jewelry-grid'))cardTextObserver.observe(grid,{childList:true});
