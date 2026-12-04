const video = /^[A-Za-z0-9_-]{11}$/;
const channel = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function publicRoute(route: string): boolean {return route==='/'||route==='/channels'||route==='/authors'||/^\/video\//.test(route)&&video.test(route.slice(7))||/^\/channel\//.test(route)&&channel.test(route.slice(9));}
const privatePages=new Set(['/feed','/watchlist','/ratings','/messages','/friends','/subscriptions','/profile','/settings','/notifications','/extension','/login','/register','/moderation','/not-found']);
function siteRoute(route:string):boolean{return publicRoute(route)||privatePages.has(route)||/^\/(?:user|messages)\/[0-9a-f-]{36}$/i.test(route)&&channel.test(route.slice(route.lastIndexOf('/')+1))||route==='/messages/system'}
export function readRoute(href: string): string {
 const u=new URL(href);if(u.hash.startsWith('#/'))return (u.hash.slice(1)||'/').replace(/^\/library$/,'/watchlist');
 const v=u.searchParams.get('video'),c=u.searchParams.get('channel');
 if(v!==null)return video.test(v)?'/video/'+v:'/not-found';
 if(c!==null)return channel.test(c)?'/channel/'+c:'/not-found';
 if(u.searchParams.has('page')){const route='/'+u.searchParams.get('page');return siteRoute(route)?route:'/not-found'}
 return '/';
}
/** Query routes resolve to the existing Pages index with HTTP 200, even on reload. */
export function routeHref(route: string): string {
 if(route==='/')return './';if(route==='/channels')return '?page=channels';if(route==='/authors')return '?page=authors';if(privatePages.has(route)||route.startsWith('/user/')||route.startsWith('/messages/'))return siteRoute(route)?'?page='+route.slice(1):'?page=not-found';
 if(publicRoute(route))return route.startsWith('/video/')?'?video='+route.slice(7):'?channel='+route.slice(9);
 return '#'+route;
}
export function normalizePublicLocation(browser:Pick<Window,'location'|'history'>):void{
 const u=new URL(browser.location.href),route=readRoute(u.href);
 // Never rewrite auth callbacks or unknown fragments. Legacy hash navigation clears
 // old public query selectors, otherwise returning home could reopen the old video.
 if(['code','state','error','logout','password','account','identity'].some(k=>u.searchParams.has(k)))return;
 if(u.hash.startsWith('#/')){
  for(const k of ['video','channel','page'])u.searchParams.delete(k);
  if(siteRoute(route)){
   const target=new URL(routeHref(route),u.origin+u.pathname);
   for(const [k,v]of target.searchParams)u.searchParams.set(k,v);
   u.hash='';
  }
  if(u.href!==browser.location.href)browser.history.replaceState(browser.history.state,'',u.href);
 }
}
/** Keep ordinary public links crawlable, but avoid restarting auth on normal SPA clicks. */
export function installPublicLinks(doc:Document,browser:Window):()=>void{
 const click=(event:MouseEvent)=>{
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const a=event.target instanceof Element?event.target.closest('a'):null;
  if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
  const target=new URL(a.href,browser.location.href),current=new URL(browser.location.href);
  if(target.origin!==current.origin||target.pathname!==current.pathname||target.hash||!siteRoute(readRoute(target.href)))return;
  if(['code','state','error','logout','password','account','identity'].some(k=>target.searchParams.has(k)))return;
  event.preventDefault();if(target.href!==current.href)browser.history.pushState(null,'',target.href);
  browser.dispatchEvent(new PopStateEvent('popstate'));
 };
 doc.addEventListener('click',click);return()=>doc.removeEventListener('click',click);
}
