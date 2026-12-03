import {hasPublishedCalendarActual} from './economic-impact.js';

export const BLS_RELEASES = Object.freeze({
  nfp:'https://www.bls.gov/news.release/empsit.htm',
  cpi:'https://www.bls.gov/news.release/CPI.htm'
});
const months = 'January February March April May June July August September October November December'.split(' ');
const eastern = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function nyTime(ms){
  if(!Number.isFinite(ms)) return '';
  const value=Object.fromEntries(eastern.formatToParts(new Date(ms)).map(p=>[p.type,p.value]));
  return value.year+'-'+value.month+'-'+value.day+'T'+value.hour+':'+value.minute;
}
function monthId(month){
  return String(months.findIndex(m=>m.toLowerCase()===String(month).toLowerCase())+1).padStart(2,'0');
}
export function releaseArchiveUrl(kind,date){
  if(!Object.hasOwn(BLS_RELEASES,kind) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
  const [year,month,day]=date.split('-');
  return 'https://www.bls.gov/news.release/archives/'+(kind==='nfp'?'empsit':'cpi')+'_'+month+day+year+'.htm';
}

export function parseBlsRelease(kind,html){
  if(typeof html!=='string'||!Object.hasOwn(BLS_RELEASES,kind)) return null;
  // Use the official release text, not the page heading or historical tables.
  const block=[...html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)].find(m=>/embargoed until/i.test(m[1]));
  if(!block) return null;
  const text=block[1].replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/[\u2010-\u2014]/g,'-').replace(/\s+/g,' ').trim();
  const release=text.match(/embargoed until.{0,90}?(\d{1,2}):(\d{2})\s*([ap])\.?m\.?\s*\(ET\)\s*\w+,\s*(\w+)\s+(\d{1,2}),\s*(\d{4})/i);
  const header=text.match(kind==='nfp'?/THE EMPLOYMENT SITUATION\s*-\s*(\w+)\s+(\d{4})/i:/CONSUMER PRICE INDEX\s*-\s*(\w+)\s+(\d{4})/i);
  if(!release || !header || monthId(release[4])==='00' || monthId(header[1])==='00') return null;
  const hour=Number(release[1]);
  if(hour<1||hour>12||Number(release[2])>59) return null;
  const date=release[6]+'-'+monthId(release[4])+'-'+release[5].padStart(2,'0');
  const calendarDate=new Date(date+'T00:00:00Z');
  if(!Number.isFinite(+calendarDate)||calendarDate.toISOString().slice(0,10)!==date) return null;
  const localTime=date+'T'+String(hour%12+(release[3].toLowerCase()==='p'?12:0)).padStart(2,'0')+':'+release[2];
  const snippet=text.slice(header.index+header[0].length,header.index+header[0].length+450).trimStart();
  let actual;
  if(kind==='nfp'){
    const amount=snippet.match(/^Total nonfarm payroll employment (?:rose|increased|fell|declined|decreased) by ([\d,]+)\b/i);
    const signed=snippet.match(/^Total nonfarm payroll employment (?:changed little|was little changed) \(([+-][\d,]+)\)/i);
    if(amount){
      const lower=/^Total nonfarm payroll employment (fell|declined|decreased)/i.test(snippet);
      actual=String(Number(amount[1].replaceAll(',',''))*(lower?-1:1)/1000)+'K';
    }else if(signed){
      actual=String(Number(signed[1].replaceAll(',',''))/1000)+'K';
    }else if(/^Total nonfarm payroll employment was unchanged in /i.test(snippet)){
      actual='0K';
    }
  }else{
    const amount=snippet.match(/^The Consumer Price Index for All Urban Consumers \(CPI-U\) (increased|rose|decreased|declined|fell) (\d+(?:\.\d+)?) percent on a seasonally adjusted basis\b/i);
    if(amount) actual=(/decreased|declined|fell/i.test(amount[1])?'-':'')+amount[2]+'%';
    else if(/^The Consumer Price Index for All Urban Consumers \(CPI-U\) was unchanged on a seasonally adjusted basis/i.test(snippet)) actual='0.0%';
  }
  if(!hasPublishedCalendarActual({actual}))return null;
  return {kind,period:header[2]+'-'+monthId(header[1]),localTime,actual};
}

function eventKind(event){
  if(event?.currency!=='USD'||!/^[0-9]{4}-(?:0[1-9]|1[0-2])$/.test(event.period||'')) return '';
  const title=String(event.title||'').toLowerCase().replace(/[^a-z]+/g,' ').trim().replace(/^non farm /,'nonfarm ');
  if(title==='nonfarm payrolls') return 'nfp';
  if(title==='cpi mom'||title==='consumer price index mom'||title==='cpi inflation mom') return 'cpi';
  return '';
}
export function blsKindsForEvents(events,now=Date.now(),lookbackMs=6*60*60_000){
  return [...new Set(events.filter(event=>{
    const ago=now-Date.parse(event.time);
    return ago>=0&&ago<=lookbackMs&&!hasPublishedCalendarActual(event);
  }).map(eventKind).filter(Boolean))];
}
export function mergeBlsActuals(events,releases,now=Date.now()){
  const current=nyTime(now);
  return events.map(event=>{
    const kind=eventKind(event), scheduled=nyTime(Date.parse(event.time));
    if(!kind || !scheduled || Date.parse(event.time)>now || hasPublishedCalendarActual(event)) return event;
    const release=releases.find(r=>r&&r.kind===kind&&r.period===event.period&&r.localTime===scheduled&&r.localTime<=current&&hasPublishedCalendarActual(r));
    const url=release && releaseArchiveUrl(kind,release.localTime.slice(0,10));
    if(!url) return event;
    return {...event,actual:release.actual,actualSource:{name:'BLS',url}};
  });
}
export function normalizeBlsAttribution(source){
  const url=source?.url;
  return source?.name==='BLS'&&typeof url==='string'&&/^https:\/\/www\.bls\.gov\/news\.release\/archives\/(?:empsit|cpi)_\d{8}\.htm$/.test(url) ? {name:'BLS',url} : null;
}

async function boundedText(response){
  const reader=response.body?.getReader();
  if(!reader) return '';
  const decoder=new TextDecoder();
  let total=0, text='';
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done) return text+decoder.decode();
      total+=value.byteLength;
      if(total>3_000_000){ await reader.cancel(); return ''; }
      text+=decoder.decode(value,{stream:true});
    }
  }finally{ reader.releaseLock(); }
}
export async function fetchBlsReleases(kinds,{request=fetch}={}){
  return (await Promise.all([...new Set(kinds)].filter(kind=>Object.hasOwn(BLS_RELEASES,kind)).map(async kind=>{
    try{
      const response=await request(BLS_RELEASES[kind],{headers:{Accept:'text/html'},signal:AbortSignal.timeout(6500)});
      if(!response.ok) return null;
      return parseBlsRelease(kind,await boundedText(response));
    }catch{ return null; }
  }))).filter(Boolean);
}
