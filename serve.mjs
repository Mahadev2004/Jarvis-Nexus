const hashes={"vision_bundle.mjs": "a84921e02321e582484c1f8126d344b5f33b791fa09c640a52e20ee8632068f1", "wasm/vision_wasm_internal.js": "6522286aa32dd93eff17c3da002b0649516f87abfec7a80b5bfe5c9625caa5f8", "wasm/vision_wasm_internal.wasm": "0e101a010e262ef8e78f22e3c95b60a9705fd06962753c9acd6356d9fb56b7bd", "wasm/vision_wasm_nosimd_internal.js": "942654dbdcebce08ea039af23d18e58bebf23c8607d74023d2df7071c8a7b638", "wasm/vision_wasm_nosimd_internal.wasm": "c9b1b69bb87baf9e529254d8559dcbcf4c5a9c0eda84f56a12f17d675335ec9c", "hand_landmarker.task": "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1"};
export default {
 async fetch(request){
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const path=new URL(request.url).pathname,head=request.method==='HEAD';
  const headers={'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; img-src data: blob:; worker-src 'self'; connect-src 'self' https://api.crossref.org https://generativelanguage.googleapis.com http://127.0.0.1:*; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
  if(path==='/sw.js'||path==='/tracker.js')return new Response(head?null:path==='/sw.js'?sw:tracker,{headers:{...headers,'Content-Type':'application/javascript'}});
  if(path.startsWith('/assets/')){
   const key=path.slice(8);
   if(!Object.hasOwn(hashes,key))return new Response(null,{status:404});
   const models={'heart3d.glb':'heart-male/v1.2/assets/VH_M_Heart.glb','kidney.glb':'kidney-male-left/v1.2/assets/VH_M_Kidney_L.glb','lungs.glb':'lung-male/v1.2/assets/VH_M_Lung.glb'};
   const url=models[key]?'https://cdn.humanatlas.io/digital-objects/ref-organ/'+models[key]:key==='hand_landmarker.task'?'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task':'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/'+key;
   const r=await fetch(url,{cf:{cacheEverything:true,cacheTtl:86400}});
   if(!r.ok)return new Response(null,{status:502});
   const buffer=await r.arrayBuffer(),digest=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
   if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==hashes[key])return new Response(null,{status:502});
   return new Response(head?null:buffer,{headers:{...headers,'Content-Type':key.endsWith('js')?'application/javascript':key.endsWith('wasm')?'application/wasm':'application/octet-stream','Cache-Control':'public, max-age=86400'}})
  }
  if(path!=='/'&&path!=='/index.html')return new Response('Not found',{status:404});
  return new Response(head?null:html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 }
};
