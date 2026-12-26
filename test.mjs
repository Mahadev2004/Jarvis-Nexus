import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import worker from './worker.mjs';
const load=(path,method='GET')=>worker.fetch(new Request('https://example.org'+path,{method}));
test('app and workers compile',async()=>{
 const res=await load('/');
 assert.equal(res.status,200);
 const html=await res.text();
 new Script(html.split('<script>')[1].split('</script>')[0]);
 assert.ok(html.includes('id="hands"')&&html.includes('id="voice"'));
 for(const path of ['/sw.js','/tracker.js']){
  const script=await load(path);assert.equal(script.status,200);new Script(await script.text());
 }
});
test('no arbitrary fetch targets or command endpoint',async()=>{
 assert.equal((await load('/assets/untrusted.js')).status,404);
 assert.equal((await load('/command','POST')).status,405);
 assert.equal((await load('/','HEAD')).body,null)
});
