import { money, pad } from './format.js';

export const waReady = settings => !!settings.whatsapp && !/X/i.test(settings.whatsapp) && /^\d{9,15}$/.test(settings.whatsapp);
export const waLink = (settings, text) => `https://wa.me/${settings.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const newRef = () => {
  const d = new Date(), a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `BL-${pad(d.getDate())}${pad(d.getMonth() + 1)}-${[0, 1, 2, 3].map(() => a[Math.floor(Math.random() * a.length)]).join('')}`;
};

export function buildOrderMessage(name, o) {
  const L = [`🔥 *NOVO PEDIDO — ${String(name || '').toUpperCase()}*`, `*Referência:* ${o.ref}`, '',
    `*Cliente:* ${o.name}`, `*Contacto:* ${o.phone}`, `*Modalidade:* ${o.modeLabel}`];
  if (o.mode === 'delivery') L.push(`*Zona:* ${o.zone}`, `*Morada:* ${o.address}`);
  L.push(`*Quando:* ${o.whenLabel}`, `*Pagamento:* ${o.payment}`, '', '*PRATOS:*', ...o.lines.map(l => `• ${l.name} × ${l.qty} — ${money(l.amount)}`), '');
  L.push(`*Subtotal:* ${money(o.subtotal)}`);
  if (o.discount) L.push(`*Desconto (${o.promoCode}):* −${money(o.discount)}`);
  if (o.mode === 'delivery') L.push(`*Entrega:* ${o.feeUnknown ? 'a confirmar' : o.fee === 0 ? 'grátis' : money(o.fee)}`);
  L.push(`*TOTAL ESTIMADO: ${money(o.total)}${o.feeUnknown ? ' + entrega' : ''}*`);
  if (o.notes) L.push('', `*Observações:* ${o.notes}`);
  L.push('', 'Pedido enviado pelo website. Aguardamos confirmação de disponibilidade.');
  return L.join('\n');
}

export function buildReservationMessage(name, r) {
  return [`📅 *PEDIDO DE RESERVA — ${String(name).toUpperCase()}*`, '',
    `*Nome:* ${r.name}`, `*Contacto:* ${r.phone}`, `*Espaço:* ${r.space}${r.vip ? ' (VIP)' : ''}`,
    `*Dia:* ${r.dayLabel}`, `*Horário:* ${r.time}`, `*Pessoas:* ${r.guests}`,
    r.minSpend ? `*Consumo mínimo do espaço:* ${money(r.minSpend)}` : '',
    r.notes ? `*Detalhes:* ${r.notes}` : '', '', 'Pedido enviado pelo website. Aguardamos confirmação.'
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
}
