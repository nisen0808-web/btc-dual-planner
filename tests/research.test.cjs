'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {analyze}=require('../research.js');
const day=i=>new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
const fixture=(changes,issuers=['A'])=>{
  const funds=issuers.map((name,i)=>({code:'F'+i,name,region:'美国'}));
  const days=[issuers.map(()=>0),...changes].map((d,i)=>{
    const moves=Array.isArray(d)?d:[d];
    return {date:day(i),total:100*moves.length,delta:moves.reduce((a,b)=>a+b,0),
      p:moves.map(v=>[100,v])};
  });
  return {funds,days,loose:[]};
};

test('机构名次按净变化排序，先合并产品再筛选净增持日及其币价',()=>{
  const sheet=fixture([[1,-1,3],[0,0,1],[6,-3,-100],[2,-1,0]],['A','A','B']);
  const prices={[day(3)]:200,[day(4)]:240};
  const result=analyze(sheet,prices,day(4),2);
  assert.deepEqual([result.previousFrom,result.previousTo,result.from,result.to],[day(1),day(2),day(3),day(4)]);
  assert.deepEqual(result.rows.map(g=>[g.name,g.rank,g.net,g.previousNet,g.previousRank,g.rankChange]),
    [['A',1,4,0,2,1],['B',2,-100,4,1,-1]]);
  const [a,b]=result.rows;
  assert.deepEqual(a.codes,['F0','F1']);
  assert.deepEqual([a.buyDays,a.pricedDays,a.buyQty,a.pricedQty,a.avgPrice],[2,2,4,4,210]);
  assert.equal(b.avgPrice,null);
  assert.equal(b.buyDays,0);
  const partial=analyze(sheet,{[day(3)]:200},4,2).rows[0];
  assert.deepEqual([partial.buyDays,partial.pricedDays,partial.buyQty,partial.pricedQty,partial.avgPrice],[2,1,4,3,null]);
  assert.equal(analyze(sheet,{[day(4)]:240,[day(3)]:0},4,2).rows[0].avgPrice,null);
});

test('同名不同地区不合并，同值并列，未披露持仓不作为持平机构',()=>{
  const sheet=fixture([[.1,.3,-2,0],[.2,0,-1,0]],['A','A','B','C']);
  sheet.funds[1].region='香港';
  for(const d of sheet.days){d.p[3]=[null,0];d.total-=100}
  const r=analyze(sheet,{},2,2);
  assert.deepEqual(r.rows.map(g=>[g.region,g.rank,g.net,g.previousRank,g.rankChange]),
    [['美国',1,.3,null,null],['香港',1,.3,null,null],['美国',3,-3,null,null]]);
  assert.equal(r.previousFrom,null);
  assert.equal(r.available,2);
  assert.ok(r.warning);
  assert.deepEqual(analyze(sheet,{},1,2).rows,[]);
  assert.throws(()=>analyze(sheet,{},2,0),RangeError);
});

test('重复日期、未标列、缺报和产品范围变化均中断可比区间',()=>{
  const clean=fixture([[1,0],[1,0],[1,0],[1,0]],['A','B']);
  for(const alter of [
    s=>{s.days[3].dup=true},
    s=>{s.days[3].covered=false},
    s=>{s.days[3].delta=null},
    s=>{s.days[3].delta=1.25},
    s=>{s.days[3].total=201},
    s=>{s.days[3].p[1]=[100,null]},
    s=>{s.days[3].p[1]=[null,0];s.days[3].total=100},
    s=>{s.days[3].p[1]=[null,1];s.days[3].total=100},
    s=>{s.days[3].date=s.days[2].date},
    s=>{s.days[3].col='K';s.days[4].col='I';s.loose=[{col:'J'}]},
    s=>{s.days[3].col='I';s.days[4].col='K';s.loose=[{col:'J'}]}
  ]){
    const s=structuredClone(clean);alter(s);
    const result=analyze(s,{},4,2);
    assert.equal(result.available,1);
    assert.equal(result.rows.length,0);
    assert.equal(result.streak.limited,true);
    assert.equal(result.streak.events.length,0);
  }
  clean.days[3].date=clean.days[4].date;
  assert.equal(analyze(clean,{},3,1).streak,null);
  assert.equal(analyze(clean,{},day(4),1).streak,null);
  assert.equal(analyze(clean,{},day(30),1).available,0);
});

