import React,{useEffect,useRef,useSyncExternalStore}from'react';
import{Check,Languages}from'lucide-react';
import{getLanguage,setLanguage,subscribeLanguage,tr,type Language}from'../shared/i18n/language.ts';
export function useLanguage(){return useSyncExternalStore(subscribeLanguage,getLanguage,()=> 'ru' as const)}
export function LanguageSelect(){
 const language=useLanguage(),details=useRef<HTMLDetailsElement>(null),trigger=useRef<HTMLElement>(null);
 useEffect(()=>{
  const close=(event:PointerEvent)=>{if(event.target instanceof Node&&!details.current?.contains(event.target)&&details.current)details.current.open=false};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&details.current?.open){event.preventDefault();details.current.open=false;trigger.current?.focus()}};
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape)};
 },[]);
 const choose=(value:Language)=>{setLanguage(value);if(details.current)details.current.open=false;trigger.current?.focus()};
 return <details className="language-select" ref={details}>
  <summary className="icon-btn language-trigger" ref={trigger} aria-label={tr('Язык сайта')} title={tr('Язык сайта')}><Languages size={20} aria-hidden="true"/></summary>
  <div className="language-options" role="group" aria-label={tr('Язык сайта')}>
   {(['ru','en'] as const).map(value=><button type="button" key={value} lang={value} aria-pressed={language===value} onClick={()=>choose(value)}><span>{value==='ru'?'Русский':'English'}</span>{language===value&&<Check size={16} aria-hidden="true"/>}</button>)}
  </div>
 </details>;
}
