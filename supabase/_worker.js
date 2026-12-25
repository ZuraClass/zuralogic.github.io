// AWAL DEC-REV-003 PRODUCTION
const site='https://zuralogic.com';
const endpoint='https://unrcmdqzchicznoktbjl.supabase.co/functions/v1/submit-review';
const enc=new TextEncoder();
function ipValue(raw){
  if(!raw || raw.length>45 || !/^[0-9a-fA-F:.]+$/.test(raw))return null;
  if(raw.includes(':')){
    try{return new URL('https://['+raw+']/').hostname.slice(1,-1)}catch{return null}
  }
  return raw.split('.').length===4 && raw.split('.').every(v=>/^(0|[1-9][0-9]{0,2})$/.test(v)&&Number(v)<=255)?raw:null;
}
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname!=='/api/submit-review') return new Response(null,{status:404});
  const headers={'Access-Control-Allow-Origin':site,'Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type','Cache-Control':'private, no-store','X-Robots-Tag':'noindex'};
  const deny=status=>new Response(null,{status,headers});
  if(url.protocol!=='https:'||url.search||req.headers.get('origin')!==site)return deny(403);
  if(req.method==='OPTIONS')return deny(204);
  if(req.method!=='POST')return deny(405);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json'||req.headers.has('content-encoding'))return deny(415);
  const ip=ipValue(req.headers.get('CF-Connecting-IP'));
  const secret=env.REVIEW_GATEWAY_KEY;
  if(!ip||!secret||!/^[a-f0-9]{64}$/.test(secret))return deny(503);
  if(!req.body)return deny(400);
  try{
    const reader=req.body.getReader(), bytes=new Uint8Array(16384);
    let size=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(size+value.length>bytes.length){void reader.cancel();return deny(413)}
      bytes.set(value,size);size+=value.length;
    }
    const body=bytes.slice(0,size);
    const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
    const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    const sign=async s=>hex(await crypto.subtle.sign('HMAC',key,enc.encode(s)));
    const client=await sign('client-v1|'+ip), nonce=crypto.randomUUID(), ts=String(Date.now());
    const digest=hex(await crypto.subtle.digest('SHA-256',body));
    const sig=await sign(['v1','POST',endpoint,site,ts,nonce,client,digest].join('|'));
    const r=await fetch(endpoint,{method:'POST',redirect:'error',body,
      headers:{'Content-Type':'application/json',Origin:site,'X-ZL-Time':ts,'X-ZL-Nonce':nonce,'X-ZL-Client':client,'X-ZL-Sig':sig}});
    if(r.status!==201)return deny([400,403,413,415,429].includes(r.status)?r.status:503);
    const receipt=await r.json();
    if(receipt.saved!==true||typeof receipt.request_id!=='string')return deny(503);
    return Response.json({saved:true,request_id:receipt.request_id},{status:201,headers});
  }catch{return deny(503)}
}};

// AKHIR DEC-REV-003 PRODUCTION
