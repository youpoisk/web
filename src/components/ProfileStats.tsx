import{tr,locale}from"../shared/i18n/language.ts";
import React from'react';
type Counts={library_videos:number|null;ratings_count:number|null;friends_count:number|null;following_count:number|null};
export function ProfileStats({counts}:{counts:Counts|null}){
 const fields:[keyof Counts,string][]=[['library_videos','Видео в подборке'],['ratings_count','Оценки видео и каналов'],['friends_count','Друзья'],['following_count','Подписки']];
 return <div className="stats profile-stats" aria-label={tr("Статистика профиля")}>{fields.map(([field,label])=><div key={field}><b className={counts?.[field]===null?'stat-hidden':''}>{!counts?<span aria-label={tr("Значение загружается или недоступно")}>—</span>:counts[field]===null?tr('Скрыто'):counts[field]!.toLocaleString(locale())}</b><span>{tr(label)}</span></div>)}</div>;
}
