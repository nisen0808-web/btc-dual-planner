// Dated rows have already been enriched by metrics.js. Do not compute
// rollups here — the dashboard and both Markdown views share those values.
import daily from '../daily.js';
const assets = ['BTC', 'ETH'];
const home = 'https://nisen0808-web.github.io/btc-dual-planner/';
const normal = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const small = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 });
const count = value => value.toLocaleString('en-US');
const tableRule = '| --- | --- | ---: | ---: | ---: | ---: | ---: |';

function number(value, signed = true) {
  if (value === null) return '—';
  if (!Number.isFinite(value)) throw new Error('Missing or invalid value while rendering ETF history');
  const absolute = Math.abs(value);
  const format = absolute < 0.01 ? small : normal;
  return (value < 0 ? '−' : signed && value > 0 ? '+' : '') + format.format(absolute);
}

function values(row, seven = row.seven) {
  return [number(row.total, false), number(row.delta), number(seven), number(row.monthHold), number(row.yearHold)].join(' | ');
}

const basisNote = '当日及七日按原表日变统计。原版日报和总览默认按持仓差计算月内、年内和上市以来的变化，即当日持仓分别减去上月末、上年末和初始持仓。看板可切换至累计日变，初始持仓不计入日变。披露范围调整也会影响持仓差。';

function basisTable(data) {
  const lines = [
    '<details>', '<summary>核对月内、年内和上市以来的持仓差与累计日变</summary>', '',
    basisNote + '差额按原始精度计算，不能据此推算申赎。', '',
    '| 币种 | 区间 | 基准日期 | 持仓差 | 累计日变 | 持仓差 − 累计日变 |',
    '| --- | --- | --- | ---: | ---: | ---: |'
  ];
  for (const asset of assets) {
    const r = data[asset].days.at(-1);
    for (const [key, name] of [['month', '月内'], ['year', '年内'], ['since', '上市以来']]) {
      const change = r[key], hold = r[key + 'Hold'];
      const gap = change == null || hold == null ? null : (Math.round(hold * 1e8) - Math.round(change * 1e8)) / 1e8;
      lines.push('| ' + [asset, name, r[key + 'Base'] ?? '—', number(hold), number(change), number(gap)].join(' | ') + ' |');
    }
  }
  return [...lines, '', '</details>'].join('\n');
}

// Match stockSummary() in app.js. Sum USD at 8 decimals before rounding to cents.
function marketTable(data, market) {
  const btc = data.BTC.days.at(-1).date, eth = data.ETH.days.at(-1).date;
  const lines = [
    '## 二级市场成交', '',
    '| 产品 | 纽约交易日 | 成交股数 | VWAP（USD / 股） | 估算成交额（USD） |',
    '| --- | --- | ---: | ---: | ---: |'
  ];
  for (const [date, ...symbols] of [[btc, 'IBIT'], [eth, 'ETHA'], [eth, 'ETHB'], [eth, 'ETHA', 'ETHB']]) {
    let shares = 0, gross = 0n, vwap = '—';
    for (const symbol of symbols) {
      const [qty, price] = market?.sipVolume?.[symbol]?.[date] ?? [];
      if (!Number.isSafeInteger(qty) || qty < 0 || !Number.isSafeInteger(shares + qty)) {
        shares = gross = null;
        break;
      }
      shares += qty;
      if (!qty) continue;
      if (!Number.isFinite(price) || price <= 0) gross = null;
      if (gross !== null) {
        gross += BigInt(qty) * BigInt(Math.round(price * 1e8));
        vwap = small.format(price);
      }
    }
    const usd = gross === null ? '—' : normal.format(Number((gross + 500000n) / 1000000n) / 100);
    lines.push('| ' + [symbols.join(' + '), date, shares === null ? '—' : count(shares), symbols.length > 1 ? '分别折算' : vwap, usd].join(' | ') + ' |');
  }
  return [...lines, '', '[查看成交趋势](' + home + '#asset=BTC&page=0&report=volume&latest=1) · Alpaca SIP 日线。成交额按每只基金的成交股数乘以当日成交量加权均价（VWAP）估算，合计后取整到美分。成交额反映二级市场交易规模，不能当作 ETF 净申赎金额。'].join('\n');
}

