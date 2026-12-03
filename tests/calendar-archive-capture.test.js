import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runCalendarArchive,fetchArchiveSnapshot} from '../scripts/archive-calendar.mjs';
import {normalizeCalendarHistory,normalizeCalendarPayload} from '../src/services/economic-calendar.js';
import {recentPublishedCalendarResults} from '../src/lib/calendar-history.js';

const time='2026-12-03T15:00:00.000Z';
const clock=()=>Date.parse('2026-12-03T15:45:00.000Z');
const base={id:'usd-test-services-pmi',time,currency:'USD',impact:'high',title:'Services PMI',forecast:'54.5',previous:'54.2',actual:''};
const result = events => Response.json({events,generated_at:new Date(clock()).toISOString()});

test('captures a pending release, retries a temporary outage, and preserves provider values after the window rolls',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'hawal-archive-test-'));
  t.after(()=>rm(folder,{recursive:true,force:true}));
  const file=join(folder,'archive.json');
  await writeFile(file,JSON.stringify({events:[]}));
  const read=async()=>JSON.parse(await readFile(file,'utf8'));
  assert.equal(await runCalendarArchive({file,clock,request:async()=>result([base])}),true);
  assert.equal(recentPublishedCalendarResults((await read()).events,clock()).length,0);
  const retry=[];
  const snapshots=[
    new Response('',{status:503}),
    new Response('',{status:429,headers:{'Retry-After':'3'}}),
    result([{...base,forecast:'',previous:'',actual:'55.1'}])
  ];
  assert.equal(await runCalendarArchive({file,clock,request:async()=>snapshots.shift(),wait:async ms=>retry.push(ms)}),true);
  assert.deepEqual(retry,[1000,3000]);
  const nextDay=()=>clock()+86_400_000;
  const future={...base,id:'next',time:'2026-12-05T15:00:00.000Z'};
  assert.equal(await runCalendarArchive({file,clock:nextDay,request:async()=>result([future])}),false);
  const saved=recentPublishedCalendarResults(normalizeCalendarHistory(await read()).events,nextDay());
  assert.equal(saved.length,1);
  assert.deepEqual([saved[0].actual,saved[0].forecast,saved[0].previous],['55.1','54.5','54.2']);
  const before=await readFile(file,'utf8');
  await assert.rejects(runCalendarArchive({file,clock,request:async()=>result([])}),/no valid events/);
  assert.equal(await readFile(file,'utf8'),before);
});

test('does not retry a permanent error or violate a long Retry-After',async()=>{
  for(const status of [400,429]){
    let calls=0;
    await assert.rejects(fetchArchiveSnapshot({clock,request:async()=>{
      calls++;
      return new Response('',{status,headers:{'Retry-After':'600'}});
    },wait:async()=>assert.fail('must not retry')}),new RegExp(String(status)));
    assert.equal(calls,1);
  }
});

test('the official ADP backfill remains in past results, with no guessed forecast',async()=>{
  const payload=JSON.parse(await readFile(new URL('../public/data/economic-calendar-history.json',import.meta.url)));
  const adp=recentPublishedCalendarResults(normalizeCalendarHistory(payload).events,clock()).find(e=>e.id.startsWith('official-adp-monthly'));
  assert(adp);
  assert.deepEqual([adp.actual,adp.previous,adp.forecast],['76K','67K','']);
  assert.equal(adp.archiveSource.name,'ADP');
  assert.equal(new URL(adp.archiveSource.url).origin,'https://mediacenter.adp.com');
  assert(!normalizeCalendarPayload({events:[adp]}).events[0].archiveSource);
  assert(!normalizeCalendarHistory({events:[{...adp,archiveSource:{name:'ADP',url:'https://mediacenter.adp.com.evil.invalid/file'}}]}).events[0].archiveSource);
});

test('an official BLS fallback is written to Past Results without changing forecast or previous',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'hawal-archive-bls-'));
  t.after(()=>rm(folder,{recursive:true,force:true}));
  const file=join(folder,'archive.json');
  await writeFile(file,JSON.stringify({events:[]}));
  const current=()=>Date.parse('2026-11-06T13:31:00Z');
  const nfp={id:'nfp-pilot',title:'Nonfarm Payrolls',time:'2026-11-06T13:30:00Z',currency:'USD',period:'2026-10',actual:'',forecast:'150K',previous:'60K'};
  const html='<pre>Transmission of material is embargoed until 8:30 a.m. (ET) Friday, November 6, 2026 THE EMPLOYMENT SITUATION - OCTOBER 2026 Total nonfarm payroll employment rose by 165,000 in October.</pre>';
  await runCalendarArchive({file,clock:current,request:async()=>result([nfp]),requestBls:async()=>new Response(html)});
  const {events}=normalizeCalendarHistory(JSON.parse(await readFile(file,'utf8')));
  assert.deepEqual([events[0].actual,events[0].forecast,events[0].previous,events[0].actualSource.name],['165K','150K','60K','BLS']);
});
