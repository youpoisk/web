import {english} from './en.ts';
export type Language='ru'|'en';
export const LANGUAGE_KEY='yp.language.v1';
export interface LanguageStorage {getItem(key:string):string|null;setItem(key:string,value:string):void}
export function readLanguage(storage?:Pick<LanguageStorage,'getItem'>):Language {try{return storage?.getItem(LANGUAGE_KEY)==='en'?'en':'ru'}catch{return 'ru'}}
const storage=():LanguageStorage|undefined=>{try{return typeof window==='undefined'?undefined:window.localStorage}catch{return undefined}};
let language:Language=readLanguage(storage());
const listeners=new Set<()=>void>();
export const getLanguage=()=>language;
export const locale=()=>language==='en'?'en-US':'ru-RU';
function apply(value:Language){language=value;if(typeof document!=='undefined')document.documentElement.lang=value;for(const listener of listeners)listener()}
export function setLanguage(value:Language){if(value!=='ru'&&value!=='en')return;try{storage()?.setItem(LANGUAGE_KEY,value)}catch{/* Keep the choice in memory when storage is unavailable. */}if(value!==language)apply(value)}
export function subscribeLanguage(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener)}}
if(typeof window!=='undefined'){document.documentElement.lang=language;window.addEventListener('storage',event=>{if(event.key===LANGUAGE_KEY||event.key===null){const next=readLanguage(storage());if(next!==language)apply(next)}})}
/** Call only for interface copy. Never pass names, titles, messages or reviews from users. */
export function tr(source:string,values?:Readonly<Record<string,string|number|null>>):string;
export function tr(source:undefined,values?:Readonly<Record<string,string|number|null>>):undefined;
export function tr(source:string|undefined,values?:Readonly<Record<string,string|number|null>>):string|undefined;
export function tr(source:string|undefined,values?:Readonly<Record<string,string|number|null>>):string|undefined{
 if(source===undefined)return undefined;
 const trimmed=source.trim();const translated=language==='en'?(english[source]??(english[trimmed]!==undefined?source.slice(0,source.indexOf(trimmed))+english[trimmed]+source.slice(source.indexOf(trimmed)+trimmed.length):source)):source;
 return values?translated.replace(/\{(\w+)\}/g,(match,key)=>Object.hasOwn(values,key)?String(values[key]):match):translated;
}

/** A fragment carries display language to the API broker without changing its signed query. */
export function authorizationLanguageURL(target:string):string{
 const url=new URL(target);
 if(/^\/auth\/(authorize|logout|password|delete|identity)$/.test(url.pathname)){url.hash='lang='+getLanguage();return url.href}
 return target;
}
