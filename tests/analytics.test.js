import assert from 'node:assert/strict';
import test from 'node:test';
import { day, demoRows, periodDays, products, selectRows, summarize } from '../js/analytics.js';
import { trendChart } from '../js/ui.js';

const rows = demoRows();
const filters = { period: '30',platform:'',product:'',campaign:'',query:'' };
test('las comisiones reflejan unidades confirmadas y los ratios utilizan sumas', () => {
  const sample = products.map(({price},i) => ({
    ...rows[0], units:1, gross:price, cost:10, reach:100*(i+1), conversions:i+1,
    impressions:300, clicks:5, likes:4, comments:1, shares:2, saves:3
  }));
  assert.deepEqual(sample.map(r => summarize([r]).commission),[7.5,18,12]);
  const s = summarize(sample);
  assert.equal(s.commission,37.5); assert.equal(s.roi,25); assert.equal(s.conversion,1); assert.equal(s.engagement,5);
  assert.equal(s.average,250/3); assert.equal(s.cpa,5); assert.equal(s.cpc,2); assert.equal(s.ctr,15/900*100);
  assert.ok(Object.values(summarize([])).every(n => n === 0));
});
test('periodos inclusivos y comparación anterior sin solaparse',() => {
  for (const period of ['7','30','90','year']) {
    const n = periodDays(period), selection = { ...filters,period };
    const current = selectRows(rows,selection), prior = selectRows(rows,selection,true);
    assert.equal(current[0].date,day(1-n)); assert.equal(current.at(-1).date,day(0));
    assert.equal(prior[0].date,day(1-2*n)); assert.equal(prior.at(-1).date,day(-n));
  }
});
test('plataforma, producto, campaña y búsqueda se intersectan',() => {
  const f = { ...filters, platform:'0', product:'1', campaign:'0', query:' ESENCIALES ' };
  assert.ok(selectRows(rows,f).length > 0);
  assert.deepEqual(selectRows(rows,f),rows.filter(r => r.date >= day(-29) && r.id === 0));
  for (const conflicting of [{platform:'2'},{product:'0'},{campaign:'1'},{query:'unboxing'}])
    assert.deepEqual(selectRows(rows,{...f,...conflicting}),[]);
});
test('gráficos con selección vacía o con un solo día',() => {
  assert.match(trendChart([],7,300),/Sin datos/);
  const chart = trendChart(rows.filter(r => r.date === day(0)),1,300);
  assert.doesNotMatch(chart,/NaN|Infinity/); assert.match(chart,/<circle/);
});
