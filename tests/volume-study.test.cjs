const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {join} = require('node:path');
const {analyze,render} = require('../volume-study.js');

function sample() {
  const dates = [];
  for (let i=0; dates.length < 24; i++) {
    const d = new Date(Date.UTC(2026,0,5 + i));
    if (d.getUTCDay() % 6) dates.push(d.toISOString().slice(0,10));
  }
  const series = fn => Object.fromEntries(dates.map((d,i) => [d,fn(i)]));
  return {
    dates, base: {BTC:{funds:[{code:'IBIT',region:'美国'}],
      days:dates.map(date => ({date, p:[[100,-2]]}))}},
    market:{
      marketHistory:{BTC:series(() => 90)},
      sipVolume:{IBIT:series(i => [i === 20 ? 200 : i > 20 ? 2000 : 100, 1.25])}
    }
  };
}

test('Volume moving averages warm up before the selected range; spike and rank exclude the day and future',()=>{
  const x = sample(), end = x.dates[20];
  const r = analyze({...x, dates:[end, end], metric:'shares'})[0].rows;
  assert.equal(r.length,1);
  assert.deepEqual(r[0],{date:end, shares:200, usd:250, delta:-2, estimate:-180, ratio:.72,
    prior:20, multiple:2, percentile:1, spike:true, value:200, ma5:120, ma20:105});
  const full = analyze(x)[0].rows;
  assert.equal(full[19].percentile,null);
  assert.equal(full[19].multiple,null);
  assert.equal(full[19].ma20,125);
  assert.equal(full[20].ma5,150);
  assert.equal(full[20].ma20,131.25);
  assert.equal(full[20].percentile,1);
  assert.equal(full[20].spike,true);
  assert.equal(full[3].ma5,null);
  assert.equal(full[4].ma5,125);
  x.market.sipVolume.IBIT[x.dates[23]] = [0,null];
  assert.deepEqual(analyze({...x, dates:[end], metric:'shares'})[0].rows,r);
});

test('A missing bar invalidates its window; a missing VWAP still permits share analytics',()=>{
  const x = sample();
  x.market.sipVolume.IBIT[x.dates[20]][1] = null;
  let r = analyze(x)[0].rows[20];
  assert.equal(r.shares,200);
  assert.equal(r.usd,null);
  assert.equal(r.ratio,null);
  assert.equal(r.ma5,null);
  assert.equal(r.spike,true);
  delete x.market.sipVolume.IBIT[x.dates[19]];
  r = analyze({...x, dates:[x.dates[20]], metric:'shares'})[0].rows[0];
  assert.equal(r.ma5,null);
  assert.equal(r.ma20,null);
  assert.equal(r.multiple,null);
  assert.equal(r.percentile,null);
  assert.equal(r.spike,false);
});

test('Zero volume, missing prices, absent balances, and repeated disclosures are distinguished',()=>{
  const x = sample(), d=x.dates;
  x.market.sipVolume.IBIT[d[0]]=[0,null];
  x.market.marketHistory.BTC[d[1]]=null;
  x.base.BTC.days[2].p[0] = [null,0];
  x.base.BTC.days.push(x.base.BTC.days[3]);
  x.base.BTC.days[4].p[0][1]=0;
  const rows = analyze(x)[0].rows;
  assert.equal(rows[0].usd,0);
  assert.equal(rows[0].ratio,null);
  assert.equal(rows[1].estimate,null);
  assert.equal(rows[2].estimate,null);
  assert.equal(rows[3].estimate,null);
  assert.equal(rows[3].usd,125);
  assert.equal(rows[4].estimate,0);
  assert.equal(rows[4].ratio,0);
  assert.equal(analyze(x)[2].rows[20].spike,false);
});

test('On the published sample, charts have comparable daily estimates and correctly scoped bilingual labels',()=>{
  const ctx = {window:{}};
  vm.runInNewContext(fs.readFileSync(join(__dirname,'..','data.js'),'utf8'),ctx);
  vm.runInNewContext(fs.readFileSync(join(__dirname,'..','volume-study.js'),'utf8'),ctx);
  const {ETF_BASE:base,ETF_MARKET:market}=ctx.window;
  const dates=Object.keys(market.sipVolume.IBIT).filter(d=>d<='2026-12-17');
  const x = {base,market,dates};
  const [ibit,etha,ethb]=analyze(x);
  assert.equal(ibit.rows.find(r=>r.date==='2025-04-02').estimate,null);
  assert.equal(ibit.rows.at(-1).estimate,-792.01*46113.68);
  assert.equal(ibit.rows.at(-1).usd,66645336*25.932316);
  assert.equal(etha.rows.at(-1).delta,32560.6029);
  assert.equal(ethb.rows.at(-1).delta,17.3425);
  assert.equal(ethb.rows.find(r=>r.date==='2026-03-11').usd,null);
  for (const n of [7,30,90,dates.length]) {
    const html=ctx.ETF_VOLUME.render({...x, dates:dates.slice(-n), english:true, metric:'shares'});
    assert.doesNotMatch(html,/NaN|Infinity|undefined|[\u4e00-\u9fff]/);
    assert.equal(html.match(/<svg /g).length,3);
    assert.match(html,/MA5/);assert.match(html,/MA20/);
  }
  const article=render({...x,dates:dates.slice(-7)});
  assert.match(article,/2\.11%/);
  assert.match(article,/成交额估算/);
  assert.equal(render({dates:['<script>','2026-02-31',null]}),'');
  assert.doesNotMatch(render({dates:['2026-01-01']}),/NaN|Infinity|undefined/);
});
