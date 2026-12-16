"use client";
import {useEffect,useRef,useState} from 'react';

const companies = [
  {name:'Anthropic', logo:'https://assets.21st.dev/42nd/studio/9e0be2107ed68475e9c965d588c0d4faf3b60c92920f771a70358cad5976817e/assets/anthropic.svg', quote:<>3x’d their enrichment<br className="anthropic-break"/> rate with Clay’s data marketplace.</>},
  {name:'Intercom', logo:'https://assets.21st.dev/42nd/studio/9e0be2107ed68475e9c965d588c0d4faf3b60c92920f771a70358cad5976817e/assets/intercom.svg', quote:<>grew outbound pipeline 140% by continuously researching target accounts for headcount change, technographics, and web intent.</>},
  {name:'Mistral', logo:'https://assets.21st.dev/42nd/studio/9e0be2107ed68475e9c965d588c0d4faf3b60c92920f771a70358cad5976817e/assets/mistral.svg', quote:<>AI cut the time to map their TAM and score accounts from 2 months to 10 days.</>}
];

function CustomerStories(){
  const [order,setOrder]=useState([0,1,2]);
  const [active,setActive]=useState(0);
  const refs=useRef([]), busy=useRef(false), timer=useRef(), orderRef=useRef(order), alive=useRef(true);
  const rotateRef=useRef();
  function schedule(){clearTimeout(timer.current);timer.current=setTimeout(()=>rotateRef.current(orderRef.current[2]),3000)}
  function rotate(id){
    clearTimeout(timer.current);
    if(busy.current)return;
    const previous=orderRef.current;
    if(previous[0]===id)return;
    busy.current=true;
    const next=[id,...previous.filter(v=>v!==id)];
    setActive(id);
    const animations=previous.map((v,index)=>{
      const target=next.indexOf(v), dx=(target-index)*32;
      const node=refs.current[v];
      if(v!==id)return node.animate([{transform:'translateX(0)'},{transform:`translateX(${dx}px)`}],{duration:800,easing:'cubic-bezier(.87,0,.13,1)',fill:'forwards'});
      node.style.zIndex=0;
      setTimeout(()=>{if(alive.current)node.style.zIndex=4},480);
      return node.animate([
        {transform:'translateX(0) scale(1)',offset:0},
        {transform:`translateX(${dx*.06}px) scale(.8)`,offset:.25},
        {transform:`translateX(${dx-10.8}px) scale(.8)`,offset:.7},
        {transform:`translateX(${dx}px) scale(1)`,offset:1}
      ],{duration:800,easing:'cubic-bezier(.87,0,.13,1)',fill:'forwards'});
    });
    Promise.all(animations.map(a=>a.finished)).then(()=>{
      if(!alive.current)return;
      orderRef.current=next;setOrder(next);
      requestAnimationFrame(()=>{animations.forEach(a=>a.cancel());busy.current=false;schedule()});
    });
  }
  rotateRef.current=rotate;
  useEffect(()=>{alive.current=true;schedule();return()=>{alive.current=false;clearTimeout(timer.current)}},[]);
  return <div className="stories">
    <div className="logos" aria-label="Customer stories">
      {companies.map((c,id)=><button key={c.name} ref={el=>refs.current[id]=el} className={'logo '+(active===id?'selected':'')} style={{left:order.indexOf(id)*32,zIndex:3-order.indexOf(id)}} onClick={()=>rotate(id)} aria-label={`Show ${c.name} story`} aria-pressed={active===id}><img src={c.logo} alt={c.name}/></button>)}
    </div>
    <div className="quotes" aria-live="polite">
      {companies.map((c,id)=><p key={c.name} className={'quote '+(active===id?'visible':'')}><strong>{c.name}</strong> {c.quote}</p>)}
    </div>
  </div>
}

export default function App(){
 return <main><section className="marketplace" aria-labelledby="marketplace-title">
  <div className="copy">
   <div className="intro">
    <div className="data-tag" aria-label="Data"><i/><i/><i/><span>DATA</span></div>
    <h1 id="marketplace-title">Get data from the most <span>complete data marketplace</span></h1>
    <p className="description">One contract to buy data from 200+ data and AI vendors in Clay’s marketplace. Create intent signals from anything on the internet. Bring 1st and 3rd party data together.</p>
   </div>
   <div className="bottom"><CustomerStories/>
    <div className="buttons">
     <a className="button primary" href="https://app.clay.com/signup?source=website">Start free trial <span className="arrow-track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></span></a>
     <a className="button secondary" href="https://www.clay.com/integrations">Explore data marketplace</a>
    </div>
   </div>
  </div>
  <div className="visual"><video src="https://assets.21st.dev/42nd/studio/9e0be2107ed68475e9c965d588c0d4faf3b60c92920f771a70358cad5976817e/assets/data.webm" poster="https://assets.21st.dev/42nd/studio/9e0be2107ed68475e9c965d588c0d4faf3b60c92920f771a70358cad5976817e/assets/data-poster.avif" autoPlay muted playsInline loop preload="auto" aria-label="Animated blue magnifying glass enlarging colorful balls on a rolling track"/></div>
 </section></main>
}
