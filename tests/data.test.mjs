import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const M = createRequire(import.meta.url)('../metrics.js');
globalThis.window = {};
await import('../data.js');
const { ETF_BASE: db, ETF_MARKET: market } = window;
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const finite = Number.isFinite;
const sum = list => list.reduce((s, n) => s + n, 0);
function close(actual, expected, label, tolerance = 2e-7) {
  assert.ok(finite(actual) && finite(expected) && Math.abs(actual - expected) <= tolerance,
    label + ' 预期 ' + expected + '，实际 ' + actual);
}
function metrics(a) {
  const { days, funds } = structuredClone(db[a]);
  M.enrich(a, days, funds);
  return days;
}

const partial = ['2024-05-27', '2024-06-19', '2024-07-04'];
// 逐日核验“当日持仓 − 前一列持仓 − 独立净变化”。基金净变化另按明细严格核对。
// 以下只记录绝对值大于 1 枚的已知偏差，日期和偏差值必须同时相符。
const gaps = {
  BTC: {
    '2024-01-24': 162,             // BTCO
    '2024-05-02': 4108.1194,       // 香港产品首次披露
    '2024-05-27': -865827.1601,    // 美国未披露
    '2024-05-28': 866010.2301,     // 恢复披露及 DEFI 加入
    '2024-06-06': 1278.9075,       // BTCW
    '2024-06-10': 58205.23891483,  // 前日合计与基金持仓之和不等
    '2024-06-11': 4078.58,         // 香港产品恢复披露
    '2024-06-19': -883803.6936,
    '2024-06-20': 883803.6936,
    '2024-07-04': -867775.4254,
    '2024-07-05': 867775.4254,
    '2025-06-23': 820.417524,      // 未标日期的 AHP 不纳入日期序列
    '2025-09-22': -62930.701154,   // 统计范围缩至美国
  },
  ETH: { '2024-08-05': 778.35 },   // 華夏 ETH ETF
};

test('重新生成的汇总、历史和缓存版本均与发布内容一致', () => {
  const script = fileURLToPath(new URL('../scripts/build.mjs', import.meta.url));
  execFileSync(process.execPath, [script, '--check'], { stdio: 'pipe' });
});

