// Trading volume and holding changes are separate observations. No live quotes.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ETF_VOLUME = api;
})(globalThis, function () {
  'use strict';
  const symbols = ['IBIT', 'ETHA', 'ETHB'];
  const finite = Number.isFinite;
  const isDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    finite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
  function uniqueDates(input) {
    return [...new Set((input || []).filter(isDate))].sort();
  }
  function mean(rows, key, n) {
    if (rows.length < n) return null;
    let sum = 0;
    for (let i = rows.length - n; i < rows.length; i++) {
      if (!finite(rows[i][key])) return null;
      sum += rows[i][key];
    }
    return sum / n;
  }
  // A repeated disclosure day has one SIP bar but no unambiguous fund delta.
  function holdings(sheet, symbol) {
    const idx = sheet?.funds?.findIndex(f => f.code === symbol && f.region === '美国');
    const out = new Map();
    if (!(idx >= 0)) return out;
    for (const row of sheet.days || []) {
      const [balance, change] = row.p?.[idx] || [];
      const valid = !out.has(row.date) && finite(balance) && finite(change);
      out.set(row.date, valid ? change : null);
    }
    return out;
  }
  function calendar(base, book, dates) {
    const end = dates.at(-1);
    // Include sessions outside the visible window to warm up moving averages.
    const days = [...dates, ...symbols.flatMap(k => Object.keys(book[k] || {}))];
    for (const sheet of [base.BTC, base.ETH]) {
      if (!sheet) continue;
      const us = sheet.funds.flatMap((f, i) => f.region === '美国' ? [i] : []);
      for (const r of sheet.days.slice(1)) {
        if (us.some(i => finite(r.p?.[i]?.[0]))) days.push(r.date);
      }
    }
    return uniqueDates(days).filter(d => d <= end);
  }
  function analyze({base = {}, market = {}, dates = [], metric} = {}) {
    const selected = uniqueDates(dates);
    if (!selected.length) return [];
    const show = new Set(selected);
    const book = market.sipVolume || {};
    const sessions = calendar(base, book, selected);
    return symbols.map(symbol => {
      const asset = symbol === 'IBIT' ? 'BTC' : 'ETH';
      const deltas = holdings(base[asset], symbol);
      const rows = [], history = [];
      for (const date of sessions) {
        const [qty, vwap] = book[symbol]?.[date] || [];
        const shares = Number.isSafeInteger(qty) && qty >= 0 ? qty : null;
        const usd = shares === 0 ? 0 : shares != null && finite(vwap) && vwap > 0
          ? shares * vwap : null;
        const price = market.marketHistory?.[asset]?.[date];
        const delta = deltas.get(date) ?? null;
        const estimate = delta != null && finite(price) && price > 0 ? delta * price : null;
        const ratio = estimate != null && usd > 0 ? Math.abs(estimate) / usd : null;
        const normal = mean(rows, 'shares', 20);
        const multiple = shares != null && normal > 0 ? shares / normal : null;
        // Both baselines exclude the session being scored and every later session.
        const prior = history.length;
        const percentile = shares != null && prior >= 20
          ? history.reduce((n, q) => n + (q <= shares), 0) / prior : null;
        const row = {date, shares, usd, delta, estimate, ratio, prior, multiple, percentile,
          spike: multiple != null && multiple >= 2,
          value: metric === 'shares' ? shares : usd};
        rows.push(row);
        row.ma5 = mean(rows, 'value', 5);
        row.ma20 = mean(rows, 'value', 20);
        if (shares != null) history.push(shares);
      }
      return {symbol, asset, rows: rows.filter(r => show.has(r.date))};
    });
  }

  const dash = '—';
  const format = (n, decimals) => n.toLocaleString('en-US', {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals
  });
  function compact(n, en) {
    const units = en ? [[1e9,'B'], [1e6,'M'], [1e3,'K']] : [[1e8,'亿'], [1e4,'万']];
    const [scale, unit] = units.find(([v]) => Math.abs(n) >= v) || [1,''];
    return format(n / scale, scale > 1 ? 2 : n % 1 ? 2 : 0) + unit;
  }
  function pct(n, decimals = 2) {
    if (!finite(n)) return dash;
    if (n > 0 && n * 100 < 10 ** -decimals) return '&lt;' + format(10 ** -decimals, decimals) + '%';
    return format(n * 100, decimals) + '%';
  }
  const sign = n => n < 0 ? '−' : n > 0 ? '+' : '';
  const money = (n, en, signed) => !finite(n) ? dash :
    (signed ? sign(n) : '') + '$' + (Math.abs(n) < .01 && n !== 0 ? '&lt;0.01' : compact(Math.abs(n), en));
  function plot(fund, en, byShares) {
    const {rows, symbol} = fund;
    const label = byShares ? (en ? 'Shares' : '成交股数') : (en ? 'Turnover (USD)' : '成交额（USD）');
    const values = rows.flatMap(r => [r.value, r.ma5, r.ma20]).filter(finite);
    if (!values.length) {
      return '<div class="vs-blank">' + (en ? 'No observations in range' : '所选期间无可用数据') + '</div>';
    }
    const max = Math.max(1, ...values);
    const step = 340 / rows.length;
    const x = i => (10 + (i + .5) * step).toFixed(2);
    const y = v => (125 - 100 * v / max).toFixed(2);
    const bars = rows.length <= 90;
    const trace = (key, cls) => {
      let path = '', dots = '';
      rows.forEach((r, i) => {
        if (!finite(r[key])) return;
        const px = x(i), py = y(r[key]);
        const prev = finite(rows[i - 1]?.[key]);
        path += (prev ? 'L' : 'M') + px + ' ' + py;
        if ((!prev && !finite(rows[i + 1]?.[key])) || i === rows.length - 1) {
          dots += '<circle cx="' + px + '" cy="' + py + '" r="2.8" fill="currentColor"/>';
        }
      });
      return '<g class="' + cls + '"><path d="' + path + '" stroke="currentColor" fill="none"/>' + dots + '</g>';
    };
    const marks = rows.map((r, i) => {
      const px = x(i);
      if (!finite(r.value)) return '';
      const py = y(r.value);
      const tip = '<title>' + r.date + ' · ' + (byShares ? '' : '$') + format(r.value, byShares ? 0 : 2) + '</title>';
      const bar = !bars ? '' : '<path d="M' + px + ' 125V' + py +
        '" stroke-width="' + Math.min(24, step * .70).toFixed(2) + '" stroke="currentColor">' + tip + '</path>';
      return bar + (r.spike ? '<circle class="vs-spike" cx="' + px + '" cy="' + (Number(py)-6) +
        '" r="3.4">' + tip + '</circle>' : '');
    }).join('');
    return '<svg class="vs-plot" viewBox="0 0 360 151" role="img" aria-label="' + symbol + ' · ' + label + '">' +
      '<path d="M10 25H350 M10 75H350 M10 125H350" stroke="currentColor" opacity=".2" stroke-dasharray="3 3"/>' +
      '<text x="10" y="14">' + (byShares ? '' : '$') + compact(max, en) + '</text>' +
      '<g class="vs-bars">' + marks + '</g>' + (bars ? '' : trace('value', 'vs-line')) +
      trace('ma5', 'vs-fast') + trace('ma20', 'vs-slow') +
      '<text x="10" y="145">' + rows[0].date + '</text>' +
      (rows.length < 2 ? '' : '<text x="350" y="145" text-anchor="end">' + rows.at(-1).date + '</text>') + '</svg>';
  }

  function render(input = {}) {
    const funds = analyze(input);
    if (!funds.length) return '';
    const en = !!input.english, shares = input.metric === 'shares';
    const tr = (zh, english) => en ? english : zh;
    const display = n => !finite(n) ? dash : shares ? compact(n, en) : money(n, en);
    const scale = n => finite(n) ? format(n, 2) + '×' : dash;
    const pair = (name, value, cls = '') => '<div><dt>' + name + '</dt><dd class="' + cls + '">' + value + '</dd></div>';
    const end = funds[0].rows.at(-1).date;
    const cards = funds.map(f => {
      const d = f.rows.at(-1);
      const alerts = f.rows.filter(r => r.spike).reverse();
      const events = alerts.length ? '<details class="vs-history"><summary>' +
        tr('区间放量记录', 'Volume spikes in range') + ' · ' + alerts.length + '</summary>' +
        alerts.map(a => '<div><span>' + a.date + '</span><span>' + format(a.shares, 0) + ' ' +
          tr('股', 'sh') + '</span><b>' + scale(a.multiple) + '</b></div>').join('') + '</details>' : '';
      const status = d.spike ? '<span class="vs-alert">' + tr('当日放量','Volume spike') + '</span>' : '';
      return '<section class="vs-card"><div class="vs-head"><strong>' + f.symbol + '</strong>' + status +
        '<span class="vs-now">' + display(d.value) + (shares && finite(d.value) ? tr(' 股',' sh') : '') + '</span></div>' +
        plot(f, en, shares) +
        '<div class="vs-key"><span class="vs-fast">MA5 ' + display(d.ma5) +
        '</span><span class="vs-slow">MA20 ' + display(d.ma20) + '</span></div>' +
        '<dl>' + pair(tr('成交股数历史分位','Share volume percentile'), pct(d.percentile, 1)) +
        pair(tr('股数 / 此前20日均量','Shares / prior 20D avg'), scale(d.multiple), d.spike ? 'vs-hot' : '') +
        pair(tr('成交额估算','Est. turnover'), money(d.usd, en)) +
        pair(tr('持仓净变化估值','Est. holding change'), money(d.estimate, en, true), d.estimate > 0 ? 'up' : d.estimate < 0 ? 'down' : '') +
        pair(tr('净变化绝对值 / 成交额','Absolute change / turnover'), pct(d.ratio)) +
        '</dl>' + events + '</section>';
    }).join('');
    return '<section class="vs-study"><div class="vs-title"><h3>' +
      tr('单只基金成交趋势','Individual fund activity') + ' · ' + (shares ? tr('股数','Shares') : 'USD') +
      '</h3><span>' + tr('当日指标','Daily metrics') + ' · ' + end + ' NY</span></div>' +
      '<div class="vs-grid">' + cards + '</div><div class="vs-note">' +
      tr('均线含当日。橙点表示成交股数达到此前 20 个交易日均量的 2 倍。历史分位按此前成交股数不高于当日的比例计算，至少需要 20 个样本。',
        'Moving averages include the selected session. Orange dots indicate at least twice the preceding 20-session average share volume. The percentile counts prior share volumes at or below today’s, with at least 20 observations.') +
      ' ' + tr('净变化估值按当日持仓变化枚数乘纽约 16:00 币价估算。占比用其绝对值除以二级市场成交额，仅比较规模，不能代表净申赎。缺报不填零，同日多列暂停持仓对比。',
        'Daily holding changes use the 16:00 New York coin price. Their absolute value divided by secondary turnover compares scale only and does not measure creations or redemptions. Missing data stay blank. Multiple disclosures for a session suspend the holdings comparison.') +
      '</div></section>';
  }
  return {analyze, render};
});
