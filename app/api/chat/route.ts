import { NextResponse } from 'next/server'
export async function POST(req: Request){
 const {message}=await req.json()
 const key=process.env.GEMINI_API_KEY
 if(!key) return NextResponse.json({reply:'Gemini key missing in Vercel.'})
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:message}]}]})})
 const d=await r.json()
 if(!r.ok) return NextResponse.json({reply:'Gemini error: '+(d.error?.message||r.status)})
 return NextResponse.json({reply:d.candidates?.[0]?.content?.parts?.map((p:any)=>p.text).join('')||'No reply'})
}
