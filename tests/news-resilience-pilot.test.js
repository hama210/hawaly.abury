import test from 'node:test';
import assert from 'node:assert/strict';
import { FEEDS, fetchFeeds, onRequest } from '../functions/api/news.js';

const names = ['Reuters Markets', 'Reuters Forex', 'AP Middle East Conflict'];
const feeds = names.map((source,i)=>({source,url:'https://news.google.com/pilot-'+i,category:'markets',tier:'major'}));
function memoryCache(){
  const entries = new Map();
  return {
    async match(key){
      const entry = entries.get(key.url);
      if (entry && Date.now() < entry.until) return entry.response.clone();
    },
    async put(key,response){
      const ttl = Number(response.headers.get('Cache-Control').split('=')[1]);
      entries.set(key.url,{response:response.clone(),until:Date.now()+ttl*1000});
    }
  };
}
test('three-source pilot reduces retries, preserves bounded snapshots, and clears stale headlines after a quiet success', async t=>{
  t.mock.method(Date,'now',()=>now);
  let now = 1_800_000_000_000;
  let calls = 0, behavior = 'ok';
  t.mock.method(globalThis,'fetch',async url=>{
    calls++;
    if(behavior==='limit') return new Response('',{status:429,headers:{'Retry-After':'2400'}});
    if(behavior==='timeout') throw Error('feed timeout');
    if(behavior==='unavailable') return new Response('',{status:503});
    const i = String(url).split('-').at(-1);
    const story = behavior==='quiet' ? 'Cooking with carrots' : ['Federal Reserve inflation lifts dollar','Euro falls as dollar rises','Gold and oil prices rise'][i];
    return new Response('<rss><channel><item><title>'+story+'</title><link>https://example.org/news/'+i+'</link><pubDate>'+new Date(now-60000).toUTCString()+'</pubDate></item></channel></rss>');
  });
  const pilot = {cache:memoryCache(),origin:'https://example.org'};
  const start = now;
  const seeded = await fetchFeeds(feeds,1000,3,0,pilot);
  assert.deepEqual(seeded.map(x=>x.items.length),[1,1,1]);
  assert.equal(calls,3);
  behavior='limit';
  for(let i=0;i<3;i++) await fetchFeeds(feeds,1000,3);
  assert.equal(calls-3,9,'baseline requests during three refreshes');
  calls=0;
  for(let i=0;i<3;i++){
    now+=60000;
    const got = await fetchFeeds(feeds,1000,3,0,pilot);
    assert(got.every(s=>s.ok===false && s.error==='429' && s.items.length===1 && s.items[0].feedSnapshotAt===new Date(start).toISOString() && Date.parse(s.nextRetryAt)===start+41*60000));
  }
  assert.equal(calls,3,'pilot requests during the same three refreshes');
  now=start+31*60000;
  assert((await fetchFeeds(feeds,1000,3,0,pilot)).every(x=>x.items.length===0 && x.error==='429'));
  assert.equal(calls,3,'no retry during publisher Retry-After, even when the old headlines expire');
  now=start+42*60000;
  behavior='ok';
  assert((await fetchFeeds(feeds,1000,3,0,pilot)).every(x=>x.ok));
  behavior='timeout';
  assert((await fetchFeeds(feeds,1000,3,0,pilot)).every(x=>!x.ok && x.error==='feed timeout' && x.items.length===1));
  behavior='quiet';
  assert((await fetchFeeds(feeds,1000,3,0,pilot)).every(x=>x.error==='no usable recent items' && x.items.length===0));
  behavior='unavailable';
  assert((await fetchFeeds(feeds,1000,3,0,pilot)).every(x=>x.error==='503' && x.items.length===0));
});

test('news endpoint shows snapshots separately from source health and never caches a stale response',async t=>{
  const before=Object.getOwnPropertyDescriptor(globalThis,'caches');
  Object.defineProperty(globalThis,'caches',{value:{default:memoryCache()},configurable:true});
  t.after(()=>before ? Object.defineProperty(globalThis,'caches',before) : delete globalThis.caches);
  const source = FEEDS.find(f=>f.source==='Reuters Markets');
  let failed=false, directCalls=0;
  t.mock.method(globalThis,'fetch',async url=>{
    if(url!==source.url) return new Response('',{status:429});
    directCalls++;
    if(failed) return new Response('',{status:429,headers:{'Retry-After':'1200'}});
    return new Response('<rss><channel><item><title>Gold rises as dollar drops</title><link>https://example.org/market-story</link><pubDate>'+new Date().toUTCString()+'</pubDate></item></channel></rss>');
  });
  async function request(){
    const writes=[];
    const response=await onRequest({
      request:new Request('https://example.org/api/news?mode=full&batch=2&refresh=1'),
      waitUntil:p=>writes.push(p)
    });
    await Promise.all(writes);
    const body=await response.json();
    return { response,body,health:body.feedStats.sources.find(s=>s.source===source.source) };
  }
  const live=await request();
  assert.equal(live.health.status,'active');
  assert.equal(live.body.items.length,1);
  failed=true;
  const stale=await request();
  const held=await request();
  assert.equal(directCalls,2);
  for(const x of [stale,held]){
    assert.equal(x.health.status,'failed');
    assert.equal(x.body.status,'stale');
    assert.equal(x.health.reason,'429');
    assert(x.health.nextRetryAt);
    assert.equal(x.body.items[0].feedSnapshotAt,x.health.snapshotAt);
    assert.equal(x.response.headers.get('Cache-Control'),'no-store');
  }
});
