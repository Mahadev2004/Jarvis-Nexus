const boot=location.hash.slice(1).split('&'),link=new URLSearchParams(boot.filter(x=>x.startsWith('bridge=')).join('&')).get('bridge');
let zoom=1,bridgeLive=false,cursor='',lastGesture='',lastCmd=0;
function scaleBy(f){zoom=Math.max(.55,Math.min(2.6,zoom*f));render()}
c.addEventListener('wheel',e=>{if(mode==='board'||site==='Nexus')return;e.preventDefault();scaleBy(Math.exp(-e.deltaY*.001))},{passive:false});
const ranges={separation:'spread','star mass':'mass',mass:'mass',speed:'speed',gravity:'gravity',length:'length',angle:'amp',tilt:'tilt',twist:'twist',amplitude:'amp',frequency:'freq','source a':'f','source b':'b',rate:'rate','heart rate':'rate','learning rate':'rate',force:'P',span:'L',modulus:'E','stroke width':'pen',inclination:'tilt',elevation:'tilt',harmonic:'harmonic',throat:'throat',energy:'energy',rho:'rho'};
function action(raw){
 let cmd=raw.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/^(?:hey )?(?:jarvis|sakha)[, ]+/,'').replace(/^(?:please )?(?:lab |simulation )?/,'').replace(/ (the )?simulation$/,'').replace(/ (solar masses|degrees|hertz|metres|meters)$/,'');
 const keys=Object.keys(modes),next=n=>openMode(keys[(keys.indexOf(mode)+n+keys.length)%keys.length]);
 let match=cmd.match(/^(?:(?:set|change) )?([a-z ]+?) (?:to )?(\d+(?:\.\d+)?)$/);
 if(match&&Object.hasOwn(ranges,match[1])){
  let input=$(ranges[match[1]]);
  if(!input||input.type!=='range')return note('This view has no '+match[1]+' control.');
  if(+match[2]<+input.min||+match[2]>+input.max)return note('Choose '+input.min+' to '+input.max+'.');
  input.value=match[2];input.oninput();return note(match[1]+' → '+input.value)
 }
 let gate=cmd.replace(/^apply /,'').replace(/ gate$/,'').toUpperCase();
 if(mode==='quantum'&&/^(H|X|Y|Z|S|T|MEASURE)$/.test(gate))Array.from($('panel').querySelectorAll('button')).find(el=>el.textContent.toUpperCase()===gate).click();
 else if(['pause','resume','play'].includes(cmd)&&!$('pause').hidden)pause(cmd==='pause');
 else if(cmd==='reset'||cmd==='restart')openMode(mode);
 else if(cmd==='next'||cmd==='previous')next(cmd==='next'?1:-1);
 else if(/^zoom (in|out)$/.test(cmd))scaleBy(cmd==='zoom in'?1.18:.85);
 else if(/^rotate (left|right)$/.test(cmd)){angle+=cmd.endsWith('left')?-.4:.4;render()}
 else if(/^save (run|snapshot)$/.test(cmd)&&!$('save').hidden)return $('save').click();
 else if(/^train( network)?$/.test(cmd)&&$('train'))$('train').click();
 else if(cmd==='undo'&&$('undo'))$('undo').click();
 else if($('mol')&&/^show (water|methane|ammonia|carbon dioxide)$/.test(cmd)){$('mol').value=cmd[5].toUpperCase()+cmd.slice(6);$('mol').onchange({target:$('mol')})}
 else{
  let name=cmd.replace(/^(open|show) (the )?/,'').replace(/ lab$/,'');
  let id=keys.find(k=>[k,...modes[k]].some(x=>x.toLowerCase()===name));
  if(!id)return note('Command unavailable here. Open Controls for examples.');
  openMode(id)
 }
 note('✓ '+cmd)
}
$('commandForm').onsubmit=e=>{e.preventDefault();action($('command').value);$('command').value=''};
let mic=null;
$('voice').onclick=()=>{
 if(mic){mic.stop();return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR)return note('Browser speech is unavailable. Use JARVIS or the command box.');
 let rec=mic=new SR();rec.lang='en-IN';rec.onresult=e=>action(e.results[0][0].transcript);
 rec.onerror=()=>note('Speech unavailable. Use JARVIS or type a command.');
 rec.onend=()=>{mic=null;$('voice').textContent='Speak'};
 try{rec.start();$('voice').textContent='Listening…'}catch{rec.onend()}
};
const [port,secret]=(link||'').split('.');
async function desktop(path,data={}){
 const res=await fetch('http://127.0.0.1:'+port+'/'+path,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(14000)});
 if(!res.ok)throw Error('Desktop link expired');
 return res.json()
}
async function listen(){
 if(!/^\d{4,5}\.([a-zA-Z0-9_-]{43})$/.test(link||''))return;
 try{
  await desktop('focus');bridgeLive=true;$('linkState').textContent='● JARVIS connected';
  while(bridgeLive){
   let {actions,runs}=await desktop('poll',{cursor});
   for(let cmd of actions)action(cmd);
   if(site==='Nexus'&&runs?.length){
    let fresh=runs.filter(row=>!records.some(r=>r.settings.key===JSON.stringify([row.site,row.mode,row.date])));
    for(let row of fresh)records.unshift({site,mode:'library',settings:{key:JSON.stringify([row.site,row.mode,row.date]),title:row.site+' · '+row.mode,tags:row.site+', '+row.mode,notes:row.result},result:row.result,date:row.date});
    cursor=runs.at(-1).date;if(fresh.length&&store()){render();note(fresh.length+' new readings from JARVIS.')}
   }
  }
 }catch{bridgeLive=false;$('linkState').textContent='Link offline · reopen via JARVIS'}
}
window.addEventListener('focus',()=>{if(bridgeLive)desktop('focus').catch(()=>{})});
function shareReading(row){
 if(bridgeLive&&site!=='Nexus')desktop('snapshot',{date:row.date,mode:row.mode,result:row.result}).catch(()=>note('Saved locally. Nexus sync unavailable.'))
}
$('help').onclick=()=>$('manual').showModal();
$('dismiss').onclick=()=>$('manual').close();
if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){
 navigator.serviceWorker?.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline').textContent='Offline shell ready'}).catch(()=>{$('offline').textContent='Online only'})
}
