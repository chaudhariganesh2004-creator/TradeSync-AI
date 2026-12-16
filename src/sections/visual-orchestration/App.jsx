"use client";
import {useEffect,useRef,useState} from 'react';
const companies=[
 {name:'ElevenLabs',image:'https://assets.21st.dev/42nd/studio/773be59b37a1bb06834532512c72059a0f26ac6aa231d7cb0de0c8e89a386282/assets/elevenlabs.svg',quote:<>’ increased SQLs by +50%<br/>by reducing speed-to-lead to &lt;5 mins.</>},
 {name:'Verkada',image:'https://assets.21st.dev/42nd/studio/773be59b37a1bb06834532512c72059a0f26ac6aa231d7cb0de0c8e89a386282/assets/verkada.svg',quote:<> 2x’d warm lead replies by automatically analyzing email replies to route to the right nurture campaign.</>},
 {name:'Lovable',image:'https://assets.21st.dev/42nd/studio/773be59b37a1bb06834532512c72059a0f26ac6aa231d7cb0de0c8e89a386282/assets/lovable.svg',quote:<> booked 50% more qualified meetings per rep by routing prospects to best-fit rep based on firmographics and current company priorities.</>}
];
function Customers(){
 const [order,setOrder]=useState([0,1,2]);
 const [moving,setMoving]=useState(null);
 const timer=useRef(),finish=useRef();
 function select(id){
  clearTimeout(timer.current);
  if(moving!==null||id===order[0])return;
  setMoving(id);
  finish.current=setTimeout(()=>{setOrder([id,...order.filter(x=>x!==id)]);setMoving(null)},800);
 }
 useEffect(()=>{if(moving===null)timer.current=setTimeout(()=>select(order[2]),3000);return()=>clearTimeout(timer.current)},[order,moving]);
 useEffect(()=>()=>clearTimeout(finish.current),[]);
 const next=moving===null?order:[moving,...order.filter(x=>x!==moving)];
 return <div className="customers">
  <div className={`logos ${moving!==null?'moving':''}`} aria-label="Customer stories">
   {companies.map((c,id)=>{const from=order.indexOf(id),to=next.indexOf(id);return <button key={id} aria-label={`Show ${c.name} story`} aria-pressed={next[0]===id} onClick={()=>select(id)} className={`logo ${moving===id?'promoting':''}`} style={{left:from*32,zIndex:moving===id?4:3-from,'--dx':`${(to-from)*32}px`,transform:moving!==null&&moving!==id?`translateX(${(to-from)*32}px)`:undefined}}><img src={c.image} alt={c.name} style={{opacity:next[0]===id?1:.4}}/></button>})}
  </div>
  <div className="quotes">{companies.map((c,id)=><p key={id} className={`quote ${next[0]===id?'active':''}`}><strong>{c.name}</strong>{c.quote}</p>)}</div>
 </div>
}
export default function App(){
 return <main><section className="orchestration" aria-labelledby="title">
  <div className="content">
   <div className="intro"><div className="pills" aria-label="Orchestration"><i/><i/><span>ORCHESTRATION</span><i/></div>
   <h1 id="title">Build GTM plays<br/>on a <em>visual canvas</em></h1>
   <p className="description">Use clicks, code, or chat with Clay to build GTM plays you can easily see. Troubleshoot faster, collaborate across teams, and reuse logic across all of your runs.</p></div>
   <div className="bottom"><Customers/><div className="actions"><a className="trial" href="https://app.clay.com/signup?source=website">Start free trial <span className="arrow-window"><span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span><span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span></span></a><a className="explore" href="https://www.clay.com/workflows">Explore visual workflows</a></div></div>
  </div>
  <div className="media"><video src="https://assets.21st.dev/42nd/studio/773be59b37a1bb06834532512c72059a0f26ac6aa231d7cb0de0c8e89a386282/assets/orchestration.webm" poster="https://assets.21st.dev/42nd/studio/773be59b37a1bb06834532512c72059a0f26ac6aa231d7cb0de0c8e89a386282/assets/orchestration-poster.avif" autoPlay loop muted playsInline preload="auto" aria-label="Animated green puzzle cube routing colorful balls through different paths"/></div>
 </section></main>
}
