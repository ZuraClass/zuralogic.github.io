export const version = 'hc-1.0.0';
export const families = ['DEV','RED','SYS','AUT','PROD'];
export const weights = {pain:35, objective:30, maturity:20, readiness:10, urgency:5};
export const limits = {primary:70, alternative:60, gap:15, ambiguous:5, minimum:65};
export const matrix = {
  invisible: [2, 1, 1, 0, 0],
  slow_site: [0, 2, 0, 0, 0],
  fragmented: [0, 0, 2, 1, 1],
  repetitive: [0, 0, 1, 2, 1],
  cashier: [0, 0, 1, 0, 2],
  store: [0, 0, 1, 0, 2],
  presence: [2, 1, 0, 0, 0],
  improve: [1, 2, 0, 0, 0],
  integrate: [0, 0, 2, 1, 0],
  save_time: [0, 0, 1, 2, 1],
  ready: [0, 0, 0, 0, 2],
  offline: [2, 0, 1, 1, 1],
  existing_site: [1, 2, 1, 1, 1],
  spreadsheets: [1, 0, 2, 2, 2],
  connected: [1, 1, 1, 2, 0],
  explore: [1, 1, 1, 1, 1],
  ready_made: [0, 0, 0, 1, 2],
  custom: [2, 2, 2, 2, 0],
  now: [0, 0, 0, 1, 2],
  planned: [1, 1, 1, 1, 1],
};
export const options = {
  pain:['invisible','slow_site','fragmented','repetitive','cashier','store','other','unsure'],
  objective:['presence','improve','integrate','save_time','ready','outside','unsure'],
  maturity:['offline','existing_site','spreadsheets','connected','unsure'],
  readiness:['explore','ready_made','custom','limited','unsure'],
  urgency:['now','planned','unsure'],
  topic:['web','product','billing','technical'],
  learning:['video','reading']
};
export const journeys = {
  grow:['objective','pain','maturity','readiness','urgency'],
  solution:['pain','objective','maturity','readiness','urgency'],
  products:[], support:['topic'], learn:['learning'], talk:[]
};
export const routes = {
  DEV:'/services/website-development/', studio:'/services/website-development/#website-studio',
  RED:'/services/website-redesign/', SYS:'/services/business-systems/', AUT:'/services/automation/',
  PROD:'/products/', products:'/products/', video:'/#channel', reading:'/insights/'
};
