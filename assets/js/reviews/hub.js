import {protect} from './session.js';
protect(()=>history.replaceState(null,'','/admin/'));
