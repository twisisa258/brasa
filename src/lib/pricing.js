import { money } from './format.js';

export const subtotalOf = (lines, byId) => lines.reduce((s, l) => s + (byId.get(l.id)?.price || 0) * l.qty, 0);

export function promoFor(settings, code, subtotal) {
  const p = (settings.promos || []).find(x => x.active && x.code.toLowerCase() === String(code).trim().toLowerCase());
  if (!p) return { ok: false, why: 'Código inválido.' };
  if (subtotal < (p.min || 0)) return { ok: false, why: `Este código vale a partir de ${money(p.min)}.` };
  const raw = p.type === 'percent' ? Math.round(subtotal * p.value / 100) : p.value;
  return { ok: true, promo: p, discount: Math.min(subtotal, raw) };
}

export function quote(settings, subtotal, mode, zone, promoCode) {
  const FUL = settings.fulfilment || {};
  const pr = promoCode ? promoFor(settings, promoCode, subtotal) : null;
  const discount = pr?.ok ? pr.discount : 0;
  const after = subtotal - discount;
  const d = FUL.delivery || {};
  let fee = 0, feeUnknown = false;
  if (mode === 'delivery') {
    if (d.freeAbove && after >= d.freeAbove) fee = 0;
    else if (zone && zone.fee != null) fee = zone.fee;
    else feeUnknown = true;
  }
  const minimum = mode === 'delivery' ? (d.minimum || 0) : (FUL.pickup?.minimum || 0);
  return { subtotal, discount, promo: pr?.ok ? pr.promo : null, fee, feeUnknown, minimum, belowMin: subtotal < minimum, total: after + fee };
}

export const feeText = q => (q.feeUnknown ? 'A confirmar' : q.fee === 0 ? 'Grátis' : money(q.fee));