test('市场数据与持仓数据同包，页面加载带版本号的数据', () => {
  assert.deepEqual(Object.keys(db).sort(), ['BTC', 'ETH']);
  for (const a of Object.keys(db)) {
    assert.ok(finite(market.initialQuote[a]) && market.initialQuote[a] > 0);
  }
  assert.ok(finite(market.initialQuote.stamp) && market.initialQuote.stamp > 0);
  assert.match(read('index.html'), /src=["'](?:\.\/)?data\.js\?v=[^"']+["']/);
  assert.doesNotMatch(read('app.js'), /(?:marketHistory|initialQuote)\s*=\s*\{\s*["']BTC["']/);
});

for (const a of ['BTC', 'ETH']) {
  const { days, loose, funds } = db[a];
  test(a + ' 日期、原列、缺失项、价格和小数精度', () => {
    assert.equal(days.filter(d => d.date <= '2026-12-16').length, a === 'BTC' ? 739 : 605);
    assert.equal(days[0].date, a === 'BTC' ? '2024-01-10' : '2024-07-22');
    assert.equal(days[0].delta, null);
    assert.deepEqual(loose.map(d => [d.date, d.col]), a === 'BTC' ? [[null, 'AHP']] : []);
    const cols = new Set();
    for (const [i, d] of [...days, ...loose].entries()) {
      const label = a + ' ' + d.date + ' ' + d.col;
      assert.match(d.col, /^[A-Z]+$/);
      assert.ok(!cols.has(d.col), label);
      cols.add(d.col);
      assert.equal(d.p.length, funds.length, label);
      assert.ok(d.p.every(p => p.length === 2), label);
      assert.ok(finite(d.total) && d.total > 0, label);
      if (i) assert.ok(finite(d.delta), label);
      for (const v of [d.total, d.delta, ...d.p.flat(), ...d.extra]) {
        if (v !== null) assert.ok(finite(v) && v === Number(v.toFixed(8)), label + ' ' + v);
      }
      if (i >= days.length) continue;
      const t = new Date(d.date + 'T00:00:00Z');
      assert.equal(t.toISOString().slice(0, 10), d.date, label);
      assert.ok(![0, 6].includes(t.getUTCDay()), label);
      if (i && days[i - 1].date >= d.date) {
        assert.deepEqual([a, days[i - 1].date, d.date, days[i - 1].col, d.col],
          ['BTC', '2025-04-02', '2025-04-02', 'ACJ', 'ACL']);
      }
      const price = market.marketHistory[a][d.date];
      assert.ok(finite(price) && price > 0, label + ' 缺少有效价格');
    }
    if (a === 'BTC') {
      assert.deepEqual(days.filter(d => d.date === '2025-04-02').map(d => d.col), ['ACJ', 'ACL']);
    }
  });

  test(a + ' 持仓和净变化对照原列明细及相邻记录', () => {
    const seen = [];
    let small = 0;
    for (const [i, d] of [...days, ...loose].entries()) {
      const label = a + ' ' + d.date + ' ' + d.col;
      const positions = sum(d.p.map(p => p[0]).filter(finite));
      const changes = sum(d.p.map(p => p[1]).filter(finite));
      const specialTotal = a === 'BTC' && d.date === '2024-06-07';
      const scopeChange = a === 'BTC' && d.date === '2025-09-22';
      // 6 月 7 日保留原表的 901,424。范围调整日不把停止披露的产品余额计作净减持。
      if (specialTotal) assert.equal(d.total, 901424);
      close(d.total - positions, specialTotal ? -62284.21991483 : 0, label + ' 持仓');
      if (d.delta !== null) {
        close(d.delta - changes, scopeChange ? 62930.699154 : 0, label + ' 净变化');
      }
      if (i === 0 || i >= days.length) continue;
      const gap = d.total - days[i - 1].total - d.delta;
      if (Object.hasOwn(gaps[a], d.date)) {
        seen.push(d.date);
        close(gap, gaps[a][d.date], label + ' 已知持仓差异');
      } else {
        // 原表存在细微差异，不能用持仓差反算并覆盖净变化。
        assert.ok(Math.abs(gap) <= 1, label + ' 未知持仓差异 ' + gap);
        if (d.date <= '2026-12-16' && Math.abs(gap) > 1e-6) small++;
      }
    }
    assert.deepEqual(seen, Object.keys(gaps[a]));
    assert.equal(small, a === 'BTC' ? 443 : 268);
  });
}

test('部分披露保留原值，不计算跨期指标，恢复披露时跳过不可比基数', () => {
  const days = metrics('BTC');
  const get = date => days.find(d => d.date === date);
  assert.equal(days[0].dailyPct, null);
  for (const name of ['month', 'year', 'since']) assert.equal(days[0][name], null);
  assert.deepEqual(days.filter(d => d.date <= '2026-12-16' && !d.covered).map(d => d.date), partial);
  for (const d of days) {
    assert.equal(d.covered, d.p.some(([h], i) => finite(h) && db.BTC.funds[i].region === '美国'), d.date);
  }
  for (const date of partial) {
    const d = get(date), i = days.indexOf(d);
    const source = db.BTC.days[i];
    assert.equal(d.total, source.total);
    assert.equal(d.delta, source.delta);
    for (const key of ['month', 'year', 'since', 'dailyPct', 'sevenPct', 'monthPct', 'yearPct', 'sincePct']) {
      assert.equal(d[key], null, date + ' ' + key);
    }
    const next = days[i + 1], end = days[i + 7];
    assert.equal(next.dailyBase, days[i - 1].date);
    assert.equal(end.sevenBase, days[i - 1].date);
    close(next.dailyPct, 100 * next.delta / days[i - 1].total, next.date);
    close(end.sevenPct, 100 * end.seven / days[i - 1].total, end.date);
  }
  close(get('2024-05-24').total, 869453.606, '前次可比持仓');
  close(get('2024-05-28').dailyPct, 100 * 2546.4072 / 869453.606, '当日变化率');
  close(get('2024-06-05').sevenPct, 100 * 23279.21035732 / 869453.606, '近 7 条变化率');
});

test('统计范围变化不会形成净减持，按日期及原列顺序累计独立净变化', () => {
  const btc = metrics('BTC');
  const get = date => btc.find(d => d.date === date);
  close(get('2025-09-30').month, 29726.65148, '2025 年 9 月');
  close(get('2025-09-30').monthHold, -33205.78, '2025 年 9 月持仓差', 0.005);
  close(get('2025-12-31').year, 166984.9837, '2025 年');
  for (const a of ['BTC', 'ETH']) {
    const days = metrics(a);
    let month = 0, year = 0, since = 0;
    for (const [i, d] of days.entries()) {
      const label = a + ' ' + d.date + ' ' + d.col;
      if (i < 7) assert.equal(d.seven, null, label);
      else close(d.seven, sum(days.slice(i - 6, i + 1).map(r => r.delta)), label + ' 近 7 条');
      if (!i) continue;
      const last = days[i - 1].date;
      if (d.date.slice(0, 7) !== last.slice(0, 7)) month = 0;
      if (d.date.slice(0, 4) !== last.slice(0, 4)) year = 0;
      month += d.delta;
      year += d.delta;
      since += d.delta;
      if (!d.covered) continue;
      close(d.month, month, label + ' 月内');
      close(d.year, year, label + ' 年内');
      close(d.since, since, label + ' 起始至今');
    }
  }
});

test('跨月跨年跳过不完整的基数，未知净变化不能填零', () => {
  const funds = [{ region: '美国' }, { region: '香港' }];
  const rows = [
    ['2024-12-27', 100, null, 90],
    ['2024-12-30', 105, 5, 95],
    ['2024-12-31', 12, 2, null],
    ['2025-01-02', 111, 4, 99],
    ['2025-01-03', 113, null, 101],
    ['2025-01-06', 114, 1, 102],
    ['2025-02-03', 116, 2, 104],
  ].map(([date, total, delta, us]) => ({ date, total, delta, p: [[us, null], [total - us, null]] }));
  M.enrich('BTC', rows, funds);
  for (const key of ['month', 'year']) {
    assert.equal(rows[3][key], 4);
    assert.equal(rows[3][key + 'Base'], '2024-12-30');
    close(rows[3][key + 'Pct'], 400 / 105, key);
    assert.equal(rows[5][key], null);
  }
  assert.equal(rows[3].since, 11);
  assert.equal(rows[6].month, 2);
  assert.equal(rows[6].year, null);
  assert.equal(rows[6].since, null);
  assert.equal(rows[6].seven, null);
});

test('小于 0.01 枚仅按持平计数，边界计入增减，未披露不算持平', () => {
  assert.deepEqual([null, -0.01, -0.00999999, 0, 0.00999999, 0.01].map(v => M.direction(v)),
                   [null, -1, 0, 0, 0, 1]);
  const index = db.BTC.funds.findIndex(f => f.code === 'MSBT');
  const values = metrics('BTC').filter(d => ['2026-12-15', '2026-12-16'].includes(d.date))
    .map(d => d.p[index][1]);
  assert.deepEqual(values, [0.00009, -0.00009]);
  assert.deepEqual(values.map(v => M.direction(v)), [0, 0]);
});

function tableRows(file) {
  return read(file).split(/\r?\n/).filter(line => line.startsWith('|'))
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
}
function checkRow(d, values) {
  const keys = ['total', 'delta', 'seven', 'monthHold', 'yearHold'];
  assert.equal(values.length, keys.length);
  for (const [i, key] of keys.entries()) {
    const text = values[i], label = d.date + ' ' + d.col + ' ' + key;
    if (d[key] == null) assert.equal(text, '—', label);
    else {
      assert.match(text, /^[+−-]?\d{1,3}(?:,\d{3})*\.\d{2,8}$/, label);
      close(Number(text.replaceAll(',', '').replace('−', '-')), d[key], label, 0.00500001);
    }
  }
}
test('README 最新汇总及全部历史行与前端使用同一口径', () => {
  const readme = tableRows('README.md');
  for (const a of ['BTC', 'ETH']) {
    const days = metrics(a);
    const latest = readme.find(row => row[0] === '[' + a + '](history/' + a + '.md)');
    assert.equal(latest[1], days.at(-1).date + (days.at(-1).covered ? '' : ' †'));
    checkRow(days.at(-1), latest.slice(2));
    const history = tableRows('history/' + a + '.md').filter(row => /^\d{4}-/.test(row[0]));
    assert.equal(history.length, days.length);
    for (const [i, row] of history.entries()) {
      const d = days.at(-i - 1);
      assert.equal(row[0], d.date + (d.covered ? '' : ' †'));
      assert.equal(row[1], d.col);
      checkRow(d, row.slice(2));
    }
  }
});

test('发布清单与 BTC、ETH 实际日期、原列、完整度及金额相符',()=>{
 const release=JSON.parse(read('release.json'));
 assert.ok(Number.isFinite(Date.parse(release.updated)));
 assert.ok(read('index.html').includes('-'+release.version+'"'));
 for(const a of ['BTC','ETH']){
  const r=db[a].days.at(-1);
  assert.deepEqual(release.sheets[a],{date:r.date,column:r.col,count:db[a].days.length,total:r.total,delta:r.delta,
   held:r.p.filter(([h])=>finite(h)).length,complete:r.p.filter(([h,d])=>finite(h)&&finite(d)).length});
 }
});

test('SIP 日线只包含整数股数和有效 VWAP，日线截止日期与发布清单一致',()=>{
 const release=JSON.parse(read('release.json'));
 const first={IBIT:'2024-01-11',ETHA:'2024-07-23',ETHB:'2026-03-12'};
 for(const [k,d] of Object.entries(first)){
  const map=market.sipVolume[k],dates=Object.keys(map);
  assert.equal(dates[0],d);
  assert.equal(dates.at(-1),release.volumeThrough[k]);
  assert.ok(dates.at(-1)<=db[k==='IBIT'?'BTC':'ETH'].days.at(-1).date);
  for(const [i,date] of dates.entries()){
   assert.ok(!i||date>dates[i-1]);
   const [qty,vwap]=map[date];
   assert.ok(Number.isSafeInteger(qty)&&qty>=0);
   assert.ok(vwap===null||Number.isFinite(vwap)&&vwap>0);
  }
 }
});
