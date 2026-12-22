export default function Home(){
 return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:20}}>
  <section style={{maxWidth:720,width:'100%',background:'#fff',borderTop:'6px solid #22d3ee',borderRadius:24,padding:'clamp(24px,6vw,40px)',boxShadow:'0 20px 60px rgba(10,35,66,.15)'}}>
   <div aria-hidden="true" style={{width:56,height:56,borderRadius:16,background:'#0a2342',color:'#22d3ee',display:'grid',placeItems:'center',fontSize:30,fontWeight:800}}>D</div>
   <p style={{color:'#0891b2',fontWeight:800,letterSpacing:1,marginBottom:0}}>DEXZORO TECHNOLOGIES</p>
   <h1 style={{fontSize:'clamp(34px,8vw,58px)',lineHeight:1.05,margin:'10px 0'}}>Dexzy AI</h1>
   <p style={{fontSize:18,color:'#475569',lineHeight:1.6}}>Your personal AI assistant by DEXZORO Technologies. Chat is live now. Memory, files, voice and tools are being built step by step.</p>
   <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:24}}>
    <a href="/login" style={{background:'#0a2342',color:'#fff',padding:'14px 20px',borderRadius:12,textDecoration:'none',fontWeight:700}}>Login</a>
    <a href="/signup" style={{border:'2px solid #22d3ee',color:'#0a2342',padding:'12px 20px',borderRadius:12,textDecoration:'none',fontWeight:700}}>Create account</a>
   </div>
  </section>
 </main>
}
