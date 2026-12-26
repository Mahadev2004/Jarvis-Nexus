import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
let html=read('template.html','utf8');
for(const [key,file] of Object.entries({module:'model',controls:'controls',hands:'hands'}))html=html.replace('@'+key,()=>read(file+'.js','utf8'));
const tracker=read('tracker.js','utf8'),service=read('sw.js','utf8'),serve=read('serve.mjs','utf8');
const version=createHash('sha256').update(html+tracker+service+serve).digest('hex').slice(0,12);
write('worker.mjs','const {html,tracker,sw}='+JSON.stringify({html,tracker,sw:service.replace('@version',version)})+';\n'+serve);
