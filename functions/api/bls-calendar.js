import {fetchBlsReleases} from '../../src/lib/bls-calendar.js';

// Only two fixed public Government release URLs; no proxying arbitrary URLs.
export async function onRequest({request}){
  if(request.method!=='GET') return new Response(null,{status:405,headers:{Allow:'GET'}});
  const kinds=[...new Set((new URL(request.url).searchParams.get('kind')||'').split(','))];
  if(kinds.some(kind=>kind!=='nfp'&&kind!=='cpi')) return Response.json({releases:[]},{status:400});
  const releases=await fetchBlsReleases(kinds);
  return Response.json({releases},{
    headers:{'Cache-Control':releases.length?'public, max-age=25, s-maxage=30':'no-store'}
  });
}
