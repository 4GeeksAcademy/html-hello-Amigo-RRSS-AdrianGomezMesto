import { ratio } from './analytics.js';
import { card, change, channelColors, date, empty, eur, icon, num, pct } from './ui.js';

const moneyKeys = ['price','gross','commission','cost','cpa','cpc','average'];
const percentKeys = ['roi','engagement','conversion','ctr'];
const labels = {
  name: 'Nombre', price: 'Precio', units: 'Uds. vendidas', gross: 'Ingresos brutos', commission: 'Comisiones',
  cost: 'Costes', roi: 'ROI', status: 'Rendimiento', reach: 'Alcance', impressions: 'Impresiones', interactions: 'Interacciones',
  engagement: 'Engagement', clicks: 'Clics', conversions: 'Conversiones', conversion: 'Tasa conv.', platformName: 'Plataforma',
  productName: 'Producto', date: 'Última actividad', posts: 'Publicaciones', stories: 'Stories', reels: 'Reels', videos: 'Vídeos',
  likes: 'Me gusta', comments: 'Comentarios', shares: 'Compartidos', saves: 'Guardados', ctr: 'CTR', cpc: 'CPC', cpa: 'CPA', average: 'Precio medio de venta'
};
export const reportColumns = {
  products: ['name','price','units','gross','commission','cost','roi','status'],
  platforms: ['name','reach','interactions','engagement','clicks','conversions','commission','roi'],
  campaigns: ['name','platformName','productName','date','reach','clicks','conversions','commission','roi','status'],
  activity: ['name','posts','stories','reels','videos','likes','comments','shares','saves']
};
const firstColumn = { products: 'Producto', platforms: 'Plataforma', campaigns: 'Campaña', activity: 'Plataforma' };
export const rating = roi => roi >= 100 ? 'Alto' : roi >= 0 ? 'Medio' : 'Bajo';
export function formatted(key, value) {
  if (moneyKeys.includes(key)) return eur(value);
  if (percentKeys.includes(key)) return pct(value);
  if (key === 'date') return date(value);
  return typeof value === 'number' ? num(value) : value;
}
const statusColor = { Alto: 'bg-emerald-50 text-emerald-700', Medio: 'bg-amber-50 text-amber-800', Bajo: 'bg-rose-50 text-rose-700' };
export function table(id, rows, sort) {
  const keys = reportColumns[id];
  const sorted = [...rows].sort((a,b) => {
    const key = sort.key;
    const cmp = key === 'status' ? a.roi-b.roi : typeof a[key] === 'string' ? a[key].localeCompare(b[key], 'es') : a[key]-b[key];
    return cmp * sort.direction;
  });
  return `<div tabindex="0" role="region" aria-label="Tabla de ${firstColumn[id]}, desplazamiento horizontal" class="overflow-x-auto"><table class="w-full whitespace-nowrap text-left text-xs"><caption class="sr-only">${firstColumn[id]}: resultados filtrados</caption>
    <thead class="bg-slate-50 text-slate-600"><tr>${keys.map(k => `<th scope="col" aria-sort="${sort.key !== k ? 'none' : sort.direction === 1 ? 'ascending' : 'descending'}"><button data-sort="${id}:${k}" class="w-full px-3 py-3 text-left hover:text-violet-700">${k === 'name' ? firstColumn[id] : labels[k]} <span aria-hidden="true">${k === sort.key ? sort.direction === 1 ? '↑' : '↓' : '↕'}</span></button></th>`).join('')}</tr></thead>
    <tbody class="divide-y divide-slate-100">${sorted.map(r => `<tr>${keys.map(k => k === 'name' ? `<th scope="row" class="px-3 py-3 font-semibold">${r.name}</th>` :
      `<td class="px-3 py-3">${k === 'status' ? `<span class="rounded-full px-2 py-1 font-semibold ${statusColor[r.status]}">${r.status}</span>` : formatted(k,r[k])}</td>`).join('')}</tr>`).join('') || `<tr><td class="px-3" colspan="${keys.length}">${empty}</td></tr>`}</tbody></table></div>`;
}
function metrics(row, keys) {
  return `<dl class="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">${keys.map(k => `<div><dt class="text-xs text-slate-500">${labels[k]}</dt><dd class="text-sm font-semibold">${formatted(k,row[k])}</dd></div>`).join('')}</dl>`;
}
const title = (id, name, content) => `<section id="${id}" class="min-w-0 scroll-mt-4"><h2 class="mb-3 text-xl font-bold tracking-tight">${name}</h2>${content}</section>`;
export function drivers(groups, total, sorts) {
  const platformCards = [...groups.platforms].sort((a,b) => b.roi-a.roi).map((s,i) =>
    `<article class="${card}"><div class="flex items-center gap-2"><span class="${channelColors[s.id]}">${icon(s.name.toLowerCase(),'size-5')}</span><h3 class="font-bold">${s.name}</h3>${i === 0 ? '<span class="ml-auto rounded-full bg-violet-50 px-2 py-1 text-[0.65rem] font-semibold text-violet-700">Mayor ROI</span>' : ''}</div>
    <p class="mt-4 text-2xl font-bold">${eur(s.commission)}</p><p class="text-xs text-slate-500">Comisiones generadas</p>${metrics(s,['roi','engagement','reach','impressions','interactions','clicks','conversions','conversion'])}</article>`);
  const productCards = [...groups.products].sort((a,b) => b.commission-a.commission).map((s,i) =>
    `<article class="${card}"><div class="flex items-center gap-2"><span class="rounded-md bg-violet-50 px-2 py-1 text-xs font-bold text-violet-700">0${i+1}</span><h3 class="font-bold">${s.name}</h3></div><p class="mt-3 text-xl font-bold">${eur(s.commission)}</p><p class="text-xs text-slate-500">Comisiones generadas</p>${metrics(s,['price','units','gross','conversions','engagement','conversion'])}</article>`);
  const grid = contents => `<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">${contents.join('') || empty}</div>`;
  const stages = [['Alcance',total.reach],['Clics',total.clicks],['Visitas al producto',total.visits],['Conversiones',total.conversions],['Ventas confirmadas',total.units]];
  return title('plataformas','Rendimiento por plataforma',grid(platformCards)) + title('productos','Rendimiento por producto',grid(productCards)) +
    `<div class="grid gap-4 xl:grid-cols-2">` + title('embudo','Embudo de conversión',`<article class="${card}"><p class="mb-4 text-xs text-slate-500">Volumen y paso desde la etapa anterior</p><ol class="space-y-3">${stages.map(([label,value],i) =>
      `<li><div class="flex items-baseline gap-2 text-sm"><span>${label}</span><strong class="ml-auto">${num(value)}</strong><small class="w-16 text-right text-slate-500">${i ? pct(ratio(value,stages[i-1][1])*100) : 'Base'}</small></div>
      <svg class="mt-1 h-1.5 w-full rounded-full bg-slate-100" aria-hidden="true"><rect height="100%" width="${ratio(value,total.reach)*100}%" class="fill-violet-500"/></svg></li>`).join('')}</ol></article>`) +
    title('actividad','Actividad y engagement',`<article class="${card}"><p class="mb-4 text-xs text-slate-500">Contenido publicado y reacciones por canal</p>${table('activity',groups.platforms,sorts.activity)}<h3 class="mt-4 text-sm font-bold">Eficiencia global</h3>${metrics(total,['ctr','cpc','cpa','average'])}</article>`) + '</div>';
}

