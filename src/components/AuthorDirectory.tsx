import{tr,locale}from"../shared/i18n/language.ts";
import React,{useEffect,useRef,useState}from'react';
import type{ApiClient,ResponseBody}from'../shared/api/client.ts';
import{AvatarView}from'./Avatar.tsx';
import{LoadMore}from'./LoadMore.tsx';
type Page=ResponseBody<'getAuthorDirectory'>;
export function AuthorDirectory({client}:{client:(Pick<ApiClient,'request'>&Partial<Pick<ApiClient,'publicAuthorAvatarURL'>>)|null}){
 const[items,setItems]=useState<Page['items']>([]),[cursor,setCursor]=useState<string|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(false),[query,setQuery]=useState(''),[search,setSearch]=useState('');
 const generation=useRef(0),pending=useRef(false),controller=useRef<AbortController|null>(null);
 async function load(after:string|null){if(!client||pending.current)return;const stamp=generation.current,ctl=new AbortController();controller.current=ctl;pending.current=true;setLoading(true);setError(false);
 try{const page=await client.request('getAuthorDirectory',{query:{limit:12,...(search?{q:search}:{}),...(after?{after}:{})},signal:ctl.signal});if(stamp!==generation.current)return;setItems(previous=>{const unique=new Map((after?previous:[]).map(item=>[item.user.id,item]));for(const item of page.items)unique.set(item.user.id,item);return [...unique.values()].sort((a,b)=>b.followers_count-a.followers_count||a.user.id.localeCompare(b.user.id))});setCursor(page.next_cursor??null)}
 catch{if(stamp===generation.current&&!ctl.signal.aborted)setError(true)}finally{if(stamp===generation.current){pending.current=false;setLoading(false)}}}
 useEffect(()=>{generation.current++;pending.current=false;setItems([]);setCursor(null);setError(false);setLoading(!!client);if(client)void load(null);return()=>{generation.current++;controller.current?.abort()}},[client,search]);
 return <section className="author-directory" aria-busy={loading}><div className="page-head"><h1>{tr("Авторы")}</h1></div><form className="author-search" onSubmit={e=>{e.preventDefault();setSearch(query.trim())}}><input aria-label={tr("Найти людей")} placeholder={tr("Найти людей")} maxLength={50} value={query} onChange={e=>setQuery(e.target.value)}/><button className="secondary" type="submit">{tr("Найти")}</button></form>
 {!client&&<p role="alert">{tr("Не удалось подключиться к API.")}</p>}{loading&&!items.length&&<p role="status">{tr("Загружаем…")}</p>}{client&&!loading&&!error&&!items.length&&<p>{tr("Ничего не найдено.")}</p>}
 <div className="channel-directory-grid">{items.map(({user,followers_count})=><article className="channel-directory-card" key={user.id}><div className="channel-directory-card-head"><AuthorAvatar key={user.id} url={client?.publicAuthorAvatarURL?.(user.id)??null} name={user.name||user.login}/><div><h2><a href={'?page=user/'+user.id}>{user.name||user.login}</a></h2><p className="small muted">@{user.login}</p></div></div><p className="channel-directory-stat"><strong>{followers_count.toLocaleString(locale())}</strong><span>{tr("Подписчики")}</span></p><a className="secondary" href={'?page=user/'+user.id}>{tr("Открыть профиль")}</a></article>)}</div>
 <LoadMore cursor={cursor??(error?'retry':null)} loaded={items.length} busy={loading} error={error} onMore={()=>void load(cursor)}/></section>
}

function AuthorAvatar({url,name}:{url:string|null;name:string}){const[failed,setFailed]=useState<string|null>(null);return <AvatarView url={url===failed?null:url} name={name} blocked={false} onError={()=>setFailed(url)}/>}
