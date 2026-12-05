import{tr}from"../shared/i18n/language.ts";
import{ModerationActionsMenu}from'./ModerationActionsMenu.tsx';
import React,{useEffect,useId,useRef,useState}from'react';
import{EyeOff,LoaderCircle}from'lucide-react';
import type{ApiClient}from'../shared/api/client.ts';
export function VideoModerationButton({client,youtubeId,onHidden}:{client:Pick<ApiClient,'request'>;youtubeId:string;onHidden:()=>void}){
 const[role,setRole]=useState<string|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');const dialog=useRef<HTMLDialogElement>(null),pending=useRef(false),generation=useRef(0),heading=useId();
 useEffect(()=>{const stamp=++generation.current,ctl=new AbortController();setRole(null);setError('');client.request('getStaffRole',{signal:ctl.signal}).then(value=>{if(stamp===generation.current)setRole(value.role)}).catch(()=>{});return()=>{generation.current++;ctl.abort()}},[client,youtubeId]);
 async function hide(){if(pending.current)return;pending.current=true;setBusy(true);setError('');const stamp=generation.current;try{await client.request('setVideoVisibility',{path:{youtube_id:youtubeId},body:{hidden:true}});if(stamp===generation.current){dialog.current?.close();onHidden();}}catch{if(stamp===generation.current)setError('Не удалось скрыть видео. Проверьте права и повторите попытку.')}finally{pending.current=false;if(stamp===generation.current)setBusy(false)}}
 if(role!=='admin'&&role!=='moderator')return null;
 return <><ModerationActionsMenu onHide={()=>{setError('');dialog.current?.showModal()}}/><dialog className="video-hide-dialog" ref={dialog} aria-labelledby={heading} onCancel={event=>{if(busy)event.preventDefault()}}><EyeOff size={26}/><h2 id={heading}>{tr("Скрыть видео для всех?")}</h2><p>{tr("Видео исчезнет из поиска, рекомендаций, профилей и личных списков. Вернуть его можно в панели администрирования.")}</p>{error&&<p role="alert">{tr(error)}</p>}<div className="actions"><button className="secondary" disabled={busy} type="button" onClick={()=>dialog.current?.close()}>{tr("Отмена")}</button><button className="primary" disabled={busy} type="button" onClick={()=>void hide()}>{busy?<LoaderCircle size={16} className="spinning"/>:<EyeOff size={16}/>}{tr("Скрыть для всех")}</button></div></dialog></>;
}
