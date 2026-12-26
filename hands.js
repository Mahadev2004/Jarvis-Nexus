let worker,stream,busy=false,gestureStarted=0,origin=null,held='',ptr=null,cameraGeneration=0;
const video=document.createElement('video');video.playsInline=true;video.muted=true;
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
function gesture(hands,now){
 const m=hands[0];
 if(!m){origin=null;held='';drag=null;return}
 const size=distance(m[0],m[9]);if(size<.03)return;
 let x=1-m[8].x,y=m[8].y;
 let pinch=distance(m[4],m[8])<size*.42;
 if(hands[1]&&pinch&&distance(hands[1][4],hands[1][8])<distance(hands[1][0],hands[1][9])*.42){
  let span=distance(m[8],hands[1][8]);
  if(origin?.span>.08)scaleBy(Math.max(.92,Math.min(1.08,span/origin.span)));
  origin={span};held='';return
 }
 if(pinch){
  held='';
  if(mode==='board'){
   if(!origin?.stroke){drag={ink:$('ink').value,width:settings.pen,points:[]};settings.lines.push(drag)}
   if(drag){drag.points.push([x,y]);render()}origin={stroke:true};return
  }
  if(site==='Nexus'||mode==='universe'){
   if(!origin?.tap)selectPoint(x*w,y*h);
   origin={tap:true};return
  }
  if(origin?.x!==undefined){
   angle+=(x-origin.x)*4;
   let input=$('panel').querySelector('input[type=range]');
   if(input&&Math.abs(y-origin.y)>.015){
    input.value=+input.value+(origin.y-y)*(input.max-input.min);input.oninput()
   }else render()
  }
  origin={x,y};return
 }
 origin=null;
 const extended=[8,12,16,20].map(i=>distance(m[0],m[i])>distance(m[0],m[i-2])*1.14);
 let pose=extended.every(Boolean)?'resume':extended.every(v=>!v)?'pause':extended.join()==='true,true,false,false'?'next':'';
 if(pose!==held){held=pose;gestureStarted=now}
 if(pose&&now-gestureStarted>650&&now-lastCmd>950){action(pose);lastCmd=now;gestureStarted=Infinity}
}
function selectPoint(x,y){if(mode==='universe')pickWorld(x,y);else c.onpointerdown?.({offsetX:x,offsetY:y})}
function stopHands(msg){
 cameraGeneration++;worker?.terminate();worker=null;stream?.getTracks().forEach(track=>track.stop());stream=null;video.srcObject=null;
 $('hands').textContent='Hands';$('hands').classList.remove('active');$('pointer').hidden=true;busy=false;origin=null;held='';note(msg)
}
$('hands').onclick=async()=>{
 if(worker||stream||$('hands').textContent!=='Hands')return stopHands('Camera off');
 let gen=++cameraGeneration;
 $('hands').textContent='Starting…';
 try{
  const media=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:480},height:{ideal:360},frameRate:{ideal:15}},audio:false});
  if(gen!==cameraGeneration){media.getTracks().forEach(t=>t.stop());return}
  stream=media;video.srcObject=media;await video.play();if(gen!==cameraGeneration)return;
  const task=worker=new Worker('/tracker.js');
  let last=0;
  async function tick(now){
   if(task!==worker)return;
   if(!busy&&now-last>83&&video.readyState>=2){
    last=now;busy=true;
    try{let frame=await createImageBitmap(video);if(task===worker)task.postMessage({frame,now},[frame]);else frame.close()}catch{busy=false}
   }
   requestAnimationFrame(tick)
  }
  task.onerror=()=>stopHands('Tracking unavailable. Check your connection and retry.');
  task.onmessage=({data})=>{
   if(data.error)return stopHands('Tracking failed. Connect to the internet for initial setup.');
   if(data.ready){$('hands').textContent='Hands on';$('hands').classList.add('active');note('Pinch to adjust · fist pauses · palm resumes · two fingers advance');requestAnimationFrame(tick);return}
   busy=false;let marker=$('pointer'),p=data.hands[0]?.[8];marker.hidden=!p;if(p){marker.style.left=(1-p.x)*100+'%';marker.style.top=p.y*100+'%'}
   gesture(data.hands,performance.now())
  }
 }catch{if(gen===cameraGeneration)stopHands('Camera unavailable. Allow access in browser settings.')}
};
function stopInputs(){if(worker||stream||$('hands').textContent!=='Hands')stopHands('Camera off');mic?.abort()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopInputs()});window.addEventListener('pagehide',stopInputs);
