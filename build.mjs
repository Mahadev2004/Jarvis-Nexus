import {readFileSync as read,writeFileSync as write} from 'node:fs';
const html=read('template.html','utf8').replace('@module',()=>read('model.js','utf8'));
write('worker.mjs','const html='+JSON.stringify(html)+';\n'+read('serve.mjs','utf8'));
