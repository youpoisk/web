import React,{useEffect,useRef,useState}from'react';
import{Shield,EyeOff}from'lucide-react';
/** Shared disclosure for staff actions; permissions and writes stay in the caller. */
export function ModerationActionsMenu({onHide}:{onHide:()=>void}){
 const root=useRef<HTMLDetailsElement>(null),trigger=useRef<HTMLElement>(null);const[open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const close=()=>root.current?.removeAttribute('open');const away=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))close()};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){close();trigger.current?.focus()}};document.addEventListener('pointerdown',away);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',escape)}},[open]);
 return <details className="moderation-actions-menu" ref={root} onToggle={event=>setOpen(event.currentTarget.open)}><summary ref={trigger} className="secondary moderation-actions-trigger" aria-label="Действия модерации" title="Действия модерации"><Shield size={18} aria-hidden="true"/></summary><div className="moderation-actions-popover"><button type="button" onClick={()=>{root.current?.removeAttribute('open');trigger.current?.focus();onHide()}}><EyeOff size={17} aria-hidden="true"/><span>Скрыть видео</span></button></div></details>;
}
