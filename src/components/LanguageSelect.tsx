import React,{useSyncExternalStore}from'react';
import{getLanguage,setLanguage,subscribeLanguage,tr}from'../shared/i18n/language.ts';
export function useLanguage(){return useSyncExternalStore(subscribeLanguage,getLanguage,()=> 'ru' as const)}
export function LanguageSelect(){const language=useLanguage();return <label className="language-select"><span className="sr-only">{tr('Язык сайта')}</span><select aria-label={tr('Язык сайта')} value={language} onChange={event=>setLanguage(event.target.value==='en'?'en':'ru')}><option value="ru" lang="ru">Русский</option><option value="en" lang="en">English</option></select></label>}
