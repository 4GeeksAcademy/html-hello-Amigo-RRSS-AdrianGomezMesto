import { day, ratio } from './analytics.js';

export const num = n => n.toLocaleString('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 });
export const eur = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
export const pct = n => n.toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' %';
export const date = n => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(n);
export const card = 'min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs';
export const empty = '<p class="py-6 text-sm text-slate-500">Sin datos para esta selección.</p>';
export const channelColors = ['text-violet-600', 'text-teal-500', 'text-amber-500'];
const paths = {
  orbit: '<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-40 12 12)"/><circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="2" fill="currentColor"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  layers: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10m-5-17 10 5"/>',
  funnel: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  bulb: '<path d="M8 16a7 7 0 1 1 8 0l-1 2H9zM10 21h4"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M4 6l12-3v3m5 5h-6v4h6"/>',
  cart: '<path d="M2 3h3l3 12h10l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
  heart: '<path d="M12 21 4 13C-2 6 7 0 12 7c5-7 14-1 8 6z"/>',
  trend: '<path d="m2 17 7-7 4 4 8-9m-6 0h6v6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', x: '<path d="m6 6 12 12M6 18 18 6"/>',
  sliders: '<path d="M3 7h6m4 0h8M3 17h10m4 0h4"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".7"/>',
  tiktok: '<path d="M14 4v12a4 4 0 1 1-4-4m4-8c1 4 3 6 7 6"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 6 3-6 3z"/>'
};
export const icon = (key, size = 'size-4') => `<svg aria-hidden="true" class="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
export function change(current, previous) {
  return previous ? (current - previous) / Math.abs(previous) * 100 : null;
}
export function kpi(label, value, delta, description, glyph, color) {
  const tone = delta === null || delta === 0 ? 'bg-slate-100 text-slate-600' : delta > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700';
  return `<article class="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
    <div class="flex items-center gap-2"><span class="grid size-8 shrink-0 place-items-center rounded-lg ${color}">${icon(glyph)}</span><h2 class="text-sm font-semibold text-slate-600">${label}</h2></div>
    <div class="mt-3 flex flex-wrap items-center gap-2"><strong class="text-xl leading-tight tracking-tight sm:text-[1.65rem] 2xl:text-xl">${value}</strong><span title="Variación frente al periodo anterior" class="rounded-md px-1.5 py-0.5 text-[0.66rem] font-semibold ${tone}">${delta === null ? 'Sin base' : `${delta > 0 ? '↗ +' : delta < 0 ? '↘ ' : ''}${pct(delta)}`}</span></div>
    <p class="mt-1 text-xs text-slate-500">${description}</p></article>`;
}
export function distribution(items, total) {
  let offset = 0;
  const arcs = items.map(s => {
    const share = ratio(s.commission, total) * 100;
    const start = offset;
    offset += share;
    return `<circle cx="50" cy="50" r="41" pathLength="100" stroke-dasharray="${share} ${100-share}" stroke-dashoffset="${-start}" class="fill-none stroke-current ${channelColors[s.id]}" stroke-width="10"/>`;
  }).join('');
  return `<div class="relative mx-auto my-3 size-44"><svg viewBox="0 0 100 100" aria-hidden="true" class="-rotate-90"><circle cx="50" cy="50" r="41" class="fill-none stroke-slate-100" stroke-width="10"/>${arcs}</svg>
    <div class="absolute inset-0 grid place-content-center text-center"><span class="text-[0.62rem] font-bold tracking-widest text-slate-500">TOTAL</span><strong class="text-lg tracking-tight">${eur(total)}</strong></div></div>
    <ul class="space-y-2">${items.map(s => `<li class="flex items-center gap-2 text-xs"><i class="size-2 rounded-full bg-current ${channelColors[s.id]}"></i><span class="font-medium">${s.name}</span><strong class="ml-auto">${eur(s.commission)}</strong><span class="w-12 text-right text-slate-500">${pct(ratio(s.commission,total)*100)}</span></li>`).join('')}</ul>${items.length ? '' : empty}`;
}

export function trendChart(rows, days, width) {
  if (!rows.length) return empty;
  const count = Math.min(days, 15);
  const buckets = Array.from({ length: count }, () => ({ commission: 0, conversions: 0 }));
  for (const r of rows) {
    const b = buckets[Math.floor((r.date - day(1-days)) / 86400000 * count / days)];
    b.commission += r.gross * .15;
    b.conversions += r.conversions;
  }
  const left = 44, right = width - 32, top = 14, bottom = 158;
  const x = i => count === 1 ? (left+right)/2 : left + i / (count-1) * (right-left);
  const max = key => Math.ceil(Math.max(1,...buckets.map(b => b[key])) / 4) * 4;
  const euros = max('commission'), conv = max('conversions');
  const points = key => buckets.map((b,i) => `${x(i)},${bottom-b[key]/(key === 'commission' ? euros : conv)*(bottom-top)}`).join(' ');
  const grid = Array.from({length:5}, (_,i) => {
    const y = top + (bottom-top)*i/4;
    return `<path d="M${left} ${y}H${right}" class="stroke-slate-200" stroke-dasharray="3 4"/><text x="${left-7}" y="${y+3}" text-anchor="end">${num(euros*(4-i)/4)}</text><text x="${right+6}" y="${y+3}">${num(conv*(4-i)/4)}</text>`;
  }).join('');
  const tickCount = Math.min(count,width < 440 ? 3 : 5);
  const labels = Array.from({length: tickCount}, (_,i) => {
    const index = Math.round(i*(count-1)/Math.max(1,tickCount-1));
    return `<text x="${x(index)}" y="180" text-anchor="middle">${date(day(1-days+Math.ceil((index+1)*days/count)-1))}</text>`;
  }).join('');
  return `<div class="mt-5 flex flex-wrap gap-4 text-xs text-slate-600"><span class="flex items-center gap-1.5"><i class="h-0.5 w-4 bg-violet-600"></i>Comisiones (€)</span><span class="flex items-center gap-1.5"><i class="w-4 border-t-2 border-dashed border-teal-600"></i>Conversiones</span></div>
    <svg role="img" aria-label="Evolución por intervalos: euros en el eje izquierdo y conversiones en el derecho" viewBox="0 0 ${width} 188" class="mt-4 w-full fill-slate-500 text-[10px]">${grid}${labels}
    <polygon points="${left},${bottom} ${points('commission')} ${right},${bottom}" class="fill-violet-500/10"/>
    <polyline points="${points('commission')}" class="fill-none stroke-violet-600" stroke-width="2.8" stroke-linejoin="round"/>
    <polyline points="${points('conversions')}" class="fill-none stroke-teal-600" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"/>
    ${count === 1 ? ['commission','conversions'].map((key,i) => `<circle cx="${x(0)}" cy="${bottom-buckets[0][key]/(i ? conv : euros)*(bottom-top)}" r="3" class="${i ? 'fill-teal-600' : 'fill-violet-600'}"/>`).join('') : ''}</svg>`;
}