function fundDetails(asset, { days, funds }) {
  const row = days.at(-1);
  const regions = new Set(funds.filter((_, i) => row.p[i][0] != null).map(f => f.region));
  const visible = funds.map((fund, i) => ({ ...fund, hold: row.p[i][0], change: row.p[i][1] }))
    .filter(f => f.hold != null || (f.change != null && (regions.has(f.region) || f.change !== 0)))
    .sort((a, b) => (b.hold ?? -Infinity) - (a.hold ?? -Infinity));
  return [
    '<details>',
    `<summary>${asset} · ${row.date} · ${count(visible.length)} 只基金</summary>`, '',
    '| 代码 | 机构或产品 | 地区 | 持仓量 | 当日净变化 |',
    '| --- | --- | --- | ---: | ---: |',
    ...visible.map(f => `| ${f.code} | ${f.name} | ${f.region} | ${number(f.hold, false)} | ${number(f.change)} |`),
    '', '</details>'
  ].join('\n');
}

function overview(data, previousReadme, market, editorials, archived) {
  const marker = /^## BTC 与 ETH 对比\s*$/m.exec(previousReadme);
  if (!marker) throw new Error('Cannot preserve README sections: missing BTC / ETH comparison heading');
  const lines = [
    '# Phyrex · BTC 与 ETH 现货 ETF', '',
    `**[打开互动看板](${home})** · **[BTC 与 ETH 对比](${home}#page=4)** · **[资金分析](${home}#page=5)** · [BTC 历史查询](${home}#asset=BTC&page=1) · [ETH 历史查询](${home}#asset=ETH&page=1) · [自定义分析](${home}#page=3)`, '',
    '按纽约交易日统计 BTC 和 ETH 现货 ETF 持仓及增减枚数。近 7 个交易日含当日，连续可比的披露不足 7 天时留空。“—”表示未披露或无法计算。', '',
    '| 币种 | 纽约日期 | 总持仓 | 当日净变化 | 近 7 个可比交易日 | 月内持仓差 | 年内持仓差 |', tableRule
  ];
  for (const asset of assets) {
    const row = data[asset].days.at(-1);
    const seven = daily.sevenCoverage(data[asset]).at(-1) ? row.seven : null;
    lines.push(`| [${asset}](history/${asset}.md) | ${row.date}${row.covered === false ? ' †' : ''} | ${values(row, seven)} |`);
  }
  if (data.BTC.days.at(-1).covered === false) {
    lines.push('', '† 当日美国持仓未披露，BTC 合计仅含当天披露的地区。');
  }
  lines.push('', '[BTC 逐日历史](history/BTC.md) · [ETH 逐日历史](history/ETH.md)', '', basisTable(data), '', '## 现货 ETF 日报');
  for (const asset of assets) {
    const s = data[asset], day = s.days.at(-1);
    const {title, brief, rankLine, omissionLine, comparisonLine, productLine, f} = daily.report(asset, s, s.days.length-1);
    const url = home+'#asset='+asset+'&date='+day.date+'&col='+day.col+'&page=0';
    const range = f.window.length === 7 ? ' · 近 7 个交易日 ' + f.window[0].date + ' 至 ' + day.date : '';
    const text=editorials[day.date]?.[asset];
    const intro = text?text.split(/\n\n+/):brief.split('\n').filter(p => p !== title);
    const path='reports/'+day.date+'/';
    const link=archived[asset+'-'+day.date]?' · [原版日报]('+path+asset+'-ETF-'+day.date+'.png)':'';
    const bundle=archived['ETF-'+day.date]?' · [双图打包]('+path+'ETF-'+day.date+'.zip)':'';
    lines.push('', '### ['+asset+' · '+day.date+']('+url+')'+(text?'':'　'+title)+link+bundle, '', f.scope+' · 原表 '+day.col+' 列'+range, '', intro.join('\n\n'));
    const detail = [rankLine, omissionLine, comparisonLine, productLine].filter(Boolean);
    if (detail.length) lines.push('', '<details>', '<summary>历史排名与核算明细</summary>', '', detail.join('\n\n'), '', '</details>');
  }
  lines.push('', marketTable(data, market), '', '## 当日基金明细');
  for (const asset of assets) lines.push('', fundDetails(asset, data[asset]));
  lines.push('', previousReadme.slice(marker.index));
  return lines.join('\n');
}

