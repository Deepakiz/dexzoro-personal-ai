'use client'
import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
export default function Forgot(){
 const [email,setEmail]=useState('');const [loading,setLoading]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState('');const [wait,setWait]=useState(0)
 useEffect(()=>{if(wait<=0)return;const t=setInterval(()=>setWait(w=>Math.max(0,w-1)),1000);return()=>clearInterval(t)},[wait>0])
 async function submit(e:React.FormEvent){e.preventDefault();if(loading||wait>0)return;setError('');setDone('');if(!supabase){setError('Password reset is not configured yet.');return}setLoading(true);const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/reset-password'});setLoading(false);if(error){const m=error.message.match(/after (\d+) seconds/i);if(m){const sec=Number(m[1]);setWait(sec);setError(`Please wait ${sec} seconds before requesting another reset link. Please also check your inbox and spam folder.`)}else{setError(error.message)}return}setWait(60);setDone('If this email has an account, a password reset link has been sent. Please check inbox and spam. Wait 60 seconds before requesting again.')}
 return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}><form onSubmit={submit} style={{width:'100%',maxWidth:430,background:'#fff',borderTop:'6px solid #22d3ee',borderRadius:22,padding:28,boxShadow:'0 20px 60px rgba(10,35,66,.14)'}}>
  <a href="/" style={{color:'#0891b2',fontWeight:800,textDecoration:'none'}}><img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{width:34,height:38,objectFit:'contain',verticalAlign:'middle',marginRight:8}}/>Dexzy AI</a><h1>Reset password</h1>
  <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} style={{display:'block',width:'100%',padding:14,margin:'8px 0 16px',border:'1px solid #cbd5e1',borderRadius:12}}/></label>
  {error&&<p role="alert" style={{background:'#fff1f2',color:'#9f1239',padding:12,borderRadius:10}}>{error}</p>}
  {done&&<p role="status" style={{background:'#ecfeff',color:'#155e75',padding:12,borderRadius:10}}>{done}</p>}
  <button disabled={loading||wait>0} style={{width:'100%',background:'#0a2342',color:'#fff',padding:14,border:0,borderRadius:12,fontWeight:800}}>{loading?'Sending...':wait>0?`Wait ${wait}s`:'Send reset link'}</button>
  <p><a href="/login">Back to login</a></p>
 </form></main>
}
