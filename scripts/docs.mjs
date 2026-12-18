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

function values(row) {
  return [number(row.total, false), number(row.delta), number(row.seven), number(row.month), number(row.year)].join(' | ');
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

function overview(data, previousReadme) {
  const marker = /^## BTC 与 ETH 对比\s*$/m.exec(previousReadme);
  if (!marker) throw new Error('Cannot preserve README sections: missing BTC / ETH comparison heading');
  const lines = [
    '# Phyrex · BTC 与 ETH 现货 ETF', '',
    `**[打开互动看板](${home})** · **[BTC 与 ETH 对比](${home}#page=4)** · **[资金分析](${home}#page=5)** · [BTC 历史查询](${home}#asset=BTC&page=1) · [ETH 历史查询](${home}#asset=ETH&page=1) · [自定义分析](${home}#page=3)`, '',
    '持仓和增减量均按币种的枚数统计，日期采用纽约时间。', '',
    '| 币种 | 日期 | 总持仓 | 当日净变化 | 近 7 条 | 月内变化 | 年内变化 |', tableRule
  ];
  for (const asset of assets) {
    const row = data[asset].days.at(-1);
    lines.push(`| [${asset}](history/${asset}.md) | ${row.date}${row.covered === false ? ' †' : ''} | ${values(row)} |`);
  }
  if (data.BTC.days.at(-1).covered === false) {
    lines.push('', '† 当日美国持仓未披露，BTC 合计仅含当天披露的地区。');
  }
  lines.push('', '[BTC 逐日历史](history/BTC.md) · [ETH 逐日历史](history/ETH.md)', '', '## 现货 ETF 日报');
  for (const asset of assets) {
    const s = data[asset], day = s.days.at(-1);
    const {title, paragraphs, omissionLine, comparisonLine, productLine, f} = daily.report(asset, s, s.days.length-1);
    const url = home+'#asset='+asset+'&date='+day.date+'&col='+day.col+'&page=0';
    lines.push('', '### ['+asset+' · '+day.date+']('+url+')　'+title, '', f.scope+' · 原表 '+day.col+' 列', '', paragraphs.join('\n\n'));
    if (omissionLine) lines.push('', omissionLine);
    if (comparisonLine) lines.push('', '> '+comparisonLine);
    if (productLine) lines.push('>', '> '+productLine);
    if (f.warning) lines.push('', '> '+f.warning);
  }
  lines.push('', '## 当日基金明细');
  for (const asset of assets) lines.push('', fundDetails(asset, data[asset]));
  lines.push('', previousReadme.slice(marker.index));
  return lines.join('\n');
}

function history(asset, { days, loose }) {
  const other = asset === 'BTC' ? 'ETH' : 'BTC';
  const nav = `[打开 ${asset} 互动看板](${home}#asset=${asset}) · [返回总览](../README.md) · [BTC 与 ETH 对比](${home}#page=4)`;
  const notes = [asset === 'BTC'
    ? '2025-09-22 起，BTC 持仓统计范围缩至美国。月内、年内累计采用原表日变，不把范围缩小造成的持仓差计为减持。'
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
    '近 7 条包含当日，记录不足 7 条或日变缺失时不显示合计。月内、年内变化分别累计本月和本年披露的每日净变化，初始持仓不计入净变化。“—”表示未披露或无法计算。'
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
    lines.push('', `## ${ym}`, '', '| 纽约日期 | 原列 | 持仓量 | 当日净变化 | 近 7 条 | 月内变化 | 年内变化 |', tableRule);
    for (const row of rows) lines.push(`| ${row.date}${row.covered === false ? ' †' : ''} | ${row.col} | ${values(row)} |`);
  }
  if (loose.length) {
    lines.push('', '## 未标日期', '', '下列记录缺少日期，保留原表数值，不计入时间区间统计。', '',
      '| 原列 | 持仓量 | 净变化 |', '| --- | ---: | ---: |');
    for (const row of loose) lines.push(`| ${row.col} | ${number(row.total, false)} | ${number(row.delta)} |`);
  }
  lines.push('', nav, '');
  return lines.join('\n');
}

export function renderDocs(data, previousReadme) {
  return {
    'README.md': overview(data, previousReadme),
    'history/BTC.md': history('BTC', data.BTC),
    'history/ETH.md': history('ETH', data.ETH)
  };
}
