"use client";
import React, {useEffect, useRef, useState} from 'react';

const companies = [
  {name:'OpenAI', logo:'https://assets.21st.dev/42nd/studio/19792cc2cd502e8d44d7462dbb4a2332a548dbb03a8a31cba42387848b7139cd/assets/openai.svg', quote:'used Clay to fully automate pre-call prep by researching prospect bios, earning reports, and company changes in the last 90 days.'},
  {name:'Canva', logo:'https://assets.21st.dev/42nd/studio/19792cc2cd502e8d44d7462dbb4a2332a548dbb03a8a31cba42387848b7139cd/assets/canva.svg', quote:'saved 4 hrs/rep/week by automating contact sourcing to feed their agentic AI outbound motion.'},
  {name:'Vanta', logo:'https://assets.21st.dev/42nd/studio/19792cc2cd502e8d44d7462dbb4a2332a548dbb03a8a31cba42387848b7139cd/assets/vanta.svg', quote:'cut post-call follow-up time from 3 days to <1 with agents tailoring messaging based on SOC 2 badges, compliance signals, and security job posts.'}
];

function CustomerStories(){
  const [order,setOrder]=useState([0,1,2]);
  const [active,setActive]=useState(0);
  const nodes=useRef({});
  const busy=useRef(false);
  const timer=useRef(null);
  const alive=useRef(true);
  const orderRef=useRef(order);
  const select=useRef(null);
  select.current=(id)=>{
    if(busy.current || id===orderRef.current[0]) return;
    clearTimeout(timer.current);busy.current=true;
    const old=orderRef.current;
    const next=[id,...old.filter(n=>n!==id)];
    const index=old.indexOf(id);
    setActive(id);
    const ease='cubic-bezier(.87,0,.13,1)';
    const animations=old.map((n,i)=>{
      const dx=(next.indexOf(n)-i)*32;
      const node=nodes.current[n];
      if(n===id){
        node.style.zIndex='0';
        setTimeout(()=>{if(alive.current)node.style.zIndex='4'},480);
        return node.animate([
          {transform:'translateX(0) scale(1)',offset:0,easing:'ease-out'},
          {transform:`translateX(${dx*.2}px) scale(.8)`,offset:.25,easing:ease},
          {transform:`translateX(${dx-10.8}px) scale(.8)`,offset:.7,easing:'ease-out'},
          {transform:`translateX(${dx}px) scale(1)`,offset:1}
        ],{duration:800,fill:'forwards'});
      }
      return node.animate([{transform:'translateX(0)'},{transform:`translateX(${dx}px)`}],{duration:800,easing:ease,fill:'forwards'});
    });
    Promise.all(animations.map(a=>a.finished)).then(()=>{
      if(!alive.current)return;
      orderRef.current=next;setOrder(next);
      requestAnimationFrame(()=>{animations.forEach(a=>a.cancel());busy.current=false;timer.current=setTimeout(()=>select.current(orderRef.current.at(-1)),3000)});
    });
  };
  useEffect(()=>{alive.current=true;timer.current=setTimeout(()=>select.current(orderRef.current.at(-1)),3000);return()=>{alive.current=false;clearTimeout(timer.current)}},[]);
  return <div className="stories">
    <div className="logos" aria-label="Customer stories">{order.map((id,i)=><button key={id} ref={el=>nodes.current[id]=el} style={{zIndex:3-i}} className={'logo '+(active===id?'selected':'')} onClick={()=>select.current(id)} aria-label={`Show ${companies[id].name} story`} aria-pressed={active===id}><img src={companies[id].logo} alt={companies[id].name}/></button>)}</div>
    <div className="quotes" aria-live="polite">{companies.map((c,i)=><p key={c.name} className={'quote '+(active===i?'active':'')} aria-hidden={active!==i}><strong>{c.name}</strong> {c.quote}</p>)}</div>
  </div>
}

export default function App(){
 return <main><section className="business-agents" aria-labelledby="agents-title">
   <div className="copy-panel">
    <div className="intro">
     <div className="tag" aria-label="Agents"><i/><i/><i/><span>AGENTS</span></div>
     <h1 id="agents-title">Put agents that know <span>your business to work</span></h1>
     <p className="description">Run GTM plays with agents that understand your business and accounts. Turn context into research, scoring, and personalized outreach, with shared learning that makes each play smarter.</p>
    </div>
    <div className="bottom"><CustomerStories/><div className="actions">
     <a className="button primary" href="https://app.clay.com/signup?source=website">Start free trial <span className="arrow-track"><svg viewBox="0 0 24 24"><path d="M4 12h16M13 5l7 7-7 7"/></svg><svg viewBox="0 0 24 24"><path d="M4 12h16M13 5l7 7-7 7"/></svg></span></a>
     <a className="button secondary" href="https://www.clay.com/agent">Explore agents</a>
    </div></div>
   </div>
   <div className="visual-panel"><div className="robot"><video src="https://assets.21st.dev/42nd/studio/19792cc2cd502e8d44d7462dbb4a2332a548dbb03a8a31cba42387848b7139cd/assets/agents.webm" autoPlay loop muted playsInline aria-label="Animated retro robot with colorful eyes and an orange satellite dish"/></div></div>
 </section></main>
}
