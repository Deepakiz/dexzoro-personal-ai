import {NextResponse} from 'next/server'
import {systemInstruction} from '../../../lib/promptModes'
const attempts=new Map<string,{count:number;reset:number}>()
function jsonError(error:string,status:number){return NextResponse.json({error},{status})}
export async function POST(req:Request){
 let body:any
 try{body=await req.json()}catch{return jsonError('Invalid request.',400)}
 const message=typeof body?.message==='string'?body.message.trim():''
 if(!message)return jsonError('Please enter a message.',400)
 if(message.length>4000)return jsonError('Message is too long. Maximum 4,000 characters.',400)
 const history=Array.isArray(body?.history)?body.history.slice(-20).filter((h:any)=>(h?.role==='user'||h?.role==='assistant')&&typeof h?.content==='string'&&h.content.trim()).map((h:any)=>({role:h.role==='assistant'?'model':'user',parts:[{text:h.content.trim().slice(0,4000)}]})):[]
 const auth=req.headers.get('authorization')||''
 const token=auth.startsWith('Bearer ')?auth.slice(7):''
 if(!token)return jsonError('Please login to use Dexzy AI.',401)
 const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL
 const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 const key=process.env.GEMINI_API_KEY
 if(!supabaseUrl||!anon||!key)return jsonError('AI service is not configured yet.',500)
 const userResponse=await fetch(supabaseUrl+'/auth/v1/user',{headers:{apikey:anon,Authorization:'Bearer '+token},cache:'no-store'})
 if(!userResponse.ok)return jsonError('Your login expired. Please login again.',401)
 const user=await userResponse.json().catch(()=>null)
 const userId=typeof user?.id==='string'?user.id:'unknown'
 const now=Date.now();if(attempts.size>1000){for(const [k,v] of attempts)if(v.reset<now)attempts.delete(k)}const current=attempts.get(userId)
 if(!current||current.reset<now)attempts.set(userId,{count:1,reset:now+60000})
 else if(current.count>=20)return jsonError('Too many messages. Please wait one minute.',429)
 else current.count++
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),30000)
 try{
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:systemInstruction(body?.mode)}]},contents:[...history,{role:'user',parts:[{text:message}]}],generationConfig:{temperature:0.7,maxOutputTokens:1024}})})
  const d=await r.json().catch(()=>null)
  if(!r.ok){console.error('Gemini request failed',r.status,d?.error?.message||'unknown error');return jsonError('AI service is busy. Please try again shortly.',502)}
  const reply=d?.candidates?.[0]?.content?.parts?.map((p:any)=>typeof p?.text==='string'?p.text:'').join('').trim()
  if(!reply)return jsonError('AI did not return a reply. Please try again.',502)
  return NextResponse.json({reply})
 }catch(error){console.error('Gemini request error',error);return jsonError('AI service timed out. Please try again.',502)}
 finally{clearTimeout(timeout)}
}
