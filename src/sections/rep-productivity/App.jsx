"use client";
import React, {useEffect, useRef, useState} from 'react';

const companies = [
  {name:'Pendo', logo:'https://assets.21st.dev/42nd/studio/89742c33c9649a93aa235ae4074d42ed46bc0cdcb6e8c358bc258f23c1ce425c/assets/pendo.svg', text:'reps hit 200% of quota using agents for account research, tailored messaging and pre-call prep.'},
  {name:'Hex', logo:'https://assets.21st.dev/42nd/studio/89742c33c9649a93aa235ae4074d42ed46bc0cdcb6e8c358bc258f23c1ce425c/assets/hex.svg', text:'sales reps got a +50% lift in their close-rate by contacting qualified leads the same-day they show intent.'},
  {name:'Terrapinn', logo:'https://assets.21st.dev/42nd/studio/89742c33c9649a93aa235ae4074d42ed46bc0cdcb6e8c358bc258f23c1ce425c/assets/terrapinn.svg', text:'generates +19% more revenue per rep and reduced acquisition cost by 90% using Claygent to find and qualify leads.'}
];
const ease='cubic-bezier(.87,0,.13,1)';
function CompanyQuotes(){
  const [order,setOrder]=useState([0,1,2]);
  const [active,setActive]=useState(0);
  const nodes=useRef([]), timer=useRef(), busy=useRef(false), current=useRef(order);
  const rotateRef=useRef();
  function schedule(){clearTimeout(timer.current);timer.current=setTimeout(()=>rotateRef.current(current.current[2]),3000)}
  function rotate(id){
    if(busy.current || current.current[0]===id)return;
    clearTimeout(timer.current);busy.current=true;
    const previous=current.current, next=[id,...previous.filter(x=>x!==id)];
    setActive(id);
    const width=nodes.current[id].offsetWidth, stride=width-11.2;
    const animations=previous.map((n,i)=>{
      const dx=(next.indexOf(n)-i)*stride, el=nodes.current[n];
      el.style.zIndex=n===id?'0':String(3-next.indexOf(n));
      if(n!==id)return el.animate([{transform:'translateX(0)'},{transform:`translateX(${dx}px)`}],{duration:800,easing:ease,fill:'forwards'});
      // The selected tile tucks behind its neighbors, then rises into the front slot.
      el.animate([{scale:'1',offset:0,easing:'cubic-bezier(.215,.61,.355,1)'},{scale:'.8',offset:.25},{scale:'.8',offset:.7,easing:'cubic-bezier(.215,.61,.355,1)'},{scale:'1',offset:1}],{duration:800,fill:'forwards'});
      const anim=el.animate([{translate:'0px',offset:0,easing:ease},{translate:`${dx-width*.25}px`,offset:.7,easing:'cubic-bezier(.215,.61,.355,1)'},{translate:`${dx}px`,offset:1}],{duration:800,fill:'forwards'});
      setTimeout(()=>{el.style.zIndex='3'},480);return anim;
    });
    setTimeout(()=>{
      current.current=next;setOrder(next);
      animations.forEach(a=>a.cancel());nodes.current.forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
      next.forEach((n,i)=>nodes.current[n].style.zIndex=String(3-i));
      busy.current=false;schedule();
    },800);
  }
  rotateRef.current=rotate;
  useEffect(()=>{schedule();return ()=>clearTimeout(timer.current)},[]);
  return <div className="call-out">
    <div className="company-logos" aria-label="Customer stories">
      {order.map((id,i)=><button key={id} ref={el=>nodes.current[id]=el} onClick={()=>{clearTimeout(timer.current);rotate(id)}} className={'company-logo '+(active===id?'selected':'')} style={{zIndex:3-i}} aria-label={`Show ${companies[id].name} story`} aria-pressed={active===id}><img src={companies[id].logo} alt={companies[id].name}/></button>)}
    </div>
    <div className="quotes" aria-live="polite">{companies.map((c,i)=><div key={c.name} className={'quote '+(active===i?'active':'')} aria-hidden={active!==i}><p><strong>{c.name}</strong> {c.text}</p></div>)}</div>
  </div>
}
function Arrow(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 18L19 12L13 6M18.5 12H5"/></svg>}
export default function App(){
  const video=useRef();
  useEffect(()=>{const v=video.current;const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)v.play().catch(()=>{});else v.pause()});observer.observe(v);return ()=>observer.disconnect()},[]);
  return <main><section className="section_home-reps" aria-label="Rep productivity"><div className="container"><div className="home-reps_content">
    <div className="home-reps_top">
      <div className="eyebrow">GTM INFRASTRUCTURE</div>
      <h1>Build systems that make <span>reps more productive</span></h1>
      <div className="action"><a className="trial-link" href="https://app.clay.com/signup?source=website"><span className="link-text">Start free trial</span><span className="arrow-clip"><span><Arrow/></span><span><Arrow/></span></span></a></div>
      <p className="description">Reps can self-serve the best prospecting data. Chat to get full account context in natural language. Build centralized workflows for any rep to run.</p>
      <div className="customer"><CompanyQuotes/></div>
    </div>
    <div className="home-reps_media"><video ref={video} src="https://assets.21st.dev/42nd/studio/89742c33c9649a93aa235ae4074d42ed46bc0cdcb6e8c358bc258f23c1ce425c/assets/reps.webm" poster="https://assets.21st.dev/42nd/studio/89742c33c9649a93aa235ae4074d42ed46bc0cdcb6e8c358bc258f23c1ce425c/assets/reps-poster.avif" autoPlay loop muted playsInline preload="auto" aria-label="Animated clay machines moving prospecting data through a workflow"/></div>
  </div></div></section></main>
}
