import { submit } from './submit.js';
Deno.serve(req => submit(req, Deno.env.get));
