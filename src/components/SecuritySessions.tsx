import{tr,locale}from"../shared/i18n/language.ts";
import React, { useEffect, useRef, useState } from 'react';
import { ApiError, type ApiClient } from '../shared/api/client.ts';
import { activeDevices, loadDevices, revokeDevice, revokeOtherDevices, type Device } from '../shared/auth/devices.ts';

/** Account-keyed by parent. Current-device exit uses the site's auth coordinator. */
export function SecuritySessions({ client, onLogout }: { client: Pick<ApiClient, 'request'>; onLogout: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const [items, setItems] = useState<Device[]>([]), [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState(false);
  const [failedAfter, setFailedAfter] = useState<string | null>(null), [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState<{id: string; label: string} | 'others' | null>(null);
  const generation = useRef(0), serial = useRef(0), reading = useRef(false), busy = useRef(false);
  async function load(after: string | null, signal?: AbortSignal) {
    const stamp = generation.current, read = ++serial.current; reading.current = true; setLoading(true); setError(false);
    try {
      const page = await loadDevices(client, after, signal);
      if (stamp !== generation.current || read !== serial.current) return;
      setItems(prev => after ? [...prev, ...page.items.filter(x => !prev.some(y => y.id === x.id))] : page.items); setNext(page.next);
    } catch {
      if (stamp === generation.current && read === serial.current && !signal?.aborted) { setError(true); setFailedAfter(after); }
    } finally { if (stamp === generation.current && read === serial.current) { reading.current = false; setLoading(false); } }
  }
  useEffect(() => {
    generation.current++; const ctl = new AbortController(); void load(null, ctl.signal);
    const tick = () => setNow(Date.now());
    const refresh = () => {
      tick();
      if (document.visibilityState === 'visible' && !reading.current && !busy.current) {
        setConfirm(null); void load(null, ctl.signal);
      }
    };
    const timer = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', refresh); window.addEventListener('focus', refresh);
    return () => { generation.current++; ctl.abort(); clearInterval(timer); document.removeEventListener('visibilitychange', refresh); window.removeEventListener('focus', refresh); };
  }, [client]);
  function read(after: string | null) { if (!reading.current && !busy.current) { setConfirm(null); void load(after); } }
  async function revoke() {
    if (!confirm || reading.current || busy.current) return;
    const stamp = generation.current, target = confirm; busy.current = true; setSaving(true); setMessage('');
    try {
      if (target === 'others') await revokeOtherDevices(client); else await revokeDevice(client, target.id);
      if (stamp !== generation.current) return;
      setConfirm(null);
      if (target === 'others') { setItems(prev => prev.filter(x => x.current)); setNext(null); await load(null); }
      else setItems(prev => prev.filter(x => x.id !== target.id));
      if (stamp === generation.current) setMessage('');
    } catch (failure) {
      if (stamp === generation.current) setMessage(failure instanceof ApiError && failure.status === 429 ? 'Слишком много действий подряд. Попробуйте позже.' : 'Не удалось подтвердить завершение сессии. Обновите список или повторите попытку.');
    } finally { if (stamp === generation.current) { busy.current = false; setSaving(false); } }
  }
  const visibleItems = activeDevices(items, now);
  return <section className="panel form-panel" aria-busy={loading || saving}>
    <h2>{tr("Активные сессии")}</h2>
    <p className="muted">{tr("Только действующие входы на сайте и в расширении. Завершённые и просроченные сессии не показываются. Новый вход на сайт автоматически завершает предыдущий web-вход. Сессии расширения независимы.")}</p>
    <div className="actions"><button className="secondary" disabled={loading || saving} onClick={() => read(null)}>{tr("Обновить список")}</button><button className="secondary" disabled={loading || saving || error} onClick={() => { setMessage(''); setConfirm('others'); }}>{tr("Выйти на остальных устройствах")}</button></div>
    {loading && <p role="status">{tr("Загружаем сессии…")}</p>}
    {error && <p role="alert">{tr("Не удалось загрузить сессии. ")}<button disabled={loading || saving} onClick={() => read(failedAfter)}>{tr("Повторить")}</button></p>}
    {!loading && !error && !visibleItems.length && <p className="notice">{tr("Нет доступных сессий. Обновите список.")}</p>}
    {visibleItems.map(it => <article className="review" key={it.id}>
      <h3>{it.device_label || (it.client_type === 'web' ? tr('Сайт') : tr('Расширение'))}{it.current ? tr(' · текущая сессия') : ''}</h3>
      <p className="small muted">{tr("Активна · ")}{it.client_type === 'web' ? tr('Сайт') : tr('Расширение')}{tr(" · действует до ")}{new Date(it.expires_at).toLocaleString(locale())}</p>
      {it.current ? <button className="secondary" disabled={loading || saving} onClick={onLogout}>{tr("Выйти на этом устройстве")}</button> : <button className="secondary" disabled={loading || saving || error} onClick={() => { setMessage(''); setConfirm({id: it.id, label: it.device_label || (it.client_type === 'web' ? 'Сайт' : 'Расширение')}); }}>{tr("Завершить сессию")}</button>}
    </article>)}
    {next && <button className="secondary" disabled={loading || saving} onClick={() => read(next)}>{tr("Показать ещё")}</button>}
    {confirm && <div className="notice" role="group" aria-label={tr("Подтверждение завершения сессий")}>
      <p>{confirm === 'others' ? tr('Завершить все остальные сессии, включая ещё не загруженные устройства? Текущая сессия останется активной.') : tr("Завершить сессию «{0}»? На этом устройстве потребуется новый вход.",{0:confirm.label})}</p>
      <div className="actions"><button className="primary" disabled={loading || saving} onClick={() => void revoke()}>{tr("Подтвердить завершение")}</button><button className="secondary" disabled={saving} onClick={() => setConfirm(null)}>{tr("Отмена")}</button></div>
    </div>}
    <p role="status">{tr(message)}</p>
  </section>;
}
