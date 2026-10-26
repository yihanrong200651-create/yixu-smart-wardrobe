import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import ShinyText from './react-bits/ShinyText';
function Title({text}) {
 const [quiet,setQuiet]=useState(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const m=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setQuiet(m.matches);m.addEventListener('change',update);return()=>m.removeEventListener('change',update)},[]);
 return <ShinyText text={text} color="#18243b" shineColor="#5473ee" speed={2.4} trigger="view" disabled={quiet}/>;
}
// React owns only these title containers; existing application owns all interactions.
for(const heading of document.querySelectorAll('.hero h1')) {
 const lines=heading.innerText.split('\n').filter(Boolean);
 createRoot(heading).render(<>{lines.map((text,i)=><React.Fragment key={i}>{i>0&&<br/>}<Title text={text}/></React.Fragment>)}</>);
}