function history(asset, sheet) {
  const { days, loose } = sheet;
  const coverage = daily.sevenCoverage(sheet);
  const comparable = new Map(days.map((r, i) => [r, coverage[i] ? r.seven : null]));
  const other = asset === 'BTC' ? 'ETH' : 'BTC';
  const nav = `[打开 ${asset} 互动看板](${home}#asset=${asset}) · [返回总览](../README.md) · [BTC 与 ETH 对比](${home}#page=4)`;
  const notes = [asset === 'BTC'
    ? '2025-09-22 起，BTC 持仓统计范围缩至美国。跨越这一日期的持仓差包括统计范围变化，如需核对实际披露的增减量，请展开每月的累计日变。'
    : 'ETH 数据覆盖美国及香港产品，各日期以实际披露为准。'];
  const byDate = new Map();
  for (const row of days) {
    if (!byDate.has(row.date)) byDate.set(row.date, []);
    byDate.get(row.date).push(row.col);
  }
  if (days.some(row => row.covered === false)) {
    notes.push('带 † 的记录缺少美国持仓，合计仅含当天披露的地区。该行不显示月内和年内变化，后续计算变化率时跳过该行持仓基数。');
  }
  for (const [date, cols] of byDate) {
    if (cols.length > 1) notes.push(`${date} 的 ${cols.join('、')} 各列分别保留，累计时按原列顺序逐条计算。`);
  }
  if (loose.length) notes.push(`未标日期的 ${loose.map(r => r.col).join('、')} 列单列在文末。`);
  const lines = [
    `# ${asset} 现货 ETF 逐日持仓`, '',
    `${nav} · [查看 ${other} 历史](${other}.md)`, '',
    `${days[0].date} 至 ${days.at(-1).date} · ${count(days.length)} 条带日期记录 · 纽约时间 · 数量单位为 ${asset}。`, '',
    notes.join(''), '',
    '主表保留含当日在内的近 7 条原表记录，可能包含同日多列。展开每月的核对表可查看近 7 个可比交易日的净变化，遇到同日多列、缺报或统计范围变化时暂停七日合计。', '',
    basisNote + '“—”表示未披露或无法计算。'
  ];
  // Show the latest source column first, including same-date entries.
  const months = new Map(), years = new Map();
  for (const row of [...days].reverse()) {
    const ym = row.date.slice(0, 7), year = ym.slice(0, 4);
    if (!months.has(ym)) {
      months.set(ym, []);
      if (!years.has(year)) years.set(year, []);
      years.get(year).push(`[${ym.slice(5)} 月](#${ym})`);
    }
    months.get(ym).push(row);
  }
  for (const [year, links] of years) lines.push('', `**${year}**　${links.join('　')}`);
  for (const [ym, rows] of months) {
    lines.push('', `## ${ym}`, '', '| 纽约日期 | 原列 | 持仓量 | 当日净变化 | 近 7 条原表记录 | 月内持仓差 | 年内持仓差 |', tableRule);
    for (const row of rows) lines.push(`| ${row.date}${row.covered === false ? ' †' : ''} | ${row.col} | ${values(row)} |`);
    lines.push('', '<details>', '<summary>' + ym + ' · 核对可比交易日、累计日变和上市以来的持仓差</summary>', '',
      '| 原列 | 纽约日期 | 近 7 个可比交易日 | 月内累计日变 | 年内累计日变 | 上市以来持仓差 | 起始累计日变 |', tableRule);
    for (const r of rows) {
      const fields = [comparable.get(r), r.month, r.year, r.sinceHold, r.since].map(v => number(v));
      lines.push('| ' + [r.col, r.date, ...fields].join(' | ') + ' |');
    }
    lines.push('', '</details>');
  }
  if (loose.length) {
    lines.push('', '## 未标日期', '', '下列记录缺少日期，保留原表数值，不计入时间区间统计。', '',
      '| 原列 | 持仓量 | 净变化 |', '| --- | ---: | ---: |');
    for (const row of loose) lines.push(`| ${row.col} | ${number(row.total, false)} | ${number(row.delta)} |`);
  }
  lines.push('', nav, '');
  return lines.join('\n');
}

export function renderDocs(data, previousReadme, market = {}, editorials = {}, archived = {}) {
  return {
    'README.md': overview(data, previousReadme, market, editorials, archived),
    'history/BTC.md': history('BTC', data.BTC),
    'history/ETH.md': history('ETH', data.ETH)
  };
}
