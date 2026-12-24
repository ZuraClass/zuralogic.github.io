import { defaults, required } from './registry.js';

const byObjective = {
  credibility:'company_profile', lead_generation:'landing_page', product_showcase:'product_catalog',
  online_sales:'ecommerce', reservation:'booking', education:'content', personal_brand:'portfolio',
  undecided:'company_profile'
};
// Only direct matches to Marketing's industry content examples. Suggestions are optional.
const byIndustry = {
  corporate:['pages.services','pages.about'], fnb:['pages.gallery','selected.booking_form'],
  hospitality:['pages.booking','selected.booking_form'], retail:['pages.products','sections.featured_offer'],
  property:['sections.contact_form'], health:['pages.services','selected.calendar'],
  education:['sections.contact_form'], manufacturing:['pages.products'],
  creative:['pages.portfolio','pages.services'], logistics:['pages.services','selected.quotation'], other:[]
};
const byType = {
  ecommerce:['selected.cart','selected.checkout'], booking:['selected.booking_form'],
  product_catalog:['selected.product_catalog'], content:['selected.blog']
};
export function suggestedType(state) {
  return byObjective[state.business.primaryObjective] || '';
}
export function effectiveType(state) {
  return state.structure.type === 'undecided' ? suggestedType(state) : state.structure.type;
}
export function suggestions(state) {
  const type = effectiveType(state);
  const [pages,sections] = defaults[type] || [[],[]];
  const reasons = {};
  for (const key of byIndustry[state.business.industry] || []) {
    if (type !== 'landing_page' || !key.startsWith('pages.')) reasons[key] = 'industry';
  }
  const keys = [...pages.map(p=>'pages.'+p), ...sections.map(s=>'sections.'+s), ...byType[type] || []];
  for (const key of keys) reasons[key] = 'type';
  for (const [key,source] of Object.entries(state.provenance.sources)) {
    if (source === 'user_removed') delete reasons[key];
  }
  return reasons;
}

export function preset(state, type, field) {
  const index = field === 'pages' ? 0 : 1;
  const recommended = defaults[type]?.[index] || [];
  return [...required[field], ...recommended.filter(id =>
    state.provenance.sources[field+'.'+id] !== 'user_removed')];
}
