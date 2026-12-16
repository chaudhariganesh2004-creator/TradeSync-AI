"use client";
import {useState} from 'react';
import './style.css';
const companies = {
 figma:{name:'Figma',image:'https://assets.21st.dev/42nd/studio/6206812edc002133865e4097d4025b940fdd2b5600b11befc110921494510e88/assets/figma.svg',quote:'increased PLG conversion by automatically prospecting into self-serve accounts with both usage spikes and recent hiring signals.'},
 rippling:{name:'Rippling',image:'https://assets.21st.dev/42nd/studio/6206812edc002133865e4097d4025b940fdd2b5600b11befc110921494510e88/assets/rippling.svg',quote:'2x’d cold email performance by automatically tailoring email copy based on persona and enriched account data.'},
 legora:{name:'Legora',image:'https://assets.21st.dev/42nd/studio/6206812edc002133865e4097d4025b940fdd2b5600b11befc110921494510e88/assets/legora.svg',quote:'increased qualified lead volume +60% using research agents to trigger personalized campaigns to ICPs based on their public interests.'}
};
export default function App(){
 const [order,setOrder]=useState(['figma','rippling','legora']);
 const selected=order[0];
 function select(id){if(id!==selected)setOrder(old=>[id,...old.filter(x=>x!==id)]);}
 return <main><section className="activation" aria-label="Play activation">
  <div className="copy">
   <div className="introduction">
    <div className="tag" aria-label="Activation"><i/><i/><i/><span>ACTIVATION</span></div>
    <h1>Launch new plays as fast <em>as you have ideas</em></h1>
    <p className="description">Trigger emails, ads, and more with integrations to your existing GTM tools. Write 1:1 messaging for every prospect programmatically. Launch new tests in days.</p>
   </div>
   <div className="bottom">
    <div className="customer">
     <div className="logos" aria-label="Customer stories">{Object.entries(companies).map(([id,c])=><button key={id} className={'logo '+(id===selected?'active':'')} style={{transform:`translateX(${order.indexOf(id)*32}px)`,zIndex:3-order.indexOf(id)}} onClick={()=>select(id)} aria-label={`Read ${c.name} story`} aria-pressed={selected===id}><img src={c.image} alt={c.name+' logo'}/></button>)}</div>
     <div className="quotes" aria-live="polite">{Object.entries(companies).map(([id,c])=><p key={id} className={'quote '+(id===selected?'selected':'')} aria-hidden={id!==selected}><strong>{c.name}</strong> {c.quote}</p>)}</div>
    </div>
    <div className="buttons"><a className="button primary" href="https://app.clay.com/signup?source=website">Start free trial <span className="arrow-track"><svg viewBox="0 0 16 16"><path d="M2 8h11M8 3l5 5-5 5"/></svg><svg viewBox="0 0 16 16"><path d="M2 8h11M8 3l5 5-5 5"/></svg></span></a><a className="button secondary" href="https://university.clay.com/" target="_blank" rel="noreferrer">Learn more about building plays</a></div>
   </div>
  </div>
  <div className="visual"><div className="video-frame"><video src="https://assets.21st.dev/42nd/studio/6206812edc002133865e4097d4025b940fdd2b5600b11befc110921494510e88/assets/execution.webm" poster="https://assets.21st.dev/42nd/studio/6206812edc002133865e4097d4025b940fdd2b5600b11befc110921494510e88/assets/execution.avif" autoPlay muted loop playsInline preload="auto" aria-label="Pink mechanical wheel catches colored balls in messaging and advertising baskets"/></div></div>
 </section></main>
}
