import{useLanguage}from'./LanguageSelect.tsx';
import {useEffect} from 'react';
import type {ApiClient} from '../shared/api/client.ts';
import {pageSEO,applySEO} from '../shared/seo.ts';
export function PageSEO({route,client}:{route:string;client:Pick<ApiClient,'request'>|null}){
 const language=useLanguage();
 useEffect(()=>{
  const ctl=new AbortController();applySEO(document,pageSEO(route));
  // Deliberately use the guest-only client: never publish personal names/reviews/state.
  const load=async()=>{if(!client)return;try{
   if(/^\/video\/[A-Za-z0-9_-]{11}$/.test(route)){const v=await client.request('getVideoCardByYoutube',{path:{youtube_id:route.slice(7)},signal:ctl.signal});if(!ctl.signal.aborted)applySEO(document,pageSEO(route,{title:v.title}));}
   else if(/^\/channel\/[0-9a-f-]{36}$/i.test(route)){const c=await client.request('getChannelCard',{path:{id:route.slice(9)},signal:ctl.signal});if(!ctl.signal.aborted)applySEO(document,pageSEO(route,{name:c.name}));}
  }catch{/* Missing/hidden/unavailable public data stays noindex; no stale metadata. */}};
  void load();return()=>ctl.abort();
 },[route,client,language]);return null;
}
