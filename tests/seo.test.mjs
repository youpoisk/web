import test from 'node:test';import assert from 'node:assert/strict';
import {readRoute,routeHref,publicRoute,normalizePublicLocation} from '../src/shared/public-routes.ts';
import {pageSEO} from '../src/shared/seo.ts';
import {sitemap} from '../scripts/build-sitemap.mjs';
const base='https://youpoisk.github.io/web/';const id='12345678-1234-4321-8123-123456789012';
test('public routes resolve directly; old fragments and private navigation stay compatible',()=>{
 for(const route of ['/','/channels','/authors','/video/abcdefghijk','/channel/'+id]){assert.equal(publicRoute(route),true);assert.equal(readRoute(new URL(routeHref(route),base).href),route);assert.equal(readRoute(base+'#'+route),route)}
 for(const path of ['/profile','/messages','/user/'+id,'/settings','/ap'])assert.equal(publicRoute(path),false);
 assert.equal(readRoute(base+'?video=bad'),'/not-found');assert.equal(readRoute(base+'?page=secret'),'/not-found');
 assert.equal(readRoute(base+'?video=abcdefghijk#/settings'),'/settings');
 const calls=[];const w={location:{href:base+'?video=abcdefghijk#/profile'},history:{state:{x:1},replaceState(...v){calls.push(v)}}};normalizePublicLocation(w);assert.equal(calls[0][2],base+'?page=profile');
 w.location.href=base+'?video=abcdefghijk#/';normalizePublicLocation(w);assert.equal(calls[1][2],base);
 w.location.href=base+'?code=x&state=s#/video/abcdefghijk';normalizePublicLocation(w);assert.equal(calls.length,2);
 w.location.href=base+'#/video/abcdefghijk';normalizePublicLocation(w);assert.equal(calls[2][2],base+'?video=abcdefghijk');
});
test('metadata never indexes private, missing or unavailable content',()=>{
 for(const route of ['/profile','/messages','/user/'+id,'/not-found','/video/abcdefghijk','/channel/'+id]){const seo=pageSEO(route);assert.equal(seo.index,false);assert.equal(seo.canonical,null)}
 assert.equal(pageSEO('/').canonical,base);assert.equal(pageSEO('/channels').index,true);
 const seo=pageSEO('/video/abcdefghijk',{title:'Видео <script>'});assert.equal(seo.canonical,base+'?video=abcdefghijk');assert.equal(seo.title,'Видео <script> — YouPoisk');assert.equal(seo.schema,null);
 assert.equal(pageSEO('/channel/'+id,{name:'Канал'}).index,true);assert.equal(pageSEO('/video/abcdefghijk',{title:null}).index,false);
});
test('sitemap uses anonymous public ids, follows bounded cursors and never includes private fields',async()=>{
 const seen=[];const result=await sitemap('https://api.example',async(u,options)=>{seen.push(String(u));assert.equal(options.credentials,'omit');assert.equal(options.headers.Authorization,undefined);return {ok:true,json:async()=>u.pathname.endsWith('channels')?{items:[{id,name:'PRIVATE TEXT'}]}:u.searchParams.has('after')?{items:[]}:{items:[{youtube_video_id:'abcdefghijk',text:'PRIVATE TEXT'}],next_cursor:'next'}}});
 assert.equal(result.count,4);assert.equal(result.complete,true);assert.equal(seen.length,3);assert.doesNotMatch(result.xml,/PRIVATE|#|profile|messages/);
 const fail=await sitemap('https://api.example',async()=>{throw Error('secret upstream body')});assert.equal(fail.complete,false);assert.equal(fail.count,2);assert.doesNotMatch(fail.xml,/secret/);
 const loop=await sitemap('https://api.example',async()=>({ok:true,json:async()=>({items:[],next_cursor:'same'})}));assert.equal(loop.complete,false);
 await assert.rejects(sitemap('https://user:secret@api.example'));await assert.rejects(sitemap('http://api.example'));
});
import {applySEO} from '../src/shared/seo.ts';
import {installPublicLinks} from '../src/shared/public-routes.ts';
test('head updates use text-safe DOM setters and remove stale canonical and schema',()=>{
 const nodes=[];
 const head={append(n){nodes.push(n)},querySelector(selector){return nodes.find(n=>selector==='#seo-schema'?n.id==='seo-schema':selector==='link[rel="canonical"]'?n.rel==='canonical':/meta\[(name|property)="([^"]+)"\]/.test(selector)&&n.attrs[RegExp.$1]===RegExp.$2)||null}};
 const doc={head,title:'',createElement(tag){const node={tag,attrs:{},setAttribute(k,v){this.attrs[k]=v},remove(){nodes.splice(nodes.indexOf(this),1)}};return node}};
 applySEO(doc,pageSEO('/'));assert.equal(nodes.filter(n=>n.rel==='canonical').length,1);assert.equal(nodes.filter(n=>n.id==='seo-schema').length,1);
 applySEO(doc,pageSEO('/video/abcdefghijk',{title:'<script>private()</script>'}));assert.match(doc.title,/<script>/);assert.equal(nodes.some(n=>n.innerHTML!==undefined),false);assert.equal(nodes.filter(n=>n.rel==='canonical').length,1);assert.equal(nodes.filter(n=>n.id==='seo-schema').length,0);
 applySEO(doc,pageSEO('/messages'));assert.equal(nodes.some(n=>n.rel==='canonical'||n.attrs.property==='og:url'),false);assert.equal(nodes.find(n=>n.attrs.name==='robots').content,'noindex,follow');assert.doesNotMatch(doc.title,/script/);
});
test('ordinary public click uses history without reloading; modified and external links stay native',()=>{
 const oldElement=globalThis.Element,oldPop=globalThis.PopStateEvent;
 class Target{constructor(a){this.a=a}closest(){return this.a}}
 globalThis.Element=Target;globalThis.PopStateEvent=class{constructor(type){this.type=type}};
 try{let listener;const calls=[];const doc={addEventListener(k,fn){listener=fn},removeEventListener(){calls.push('removed')}};const browser={location:{href:base+'#/profile'},history:{pushState(...args){calls.push(args)}},dispatchEvent(e){calls.push(e.type)}};
 const stop=installPublicLinks(doc,browser);const a={href:base+'?video=abcdefghijk',target:'',hasAttribute(){return false}};
 const event={button:0,target:new Target(a),preventDefault(){this.defaultPrevented=true}};listener(event);assert.equal(event.defaultPrevented,true);assert.equal(calls[1],'popstate');
 const before=calls.length;listener({...event,defaultPrevented:false,ctrlKey:true});a.href='https://external.example/';listener({...event,defaultPrevented:false});assert.equal(calls.length,before);stop();assert.equal(calls.at(-1),'removed');
 }finally{globalThis.Element=oldElement;globalThis.PopStateEvent=oldPop}
});

test('feed uses a hashless query URL without making private activity indexable',()=>{assert.equal(routeHref('/feed'),'?page=feed');assert.equal(readRoute(base+'?page=feed'),'/feed');assert.equal(publicRoute('/feed'),false);assert.equal(pageSEO('/feed').index,false);let location;normalizePublicLocation({location:{href:base+'?video=abcdefghijk#/feed'},history:{state:null,replaceState(_s,_t,url){location=url}}});assert.equal(location,base+'?page=feed')});

test('all private route links roundtrip without fragments and remain noindex',()=>{for(const path of ['/profile','/settings','/feed','/watchlist','/ratings','/messages','/messages/system','/messages/'+id,'/user/'+id,'/friends','/subscriptions','/notifications','/extension','/moderation','/login','/register']){const href=new URL(routeHref(path),base).href;assert.equal(new URL(href).hash,'');assert.equal(readRoute(href),path);assert.equal(publicRoute(path),false);assert.equal(pageSEO(path).index,false)}});
