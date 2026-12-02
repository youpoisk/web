import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const SITE='https://youpoisk.github.io/web/';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
/** Guest catalog only. Never emit names, descriptions, reviews or credentials. */
export async function sitemap(api='',get=fetch){
 const urls=new Set([SITE,SITE+'?page=channels']);let complete=true;
 if(api){
  const origin=new URL(api);if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error('Invalid public catalog origin');
  const deadline=Date.now()+55000;
  for(const [path,key,valid]of [['/v1/videos','youtube_video_id',/^[A-Za-z0-9_-]{11}$/],['/v1/channels','id',/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i]]){
   const seen=new Set();let after=null;
   try{for(let page=0;page<250;page++){
    if(Date.now()>deadline)throw Error('Catalog timeout');
    const u=new URL(path,origin);u.searchParams.set('limit',path.endsWith('channels')?'12':'100');if(after)u.searchParams.set('after',after);
    const response=await get(u,{credentials:'omit',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(Math.min(10000,Math.max(1,deadline-Date.now())))});
    if(!response.ok)throw Error('Catalog unavailable');
    const data=await response.json();if(!Array.isArray(data.items)||data.items.length>100)throw Error('Invalid catalog');
    for(const item of data.items){const id=item?.[key];if(typeof id!=='string'||!valid.test(id))throw Error('Invalid public id');urls.add(SITE+(key==='id'?'?channel=':'?video=')+id)}
    after=data.next_cursor;if(!after)break;if(typeof after!=='string'||after.length>128||seen.has(after)||page===249)throw Error('Incomplete catalog');seen.add(after);
   }}catch{complete=false}
  }
 }
 return {xml:'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].map(url=>'  <url><loc>'+escape(url)+'</loc></url>').join('\n')+'\n</urlset>\n',count:urls.size,complete};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await sitemap(process.env.VITE_API_ORIGIN||'');
 await writeFile(new URL('../dist/sitemap.xml',import.meta.url),result.xml);
 console.log('Sitemap: '+result.count+' public URLs; catalog '+(result.complete?'complete':'partially unavailable (no private data)'));
}
