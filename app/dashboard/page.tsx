'use client'
import {useState} from 'react'
export default function Dashboard(){
 const [msg,setMsg]=useState(''); const [chat,setChat]=useState<{role:string;text:string}[]>([]); const [loading,setLoading]=useState(false)
 async function send(){ if(!msg.trim()||loading) return; const m=msg; setMsg(''); setChat(c=>[...c,{role:'You',text:m}]); setLoading(true);
  try{ const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:m})}); const d=await r.json(); setChat(c=>[...c,{role:'DEXZORO AI',text:d.reply||d.error||'No reply'}]) }catch{ setChat(c=>[...c,{role:'DEXZORO AI',text:'Network error. Try again.'}]) } setLoading(false)}
 return <main style={{minHeight:'100svh',display:'flex',flexDirection:'column'}}>
  <header style={{background:'#0a2342',color:'white',padding:'16px 20px',display:'flex',justifyContent:'space-between',alignItems:'center'}}><b>DEXZORO AI</b><span style={{color:'#22d3ee'}}>Chat</span></header>
  <section style={{flex:1,width:'100%',maxWidth:820,margin:'0 auto',padding:20,boxSizing:'border-box'}}>
   {chat.length===0&&<div style={{textAlign:'center',marginTop:60}}><h1 style={{fontSize:'clamp(30px,7vw,48px)'}}>How can I help?</h1><p style={{color:'#64748b'}}>Ask anything. Gemini free model connected.</p></div>}
   {chat.map((c,i)=><div key={i} style={{background:c.role==='You'?'#e0f7ff':'white',borderRadius:16,padding:16,margin:'12px 0',whiteSpace:'pre-wrap',wordBreak:'break-word'}}><b>{c.role}</b><p>{c.text}</p></div>)}
   {loading&&<p>Thinking...</p>}
  </section>
  <div style={{position:'sticky',bottom:0,background:'#f4f7fb',padding:16}}><div style={{maxWidth:820,margin:'auto',display:'flex',gap:10}}><input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Message DEXZORO AI" style={{flex:1,minWidth:0,padding:16,borderRadius:14,border:'1px solid #cbd5e1',fontSize:16}}/><button onClick={send} disabled={loading} style={{background:'#0a2342',color:'white',border:0,padding:'0 20px',borderRadius:14,fontWeight:700}}>Send</button></div></div>
 </main>}
