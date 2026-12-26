export default {
 async fetch(request){
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const path=new URL(request.url).pathname;
  if(path!=='/'&&path!=='/index.html')return new Response('Not found',{status:404});
  return new Response(request.method==='HEAD'?null:html,{headers:{
   'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache',
   'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; connect-src https://api.crossref.org; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
   'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
  }});
 }
};
