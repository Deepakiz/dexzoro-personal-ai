'use client'
import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
export default function Login(){
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [loading,setLoading]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{supabase?.auth.getSession().then(({data})=>{if(data.session)window.location.replace('/dashboard')})},[])
 async function submit(e:React.FormEvent){e.preventDefault();setError('');if(!supabase){setError('Login is not configured yet.');return}setLoading(true);const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});setLoading(false);if(error){if(/invalid login credentials/i.test(error.message))setError('Email or password is wrong. Please check and try again, or use Forgot password.');else setError(error.message);return}window.location.replace('/dashboard')}
 return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}><form onSubmit={submit} style={{width:'100%',maxWidth:430,background:'#fff',borderTop:'6px solid #22d3ee',borderRadius:22,padding:28,boxShadow:'0 20px 60px rgba(10,35,66,.14)'}}>
  <a href="/" style={{color:'#0891b2',fontWeight:800,textDecoration:'none'}}><img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{width:34,height:38,objectFit:'contain',verticalAlign:'middle',marginRight:8}}/>Dexzy AI</a><h1>Login</h1>
  <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} style={{display:'block',width:'100%',padding:14,margin:'8px 0 16px',border:'1px solid #cbd5e1',borderRadius:12}}/></label>
  <label>Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} style={{display:'block',width:'100%',padding:14,margin:'8px 0 16px',border:'1px solid #cbd5e1',borderRadius:12}}/></label>
  {error&&<p role="alert" style={{background:'#fff1f2',color:'#9f1239',padding:12,borderRadius:10}}>{error}</p>}
  <button disabled={loading} style={{width:'100%',background:'#0a2342',color:'#fff',padding:14,border:0,borderRadius:12,fontWeight:800}}>{loading?'Logging in...':'Login'}</button>
  <p><a href="/forgot-password">Forgot password?</a></p><p>New user? <a href="/signup">Create account</a></p>
 </form></main>
}
