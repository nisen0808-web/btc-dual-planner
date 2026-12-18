const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const root=join(__dirname,'..');
global.window={};
require('../data.js');
const db=window.ETF_BASE, metrics=require('../metrics.js'), daily=require('../daily.js');
for(const a of ['BTC','ETH']) metrics.enrich(a,db[a].days,db[a].funds);
const result=(a,date,col)=>daily.report(a,db[a],db[a].days.findIndex(r=>r.date===date&&(!col||r.col===col)));
const ticks=n=>Math.round(n*1e8);
const sum=rows=>rows.reduce((n,d)=>n+ticks(d.delta),0);
test('12月16日的减持集中度、反向回补与七日移出',()=>{
  const b=result('BTC','2026-12-16'),e=result('ETH','2026-12-16');
  assert.equal(b.f.run,5);assert.equal(b.f.runNet,-23035.8335856);
  assert.equal(b.f.driver.group,-5911.9404);assert.equal(b.f.driver.rest,22.4178244);
  assert.equal(b.f.roll.previous,-341.74901);assert.equal(b.f.roll.out.delta,4263.8932);
  for(const x of ['12,540.67','23,035.83','10,495.16','5,911.94','22.42'])assert.ok(b.text.includes(x));
  assert.equal(e.f.prior,3);assert.equal(e.f.priorNet,-36661.39880275);
  assert.equal(e.f.roll.shift,8985.0019217);assert.equal(e.f.roll.out.delta,-8762.77758235);
  for(const x of ['0.61%','97.53%','222.22','8,762.78','20,179.42','美国和香港'])assert.ok(e.text.includes(x));
});
test('全部日报的有效日、移出日、连续变化与减持或增持明细分别核算',()=>{
  const readme=readFileSync(join(root,'README.md'),'utf8');
  for(const a of ['BTC','ETH']){
    const s=db[a];
    for(const [i,row] of s.days.entries()){
      const note=daily.report(a,s,i), {f,text,paragraphs}=note;
      assert.ok(text.includes(row.date)&&text.includes(' '+row.col+' 列'));
      assert.doesNotMatch(text,/undefined|NaN|Infinity|null|[<>$]|美元|贝莱德|富达|灰度|[；：]/u);
      if(i===s.days.length-1) for(const p of paragraphs) assert.ok(readme.includes(p));
      if(f.window.length){
        const w=s.days.slice(i-6,i+1);
        assert.equal(new Set(w.map(day=>day.date)).size,7);
        assert.equal(f.net,row.seven);
        assert.equal(ticks(f.net),sum(w));
        assert.deepEqual(f.window.map(r=>r.col),w.map(r=>r.col));
      }
      if(f.roll){
        assert.equal(f.roll.out,s.days[i-7]);
        assert.equal(f.roll.previous,s.days[i-1].seven);
        assert.equal(ticks(f.net)-ticks(f.roll.previous),ticks(f.roll.shift));
        assert.equal(ticks(f.roll.shift),ticks(row.delta)-ticks(s.days[i-7].delta));
      }
      if(f.run){
        const sequence=s.days.slice(i-f.run+1,i+1);
        assert.ok(sequence.every(day=>day.delta*row.delta>0));
        assert.equal(sum(sequence),ticks(f.runNet));
        const prev=s.days.slice(i-f.run-f.prior+1,i-f.run+1);
        assert.ok(prev.every(day=>day.delta*row.delta<0));
        assert.equal(sum(prev),ticks(f.priorNet));
      }
      if(f.driver){
        const moves=row.p.filter(([h,c])=>h!=null&&c!=null).map(([h,c])=>ticks(c));
        const group=moves.filter(n=>n*row.delta>0).sort((x,y)=>Math.abs(y)-Math.abs(x)).slice(0,f.driver.top.length);
        assert.equal(ticks(f.driver.group),group.reduce((n,x)=>n+x,0));
        assert.equal(ticks(f.driver.rest),moves.reduce((n,x)=>n+x,0)-ticks(f.driver.group));
      }
    }
  }
});
test('缺失、重复、未标日期、初始持仓和地区变动均不生成误导性比较',()=>{
  assert.equal(daily.report('BTC',db.BTC,-1),null);
  for(const date of ['2024-01-10','2024-05-27','2024-06-06','2024-06-07','2025-09-22']){
    const {f}=result('BTC',date);assert.ok(f.warning);assert.equal(f.driver,null);assert.equal(f.roll,null);
  }
  const first=result('BTC','2025-04-02','ACJ'),second=result('BTC','2025-04-02','ACL');
  assert.match(first.title,/净减持/);assert.match(second.title,/净增持/);
  assert.equal(first.f.run+second.f.run,0);
  assert.equal(result('BTC','2025-04-03').f.window.length,0);
  assert.equal(result('BTC','2025-09-23').f.run,1);
});
test('零值中断连涨跌，缺项阻断归因，长连增仍按七天计算，整段抵消不除零',()=>{
  const sheet={funds:[{code:'A',region:'美国'}],days:[]};
  const note=changes=>{
    sheet.days=[null,...changes].map((d,i)=>({date:'2026-03-'+String(i+1).padStart(2,'0'),col:'A',delta:d,total:500,p:[[500,d]]}));
    return daily.report('BTC',sheet,changes.length)
  };
  assert.equal(note([1,1,0,1]).f.run,1);
  assert.equal(note([1,-1,0,2,1,-1,-1,0]).f.run,0);
  assert.match(note([-1,-2,3]).text,/正好抵消/);
  assert.equal(note(Array(12).fill(2)).f.roll.previous,14);
  assert.equal(note([10,10,-1,-1,-1,-1,-1]).f.net,15);
  sheet.days.at(-1).p[0][1]=null;
  assert.equal(daily.report('BTC',sheet,7).f.driver,null);
});

