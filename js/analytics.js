export const products = [
  { name: 'Producto A', price: 50 }, { name: 'Producto B', price: 120 }, { name: 'Producto C', price: 80 }
];
export const platforms = ['Instagram', 'TikTok', 'YouTube'];
export const campaigns = [
  ['Esenciales de temporada', 0, 1], ['Rutina en 30 segundos', 1, 0],
  ['Review en profundidad', 2, 2], ['Favoritos del mes', 0, 2],
  ['Unboxing express', 1, 1], ['Guía de compra', 2, 0]
].map(([name, platform, product], id) => ({ id, name, platform, product }));

const dayMs = 86400000;
const now = new Date();
export const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
export const day = offset => today + offset * dayMs;
export function periodDays(period) {
  return period === 'year' ? 1 + (today - Date.UTC(new Date(today).getUTCFullYear(), 0, 1)) / dayMs : Number(period);
}
export const ratio = (value, base) => base ? value / base : 0;
const fields = ['reach', 'impressions', 'likes', 'comments', 'shares', 'saves', 'clicks', 'visits', 'conversions', 'units', 'gross', 'cost', 'posts', 'stories', 'reels', 'videos'];
export function summarize(rows) {
  const sum = Object.fromEntries(fields.map(key => [key, 0]));
  for (const row of rows) for (const key of fields) sum[key] += row[key];
  const commission = sum.gross * 0.15;
  const interactions = sum.likes + sum.comments + sum.shares + sum.saves;
  return { ...sum, commission, interactions, engagement: ratio(interactions, sum.reach) * 100,
    conversion: ratio(sum.conversions, sum.reach) * 100, roi: ratio(commission - sum.cost, sum.cost) * 100,
    ctr: ratio(sum.clicks, sum.impressions) * 100, cpc: ratio(sum.cost, sum.clicks),
    cpa: ratio(sum.cost, sum.conversions), average: ratio(sum.gross, sum.units) };
}

// Each observation represents one campaign on one day; a confirmed sale contains one unit.
export function demoRows() {
  const rows = [];
  let seed = 1207;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let offset = -731; offset <= 0; offset++) {
    campaigns.forEach(({ id, platform, product }) => {
      if ((offset + id) % 4 === 0) return;
      const recent = offset > -30;
      const pulse = 1 + .21 * Math.sin(offset * .43) + .11 * Math.cos(offset * .19);
      const reach = Math.round((510 + random() * 720) * pulse * (recent ? 1.14 : 1));
      const clicks = Math.floor(reach * (.032 + random() * .025));
      const visits = Math.floor(clicks * (.80 + random() * .14));
      const conversions = Math.max(1, Math.round(visits * (.10 + random() * .11) * (id === 5 && recent ? .58 : 1)));
      const units = conversions - (random() < .32 ? 1 : 0);
      const likes = Math.round(reach * (.028 + random() * .018) * (platform === 1 && recent ? 1.3 : 1));
      rows.push({ id, product, platform, date: day(offset), reach, clicks, visits, conversions, units, likes,
        impressions: Math.round(reach * (1.3 + random() * .6)), comments: Math.round(likes * .09),
        shares: Math.round(likes * .12), saves: Math.round(likes * .18), gross: units * products[product].price,
        cost: Math.round((id === 5 ? .96 : [.67, .78, .83][platform]) * clicks * 100) / 100,
        posts: Number(platform === 0 && offset % 3 === 0), stories: platform === 0 ? 1 + Number(offset % 2 === 0) : 0,
        reels: Number(platform === 0 && offset % 3 !== 0), videos: Number(platform !== 0 && offset % 2 === 0) });
    });
  }
  return rows;
}

export function selectRows(rows, filters, previous = false) {
  const days = periodDays(filters.period);
  const end = day(previous ? -days : 0);
  const start = end - (days - 1) * dayMs;
  const query = filters.query.trim().toLocaleLowerCase('es');
  return rows.filter(r => r.date >= start && r.date <= end &&
    (filters.platform === '' || r.platform === +filters.platform) &&
    (filters.product === '' || r.product === +filters.product) &&
    (filters.campaign === '' || r.id === +filters.campaign) &&
    campaigns[r.id].name.toLocaleLowerCase('es').includes(query));
}
