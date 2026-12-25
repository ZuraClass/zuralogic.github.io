// AWAL DEC-REV-003 PRODUCTION
const services = new Set(['website-development','website-redesign','custom-business-system','business-automation','digital-product','zuraclass','other']);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fields = ['customer_name','company_name','service_type','rating','review_text','language','publication_consent','request_id','token','website'];

function validate(data: Record<string, any>) {
  if (!data || typeof data!=='object' || Array.isArray(data)) return null;
  data={company_name:'',publication_consent:false,...data};
  if (Object.keys(data).some(k=>!fields.includes(k)) || data.website !== '' ||
      typeof data.request_id !== 'string' || !uuid.test(data.request_id) ||
      typeof data.token !== 'string' || !data.token || data.token.length>2048 ||
      !services.has(data.service_type) || !['en','id'].includes(data.language) ||
      !Number.isInteger(data.rating) || data.rating<1 || data.rating>5 ||
      typeof data.publication_consent !== 'boolean') return null;
  const {request_id,token,website,...payload}=data;
  for (const [key,max] of Object.entries({customer_name:100,company_name:120,review_text:1000})) {
    const s=payload[key];
    if (typeof s!=='string' || [...s].length>max || (key!=='company_name' && !s.trim()) ||
        /\p{Cc}/u.test(key==='review_text'?s.replace(/[\r\n\t]/g,''):s)) return null;
  }
  payload.customer_name=payload.customer_name.trim();
  payload.company_name=payload.company_name.trim() || null;
  return {request_id,payload};
}

export async function submit(req: Request,env: (key:string)=>string|undefined,send=fetch) {
  const origin=env('REVIEW_ORIGIN');
  if (origin!=='https://zuralogic.com' || env('SUPABASE_URL')?.replace(/\/$/,'')!=='https://unrcmdqzchicznoktbjl.supabase.co') return new Response(null,{status:503});
  if (!origin || req.headers.get('origin')!==origin) return new Response(null,{status:403});
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type',
    'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Vary':'Origin'};
  const reply=(status:number,body={})=>Response.json(body,{status,headers});
  if (req.method==='OPTIONS') return new Response(null,{headers});
  if (req.method!=='POST') return reply(405);
  if (req.headers.get('content-type')?.split(';')[0]!=='application/json') return reply(415);
  const shared=env('REVIEW_GATEWAY_KEY');
  if(!shared||!/^[a-f0-9]{64}$/.test(shared))return reply(503);
  const ts=req.headers.get('x-zl-time')||'', nonce=req.headers.get('x-zl-nonce')||'';
  const client=req.headers.get('x-zl-client')||'', sig=req.headers.get('x-zl-sig')||'';
  if(!/^[0-9]{13}$/.test(ts)||Math.abs(Date.now()-Number(ts))>30000||!uuid.test(nonce)||
     !/^[a-f0-9]{64}$/.test(client)||!/^[a-f0-9]{64}$/.test(sig))return reply(403);
  let data;
  try {
    let length=0; const bytes=new Uint8Array(16384);
    const decoder=new TextDecoder('utf-8',{fatal:true});
    for await (const chunk of req.body!) {
      if ((length+=chunk.length)>16384) return reply(413);
      bytes.set(chunk,length-chunk.length);
    }
    const body=bytes.slice(0,length),enc=new TextEncoder();
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),b=>b.toString(16).padStart(2,'0')).join('');
    const endpoint='https://unrcmdqzchicznoktbjl.supabase.co/functions/v1/submit-review';
    const message=['v1','POST',endpoint,origin,ts,nonce,client,digest].join('|');
    const key=await crypto.subtle.importKey('raw',enc.encode(shared),{name:'HMAC',hash:'SHA-256'},false,['verify']);
    const signature=Uint8Array.from(sig.match(/../g)!,v=>parseInt(v,16));
    if(!await crypto.subtle.verify('HMAC',key,signature,enc.encode(message))||Math.abs(Date.now()-Number(ts))>30000)return reply(403);
    data=JSON.parse(decoder.decode(body));
  } catch { return reply(400); }
  const args=validate(data);
  if (!args) return reply(400);
  try {
    const key=env('SUPABASE_SERVICE_ROLE_KEY'), secret=env('TURNSTILE_SECRET'), salt=env('REVIEW_RATE_SALT');
    if (!key || !secret || !salt) return reply(503);
    async function rpc(name:string,params:unknown) {
      const response=await send(env('SUPABASE_URL')+'/rest/v1/rpc/'+name,{
        method:'POST',headers:{apikey:key!,Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify(params),signal:AbortSignal.timeout(6000)});
      if (!response.ok) throw Error();
      return response.json();
    }
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+client));
    const client_hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    const gate=await rpc('review_gateway_limit',{client_hash,nonce_id:nonce});
    if(gate===403||gate===429)return reply(gate);
    if(gate!==200)return reply(503);
    const result=await send('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',body:new URLSearchParams({secret,response:data.token}),signal:AbortSignal.timeout(6000)});
    if (!result.ok) return reply(503);
    const check=await result.json();
    if (check.success!==true || check.hostname!==new URL(origin).hostname || check.action!=='review') return reply(403);
    const id=await rpc('review_submit',args);
    return typeof id==='string' && uuid.test(id) ? reply(201,{saved:true,request_id:args.request_id}) : reply(503);
  } catch { return reply(503); }
}

Deno.serve(req => submit(req, Deno.env.get));
// AKHIR DEC-REV-003 PRODUCTION
