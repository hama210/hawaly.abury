import test from 'node:test';
import assert from 'node:assert/strict';
import { FEEDS, onRequest } from '../functions/api/news.js';
import { MemoryCache, replaceGlobal, requestContext, silenceWarnings } from './helpers.js';

const utc = (ageDays=0) => new Date(Date.now()-ageDays*86400000).toUTCString();
const item = (id,title,description,date=utc()) =>
  `<item><title><![CDATA[${title}]]></title><link>https://example.test/${id}</link><description><![CDATA[${description}]]></description>${date ? `<pubDate>${date}</pubDate>` : ''}</item>`;
const rss=(items)=>new Response(`<rss><channel>${items.join('')}</channel></rss>`,{status:200,headers:{'Content-Type':'application/rss+xml'}});

test('published news JSON accepts narrow energy and bilingual local terms without widening unrelated topics',async()=>{
  const responseFeeds = {
    'BBC Business':()=>{
      return rss([
        item('fuel','Petrol prices fall in November','A new nationwide fuel survey.'),
        item('bills','Households face higher electricity bills','The amount charged for home electricity will change next month.'),
        item('sport','Local club wins a match','Fan reaction after the match.'),
        item('old','Diesel prices fell last week','A valid but old report.',utc(9)),
        item('undated','Fuel prices rise','No usable publication time.',''),
      ]);
    },
    'Shafaq Economy':()=>rss([item('local','گومرگی کرکووک گۆڕا','ڕێژەی نوێی گومرگ لە کرکووک.'),item('arabic','جمارك كركوك تشهد تحديثا','تعديل على الجمارك.'),item('duplicate','جمارك كركوك تشهد تحديثا','نفس الخبر.'),item('no-market','کرکووک','یارییەکی وەرزشی.')]),
    'NPR World':()=>rss([item('non-geopolitics','Fuel prices rise in the United States','A retail story not relevant to this regional feed.')]),
    'US Inflation (BLS)':()=>rss([item('cpi','CPI rose in October','Monthly release.',utc(20))]),
  };
  const restoreFetch=replaceGlobal('fetch',async url=>{
    const source=FEEDS.find(f=>f.url===String(url))?.source;
    return responseFeeds[source]?.() ?? new Response('Rate limited',{status:429});
  });
  const restoreCache=replaceGlobal('caches',{default:new MemoryCache()});
  const restoreWarnings=silenceWarnings();
  try{
    const mock=requestContext('https://hawal.example/api/news?mode=full&batch=0&limit=120');
    const result=await onRequest(mock.context);
    const payload=await result.json();
    await mock.settle();
    assert.equal(result.status,200);
    const items=payload.items.map(x=>x.title);
    for(const expected of ['Petrol prices fall in November','Households face higher electricity bills','گومرگی کرکووک گۆڕا','جمارك كركوك تشهد تحديثا']) {
      assert.ok(items.includes(expected),expected);
    }
    assert.equal(items.filter(s=>s==='جمارك كركوك تشهد تحديثا').length,1);
    assert.ok(items.every(s=>!/Local club|کرکووک$|CPI rose|Diesel prices fell|^Fuel prices rise$|United States/.test(s)),JSON.stringify(items));
    const status=(name)=>payload.feedStats.sources.find(s=>s.source===name);
    assert.deepEqual(status('BBC Business').filterCounts,{inspected:5,invalid:0,missingDate:1,outsideWindow:1,offTopic:1,accepted:2});
    assert.equal(status('NPR World').status,'quiet');
    assert.equal(status('NPR World').filterCounts.offTopic,1);
    assert.equal(status('US Inflation (BLS)').status,'quiet');
    assert.equal(status('US Inflation (BLS)').filterCounts.outsideWindow,1);
    assert.equal(status('FXStreet').status,'failed');
    assert.equal(status('FXStreet').reason,'429');
    assert.ok(!Object.hasOwn(status('FXStreet'),'filterCounts'));
  }finally{restoreWarnings();restoreCache();restoreFetch();}
});
