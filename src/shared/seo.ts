import{tr,getLanguage}from'./i18n/language.ts';
import {publicRoute,routeHref} from './public-routes.ts';
export const SITE_URL='https://youpoisk.github.io/web/';
export type SEO={title:string;description:string;canonical:string|null;index:boolean;schema:Record<string,unknown>|null};
export function pageSEO(route:string,data?:{title?:string|null;name?:string|null}|null):SEO{
 const base={title:tr('YouPoisk — оценки и рецензии на видео YouTube'),description:tr('Находите видео YouTube, читайте оценки и рецензии, сохраняйте находки и делитесь ими с друзьями.'),canonical:null as string|null,index:false,schema:null as Record<string,unknown>|null};
 if(!publicRoute(route))return {...base,title:tr('Страница YouPoisk'),description:tr('Личный раздел YouPoisk.')};
 const canonical=new URL(routeHref(route),SITE_URL).href;
 if(route==='/')return {...base,canonical,index:true,schema:{'@context':'https://schema.org','@type':'WebSite',name:'YouPoisk',url:SITE_URL,inLanguage:getLanguage()}};
 if(route==='/authors')return {...base,title:tr('Авторы — YouPoisk'),canonical,index:true};
 if(route==='/channels')return {...base,title:tr('Каналы YouTube с оценками и рецензиями — YouPoisk'),description:tr('Каналы, чьи видео оценивают и обсуждают пользователи YouPoisk.'),canonical,index:true,schema:{'@context':'https://schema.org','@type':'CollectionPage',name:tr('Каналы YouTube'),url:canonical}};
 if(!data)return {...base,title:tr('Страница недоступна — YouPoisk')};
 const label=(route.startsWith('/video/')?data.title:data.name)?.trim();
 if(!label)return {...base,title:tr('Страница недоступна — YouPoisk')};
 return {...base,title:label.slice(0,180)+' — YouPoisk',description:(route.startsWith('/video/')?tr('Оценки и рецензии на видео «'):tr('Видео канала «'))+label.slice(0,220)+tr('» в YouPoisk.'),canonical,index:true};
}
export function applySEO(doc:Document,seo:SEO):void{
 doc.title=seo.title;
 const meta=(key:string,value:string,property=false)=>{const attr=property?'property':'name';let node=doc.head.querySelector<HTMLMetaElement>('meta['+attr+'="'+key+'"]');if(!node){node=doc.createElement('meta');node.setAttribute(attr,key);doc.head.append(node)}node.content=value};
 meta('description',seo.description);meta('robots',seo.index?'index,follow':'noindex,follow');
 meta('og:title',seo.title,true);meta('og:description',seo.description,true);meta('og:type','website',true);meta('og:site_name','YouPoisk',true);meta('og:locale',getLanguage()==='en'?'en_US':'ru_RU',true);meta('twitter:card','summary');meta('twitter:title',seo.title);meta('twitter:description',seo.description);
 doc.head.querySelector('link[rel="canonical"]')?.remove();doc.head.querySelector('meta[property="og:url"]')?.remove();
 if(seo.canonical){const link=doc.createElement('link');link.rel='canonical';link.href=seo.canonical;doc.head.append(link);meta('og:url',seo.canonical,true)}
 doc.head.querySelector('#seo-schema')?.remove();if(seo.schema){const script=doc.createElement('script');script.id='seo-schema';script.type='application/ld+json';script.textContent=JSON.stringify(seo.schema);doc.head.append(script)}
}
