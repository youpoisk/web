import{tr}from"../shared/i18n/language.ts";
import React,{useSyncExternalStore} from 'react';
import {Moon,Sun} from 'lucide-react';
type Theme='light'|'dark';
declare global {interface Window {YPTheme?:{get():Theme;set(value:Theme):void;subscribe(listener:()=>void):()=>void}}}
const subscribe=(listener:()=>void)=>window.YPTheme?.subscribe(listener)??(()=>{});
const snapshot=()=>window.YPTheme?.get()??'light';
export function ThemeToggle(){
 const theme=useSyncExternalStore(subscribe,snapshot,()=> 'light' as Theme);
 const dark=theme==='dark',label=dark?'Включить светлую тему':'Включить тёмную тему';
 return <button type="button" className="icon-btn theme-toggle" title={tr(label)} aria-label={tr(label)} aria-pressed={dark} onClick={()=>window.YPTheme?.set(dark?'light':'dark')}>{dark?<Sun size={20} aria-hidden="true"/>:<Moon size={20} aria-hidden="true"/>}</button>;
}
