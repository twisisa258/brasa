import { describe, expect, it } from 'vitest';
import { defaultSettings } from '../data/defaults.js';
import { openStatus, reservationSlots, scheduleOptions, groupedHours } from '../lib/hours.js';
import { promoFor, quote } from '../lib/pricing.js';
import { waReady } from '../lib/whatsapp.js';
import { throttle } from '../hooks/index.js';

const S = defaultSettings;
const at = (iso) => new Date(iso);   // 2026-12-01 é terça-feira

describe('horários', () => {
  it('aberto na terça às 13:00', () => expect(openStatus(S, at('2026-12-01T13:00')).open).toBe(true));
  it('fechado na terça às 16:00 e abre às 18:00', () => { const s = openStatus(S, at('2026-12-01T16:00')); expect(s.open).toBe(false); expect(s.next.at).toBe('18:00'); });
  it('segunda está fechada', () => expect(reservationSlots(S, '2026-11-30', at('2026-11-29T10:00'))).toEqual([]));
  it('reservas respeitam antecedência de 2h', () => { const v = reservationSlots(S, '2026-12-01', at('2026-12-01T12:30')).map(x => x.value); expect(v[0]).toBe('18:00–19:00'); });
  it('agendamento só dentro do horário', () => scheduleOptions(S, at('2026-12-01T16:00')).forEach(o => { if (o.value !== 'asap') expect(['12', '13', '14', '18', '19', '20', '21']).toContain(o.value.slice(11, 13)); }));
  it('agrupa dias iguais', () => expect(groupedHours(S)[1]).toMatch(/Ter a Sex/));
});

describe('preços', () => {
  it('código inválido e mínimo', () => { expect(promoFor(S, 'xx', 2000).ok).toBe(false); expect(promoFor(S, 'brasa10', 500).ok).toBe(false); expect(promoFor(S, 'brasa10', 2000).discount).toBe(200); });
  it('entrega: taxa da zona, grátis acima, a confirmar', () => {
    const z = S.fulfilment.delivery.zones;
    expect(quote(S, 1000, 'delivery', z[0], '').total).toBe(1100);
    expect(quote(S, 3000, 'delivery', z[0], '').fee).toBe(0);
    expect(quote(S, 1000, 'delivery', z[2], '').feeUnknown).toBe(true);
    expect(quote(S, 500, 'delivery', z[0], '').belowMin).toBe(true);
    expect(quote(S, 500, 'pickup', null, '').belowMin).toBe(false);
  });
});

describe('whatsapp', () => { it('placeholder não é válido', () => { expect(waReady(S)).toBe(false); expect(waReady({ whatsapp: '258841234567' })).toBe(true); }); });

describe('throttle', () => { it('executa já e limita a repetição', () => { let n = 0; const t = throttle(() => n++, 1000); t(); t(); t(); expect(n).toBe(1); t.cancel(); }); });
