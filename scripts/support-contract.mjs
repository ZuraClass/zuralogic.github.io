// Synthetic, single-process adapter only. No provider credentials or outbound calls.
import {randomUUID} from 'node:crypto';
export const origin='http://127.0.0.1:4354';
export const maxBytes=12288;
const fields=['version','key','locale','category','email','message','context','ack','challenge'];
const text=(s,n)=>typeof s==='string'&&s.length<=n&&s.trim()&&s.isWellFormed()&&
  !/[\x00-\x09\x0b-\x1f\x7f<>]/u.test(s);
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function valid(x){
  return x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>fields.includes(k))&&
    x.version===1&&x.ack===true&&typeof x.key==='string'&&uuid.test(x.key)&&
    ['id','en'].includes(x.locale)&&
    ['general','service','product','customer','technical','learning'].includes(x.category)&&
    text(x.email,254)&&/^[^@\s,;:]+@[^@\s,;:]+\.[^@\s,;:]+$/u.test(x.email)&&
    text(x.message,2000)&&(x.context===undefined||text(x.context,240));
}
export function adapter({mode,now=Date.now,available=()=>true}={}){
  const records=new Map(), tickets=new Map(), windows=new Map();
  const reply=(status,code,extra={})=>({status,body:{version:1,simulation:true,code,...extra}});
  function purge(time=now()){
    for(const map of [tickets,records,windows])
      for(const [k,v] of map)if(v.until<=time)map.delete(k);
  }
  function handle({path,method,source,type,raw}){
    if(mode!=='simulation')return reply(503,'disabled');
    if(method!=='POST')return reply(405,'method');
    if(source!==origin)return reply(403,'origin');
    if(type!=='application/json')return reply(415,'type');
    if(raw.length>maxBytes)return reply(413,'limit');
    const time=now();
    purge(time);
    // A single shared process bucket, never a forwarded address.
    function permit(k,max){
      const bucket=windows.get(k)||{count:0,until:time+60000};
      windows.set(k,bucket);
      return ++bucket.count<=max;
    }
    if(!permit('all',60))return reply(429,'rate');
    let x;
    try{x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}
    catch{return reply(400,'invalid')}
    if(path==='/challenge'){
      if(!x||Object.keys(x).length!==1||x.action!=='support')return reply(400,'invalid');
      const challenge=randomUUID();
      tickets.set(challenge,{until:time+120000});
      return reply(200,'challenge',{challenge});
    }
    if(path!=='/request')return reply(404,'path');
    if(!valid(x))return reply(422,'invalid');
    if(!available())return reply(503,'unavailable');
    if(typeof x.challenge!=='string'||!tickets.delete(x.challenge))return reply(403,'challenge');
    if(!permit('requests',5))return reply(429,'rate');
    // Fixed field order. No spreadsheet, HTML or mail interpretation.
    const data=JSON.stringify([x.version,x.locale,x.category,x.email,x.message,x.context,x.ack]);
    const prior=records.get(x.key);
    if(prior)return prior.data===data?reply(200,'duplicate',prior.receipt):reply(409,'conflict');
    const receipt={id:randomUUID(),key:x.key,received:new Date(time).toISOString(),notification:'disabled'};
    records.set(x.key,{data,receipt,until:time+900000});
    return reply(201,'accepted',receipt);
  }
  return {handle,purge,count:()=>records.size};
}
