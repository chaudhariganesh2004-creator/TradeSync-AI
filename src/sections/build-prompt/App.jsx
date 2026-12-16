"use client";
import {useEffect,useRef,useState} from 'react';

const examples = [
  'Find phone numbers for controllers or accounting directors in the US or UK with 100-1,000 employees',
  'Find companies with 30+ sales reps, $10M+ in revenue, and a free trial button on their website',
  'Find companies with 3+ open roles that mention international expansion in the job descriptions'
];
const presets = [
  ['Find people data', 'Give me a list of marketing VPs…'],
  ['Find company data', 'Give me a list of warehouse companies in the Southwest U.S. that have >100 employees'],
  ['Find jobs data', 'Find me all operations job postings in Sacramento, California']
];
function Arrow(){return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-7 7 7-7-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}

export default function App(){
  const [value,setValue]=useState('');
  const [focused,setFocused]=useState(false);
  const [placeholder,setPlaceholder]=useState('|');
  const [selected,setSelected]=useState(null);
  const input=useRef(null), panel=useRef(null), pulse=useRef(null);
  const cycle=useRef({index:0,count:0,deleting:false,visible:true,started:false});
  useEffect(()=>{
    pulse.current=panel.current.animate(Array.from({length:61},(_,i)=>({transform:`scale(${1+.01*(1-Math.cos(Math.PI*i/60))/2})`,offset:i/60})),{duration:900,direction:'alternate',iterations:Infinity,easing:'linear'});
    return ()=>pulse.current?.cancel();
  },[]);
  const stopPulse=()=>{
    if(!pulse.current)return;
    const current=getComputedStyle(panel.current).transform;
    pulse.current.cancel();pulse.current=null;
    panel.current.animate([{transform:current},{transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.39,.575,.565,1)',fill:'forwards'});
  };
  useEffect(()=>{
    let timer,blink;
    const c=cycle.current;
    const render=()=>setPlaceholder(examples[c.index].slice(0,c.count)+(c.visible?'|':''));
    if(value.trim()){setPlaceholder('');return;}
    if(focused){c.visible=false;render();return;}
    c.visible=true;render();
    const tick=()=>{
      const text=examples[c.index];
      c.count=Math.max(0,Math.min(text.length,c.count+(c.deleting?-1:1)));
      render();let delay=c.deleting?26:38;
      if(!c.deleting&&c.count===text.length){c.deleting=true;delay=1500;}
      else if(c.deleting&&c.count===0){c.deleting=false;c.index=(c.index+1)%examples.length;delay=600;}
      timer=setTimeout(tick,delay);
    };
    timer=setTimeout(tick,c.started?38:400);c.started=true;
    blink=setInterval(()=>{c.visible=!c.visible;render()},500);
    return ()=>{clearTimeout(timer);clearInterval(blink)};
  },[focused,value]);
  const change=e=>{
    const next=e.target.value;setValue(next);stopPulse();
    if(selected!==null&&next!==presets[selected][1])setSelected(null);
    if(!next.trim()){cycle.current={...cycle.current,count:0,deleting:false,visible:true,started:false};setFocused(false);}
  };
  const choose=i=>{
    setValue(presets[i][1]);setSelected(i);stopPulse();
    input.current.focus();requestAnimationFrame(()=>{const n=presets[i][1].length;input.current.setSelectionRange(n,n)});
  };
  const submit=e=>{
    e.preventDefault();const prompt=value.trim();
    if(!prompt){input.current.focus();return;}
    const destination='https://app.clay.com/signup?redirect_to='+encodeURIComponent('chats?sculptorPrompt='+encodeURIComponent(prompt));
    window.open(destination,'_blank','noopener,noreferrer');
  };
  return <main><section className="build-section" aria-labelledby="build-title"><div className="content"><h1 id="build-title">What do you want to build?</h1><form onSubmit={submit} className="prompt-form"><div className="prompt-wrap"><textarea ref={input} aria-label="What do you want to build?" name="prompt" rows="2" value={value} placeholder={placeholder} onChange={change} onFocus={()=>{setFocused(true);stopPulse()}} onBlur={()=>setFocused(false)} onPointerDown={()=>setFocused(true)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey)submit(e)}}/><div ref={panel} className="prompt-panel"/><button className="submit mobile-submit" type="submit" aria-label="Submit"><Arrow/></button></div><div className="prompt-toolbar" role="group" aria-label="Prompt presets"><div className="presets">{presets.map(([label],i)=><button key={label} type="button" className={'preset'+(selected===i?' selected':'')} onClick={()=>choose(i)}>{label}</button>)}</div><button className="submit desktop-submit" type="submit" aria-label="Submit"><Arrow/></button></div></form></div></section></main>
}
