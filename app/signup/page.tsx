'use client'
import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
export default function Signup(){
 const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [loading,setLoading]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState('');const [wait,setWait]=useState(0);const [exists,setExists]=useState(false)
 useEffect(()=>{if(wait<=0)return;const t=setInterval(()=>setWait(w=>Math.max(0,w-1)),1000);return()=>clearInterval(t)},[wait>0])
 async function submit(e:React.FormEvent){e.preventDefault();if(loading||wait>0)return;setError('');setDone('');setExists(false);if(password.length<8){setError('Password must be at least 8 characters.');return}if(password!==confirm){setError('Passwords do not match.');return}if(!supabase){setError('Signup is not configured yet.');return}setLoading(true);const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{full_name:name.trim()},emailRedirectTo:window.location.origin+'/login'}});setLoading(false);if(error){const m=error.message.match(/after (\d+) seconds/i);if(m){const sec=Number(m[1]);setWait(sec);setExists(true);setError(`Please wait ${sec} seconds before trying again. Your account may already be created, so tap Go to Login below and login with the same email and password. Do not tap Sign up again and again.`)}else if(/already registered|already exists/i.test(error.message)){setExists(true);setError('This email already has an account. Do not create account again. Tap Go to Login below and login with the same email and password.')}else{setError(error.message)}return}if(data.session){window.location.replace('/dashboard');return}setExists(true);setDone('Account created. Tap Go to Login below and login with the same email and password.')}
 const input={display:'block',width:'100%',padding:14,margin:'8px 0 16px',border:'1px solid #cbd5e1',borderRadius:12} as React.CSSProperties
 return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}><form onSubmit={submit} style={{width:'100%',maxWidth:430,background:'#fff',borderTop:'6px solid #22d3ee',borderRadius:22,padding:28,boxShadow:'0 20px 60px rgba(10,35,66,.14)'}}>
  <a href="/" style={{color:'#0891b2',fontWeight:800,textDecoration:'none'}}><img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{width:34,height:38,objectFit:'contain',verticalAlign:'middle',marginRight:8}}/>Dexzy AI</a><h1>Create account</h1>
  <label>Name<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} style={input}/></label>
  <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} style={input}/></label>
  <label>Password<input required type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} style={input}/></label>
  <label>Confirm password<input required type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} style={input}/></label>
  {error&&<p role="alert" style={{background:'#fff1f2',color:'#9f1239',padding:12,borderRadius:10}}>{error}</p>}
  {done&&<p role="status" style={{background:'#ecfeff',color:'#155e75',padding:12,borderRadius:10}}>{done}</p>}
  {exists&&<a href="/login" style={{display:'block',textAlign:'center',background:'#0891b2',color:'#fff',padding:14,borderRadius:12,fontWeight:800,textDecoration:'none',margin:'0 0 16px'}}>Go to Login</a>}
  <button disabled={loading||wait>0} style={{width:'100%',background:'#0a2342',color:'#fff',padding:14,border:0,borderRadius:12,fontWeight:800}}>{loading?'Creating...':wait>0?`Wait ${wait}s`:'Sign up'}</button>
  <p>Already have an account? <a href="/login">Login</a></p>
 </form></main>
}
