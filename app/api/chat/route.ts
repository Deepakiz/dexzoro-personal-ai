import { NextResponse } from 'next/server'
export async function POST(req: Request){
 const {message}=await req.json()
 const key=process.env.GEMINI_API_KEY
 if(!key) return NextResponse.json({reply:'Gemini key not added yet.'})
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:message}]}]})})
 const d=await r.json()
 return NextResponse.json({reply:d.candidates?.[0]?.content?.parts?.[0]?.text||'No reply'})
}
