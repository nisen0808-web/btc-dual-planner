'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const daily = require('../daily.js');
const metrics = require('../metrics.js');
global.window = {};
require('../data.js');
const source = window.ETF_BASE;
for (const [asset, sheet] of Object.entries(source)) metrics.enrich(asset, sheet.days, sheet.funds);

function day(asset, date, sheet = source[asset]) {
  const index = sheet.days.findIndex(d => d.date === date);
  assert.ok(index >= 0, asset + ' ' + date);
  return daily.report(asset, sheet, index);
}

test('12 月 17 日按日合并两只产品，合并增持天数不是同时增持天数', () => {
  const note = day('ETH', '2026-12-17');
  const [a,b] = ['ETHA','ETHB'].map(code => source.ETH.funds.findIndex(p => p.code === code));
  const movements = note.f.window.map(r => [r.p[a][1], r.p[b][1]]);
  assert.equal(movements.filter(([x,y]) => x>0 && y>0).length, 4);
  assert.equal(movements.filter(([x,y]) => x+y>0).length, 6);
  assert.match(note.title, /ETHA 和 ETHB 合计后有六天净增持/);
  assert.match(note.brief, /ETHA 净增持 153,762\.36 枚，ETHB 净减持 15,783\.89 枚，两只合计净增持 137,978\.47 枚/);
  assert.match(note.comparisonLine, /ETHA 从净减持/);
  assert.match(note.productLine, /ETHA 的占比接近 100%/);
  const btc = day('BTC', '2026-12-17');
  assert.match(btc.brief, /IBIT 和 FBTC 合计净减持 23,005\.27 枚，占 91\.39%/);
});

test('12 月 18 日灰度两只 BTC 产品方向相反，区分机构净额和单只变动', () => {
  const btc = day('BTC', '2026-12-18');
  assert.match(btc.title,/0\.74%/);
  assert.match(btc.brief,/灰度的 GBTC 净减持 1,352\.60 枚.*迷你基金 BTC 净增持 1,020\.52 枚.*合计净减持 332\.08 枚/);
  assert.match(btc.brief,/贝莱德的 IBIT 净增持 407\.32 枚/);
  assert.equal(btc.brief.split('24,986.68').length, 2);
  assert.match(btc.comparisonLine,/FBTC 从净增持 12,156\.38 枚转为净减持 12,213\.76 枚/);
  assert.match(btc.productLine,/灰度迷你基金 BTC/);
});

test('12 月 18 日 ETH 当日增持、两只产品七日分化及原表净额分别披露', () => {
  const eth = day('ETH', '2026-12-18');
  assert.match(eth.title,/ETHA 和 ETHB 合计后有六天净增持/);
  assert.match(eth.brief,/22,535\.44.*贝莱德的 ETHA 和 ETHB 合计净增持 25,341\.46 枚/);
  assert.match(eth.brief,/ETHA 净增持 156,474\.40 枚，ETHB 净减持 6,529\.64 枚，两只合计净增持 149,944\.76 枚/);
  assert.match(eth.brief,/其余产品合计净减持 116,116\.58 枚。全部产品合计净增持 33,828\.18 枚/);
  const shuffled = {...source.ETH, funds:[...source.ETH.funds].reverse(),
    days:source.ETH.days.map(r=>({...r,p:[...r.p].reverse()}))};
  const reordered = day('ETH','2026-12-18',shuffled);
  assert.equal(reordered.brief,eth.brief);
  const missing = shuffled.funds.findIndex(p => p.code === 'ETHB');
  shuffled.days.find(r=>r.date==='2026-12-17').p[missing] = [null,null];
  assert.doesNotMatch(day('ETH','2026-12-18',shuffled).brief,/149,944\.76|6,529\.64/);
});

test('历史日报正文省略移出计算说明，原始核算与试算入口仍然一致', () => {
  for (const [asset,sheet] of Object.entries(source)) {
    for (const [i,row] of sheet.days.entries()) {
      const note = daily.report(asset,sheet,i);
      assert.doesNotMatch(note.text,/不再计入|刚移出|新计入和移出|其中一只产品|其中一只占比/);
      assert.doesNotMatch(note.brief,/逐日剔除|试算|原表 .* 列$|近 90 个披露日|undefined|NaN|Infinity/);
      if (note.f.roll) {
        assert.equal(note.f.roll.out,sheet.days[i-7]);
        const check = note.f.dayCheck;
        assert.equal(daily.trialNext(check,String(check.balance.toFixed(8))).net,0,row.date);
      }
    }
  }
});
