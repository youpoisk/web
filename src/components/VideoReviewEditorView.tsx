import React from 'react';
import {PenLine} from 'lucide-react';
type Props={draft:string;length:number;saved:boolean;dirty:boolean;loading:boolean;saving:boolean;loadError:boolean;status:'ready'|'pending'|'blocked';message:string;onDraft:(text:string)=>void;onSave:()=>void;onReload:()=>void;deleteControl:React.ReactNode};
/** Presentational editor: the parent owns revisions, privacy and all writes. */
export function VideoReviewEditorView(p:Props){return <section className="panel video-review-editor" id="review" aria-busy={p.loading||p.saving}>
 <div className="review-editor-heading"><span className="review-editor-icon"><PenLine size={21} aria-hidden="true"/></span><div><h2>Ваша рецензия</h2><p>Поделитесь впечатлениями о видео.</p></div>{p.saved&&<span className="review-editor-badge">{p.dirty?'Есть изменения':'Опубликована'}</span>}</div>
 {p.loading&&<p className="muted" role="status">Загружаем рецензию…</p>}
 {p.status==='ready'&&<><div className="review-editor-label"><label htmlFor="video-review-draft">Текст рецензии</label><span className={p.length>1000?'review-editor-count over-limit':'review-editor-count'}>{p.length} / 1000</span></div><textarea id="video-review-draft" className="review-editor-input" aria-describedby="video-review-hint" aria-invalid={p.length>1000||undefined} value={p.draft} disabled={p.loading||p.saving||p.loadError} onChange={e=>p.onDraft(e.target.value)} placeholder="Что понравилось, с чем не согласны и кому посоветуете это видео?"/><p className="review-editor-hint" id="video-review-hint">Без ссылок и оскорблений. Видимость зависит от ваших настроек приватности.</p></>}
 {p.status==='pending'&&!p.loading&&<p className="muted" role="status">Проверяем возможность редактирования…</p>}
 {p.status==='blocked'&&<p className="muted">Написание рецензий недоступно для заблокированного аккаунта.{p.saved&&' Текст рецензии скрыт: ****'}</p>}
 <div className="review-editor-footer"><span className="review-editor-state">{p.status==='ready'&&!p.loading&&!p.loadError&&(p.dirty?'Изменения не сохранены':p.saved?'Рецензия сохранена':'До 1000 символов')}</span><div className="actions">{p.status==='ready'&&<button className="primary" disabled={p.loading||p.saving||p.loadError||p.length<1||p.length>1000||!p.dirty} onClick={p.onSave}>{p.saving?'Сохраняем…':'Сохранить рецензию'}</button>}{p.deleteControl}{p.loadError&&<button className="secondary" disabled={p.loading||p.saving} onClick={p.onReload}>Повторить загрузку</button>}</div></div>
 {p.message&&<p className="review-editor-message" role="status">{p.message}</p>}
 </section>}
