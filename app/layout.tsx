export const metadata={title:'Dexzy AI',description:'Dexzy AI by DEXZORO Technologies',icons:{icon:'/dexzoro-mark.webp',apple:'/dexzoro-mark.webp'}}
export const viewport={width:'device-width',initialScale:1,themeColor:'#0a2342',viewportFit:'cover'}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body style={{margin:0,fontFamily:'system-ui,-apple-system,Segoe UI,Arial,sans-serif',background:'#f4f7fb',color:'#0a2342'}}>
 <style>{`*{box-sizing:border-box}html,body{max-width:100%;overflow-x:hidden}button,input,select,textarea{font:inherit}input,select,textarea{font-size:16px}@media(max-width:480px){.dexzy-email{display:none}}button{cursor:pointer}button:disabled{cursor:not-allowed;opacity:.65}a{color:#0369a1}p a{display:inline-block;padding:10px 4px}a:visited{color:#0369a1}a:hover{color:#0891b2}a:focus-visible,button:focus-visible,input:focus-visible,textarea{color:#0369a1}p a{display:inline-block;padding:10px 4px}a:visited{color:#0369a1}a:hover{color:#0891b2}a:focus-visible{outline:3px solid #22d3ee;outline-offset:2px}`}</style>
 {children}</body></html>
}
