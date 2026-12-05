import{tr}from"../shared/i18n/language.ts";
import React,{useEffect,useRef,useState}from'react';
import{Shield,EyeOff}from'lucide-react';
/** Shared disclosure for staff actions; permissions and writes stay in the caller. */
export function ModerationActionsMenu({onHide}:{onHide:()=>void}){
 const root=useRef<HTMLDetailsElement>(null),trigger=useRef<HTMLElement>(null);const[open,setOpen]=useState(false),[left,setLeft]=useState<number|undefined>(undefined);
 useEffect(()=>{if(!open)return;const close=()=>root.current?.removeAttribute('open');const away=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))close()};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){close();trigger.current?.focus()}};window.addEventListener('resize',close);document.addEventListener('pointerdown',away);document.addEventListener('keydown',escape);return()=>{window.removeEventListener('resize',close);document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',escape)}},[open]);
 return <details className="moderation-actions-menu" ref={root} onToggle={event=>{const node=event.currentTarget;setOpen(node.open);if(node.open){const rect=node.getBoundingClientRect();setLeft(Math.max(8,Math.min(rect.right-200,window.innerWidth-208))-rect.left)}}}><summary ref={trigger} className="secondary moderation-actions-trigger" aria-label={tr("Действия модерации")} title={tr("Действия модерации")}><Shield size={18} aria-hidden="true"/></summary><div className="moderation-actions-popover" style={left===undefined?undefined:{left,right:'auto'}}><button type="button" onClick={()=>{root.current?.removeAttribute('open');trigger.current?.focus();onHide()}}><EyeOff size={17} aria-hidden="true"/><span>{tr("Скрыть видео")}</span></button></div></details>;
}
