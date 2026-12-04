import { campaigns, day, demoRows, periodDays, platforms, products, selectRows, summarize, today } from './analytics.js';
import { card, change, date, distribution, eur, icon, kpi, num, pct, trendChart } from './ui.js';
import { drivers, formatted, insights, rating, table } from './reports.js';

const $ = id => document.getElementById(id);
const source = demoRows();
const defaults = { period: '30', platform: '', product: '', campaign: '', query: '' };
const filters = { ...defaults };
const sorts = Object.fromEntries(['products','platforms','campaigns','activity'].map(key =>
  [key,{ key: key === 'activity' ? 'name' : 'commission', direction: key === 'activity' ? 1 : -1 }]));
let current = [];
let groups;
const nav = [
  ['WORKSPACE', [['resumen','Resumen general','grid']]],
  ['ANÁLISIS', [['plataformas','Plataformas','layers'],['productos','Productos','box'],['embudo','Embudo de conversión','funnel'],['actividad','Actividad','activity']]],
  ['INFORMES', [['operaciones','Detalle operacional','table'],['insights','Alertas y rankings','bulb']]]
];
const links = nav.flatMap(([,items]) => items);
$('navigation').innerHTML = nav.map(([name,items]) => `<div><p class="mb-2 px-3 text-[0.62rem] font-semibold tracking-[.17em] text-slate-400">${name}</p>${items.map(([id,text,glyph]) => `<a href="#${id}" class="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/10 aria-[current=location]:bg-violet-500/20 aria-[current=location]:text-violet-200">${icon(glyph,'size-[1.1rem]')}${text}</a>`).join('')}</div>`).join('');
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon,el.dataset.icon === 'orbit' ? 'size-7' : 'size-4'); });
const options = (first,items) => [['',first],...items.map((s,i) => [i,s])];
const selectors = [
  ['period','Periodo',[['7','Últimos 7 días'],['30','Últimos 30 días'],['90','Últimos 90 días'],['year','Año actual']]],
  ['platform','Plataforma',options('Plataformas',platforms)],['product','Producto',options('Productos',products.map(p => p.name))],
  ['campaign','Campaña',options('Campañas',campaigns.map(c => c.name))]
];
$('selects').innerHTML = selectors.map(([id,label,opts]) => `<label class="min-w-0 max-w-full"><span class="sr-only">${label}</span><select id="${id}" class="max-w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700">${opts.map(([v,s]) => `<option value="${v}" ${String(v)===defaults[id]?'selected':''}>${s}</option>`).join('')}</select></label>`).join('');
const sections = [['products','Productos'],['platforms','Plataformas'],['campaigns','Campañas']];
$('tables').innerHTML = sections.map(([id,title]) => `<article class="${card}"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 class="font-bold">${title}</h3>${id === 'campaigns' ? '<label class="text-xs font-medium">Buscar campaña <input id="query" type="search" placeholder="Nombre de campaña…" class="ml-1 rounded-lg border border-slate-300 px-2 py-2"></label>' : ''}</div><div id="table-${id}"></div></article>`).join('');

