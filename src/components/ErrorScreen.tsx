import{useLanguage}from'./LanguageSelect.tsx';
import{tr}from"../shared/i18n/language.ts";
import{applySEO,pageSEO}from'../shared/seo.ts';
import React from 'react';
import './ErrorScreen.css';
export function ErrorScreen({status=404}:{status?:number}){const language=useLanguage();React.useEffect(()=>{applySEO(document,pageSEO('/not-found'))},[language]);return <section className="error-screen" role="alert"><div className="error-card"><a className="error-brand" href="./">you<span>poisk</span></a><div className="error-scene" aria-hidden="true"><span>{status}</span><i>▶</i></div><h1>{status===404?tr('Эта страница не нашлась'):tr('Что-то пошло не так')}</h1><p>{status===404?tr('Возможно, ссылка устарела или страница недоступна. Хорошие видео всё ещё здесь.'):tr('Не удалось открыть страницу. Попробуйте обновить её немного позже.')}</p><a className="primary" href="./">{tr("К рекомендациям ↗")}</a></div></section>}
/** Never show thrown messages, component stacks or response bodies in the UI. */
export class ErrorBoundary extends React.Component<{children:React.ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true}};render(){return this.state.failed?<ErrorScreen status={500}/>:this.props.children;}}