export function insights(g, total, prev) {
  const messages = [];
  const opportunities = [];
  function add(severity, text) {
    messages.push([severity, text]);
    if (severity !== 'Positiva') opportunities.push(text);
  }
  const fallen = g.campaigns.map(c => ({ c, delta: change(c.conversion,prev.campaigns.find(p => p.id===c.id)?.conversion) })).filter(x => x.delta !== null && x.delta < -10).sort((a,b) => a.delta-b.delta)[0];
  if (fallen) add('Aviso', `Revisa ${fallen.c.name}: su tasa de conversión ha caído un ${pct(-fallen.delta)}.`);
  const tt = g.platforms.find(s => s.id === 1);
  const lift = tt && change(tt.engagement,prev.platforms.find(p => p.id === 1)?.engagement);
  if (lift > 0) add('Positiva', `El engagement de TikTok sube un ${pct(lift)} frente al periodo anterior.`);
  const growing = g.products.map(p => ({ p, delta: change(p.commission,prev.products.find(s => s.id === p.id)?.commission) })).filter(x => x.delta > 0).sort((a,b) => b.delta-a.delta)[0];
  if (growing) add('Positiva', `${growing.p.name} destaca: sus comisiones crecen un ${pct(growing.delta)}.`);
  const loss = [...g.campaigns].sort((a,b) => a.roi-b.roi)[0];
  if (loss?.roi < 0) add('Crítica', `Revisa la inversión de ${loss.name}: ROI del ${pct(loss.roi)}.`);
  const low = [...g.platforms].sort((a,b) => a.roi-b.roi)[0];
  if (low && low.roi < total.roi) add('Aviso', `Optimiza ${low.name}: su ROI (${pct(low.roi)}) está por debajo del global.`);
  const best = [...g.campaigns].sort((a,b) => b.conversion-a.conversion)[0];
  if (best && best.conversion > total.conversion) add('Positiva', `${best.name} supera la conversión media: ${pct(best.conversion)} frente a ${pct(total.conversion)}.`);
  const tones = { Positiva: 'text-emerald-700 bg-emerald-50', Aviso: 'text-amber-800 bg-amber-50', Crítica: 'text-rose-700 bg-rose-50' };
  const ranks = (label,rows,key) => `<h4 class="mt-4 text-xs font-bold text-slate-500">${label}</h4><ol>${[...rows].sort((a,b) => b[key]-a[key]).slice(0,3).map((s,i) => `<li class="flex items-center gap-2 border-b border-slate-100 py-2 text-sm"><span class="text-xs font-bold text-violet-600">0${i+1}</span>${s.name}<strong class="ml-auto">${formatted(key,s[key])}</strong></li>`).join('') || `<li>${empty}</li>`}</ol>`;
  return `<article class="${card}"><h3 class="font-bold">Señales del periodo</h3><ul class="mt-3 divide-y divide-slate-100">${messages.map(([level,text]) => `<li class="space-y-1 py-3"><span class="rounded-md px-2 py-1 text-xs font-semibold ${tones[level]}">${level}</span><p class="mt-2 text-sm">${text}</p></li>`).join('') || '<li class="py-2 text-sm">Sin alertas para esta selección.</li>'}</ul></article>
    <article class="${card}"><h3 class="font-bold">Rankings de rendimiento</h3>${ranks('Top productos · Comisiones',g.products,'commission')}${ranks('Top plataformas · ROI',g.platforms,'roi')}${ranks('Top campañas · Conversiones',g.campaigns,'conversions')}
    <h4 class="mt-4 text-xs font-bold text-slate-500">Oportunidades de mejora</h4><ul class="mt-2 list-inside list-disc space-y-1 text-sm">${opportunities.map(t => `<li>${t}</li>`).join('') || '<li>Sin oportunidades detectadas en esta selección.</li>'}</ul></article>`;
}
