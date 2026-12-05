import{tr}from"../shared/i18n/language.ts";
import React from 'react';
export const peopleSearchPlaceholder='Поиск...';
export function PeopleListSearch({value,onChange}:{value:string;onChange:(value:string)=>void}) {
 return <section className="panel"><h2>{tr("Найти людей")}</h2><input aria-label={tr("Поиск по текущему списку")} placeholder={peopleSearchPlaceholder} value={value} onChange={e=>onChange(e.target.value)}/></section>;
}