test('每轮同向变化只取首次达到目标天数当日，按可用终点独立计样本',()=>{
  const sheet=fixture([1,2,4,5,-3,1,1,0,1,2,-5,-5]);
  const prices=Object.fromEntries(sheet.days.map(r=>[r.date,100]));
  prices[day(3)]=120;prices[day(8)]=90;prices[day(9)]=105;
  const s=analyze(sheet,prices,10,2).streak;
  assert.deepEqual([s.from,s.to,s.length,s.sign,s.limited],[day(9),day(10),2,1,false]);
  assert.deepEqual(s.events.map(e=>[e.start,e.date,e.returns[1]]),[[day(6),day(7),-10],[day(1),day(2),20]]);
  assert.deepEqual(s.stats,[
    {horizon:1,count:2,median:5,positivePct:50},
    {horizon:7,count:1,median:5,positivePct:100},
    {horizon:30,count:0,median:null,positivePct:null}
  ]);
  assert.equal(s.events[0].dates[7],null);
  assert.equal(s.events[1].dates[7],day(9));
  assert.equal(analyze(sheet,prices,8,2).streak,null);
  prices[day(3)]=null;
  assert.equal(analyze(sheet,prices,10,2).streak.stats[0].count,1);
  prices[day(7)]=null;
  assert.equal(analyze(sheet,prices,10,2).streak.stats[0].count,0);
});

test('不偷看选定日后的价格，不跨越数据断点计算收益率',()=>{
  const moves=[-2,-3,0,...Array(30).fill(1),0,-1,-2,...Array(30).fill(1)];
  const sheet=fixture(moves);
  const prices=Object.fromEntries(sheet.days.map(r=>[r.date,200]));
  prices[day(32)]=150;
  const guard=new Proxy(prices,{get(b,d){assert.ok(d<=day(36));return b[d]}});
  const a=analyze(sheet,guard,36,7).streak;
  assert.equal(a.sign,-1);
  assert.equal(a.events[0].returns[30],-25);
  assert.equal(a.stats[2].positivePct,0);
  prices[day(37)]=123456789;
  assert.deepEqual(analyze(sheet,prices,36,7).streak,a);
  sheet.days[8].p[0][1]=null;
  const b=analyze(sheet,prices,36,7).streak.events[0];
  assert.deepEqual(b.returns,{1:0,7:null,30:null});
});

test('浏览器接口与 CommonJS 一致，真实两表各档期净额及历史事件均可重算',()=>{
  const ctx={window:{}};
  for(const path of ['../data.js','../research.js']){
    vm.runInNewContext(fs.readFileSync(require.resolve(path),'utf8'),ctx);
  }
  for(const asset of ['BTC','ETH']){
    const sheet=ctx.window.ETF_BASE[asset],prices=ctx.window.ETF_MARKET.marketHistory[asset];
    const i=sheet.days.findIndex(r=>r.date==='2026-12-17');
    assert.ok(i>0);
    for(const span of [7,30,90]){
      const result=analyze(sheet,prices,i,span);
      assert.equal(JSON.stringify(result),JSON.stringify(ctx.ETF_RESEARCH.analyze(sheet,prices,sheet.days[i].date,span)));
      assert.ok(result.rows.length>0);
      const rows=sheet.days.slice(i+1-span,i+1);
      const net=rows.reduce((n,d)=>n+d.delta,0);
      assert.ok(Math.abs(result.rows.reduce((n,g)=>n+g.net,0)-net)<1e-5);
      for(const g of result.rows){
        const ids=sheet.funds.flatMap((f,k)=>f.region===g.region&&f.name===g.name?[k]:[]);
        let qty=0,usd=0;
        for(const d of rows){
          const diff=ids.reduce((n,k)=>n+d.p[k][1],0);
          if(diff>0){qty+=diff;usd+=diff*prices[d.date]}
        }
        if(qty>0)assert.ok(Math.abs(g.avgPrice-usd/qty)<1e-7);
        else assert.equal(g.avgPrice,null);
      }
      for(const ev of result.streak?.events||[])for(const h of [1,7,30]){
        if(ev.returns[h]==null)continue;
        assert.ok(ev.dates[h]<=sheet.days[i].date);
        const diff=100*(prices[ev.dates[h]]/prices[ev.date]-1);
        assert.ok(Math.abs(ev.returns[h]-diff)<1e-9);
      }
    }
  }
});
