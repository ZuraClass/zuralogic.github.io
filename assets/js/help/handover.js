import {personalized} from '../website-studio/whatsapp.js';
import {families} from './config.js';
import {outcomes} from './copy.js';

export const purposes={
  grow:['Saya ingin membahas cara mengembangkan bisnis saya.','I’d like to discuss growing my business.'],
  solution:['Saya ingin mencari solusi teknologi untuk bisnis saya.','I’d like help finding a technology solution for my business.'],
  products:['Saya ingin bertanya tentang produk digital.','I have a question about digital products.'],
  support:['Saya membutuhkan bantuan untuk produk atau layanan yang saya gunakan.','I need help with a product or service I use.'],
  learn:['Saya ingin bertanya tentang materi belajar di ZuraClass.','I’d like to ask about learning resources at ZuraClass.'],
  talk:['Saya ingin berdiskusi dengan tim Anda.','I’d like to speak with your team.']
};

export function message(intent,kind,english,include){
  const i=Number(english);
  const purpose=Object.hasOwn(purposes,intent)?purposes[intent]:purposes.talk;
  const greeting=english?'Hello Zuralogic! ':'Halo Zuralogic! ';
  const context=include && families.includes(kind)
    ? (english?' Suggested solution: ':' Saran solusi: ')+outcomes[kind][i]:'';
  return greeting+purpose[i]+context;
}

export function handover(panel,intent,kind,english,node){
  const check=node('input');
  check.type='checkbox';
  check.autocomplete='off';
  check.checked=false;
  const label=node('label');
  label.append(check,node('span',english?'Include the suggested solution':'Sertakan saran solusi'));
  const preview=node('p');
  preview.setAttribute('role','status');
  const link=node('a',english?'Continue to WhatsApp':'Lanjut ke WhatsApp');
  link.rel='noopener noreferrer';
  function refresh(){
    const text=message(intent,kind,english,check.checked);
    const url=personalized(text);
    if(!url)throw Error('Invalid message');
    preview.textContent=text;
    link.href=url;
  }
  refresh();
  check.addEventListener('change',refresh);
  if(families.includes(kind))panel.append(label);
  panel.append(preview,node('small',english?
    'Continue to copy this text to WhatsApp. You can edit it there. Only you can send it.':
    'Lanjutkan untuk menyalin teks ini ke WhatsApp. Anda bisa mengeditnya di sana sebelum mengirimnya sendiri.'),link);
}
