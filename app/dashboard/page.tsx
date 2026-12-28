'use client'
import {useEffect,useRef,useState} from 'react'
import {supabase} from '../../lib/supabase'
import {PROMPT_MODES,type PromptMode} from '../../lib/promptModes'
import {loginUrl} from '../../lib/auth'
type Chat={role:'You'|'Dexzy AI';text:string}
type Conversation={id:string;title:string;updated_at:string}
export default function Dashboard(){
 const [msg,setMsg]=useState('');const [chat,setChat]=useState<Chat[]>([]);const [loading,setLoading]=useState(false);const [checking,setChecking]=useState(true);const [email,setEmail]=useState('');const [error,setError]=useState('');const [workspaceId,setWorkspaceId]=useState('');const [conversationId,setConversationId]=useState('');const [conversations,setConversations]=useState<Conversation[]>([]);const [historyLoading,setHistoryLoading]=useState(false);const [mode,setMode]=useState<PromptMode>('general');const [copied,setCopied]=useState(-1);const bottomRef=useRef<HTMLDivElement>(null)

 async function loadMessages(id:string){
  if(!supabase||!id)return;setHistoryLoading(true);
  const {data,error}=await supabase.from('messages').select('role,content').eq('conversation_id',id).order('created_at',{ascending:true}).limit(200);
  setHistoryLoading(false);
  if(error){setError('Could not load chat history.');return}
  setChat((data||[]).map((m:any)=>({role:m.role==='user'?'You':'Dexzy AI',text:m.content})))
 }
 async function loadConversations(ws:string){
  if(!supabase)return;
  const {data,error}=await supabase.from('conversations').select('id,title,updated_at').eq('workspace_id',ws).order('updated_at',{ascending:false}).limit(50);
  if(error){setError('Could not load conversations.');return}
  const list=(data||[]) as Conversation[];setConversations(list);
  if(list[0]){setConversationId(list[0].id);await loadMessages(list[0].id)}
 }
 async function setup(user:any){
  if(!supabase)return;
  await supabase.from('profiles').upsert({id:user.id,email:user.email||'',full_name:user.user_metadata?.full_name||''});
  let {data:workspace}=await supabase.from('workspaces').select('id').eq('owner_id',user.id).order('created_at',{ascending:true}).limit(1).maybeSingle();
  if(!workspace){
   const inserted=await supabase.from('workspaces').insert({owner_id:user.id,name:'My Workspace'}).select('id').single();
   workspace=inserted.data;
   if(!workspace){
    const retry=await supabase.from('workspaces').select('id').eq('owner_id',user.id).limit(1).maybeSingle();workspace=retry.data;
   }
  }
  if(!workspace){setError('Could not prepare your workspace. Chat history may not save.');return}
  setWorkspaceId(workspace.id);await loadConversations(workspace.id)
 }
 useEffect(()=>{let active=true;async function check(){if(!supabase){setError('Login is not configured yet.');setChecking(false);return}const {data}=await supabase.auth.getSession();if(!active)return;if(!data.session){window.location.replace(loginUrl('login-required'));return}setEmail(data.session.user.email||'');await setup(data.session.user);if(active)setChecking(false)}check();const {data:listener}=supabase?.auth.onAuthStateChange((_event,session)=>{if(!session)window.location.replace(loginUrl('login-required'))})||{data:{subscription:null}};return()=>{active=false;listener.subscription?.unsubscribe()}},[])
 useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth',block:'end'})},[chat,loading])
 async function copyText(text:string,index:number){
  try{await navigator.clipboard.writeText(text)}
  catch{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch{}ta.remove()}
  setCopied(index);setTimeout(()=>setCopied(-1),1500)
 }
 async function logout(){await supabase?.auth.signOut();window.location.replace(loginUrl('logged-out'))}
 function newChat(){setConversationId('');setChat([]);setMsg('');setError('')}
 async function chooseConversation(id:string){setConversationId(id);setChat([]);if(id)await loadMessages(id)}
 async function deleteChat(){
  if(!supabase||!conversationId||loading)return;
  if(!window.confirm('Delete this conversation?'))return;
  const id=conversationId;
  const first=await supabase.from('messages').delete().eq('conversation_id',id);
  if(first.error){setError('Could not delete this conversation.');return}
  const second=await supabase.from('conversations').delete().eq('id',id);
  if(second.error){setError('Could not delete this conversation.');return}
  const remaining=conversations.filter(c=>c.id!==id);setConversations(remaining);setChat([]);
  if(remaining[0]){setConversationId(remaining[0].id);await loadMessages(remaining[0].id)}else setConversationId('')
 }
 async function send(){
  const m=msg.trim();if(!m||loading)return;
  if(m.length>4000){setError('Message is too long. Maximum 4,000 characters.');return}
  if(!supabase||!workspaceId){setError('Workspace is not ready. Please refresh and try again.');return}
  const previous=chat.slice(-20);setError('');setMsg('');setChat(c=>[...c,{role:'You',text:m}]);setLoading(true);
  try{
   let activeConversation=conversationId;
   if(!activeConversation){
    const title=m.length>60?m.slice(0,60)+'…':m;
    const {data,error}=await supabase.from('conversations').insert({workspace_id:workspaceId,title,updated_at:new Date().toISOString()}).select('id,title,updated_at').single();
    if(error||!data)throw new Error('Could not create conversation.');
    activeConversation=data.id;setConversationId(data.id);setConversations(c=>[data as Conversation,...c])
   }
   const savedUser=await supabase.from('messages').insert({conversation_id:activeConversation,role:'user',content:m});
   if(savedUser.error)setError('Message sent, but history could not be saved.');
   const {data}=await supabase.auth.getSession();if(!data.session){window.location.replace(loginUrl('login-required'));return}
   const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({message:m,mode,history:previous.map(c=>({role:c.role==='You'?'user':'assistant',content:c.text}))})});
   const d=await r.json().catch(()=>({}));
   if(r.status===401){window.location.replace(loginUrl('login-required'));return}
   if(!r.ok)throw new Error(d.error||'AI reply failed. Please try again.');
   const reply=d.reply||'No reply received. Please try again.';
   setChat(c=>[...c,{role:'Dexzy AI',text:reply}]);
   const savedReply=await supabase.from('messages').insert({conversation_id:activeConversation,role:'assistant',content:reply});
   if(savedReply.error)setError('Reply received, but history could not be saved.');
   await supabase.from('conversations').update({updated_at:new Date().toISOString()}).eq('id',activeConversation);
   setConversations(c=>{const found=c.find(x=>x.id===activeConversation);return found?[found,...c.filter(x=>x.id!==activeConversation)]:c})
  }catch(e){setChat(c=>[...c,{role:'Dexzy AI',text:e instanceof Error?e.message:'Network error. Please try again.'}])}
  finally{setLoading(false)}
 }
 if(checking)return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}><p style={{fontWeight:700}}>Checking login...</p></main>
 return <main style={{minHeight:'100svh',display:'flex',flexDirection:'column'}}>
  <header style={{background:'#0a2342',color:'#fff',padding:'14px 18px',display:'flex',gap:12,justifyContent:'space-between',alignItems:'center',flexWrap:'wrap'}}>
   <div style={{display:'flex',alignItems:'center',gap:10}}><img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{width:40,height:44,objectFit:'contain',background:'#fff',borderRadius:10,padding:3}}/><div><b>Dexzy AI</b><div style={{fontSize:12,color:'#a5f3fc'}}>DEXZORO Technologies</div></div></div>
   <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}><span className="dexzy-email" title={email} style={{maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:13}}>{email}</span><button onClick={logout} style={{background:'transparent',color:'#fff',border:'1px solid #22d3ee',borderRadius:10,padding:'8px 12px',fontWeight:700}}>Logout</button></div>
  </header>
  <div style={{background:'#e0f2fe',borderBottom:'1px solid #bae6fd',padding:'10px 16px'}}>
   <div style={{maxWidth:820,margin:'auto',display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
    <label style={{flex:'1 1 220px',minWidth:0}}><span style={{position:'absolute',left:-9999}}>Choose conversation</span>
     <select aria-label="Choose conversation" value={conversationId} onChange={e=>chooseConversation(e.target.value)} style={{width:'100%',minHeight:44,borderRadius:10,border:'1px solid #7dd3fc',background:'#fff',color:'#0a2342',padding:'0 12px'}}>
      <option value="">New conversation</option>
      {conversations.map(c=><option key={c.id} value={c.id}>{c.title||'Untitled chat'}</option>)}
     </select></label>
    <button onClick={newChat} disabled={loading} style={{minHeight:44,background:'#0a2342',color:'#fff',border:0,borderRadius:10,padding:'0 16px',fontWeight:800}}>New chat</button>
    {conversationId&&<button onClick={deleteChat} disabled={loading} style={{minHeight:44,background:'#fff',color:'#9f1239',border:'1px solid #fda4af',borderRadius:10,padding:'0 14px',fontWeight:700}}>Delete</button>}
   </div>
  </div>
  <section aria-live="polite" style={{flex:1,width:'100%',maxWidth:820,margin:'0 auto',padding:'20px 16px',boxSizing:'border-box'}}>
   {historyLoading&&<p style={{color:'#475569'}}>Loading history...</p>}
   {!historyLoading&&chat.length===0&&<div style={{textAlign:'center',marginTop:56}}><h1 style={{fontSize:'clamp(30px,7vw,48px)',marginBottom:8}}>How can I help?</h1><p style={{color:'#64748b'}}>Ask anything. Your chat history will be saved securely.</p></div>}
   {chat.map((c,i)=><div key={i} style={{display:'flex',justifyContent:c.role==='You'?'flex-end':'flex-start'}}><div style={{maxWidth:'88%',background:c.role==='You'?'#0a2342':'#fff',color:c.role==='You'?'#fff':'#0a2342',border:c.role==='You'?'none':'1px solid #bae6fd',borderLeft:c.role==='You'?'none':'5px solid #22d3ee',borderRadius:16,padding:'13px 16px',margin:'8px 0',whiteSpace:'pre-wrap',overflowWrap:'anywhere',boxShadow:'0 6px 20px rgba(10,35,66,.07)',userSelect:'text',WebkitUserSelect:'text',WebkitTouchCallout:'default'}}><b style={{color:c.role==='You'?'#67e8f9':'#0891b2',fontSize:13}}>{c.role}</b><p style={{margin:'6px 0 0',lineHeight:1.55}}>{c.text}</p><button type="button" onClick={()=>copyText(c.text,i)} aria-label="Copy message" style={{marginTop:8,minHeight:32,padding:'0 12px',borderRadius:8,border:'1px solid #0891b2',background:'transparent',color:c.role==='You'?'#a5f3fc':'#0891b2',fontWeight:700,fontSize:13}}>{copied===i?'Copied':'Copy'}</button></div></div>)}
   {loading&&<p style={{color:'#475569'}}>Dexzy AI is thinking...</p>}
   {error&&<p role="alert" style={{background:'#fff1f2',color:'#9f1239',padding:12,borderRadius:10}}>{error}</p>}
   <div ref={bottomRef}/>
  </section>
  <div style={{position:'sticky',bottom:0,background:'rgba(244,247,251,.96)',borderTop:'1px solid #dbeafe',padding:'12px 16px calc(12px + env(safe-area-inset-bottom))'}}>
   <div style={{maxWidth:820,margin:'0 auto 10px',display:'flex',gap:8,flexWrap:'wrap'}}>{(Object.keys(PROMPT_MODES) as PromptMode[]).map(k=><button key={k} onClick={()=>setMode(k)} aria-pressed={mode===k} style={{minHeight:36,borderRadius:999,padding:'0 14px',fontWeight:700,border:'1px solid #0891b2',background:mode===k?'#0a2342':'#fff',color:mode===k?'#fff':'#0a2342'}}>{PROMPT_MODES[k].label}</button>)}</div>
   <div style={{maxWidth:820,margin:'auto',display:'flex',gap:10,alignItems:'flex-end'}}>
    <label style={{flex:1,minWidth:0}}><span style={{position:'absolute',left:-9999}}>Message Dexzy AI</span><textarea rows={1} maxLength={4000} value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Message Dexzy AI" style={{width:'100%',minHeight:52,maxHeight:140,resize:'vertical',padding:'15px 16px',borderRadius:14,border:'1px solid #94a3b8',fontSize:16,background:'#fff',color:'#0a2342',userSelect:'text',WebkitUserSelect:'text'}}/></label>
    <button onClick={send} disabled={loading||!msg.trim()||!workspaceId} style={{background:'#0a2342',color:'#fff',border:0,minHeight:52,padding:'0 20px',borderRadius:14,fontWeight:800}}>{loading?'Sending':'Send'}</button>
   </div>
   <p style={{maxWidth:820,margin:'7px auto 0',fontSize:12,color:'#64748b'}}>Enter to send · Shift + Enter for new line · {msg.length}/4,000</p>
  </div>
 </main>
}
