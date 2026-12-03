import test from 'node:test';
import assert from 'node:assert/strict';
import {BLS_RELEASES,parseBlsRelease,mergeBlsActuals,blsKindsForEvents,fetchBlsReleases} from '../src/lib/bls-calendar.js';
import {mergeCalendarEvents,archivePastCalendarEvents} from '../src/lib/calendar-history.js';
import {normalizeCalendarHistory,normalizeCalendarPayload} from '../src/services/economic-calendar.js';
import {onRequest} from '../functions/api/bls-calendar.js';

const now=Date.parse('2026-12-04T13:40:00Z');
const event={id:'usd-nonfarm-payrolls.20261204T1330',title:'Nonfarm Payrolls',time:'2026-12-04T13:30:00Z',currency:'USD',period:'2026-11',forecast:'90K',previous:'165K',actual:''};
const official={kind:'nfp',actual:'80K',period:'2026-11',localTime:'2026-12-04T08:30'};
const nfpHtml='<pre>Transmission of material in this news release is embargoed until USDL-XX 8:30 a.m. (ET) Friday, December 4, 2026\nTHE EMPLOYMENT SITUATION - NOVEMBER 2026\nTotal nonfarm payroll employment rose by 80,000 in November.</pre>';
const cpiHtml='<pre>Transmission of material in this release is embargoed until 8:30 a.m. (ET) Tuesday, November 10, 2026 USDL-XX\nCONSUMER PRICE INDEX - OCTOBER 2026\nThe Consumer Price Index for All Urban Consumers (CPI-U) decreased 0.4 percent on a seasonally adjusted basis in October.</pre>';

test('parses actual BLS report shape, including negative changes, and rejects an unrecognized announcement',()=>{
  assert.deepEqual(parseBlsRelease('nfp',nfpHtml),official);
  assert.deepEqual(parseBlsRelease('cpi',cpiHtml),{kind:'cpi',actual:'-0.4%',period:'2026-10',localTime:'2026-11-10T08:30'});
  assert.equal(parseBlsRelease('nfp',nfpHtml.replace('rose by 80,000','changed little')),null);
  assert.equal(parseBlsRelease('cpi',cpiHtml.replace('on a seasonally adjusted basis','over the last 12 months')),null);
  assert.equal(parseBlsRelease('nfp',nfpHtml.replace('December 4','December 44')),null);
});

test('uses BLS only when Actual is missing and the indicator, period, and release time match',()=>{
  const [fallback]=mergeBlsActuals([event],[official],now);
  assert.equal(fallback.id,event.id);
  assert.equal(fallback.forecast,event.forecast);
  assert.equal(fallback.previous,event.previous);
  assert.equal(fallback.actual,'80K');
  assert.deepEqual(fallback.actualSource,{name:'BLS',url:'https://www.bls.gov/news.release/archives/empsit_12042026.htm'});
  for(const different of [
    {...event,actual:'77K'}, {...event,actual:'0'},
    {...event,time:'2026-11-04T13:30:00Z'}, {...event,period:'2026-10'},
    {...event,period:''},{...event,title:'ADP Employment Change'},
    {...event,title:'Private Nonfarm Payrolls'}, {...event,title:'ISM Services PMI'},
    {...event,currency:'CAD'}
  ]) assert.equal(mergeBlsActuals([different],[official],now)[0],different);
  assert.equal(mergeBlsActuals([event],[official],Date.parse('2026-12-04T13:29Z'))[0],event);
  assert.equal(mergeBlsActuals([event],[],now)[0],event);
  assert.deepEqual(blsKindsForEvents([event,{...event,actual:'77K'}],now),['nfp']);
  assert.deepEqual(blsKindsForEvents([{...event,actual:'77K'}],now),[]);
});

test('archived fallback survives a blank or missing next snapshot and yields to a valid ShowMyTrades actual',()=>{
  const [patch]=mergeBlsActuals([event],[official],now);
  const [stored]=archivePastCalendarEvents([patch],[event],now);
  assert.equal(stored.actual,'80K');
  assert.equal(stored.actualSource.name,'BLS');
  assert.equal(archivePastCalendarEvents([stored],[],now)[0].actual,'80K');
  const [later]=mergeCalendarEvents([stored],[{...event,actual:'79K'}]);
  assert.equal(later.actual,'79K');
  assert.equal(later.actualSource,undefined);
  assert.equal(normalizeCalendarHistory({events:[stored]}).events[0].actualSource.name,'BLS');
  assert.equal(normalizeCalendarPayload({events:[stored]}).events[0].actualSource,undefined);
  assert.equal(normalizeCalendarHistory({events:[{...stored,actualSource:{name:'BLS',url:'https://bls.gov.example.org'}}]}).events[0].actualSource,undefined);
});

test('a BLS failure is isolated and the Pages route only fetches fixed BLS URLs',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    assert([BLS_RELEASES.nfp,BLS_RELEASES.cpi].includes(url));
    return url===BLS_RELEASES.nfp ? new Response(nfpHtml) : new Response('',{status:503});
  });
  assert.deepEqual(await fetchBlsReleases(['nfp','cpi']),[official]);
  const valid=await onRequest({request:new Request('https://example.org/api/bls-calendar?kind=nfp,cpi')});
  assert.deepEqual(await valid.json(),{releases:[official]});
  const invalid=await onRequest({request:new Request('https://example.org/api/bls-calendar?kind=https://example.org')});
  assert.equal(invalid.status,400);
});
