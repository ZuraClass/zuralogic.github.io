// No transport or consent policy. Only an explicitly supplied, approved sink can receive events.
const contract={
  view:[], start:[], step_view:['step_id','step_number'], step_complete:['step_id','step_number'],
  type_select:['website_type'], preview_view:[], device_select:['device_mode'],
  complete:['page_count','feature_count'], brief_copy:[], whatsapp_click:['cta_location'],
  reset:[], error:['error_code']
};
const ids={
  language:['id','en'],
  step_id:['business','structure','features','design','review'],
  website_type:['company_profile','landing_page','product_catalog','ecommerce','portfolio','content','booking','custom','undecided'],
  device_mode:['desktop','tablet','phone'],
  cta_location:['hero','intro','direct','brief'],
  error_code:['load','preview','invalid_step','invalid_brief','too_long','clipboard','popup']
};
function valid(key,value) {
  if (Object.hasOwn(ids,key)) return ids[key].includes(value);
  const bounds={step_number:[1,5],page_count:[1,19],feature_count:[0,28]};
  const [min,max]=bounds[key];
  return Number.isInteger(value) && value>=min && value<=max;
}
export function createAnalytics(settings={}) {
  return (name,language,fields={})=>{
    try {
      if (settings.enabled!==true || settings.consent()!==true || typeof settings.sink!=='function') return;
      if (typeof name!=='string' || !Object.hasOwn(contract,name) || !valid('language',language)) return;
      const keys=contract[name];
      if (Object.keys(fields).length!==keys.length) return;
      const payload={event:'website_studio_'+name,studio_version:'1.0',language};
      for (const key of keys) {
        if (!Object.hasOwn(fields,key)) return;
        const value=fields[key];
        if (!valid(key,value)) return;
        payload[key]=value;
      }
      if (payload.step_id && ids.step_id[payload.step_number-1]!==payload.step_id) return;
      Promise.resolve(settings.sink(Object.freeze(payload))).catch(()=>{});
    } catch { /* Measurement must never interrupt Studio. */ }
  };
}