test('断点后注明连续统计起点，两只全量时直接列数字，跨年移出保留年份',()=>{
  const row=(d,i)=>({date:'2026-02-'+String(i+1).padStart(2,'0'),total:500,delta:d,col:'A',p:[[300,d],[200,0]]});
  const sheet={funds:[{code:'A',region:'美国'},{code:'B',region:'美国'}],days:[null,1,1,1,1,1,1,1,1,1].map(row)};
  sheet.days[5].date=sheet.days[6].date;
  const cut=daily.report('BTC',sheet,9);
  assert.equal(cut.f.run,3);assert.match(cut.text,/只从 2026-02-08 起计算/);
  sheet.days=[null,100].map(row);
  sheet.days[1].p=[[300,60],[200,40]];
  const two=daily.report('BTC',sheet,1);
  assert.match(two.text,/分别增持 60.00 枚和 40.00 枚/);assert.doesNotMatch(two.text,/100.00%/);
  sheet.days=[null,10,2,2,-4,-4,-4,-4,-11].map(row);
  ['2025-12-26','2025-12-29','2025-12-30','2025-12-31','2026-01-02','2026-01-05',
   '2026-01-06','2026-01-07','2026-01-08'].forEach((v,i)=>sheet.days[i].date=v);
  const cross=daily.report('BTC',sheet,8);
  assert.match(cross.text,/2025年12月29日/);
});

test('细小差额不可归因，回补比例按显示口径判断，七日含零时列齐七天',()=>{
  const fixture=values=>{
    const days=[null,...values].map((x,i)=>({date:'2026-12-'+String(i+1).padStart(2,'0'),col:'B',p:[[200000,x]],total:200000,delta:x}));
    return {days,funds:[{code:'A',region:'美国'}]}
  };
  const gap=fixture([.00000050]);
  gap.days[1].p[0][1]=.00000001;
  const one=daily.report('BTC',gap,1);
  assert.equal(one.f.driver,null);assert.match(one.text,/0.0000005 枚/);
  assert.doesNotMatch(one.text,/0.00000001 枚/);
  assert.equal(daily.report('BTC',fixture([.00000050]),1).f.driver.count,1);
  const near=daily.report('BTC',fixture([-50000,-50000,9999]),3);
  assert.match(near.title,/10.00%/);assert.doesNotMatch(near.title,/只补回/);
  const flat=daily.report('ETH',fixture([1,0,-1,1,-1,1,0]),7);
  assert.match(flat.text,/净增持 3 天，净减持 2 天，净变化为零 2 天/);
  assert.equal(flat.f.net,1);
  assert.equal(result('BTC','2024-05-31').f.usable,true);
});
