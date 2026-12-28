// Run from repo root with SUPPORT_MODE=simulation. Serve only the preview and its static assets.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {origin,maxBytes,adapter} from './support-contract.mjs';
if(process.env.SUPPORT_MODE!=='simulation')throw Error('Local simulation disabled');
const lab=adapter({mode:process.env.SUPPORT_MODE});
setInterval(lab.purge,30000).unref();
const types={js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2',png:'image/png',webp:'image/webp',ico:'image/x-icon',jpg:'image/jpeg'};
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'");
  const fail=status=>{res.writeHead(status);res.end()};
  if(req.headers.host!==new URL(origin).host)return fail(403);
  try{
    const path=new URL(req.url,origin).pathname;
    if(['/challenge','/request'].includes(req.url)){
      const chunks=[];
      let size=0;
      for await(const part of req){
        size+=part.length;
        if(size>maxBytes)return fail(413);
        chunks.push(part);
      }
      const {status,body}=lab.handle({method:req.method,path,source:req.headers.origin,
        type:req.headers['content-type'],raw:Buffer.concat(chunks)});
      res.writeHead(status,{'Content-Type':'application/json'});
      return res.end(JSON.stringify(body));
    }
    if(req.method!=='GET')return fail(405);
    if(['/gethelp/','/en/gethelp/'].includes(path)){
      const html=await readFile('.'+path+'index.html','utf8');
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(html.replace('</body>','<script type="module" src="/scripts/support-client.mjs"></script></body>'));
    }
    const type=['/contents/imgheader.png','/contents/favicon.png'].includes(path)?'image/png':path==='/scripts/support-client.mjs'?'text/javascript':
      /^\/assets\/[\w./-]+$/.test(path)&&types[path.split('.').pop()];
    if(!type||typeof type!=='string')return fail(404);
    res.setHeader('Content-Type',type);
    res.end(await readFile('.'+path));
  }catch{fail(404)}
}).listen(4354,'127.0.0.1');
