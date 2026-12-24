import {project,publishableKey} from './config.js';
export const ready=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(project) && /^sb_publishable_[\w-]+$/.test(publishableKey);
export const services={
  'website-development':['Pembuatan website','Website Development'],
  'website-redesign':['Desain ulang website','Website Redesign'],
  'custom-business-system':['Sistem bisnis kustom','Custom Business System'],
  'business-automation':['Otomasi bisnis','Business Automation'],
  'digital-product':['Produk digital','Digital Product'],
  zuraclass:['ZuraClass','ZuraClass'],other:['Lainnya','Other']
};
export const en=document.documentElement.lang==='en';
export const serviceName=id=>services[id][Number(en)];
export function options(select) {
  for (const id of Object.keys(services)) select.add(new Option(serviceName(id),id));
}
export async function api(path,data,token) {
  if (!ready) throw Error();
  const headers={'Content-Type':'application/json',apikey:publishableKey};
  if (token) headers.Authorization='Bearer '+token;
  const r=await fetch(project+path,{method:'POST',headers,body:JSON.stringify(data),
    cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
