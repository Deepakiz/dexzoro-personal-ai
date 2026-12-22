'use client'
import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
export default function ResetPassword(){
 const [ready,setReady]=useState(false);const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [loading,setLoading]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState('')
 useEffect(()=>{if(!supabase){setError('Password reset is not configured yet.');return}let done=false;const mark=(ok:boolean)=>{if(done)return;done=true;if(ok){setReady(true);setError('')}else setError('This reset link is expired or invalid. Please request a new link.')};supabase.auth.getSession().then(({data})=>{if(data.session)mark(true)});const {data:listener}=supabase.auth.onAuthStateChange((_event,session)=>{if(session)mark(true)});const timer=setTimeout(()=>mark(false),1200);return()=>{clearTimeout(timer);listener.subscription.unsubscribe()}},[])
 async function submit(e:React.FormEvent){e.preventDefault();setError('');if(password.length<8){setError('Password must be at least 8 characters.');return}if(password!==confirm){setError('Passwords do not match.');return}if(!supabase)return;setLoading(true);const {error}=await supabase.auth.updateUser({password});setLoading(false);if(error){setError(error.message);return}setDone('Password updated. Redirecting to dashboard...');setTimeout(()=>window.location.replace('/dashboard'),800)}
 const input={display:'block',width:'100%',padding:14,margin:'8px 0 16px',border:'1px solid #cbd5e1',borderRadius:12} as React.CSSProperties
 return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}><form onSubmit={submit} style={{width:'100%',maxWidth:430,background:'#fff',borderTop:'6px solid #22d3ee',borderRadius:22,padding:28,boxShadow:'0 20px 60px rgba(10,35,66,.14)'}}>
  <a href="/" style={{color:'#0891b2',fontWeight:800,textDecoration:'none'}}><img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{width:34,height:38,objectFit:'contain',verticalAlign:'middle',marginRight:8}}/>Dexzy AI</a><h1>Set new password</h1>
  <label>New password<input required disabled={!ready} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} style={input}/></label>
  <label>Confirm password<input required disabled={!ready} type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} style={input}/></label>
  {!ready&&!error&&<p role="status" style={{background:'#ecfeff',color:'#155e75',padding:12,borderRadius:10}}>Checking your reset link...</p>}
  {error&&<p role="alert" style={{background:'#fff1f2',color:'#9f1239',padding:12,borderRadius:10}}>{error}</p>}
  {done&&<p role="status" style={{background:'#ecfeff',color:'#155e75',padding:12,borderRadius:10}}>{done}</p>}
  <button disabled={!ready||loading} style={{width:'100%',background:'#0a2342',color:'#fff',padding:14,border:0,borderRadius:12,fontWeight:800}}>{loading?'Updating...':'Update password'}</button>
  <p><a href="/forgot-password">Request a new reset link</a></p>
 </form></main>
}