function groupData(rows) {
  function group(items,key,details) {
    return items.flatMap((_,id) => {
      const subset = rows.filter(r => r[key] === id);
      if (!subset.length) return [];
      const summary = summarize(subset);
      return [{ id,...details(id),...summary,status:rating(summary.roi),date:subset.at(-1).date }];
    });
  }
  return {
    platforms: group(platforms,'platform',i => ({name:platforms[i]})),
    products: group(products,'product',i => products[i]),
    campaigns: group(campaigns,'id',i => ({name:campaigns[i].name, platformName:platforms[campaigns[i].platform], productName:products[campaigns[i].product].name}))
  };
}
const kpiSpecs = [
  ['Comisiones','commission',eur,'Ingresos de la creadora','wallet','bg-violet-100 text-violet-700'],
  ['Ventas totales','gross',eur,'Facturación bruta confirmada','cart','bg-blue-50 text-blue-700'],
  ['Conversiones','conversions',num,'Pedidos antes de confirmación','target','bg-emerald-50 text-emerald-700'],
  ['Alcance total','reach',num,'Alcance acumulado de campañas','users','bg-sky-50 text-sky-700'],
  ['Engagement rate','engagement',pct,'Interacciones sobre alcance','heart','bg-pink-50 text-pink-700'],
  ['ROI global','roi',pct,'Retorno neto sobre costes','trend','bg-amber-50 text-amber-700']
];
function drawTrend() {
  $('trend').innerHTML = trendChart(current,periodDays(filters.period),Math.max(220,$('trend').clientWidth));
}
function render() {
  current = selectRows(source,filters);
  const previous = selectRows(source,filters,true);
  groups = groupData(current);
  const total = summarize(current), prev = summarize(previous);
  $('header-period').textContent = `${date(day(1-periodDays(filters.period)))} – ${date(today)} ${new Date(today).getUTCFullYear()}`;
  $('result-status').textContent = `${groups.campaigns.length} campañas. Comisiones: ${eur(total.commission)}.`;
  $('kpis').innerHTML = kpiSpecs.map(([label,key,format,description,glyph,color]) =>
    kpi(label,format(total[key]),change(total[key],prev[key]),description,glyph,color)).join('');
  $('distribution').innerHTML = distribution(groups.platforms,total.commission);
  drawTrend();
  $('drivers').innerHTML = drivers(groups,total,sorts);
  sections.forEach(([id]) => { $(`table-${id}`).innerHTML = table(id,groups[id],sorts[id]); });
  $('insight-content').innerHTML = insights(groups,total,groupData(previous));
  $('export').disabled = !current.length;
  $('export').classList.toggle('opacity-50',!current.length);
}
$('filters').addEventListener('change',e => { filters[e.target.id] = e.target.value; render(); });
$('query').addEventListener('input',e => { filters.query = e.target.value; render(); });
$('filters').addEventListener('reset',() => {
  Object.assign(filters,defaults);
  $('query').value = '';
  render();
});
document.addEventListener('click',e => {
  const button = e.target.closest('[data-sort]');
  if (!button) return;
  const [id,key] = button.dataset.sort.split(':');
  sorts[id] = { key,direction:sorts[id].key === key ? -sorts[id].direction : 1 };
  const wrapper = button.closest('[role="region"]');
  wrapper.outerHTML = table(id,id === 'activity' ? groups.platforms : groups[id],sorts[id]);
  document.querySelector(`[data-sort="${id}:${key}"]`).focus({preventScroll:true});
});
$('export').addEventListener('click',() => {
  const keys = ['name','platformName','productName','reach','impressions','interactions','clicks','conversions','units','gross','commission','cost','roi','ctr','cpc','cpa','average'];
  const csv = [['Campaña','Plataforma','Producto','Alcance','Impresiones','Interacciones','Clics','Conversiones','Unidades','Ingresos brutos','Comisiones','Costes','ROI','CTR','CPC','CPA','Precio medio'],
    ...groups.campaigns.map(c => keys.map(k => formatted(k,c[k])))].map(row => row.map(v => `"${String(v).replaceAll('"','""')}"`).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url; a.download = 'orbit-informe.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
});
function menu(open, restoreFocus = true) {
  $('sidebar').classList.toggle('hidden',!open);
  $('sidebar').classList.toggle('flex',open);
  $('backdrop').classList.toggle('hidden',!open);
  $('open-menu').setAttribute('aria-expanded',String(open));
  $('main').parentElement.inert = open;
  document.body.classList.toggle('overflow-hidden',open);
  if (open) $('close-menu').focus();
  else if (restoreFocus) $('open-menu').focus({preventScroll:true});
}
$('open-menu').addEventListener('click',() => menu(true));
for (const id of ['close-menu','backdrop']) $(id).addEventListener('click',() => menu(false));
document.addEventListener('keydown',e => { if (e.key === 'Escape' && $('open-menu').getAttribute('aria-expanded') === 'true') menu(false); });
$('navigation').addEventListener('click',e => {
  const link = e.target.closest('a');
  if (!link || $('open-menu').getAttribute('aria-expanded') !== 'true') return;
  menu(false,false);
  const section = $(link.hash.slice(1)); section.tabIndex = -1; section.focus({preventScroll:true});
});
matchMedia('(min-width: 64rem)').addEventListener('change',() => menu(false,false));
function activeSection() {
  const visible = links.map(([id]) => ({id,top:$(id).getBoundingClientRect().top})).filter(s => s.top <= 90);
  const closest = Math.max(...visible.map(s => s.top));
  const peers = visible.filter(s => s.top === closest);
  const active = (peers.find(s => '#'+s.id === location.hash) ?? peers[0])?.id ?? 'resumen';
  document.querySelectorAll('#navigation a').forEach(a => {
    if (a.hash === '#'+active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('hashchange',activeSection);
render();
activeSection();
let chartWidth = $('trend').clientWidth;
new ResizeObserver(() => {
  if (chartWidth !== $('trend').clientWidth) { chartWidth = $('trend').clientWidth; drawTrend(); }
}).observe($('trend'));
