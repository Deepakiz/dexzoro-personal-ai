'use client'
import {useEffect,useRef,useState} from 'react'
import {supabase} from '../../lib/supabase'
type Chat={role:'You'|'DEXZORO AI';text:string}
export default function Dashboard(){
 const [msg,setMsg]=useState('');const [chat,setChat]=useState<Chat[]>([]);const [loading,setLoading]=useState(false);const [checking,setChecking]=useState(true);const [email,setEmail]=useState('');const [error,setError]=useState('');const bottomRef=useRef<HTMLDivElement>(null)
 useEffect(()=>{let active=true;async function check(){if(!supabase){setError('Login is not configured yet.');setChecking(false);return}const {data}=await supabase.auth.getSession();if(!active)return;if(!data.session){window.location.replace('/login');return}setEmail(data.session.user.email||'');setChecking(false)}check();const {data:listener}=supabase?.auth.onAuthStateChange((_event,session)=>{if(!session)window.location.replace('/login')})||{data:{subscription:null}};return()=>{active=false;listener.subscription?.unsubscribe()}},[])
 useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth',block:'end'})},[chat,loading])
 async function logout(){await supabase?.auth.signOut();window.location.replace('/login')}
 async function send(){const m=msg.trim();if(!m||loading)return;if(m.length>4000){setError('Message is too long. Maximum 4,000 characters.');return}setError('');setMsg('');setChat(c=>[...c,{role:'You',text:m}]);setLoading(true);
  try{const {data}=await supabase!.auth.getSession();if(!data.session){window.location.replace('/login');return}const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({message:m})});const d=await r.json().catch(()=>({}));if(r.status===401){window.location.replace('/login');return}if(!r.ok)throw new Error(d.error||'AI reply failed. Please try again.');setChat(c=>[...c,{role:'DEXZORO AI',text:d.reply||'No reply received. Please try again.'}])}
  catch(e){setChat(c=>[...c,{role:'DEXZORO AI',text:e instanceof Error?e.message:'Network error. Please try again.'}])}
  finally{setLoading(false)}}
 if(checking)return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}><p style={{fontWeight:700}}>Checking login...</p></main>
 return <main style={{minHeight:'100svh',display:'flex',flexDirection:'column'}}>
  <header style={{background:'#0a2342',color:'#fff',padding:'14px 18px',display:'flex',gap:12,justifyContent:'space-between',alignItems:'center',flexWrap:'wrap'}}>
   <div style={{display:'flex',alignItems:'center',gap:10}}><span aria-hidden="true" style={{width:36,height:36,borderRadius:10,background:'#22d3ee',color:'#0a2342',display:'grid',placeItems:'center',fontWeight:900}}>D</span><div><b>DEXZORO AI</b><div style={{fontSize:12,color:'#a5f3fc'}}>DEXZORO Technologies</div></div></div>
   <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}><span title={email} style={{maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:13}}>{email}</span><button onClick={logout} style={{background:'transparent',color:'#fff',border:'1px solid #22d3ee',borderRadius:10,padding:'8px 12px',fontWeight:700}}>Logout</button></div>
  </header>
  <section aria-live="polite" style={{flex:1,width:'100%',maxWidth:820,margin:'0 auto',padding:'20px 16px',boxSizing:'border-box'}}>
   {chat.length===0&&<div style={{textAlign:'center',marginTop:56}}><h1 style={{fontSize:'clamp(30px,7vw,48px)',marginBottom:8}}>How can I help?</h1><p style={{color:'#64748b'}}>Ask anything. Your DEXZORO AI assistant is ready.</p></div>}
   {chat.map((c,i)=><div key={i} style={{display:'flex',justifyContent:c.role==='You'?'flex-end':'flex-start'}}><div style={{maxWidth:'88%',background:c.role==='You'?'#0a2342':'#fff',color:c.role==='You'?'#fff':'#0a2342',border:c.role==='You'?'none':'1px solid #bae6fd',borderLeft:c.role==='You'?'none':'5px solid #22d3ee',borderRadius:16,padding:'13px 16px',margin:'8px 0',whiteSpace:'pre-wrap',overflowWrap:'anywhere',boxShadow:'0 6px 20px rgba(10,35,66,.07)'}}><b style={{color:c.role==='You'?'#67e8f9':'#0891b2',fontSize:13}}>{c.role}</b><p style={{margin:'6px 0 0',lineHeight:1.55}}>{c.text}</p></div></div>)}
   {loading&&<p style={{color:'#475569'}}>DEXZORO AI is thinking...</p>}
   {error&&<p role="alert" style={{background:'#fff1f2',color:'#9f1239',padding:12,borderRadius:10}}>{error}</p>}
   <div ref={bottomRef}/>
  </section>
  <div style={{position:'sticky',bottom:0,background:'rgba(244,247,251,.96)',borderTop:'1px solid #dbeafe',padding:'12px 16px calc(12px + env(safe-area-inset-bottom))'}}>
   <div style={{maxWidth:820,margin:'auto',display:'flex',gap:10,alignItems:'flex-end'}}>
    <label style={{flex:1,minWidth:0}}><span style={{position:'absolute',left:-9999}}>Message DEXZORO AI</span><textarea rows={1} maxLength={4000} value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Message DEXZORO AI" style={{width:'100%',minHeight:52,maxHeight:140,resize:'vertical',padding:'15px 16px',borderRadius:14,border:'1px solid #94a3b8',fontSize:16,background:'#fff',color:'#0a2342'}}/></label>
    <button onClick={send} disabled={loading||!msg.trim()} style={{background:'#0a2342',color:'#fff',border:0,minHeight:52,padding:'0 20px',borderRadius:14,fontWeight:800}}>{loading?'Sending':'Send'}</button>
   </div>
   <p style={{maxWidth:820,margin:'7px auto 0',fontSize:12,color:'#64748b'}}>Enter to send · Shift + Enter for new line · {msg.length}/4,000</p>
  </div>
 </main>
}
