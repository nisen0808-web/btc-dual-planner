const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window={};
require('../data.js');
const daily=require('../daily.js'),impact=require('../issuer-impact.js'),metrics=require('../metrics.js');
const db=window.ETF_BASE;
for(const a of ['BTC','ETH'])metrics.enrich(a,db[a].days,db[a].funds);
const report=(asset,span=1,date='2026-12-18')=>impact.model(asset,db[asset],db[asset].days.find(r=>r.date===date),span);
const pick=(m,...ids)=>impact.summarize(m,ids.map(id=>m.groups[id].key));
test('12月22日 ETH 逐只加总有末位差，单日和七日机构分析仍以原表合计为准',()=>{
  const day=report('ETH',1,'2026-12-22'),week=report('ETH',7,'2026-12-22');
  assert.equal(day.net,-17076.66523266);
  assert.equal(week.net,24022.88139476);
  assert.equal(pick(day,0).own,-21690.6244);
  assert.equal(pick(day,0).rest,4613.95916734);
  assert.equal(pick(week,0).own,49580.0018);
  assert.equal(pick(week,0).rest,-25557.12040524);
  assert.equal(pick(day,0).flip,true);
  assert.equal(pick(week,0).flip,true);
});
test('BTC 合并灰度的两只基金，贝莱德与富达可联合剔除',()=>{
  const d=report('BTC'),w=report('BTC',7);
  assert.equal(d.counted,12);
  assert.equal(d.groups.some(g=>g.parts.some(p=>p.code==='DEFI')),false);
  assert.equal(d.net,186.683242);
  assert.equal(pick(d,0).rest,-220.632858);
  assert.equal(pick(d,0).flip,true);
  assert.equal(pick(d,2).own,-332.083);
  assert.equal(pick(d,2).rest,518.766242);
  assert.equal(pick(d,2).flip,false);
  assert.equal(pick(d,0,1).own,472.5161);
  assert.equal(pick(d,0,1).rest,-285.832858);
  assert.equal(pick(w,0,1).own,-22532.7555);
  assert.equal(pick(w,0,1).rest,-2453.9213);
});
test('ETH 正负方向和复制结果，七日按连续可比日计算，保留香港产品',()=>{
  const m=report('ETH',7),r=pick(m,0);
  assert.equal(m.counted,13);
  assert.equal(m.from,'2026-12-10');
  assert.equal(m.net,33828.17917845);
  assert.equal(r.own,149944.7624);
  assert.equal(r.rest,-116116.58322155);
  assert.equal(r.flip,true);
  assert.equal(pick(report('ETH'),0).rest,-2806.01465241);
  assert.match(r.text,/美国、香港/);
  assert.match(r.text,/ETHA \+ ETHB/);
  assert.match(r.text,/其余 11 只产品合计 −116,116\.58/);
  assert.ok(m.groups.some(g=>g.region==='香港'));
});
test('不可比及重复日期不补零，交易日不足时禁止七日选项',()=>{
  assert.equal(report('BTC',1,'2025-04-02'),null);
  const s=db.ETH,first=s.days.find(row=>impact.model('ETH',s,row));
  assert.equal(impact.model('ETH',s,first,7),null);
  assert.match(impact.render('ETH',s,first,7),/data-v="7" aria-pressed="false" disabled/);
  const latest=s.days.find(r=>r.date==='2026-12-18');
  assert.match(impact.render('ETH',s,latest,7),/转为净减持/);
  const partial=structuredClone(s);
  const i=s.days.indexOf(latest);
  partial.days[i].p[2][1]=null;
  assert.equal(impact.model('ETH',partial,partial.days[i],1),null);
  assert.equal(impact.render('ETH',partial,partial.days[i],7),'');
});
test('切换单选与组合，重复选择不重复计入，剩余机构不可为空',()=>{
  const m=report('BTC'),state={picked:new Set([m.groups[0].key]),multi:false,more:false};
  const select=id=>impact.change(m,state,String(id));
  select(1);
  assert.deepEqual([...state.picked],[m.groups[1].key]);
  select('multi');select(0);
  assert.equal(impact.summarize(m,state.picked).own,472.5161);
  select(0);select(1);
  assert.deepEqual([...state.picked],[m.groups[1].key]);
  select('more');
  assert.equal(state.more,true);
  for(let i=0;i<m.groups.length;i++)if(i!==1)select(i);
  assert.equal(state.picked.size,m.groups.length-1);
  select('multi');
  assert.deepEqual([...state.picked],[m.groups[1].key]);
  assert.equal(pick(m,2,2).own,pick(m,2).own);
  assert.equal(impact.summarize(m,[]),null);
  assert.equal(impact.summarize(m,m.groups.map(g=>g.key)),null);
});
test('历史数据中所有可比机构逐一与日报剔除结果核对，选择不跨地区合并',()=>{
  for(const a of ['BTC','ETH']){
    const s=db[a];
    for(const [i,row] of s.days.entries()){
      const f=daily.facts(a,s,i);
      for(const span of [1,7]){
        const m=impact.model(a,s,row,span,f);
        if(!m)continue;
        const original=daily.issuers(s,f,span);
        assert.equal(new Set(m.groups.map(g=>g.key)).size,original.groups.length);
        for(const g of original.groups){
          const issuer=m.groups.find(x=>x.name===g.name&&x.region===g.region);
          const result=impact.summarize(m,[issuer.key]);
          assert.equal(result.rest,g.rest);
          assert.equal(result.own,g.net);
        }
      }
    }
  }
});
