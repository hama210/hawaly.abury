// Catch a release while the provider's six-hour lookback is still open.
import { readFile, writeFile, mkdir, rename, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { normalizeCalendarPayload, CALENDAR_API_URL } from '../src/services/economic-calendar.js';
import { archivePastCalendarEvents } from '../src/lib/calendar-history.js';
import { hasPublishedCalendarActual } from '../src/lib/economic-impact.js';
import {blsKindsForEvents,fetchBlsReleases,mergeBlsActuals} from '../src/lib/bls-calendar.js';

const archiveFile = 'public/data/economic-calendar-history.json';

function retryDelay(value,now){
  if(!value) return 0;
  const duration = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - now;
  return Number.isFinite(duration) ? Math.max(0,duration) : 0;
}

export async function fetchArchiveSnapshot({ request = fetch, wait = sleep, clock = Date.now } = {}){
  for(let attempt=0; attempt<3; attempt++){
    let response;
    try{
      response = await request(CALENDAR_API_URL,{
        headers:{Accept:'application/json','User-Agent':'HAWAL-calendar-history/1.1'},
        signal:AbortSignal.timeout(15_000)
      });
    }catch(error){
      if(attempt===2) throw error;
      await wait(1000 * 2 ** attempt);
      continue;
    }
    if(!response.ok){
      const delay = retryDelay(response.headers.get('Retry-After'),clock());
      const retryable = response.status === 429 || response.status >= 500;
      // Let the next scheduled run try when an upstream cooldown is too long.
      if(!retryable || attempt===2 || delay > 20_000)
        throw new Error('Calendar provider returned HTTP ' + response.status);
      await wait(Math.max(delay,1000 * 2 ** attempt));
      continue;
    }
    const snapshot = normalizeCalendarPayload(await response.json());
    // An empty or entirely malformed all-currencies response is not a success.
    if(!snapshot.events.length) throw new Error('Calendar provider returned no valid events');
    return snapshot;
  }
}

export async function runCalendarArchive({file=archiveFile, clock=Date.now, request, wait, requestBls}={}){
  const previous = JSON.parse(await readFile(file,'utf8'));
  if(!Array.isArray(previous.events)) throw new Error('History archive must contain an events array');
  const live = await fetchArchiveSnapshot({request,wait,clock});
  const now = clock();
  const official = await fetchBlsReleases(blsKindsForEvents(live.events,now),{request:requestBls});
  const events = archivePastCalendarEvents(previous.events,mergeBlsActuals(live.events,official,now),now);
  const incomingActuals = live.events.filter(event => Date.parse(event.time) <= now && hasPublishedCalendarActual(event)).length;
  console.log('Calendar source: ' + live.events.length + ' valid rows; ' + incomingActuals + ' past rows with actuals; generated at ' + (live.publishedAt || 'unknown'));
  if(JSON.stringify(events) === JSON.stringify(previous.events)){
    console.log('Economic calendar archive unchanged (' + events.length + ' events)');
    return false;
  }

  await mkdir(dirname(file),{recursive:true});
  const temp = file + '.' + process.pid + '.tmp';
  try{
    await writeFile(temp,JSON.stringify({ ...previous, updatedAt:new Date(now).toISOString(), events },null,2)+'\n');
    await rename(temp,file);
  }finally{
    await rm(temp,{force:true});
  }
  console.log('Economic calendar archive updated (' + events.length + ' events)');
  return true;
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  await runCalendarArchive();
}
