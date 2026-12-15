import { randomBytes } from 'node:crypto';

const key = 'wsai_' + randomBytes(48).toString('base64url');
console.log('WorldServa AI private model key (copy it now; it will not be shown again):');
console.log(key);
console.log('\nAdd this exact value as WORLDSERVA_AI_MODEL_API_KEY in the computer hosting the model and in the WorldServa Render service.');
console.log('Never put this key in browser JavaScript, HTML, GitHub, or a public chat.');
