// This entry point is injected exclusively by support-lab.mjs.
if(location.origin==='http://127.0.0.1:4354') setup();
function setup(){
  const locale=document.documentElement.lang;
  if(!['id','en'].includes(locale))return;
  const t=(a,b)=>locale==='id'?a:b;
  const panel=document.querySelector('#request-panel');
  const note=panel.querySelector('#availability');
  note.dataset.test='true';
  note.textContent=t('SIMULASI LOKAL · Hanya data rekaan. Jangan masukkan kredensial, identitas atau data keuangan. Tidak ada pesan yang dikirim ke tim.',
    'LOCAL SIMULATION · Synthetic data only. No credentials, IDs or financial details. Nothing is sent to the team.');
  const open=document.createElement('button');
  open.type='button';
  open.textContent=t('Coba formulir lokal','Try local form');
  panel.append(open);
  open.onclick=()=>{
    const fragment=panel.querySelector('template').content.cloneNode(true);
    const form=fragment.querySelector('form');
    const f=form.elements,fields=form.querySelector('fieldset'),status=form.querySelector('[role=status]');
    let last,key,pending=false;
    function announce(state,msg){
      form.dataset.state=state;
      status.textContent=msg;
      if(msg)status.focus();
    }
    f.include.onchange=()=>{
      f.context.disabled=!f.include.checked;
      f.context.parentNode.hidden=f.context.disabled;
      f.context.value=f.context.disabled?'':(document.querySelector('[data-journey]:not([hidden]) .hc-outcome h2')?.textContent.trim()||'').slice(0,240);
      if(!f.context.disabled)f.context.focus();
    };
    function clear(field){
      document.getElementById('problem-'+field.name)?.remove();
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
    form.oninput=e=>{
      clear(e.target);
      announce('editing','');
    };
    form.onsubmit=async event=>{
      event.preventDefault();
      if(pending||fields.disabled)return;
      announce('validating','');
      let first;
      for(const field of [f.category,f.email,f.message,f.context,f.ack]){
        clear(field);
        if(field.disabled)continue;
        let hint='';
        if(!field.checkValidity()||(field.required&&!field.value.trim()))
          hint=t('Lengkapi kolom ini.','Complete this field.');
        if(field===f.email&&(!field.validity.valid||!/^\S+@[^@\s]+\.[^@\s]+$/.test(field.value)))
          hint=t('Gunakan format nama@example.org.','Use the format name@example.org.');
        if(/[<>]/.test(field.value))hint=t('Gunakan teks tanpa tanda < atau >.','Use text without < or >.');
        if(!hint)continue;
        const problem=document.createElement('span');
        problem.id='problem-'+field.name;
        problem.className='hc-problem';
        problem.textContent=hint;
        field.parentNode.after(problem);
        field.setAttribute('aria-describedby',problem.id);
        field.setAttribute('aria-invalid','true');
        first??=field;
      }
      if(first){
        announce('invalid',t('Periksa kolom yang ditandai.','Review the marked fields.'));
        first.focus();
        return;
      }
      const payload={version:1,locale,category:f.category.value,email:f.email.value.trim(),message:f.message.value.trim(),ack:true};
      if(f.include.checked&&f.context.value.trim())payload.context=f.context.value.trim();
      const body=JSON.stringify(payload);
      if(body!==last){last=body;key=crypto.randomUUID()}
      pending=fields.disabled=true;
      announce('pending',t('Mengirim simulasi…','Submitting simulation…'));
      let attempted=false,accepted=false;
      const timeout=AbortSignal.timeout(8000);
      async function post(path,data){
        const res=await fetch(path,{method:'POST',mode:'same-origin',credentials:'omit',redirect:'error',
          headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:timeout});
        if(res.headers.get('content-type')?.split(';')[0]!=='application/json')throw Error();
        const x=await res.json();
        if(x.simulation!==true||x.version!==1)throw Error();
        return [res.status,x];
      }
      const rate=()=>announce('rate',t('Terlalu banyak percobaan. Coba lagi nanti.','Too many attempts. Try again later.'));
      try{
        const [code,ticket]=await post('/challenge',{action:'support'});
        if(code===429)return rate();
        if(code!==200||ticket.code!=='challenge'||!ticket.challenge)throw Error();
        attempted=true;
        const [http,x]=await post('/request',{...payload,key,challenge:ticket.challenge});
        if(http===429&&x.code==='rate')return rate();
        if(http===422&&x.code==='invalid')return announce('invalid',t('Periksa alamat email dan isi pesan.','Check your email and message.'));
        if(http===409&&x.code==='conflict')return announce('conflict',t('Data berbeda. Periksa sebelum melanjutkan.','Data conflict. Review before continuing.'));
        if((http===503&&['disabled','unavailable'].includes(x.code))||(http===403&&x.code==='challenge'))attempted=false;
        if(!((http===201&&x.code==='accepted')||(http===200&&x.code==='duplicate'))||
          x.key!==key||typeof x.id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(x.id)||
          typeof x.received!=='string'||new Date(x.received).toISOString()!==x.received||x.notification!=='disabled')throw Error();
        accepted=true;
        announce('accepted',t('Simulasi diterima di memori lokal. Tim tidak diberi tahu.','Simulation accepted in local memory. No team notification.'));
      }catch{
        if(attempted)announce('unknown',t('Penerimaan belum pasti. Coba lagi tanpa mengubah data untuk memakai kunci yang sama.',
          'Receipt unknown. Retry without edits to reuse the same key.'));
        else announce('unavailable',t('Simulasi tidak tersedia. Coba lagi nanti.','Simulation unavailable. Try again later.'));
      }finally{
        pending=false;
        fields.disabled=accepted;
      }
    };
    open.replaceWith(fragment);
    form.dataset.state='idle';
    f.category.focus();
  };
}
