import { pad, dateKey } from './format.js';

export const DAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const SHORT_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const windowsFor = (settings, d) => (settings.hours || {})[d.getDay()] || [];

export function openStatus(settings, now = new Date()) {
  const m = now.getHours() * 60 + now.getMinutes();
  for (const [a, b] of windowsFor(settings, now)) if (m >= toMin(a) && m < toMin(b)) return { open: true, closesAt: b };
  for (let i = 0; i < 8; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    for (const [a] of windowsFor(settings, d)) if (i > 0 || toMin(a) > m) return { open: false, next: { day: i, weekday: d.getDay(), at: a } };
  }
  return { open: false, next: null };
}

export function statusText(st) {
  if (st.open) return `Aberto agora · fecha às ${st.closesAt}`;
  if (!st.next) return 'Fechado de momento';
  const { day, weekday, at } = st.next;
  return `Fechado · abre ${day === 0 ? 'hoje' : day === 1 ? 'amanhã' : DAYS[weekday]} às ${at}`;
}

/** Horas para escolher num pedido (hoje + 2 dias) */
export function scheduleOptions(settings, now = new Date()) {
  const ORD = settings.orders || {};
  const lead = ORD.leadMinutes ?? 30, step = ORD.slotMinutes || 30, out = [];
  if (openStatus(settings, now).open) out.push({ value: 'asap', label: ORD.asapLabel || 'O mais cedo possível' });
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (let day = 0; day < 3; day++) {
    const d = new Date(now); d.setDate(d.getDate() + day); d.setHours(0, 0, 0, 0);
    for (const [a, b] of windowsFor(settings, d)) {
      let t = day === 0 ? Math.max(toMin(a), Math.ceil((nowMin + lead) / step) * step) : toMin(a);
      for (; t <= toMin(b) - step; t += step) {
        out.push({ value: `${dateKey(d)}T${hhmm(t)}`, label: `${day === 0 ? 'Hoje' : day === 1 ? 'Amanhã' : DAYS[d.getDay()]}, ${hhmm(t)}` });
      }
    }
  }
  return out;
}

/** Horas livres para reserva num dia (yyyy-mm-dd). Respeita horário e antecedência mínima. */
export function reservationSlots(settings, dateStr, now = new Date()) {
  if (!dateStr) return [];
  const d = new Date(`${dateStr}T12:00`);
  if (Number.isNaN(d.getTime())) return [];
  const len = settings.reservations?.slotMinutes || 60;
  const adv = (settings.reservations?.minAdvanceHours ?? 2) * 60;
  const isToday = dateKey(d) === dateKey(now);
  const earliest = now.getHours() * 60 + now.getMinutes() + adv;
  const out = [];
  for (const [a, b] of windowsFor(settings, d)) {
    for (let t = toMin(a); t + len <= toMin(b); t += len) {
      if (isToday && t < earliest) continue;
      out.push({ value: `${hhmm(t)}–${hhmm(t + len)}`, label: `${hhmm(t)}–${hhmm(t + len)}` });
    }
  }
  return out;
}

/** Agrupa dias seguidos com o mesmo horário: "Ter a Sex: 12:00–15:00 e 18:00–22:00" */
export function groupedHours(settings) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const txt = d => { const w = (settings.hours || {})[d] || []; return w.length ? w.map(([a, b]) => `${a}–${b}`).join(' e ') : 'Fechado'; };
  const groups = [];
  order.forEach(d => { const last = groups[groups.length - 1]; if (last && last.t === txt(d)) last.days.push(d); else groups.push({ t: txt(d), days: [d] }); });
  return groups.map(g => `${g.days.length > 1 ? `${SHORT_DAYS[g.days[0]]} a ${SHORT_DAYS[g.days[g.days.length - 1]]}` : SHORT_DAYS[g.days[0]]}: ${g.t}`);
}
