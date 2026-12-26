const modes={library:['Research notebook','Notes'],papers:['Paper discovery','Papers'],graph:['Knowledge graph','Connections'],imports:['Lab archive','Import']};
const tags=s=>(s.tags||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean).slice(0,16);
function setup(){
pause(true);$('pause').hidden=true;
if(mode==='papers'){
panel('Crossref search','Only your submitted search terms are sent to Crossref. Select a result to start a source note.','<form id="search"><input id="q" aria-label="Paper search" required maxlength="150" placeholder="Search by title or topic"><button>Search papers</button></form><div id="results"></div>','02   /   SOURCES');
$('search').onsubmit=async e=>{e.preventDefault();let results=$('results');results.textContent='Searching…';let q=$('q').value.trim();
try{
let res=await fetch('https://api.crossref.org/works?rows=5&query='+encodeURIComponent(q),{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error();
let items=(await res.json()).message.items;results.textContent=items.length?'':'No papers found.';
for(let r of items){let title=r.title?.[0]||r.DOI,author=(r.author||[]).slice(0,4).map(a=>a.family||a.name).join(', '),year=r.issued?.['date-parts']?.[0]?.[0]||'',source='https://doi.org/'+r.DOI;
let btn=document.createElement('button');btn.textContent=title+' · '+year;btn.onclick=()=>openMode('library',{title,notes:author+' ('+year+')\n'+source,tags:q});results.append(btn)}
}catch{results.textContent='Search unavailable. You can still add a source manually.'}
let link=document.createElement('a');link.href='https://search.crossref.org/?q='+encodeURIComponent(q);link.target='_blank';link.rel='noopener noreferrer';link.className='link';link.textContent='Open Crossref ↗';results.append(link)}
}else if(mode==='imports'){
panel('Import snapshots','Choose a JSON export from Cosmos, Genesis or Forge. Each reading becomes a local note. Duplicate records are skipped.','<input id="file" type="file" accept=".json" aria-label="Lab JSON file">','04   /   LOCAL IMPORT');
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;try{
if(file.size>2000000)throw Error();let rows=JSON.parse(await file.text());if(!Array.isArray(rows)||rows.length>500)throw Error();
let seen=new Set(records.map(r=>r.settings.key)),added=[];
for(let row of rows){
if(!['Cosmos','Genesis','Forge'].includes(row?.site)||typeof row.result!=='string'||typeof row.mode!=='string'||typeof row.date!=='string'||!Number.isFinite(Date.parse(row.date)))throw Error();
let key=JSON.stringify([row.site,row.mode,row.date]);if(seen.has(key))continue;
seen.add(key);
added.push({site,mode:'library',settings:{key,title:row.site+' · '+row.mode,tags:row.site+', '+row.mode,notes:row.result+'\n'+JSON.stringify(row.settings).slice(0,1500)},date:row.date,result:row.result})}
records.unshift(...added);if(store())note(added.length+' snapshots imported. Open Notebook to read them.');render()
}catch{note('Select a valid lab export under 2 MB with up to 500 entries.')}}}
else if(mode==='graph'){
panel('Shared tags','Notes that share a tag are connected. Click a note to reopen it. The graph shows your 24 latest matching notes.','<input id="filter" placeholder="Filter by title, text or tag" aria-label="Filter notes">','03   /   CONNECTIONS');$('filter').oninput=render
}else{
panel('Capture an idea','Make a source note or record a hypothesis. Add shared tags to connect it to other notes.','<input id="title" placeholder="Note title" aria-label="Note title" maxlength="180"><textarea id="notes" rows="4" placeholder="Observations, citations or questions…" aria-label="Note text"></textarea><input id="tags" placeholder="Tags, separated by commas" aria-label="Tags">','01   /   KNOWLEDGE MAP');
for(let k of ['title','notes','tags']){$(k).value=settings[k]||'';$(k).oninput=()=>{settings[k]=$(k).value;render()}}
}
$('save').textContent='Save note';$('save').hidden=mode!=='library';$('save').onclick=()=>{if(!settings.title?.trim())return note('Give the note a title first.');save();render()}
}
function model(x,y,r){
let filter=$('filter')?.value.toLowerCase()||'',list=records.filter(v=>v.settings.title&&[v.settings.title,v.settings.notes,v.settings.tags].join(' ').toLowerCase().includes(filter)).slice(0,24);
let demo=!list.length&&!filter&&!records.length&&!settings.title;
if(demo)list=['Orbital motion','Gravity','Pendulum','Harmonics','Wave model','Photons'].map((title,i)=>({settings:{title,tags:['space, motion','space, forces','forces, motion','motion, waves','waves, light','light, space'][i]}}));
if(mode==='library'&&settings.title)list.unshift({settings});
glow(x,y,r*1.65,'#31529655');let points=list.map((v,i)=>{let p=i*tau/list.length-.52;return [x+.81*r*cos(p),y+.81*r*sin(p)]});
for(let i=0;i<list.length;i++)for(let j=0;j<i;j++)if(tags(list[i].settings).some(k=>tags(list[j].settings).includes(k)))drawLine([points[i],points[j]],'#accbff7d',1.6);
points.forEach(([X,Y],i)=>{let col=i%2?'#c5a6ff':a;dot(X,Y,9,col,20);txt(list[i].settings.title.slice(0,w<480?10:18),Math.max(60,Math.min(w-60,X)),Y+27,'#e3eaff',11)});
dot(x,y,33,'#101722');txt(demo?'DEMO':String(list.length),x,y+4,a,16);
if(!list.length)txt('No matching notes',x,y+50);
report(demo?'Example graph · save your first note':records.length+' saved notes');
c.onpointerdown=e=>{let i=points.findIndex(([X,Y])=>Math.hypot(X-e.offsetX,Y-e.offsetY)<23);if(i>=0)openMode('library',structuredClone(list[i].settings))}
}
