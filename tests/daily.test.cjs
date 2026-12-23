const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const root=join(__dirname,'..');
global.window={};
require('../data.js');
require('../editorials.js');
const db=window.ETF_BASE, metrics=require('../metrics.js'), daily=require('../daily.js');
for(const a of ['BTC','ETH']) metrics.enrich(a,db[a].days,db[a].funds);
const result=(a,date,col)=>daily.report(a,db[a],db[a].days.findIndex(r=>r.date===date&&(!col||r.col===col)));
const ticks=n=>Math.round(n*1e8);
const sum=rows=>rows.reduce((n,d)=>n+ticks(d.delta),0);
test('12月16日的减持集中度和反向回补，滚动变化留在核算数据中',()=>{
  const b=result('BTC','2026-12-16'),e=result('ETH','2026-12-16');
  assert.equal(b.f.run,5);assert.equal(b.f.runNet,-23035.8335856);
  assert.equal(b.f.driver.group,-5911.9404);assert.equal(b.f.driver.rest,22.4178244);
  assert.equal(b.f.roll.previous,-341.74901);assert.equal(b.f.roll.out.delta,4263.8932);
  for(const x of ['12,540.67','23,035.83','10,495.16','5,911.94','22.42'])assert.ok(b.text.includes(x));
  assert.equal(e.f.prior,3);assert.equal(e.f.priorNet,-36661.39880275);
  assert.equal(e.f.roll.shift,8985.0019217);assert.equal(e.f.roll.out.delta,-8762.77758235);
  for(const x of ['0.61%','222.22','20,179.42','美国和香港','ETHA','ETHB'])assert.ok(e.text.includes(x));
  assert.doesNotMatch(e.text,/不再计入|刚移出|97\.53%/);
});
test('全部日报的有效日、移出日、连续变化与减持或增持明细分别核算',()=>{
  const readme=readFileSync(join(root,'README.md'),'utf8');
  for(const a of ['BTC','ETH']){
    const s=db[a];
    for(const [i,row] of s.days.entries()){
      const note=daily.report(a,s,i), {f,text,paragraphs}=note;
      assert.ok(text.includes(row.date)&&text.includes(' '+row.col+' 列'));
      assert.doesNotMatch(text,/undefined|NaN|Infinity|null|[<>$]|美元|不再计入|刚移出|[；：]/u);
      if(i===s.days.length-1){
        const approved=window.ETF_EDITORIALS[row.date]?.[a];
        const lead=approved?[approved,note.rankLine]:paragraphs;
        for(const p of [...lead,note.comparisonLine,note.productLine,note.omissionLine].filter(Boolean)){
          assert.ok(readme.includes(p),a+' '+row.date+' '+p);
        }
      }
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

test('断点后注明连续统计起点，两只全量时直接列数字，跨年保留原始日期但不展开滚动解释',()=>{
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
  assert.equal(cross.f.roll.out.date,'2025-12-29');
  assert.doesNotMatch(cross.text,/2025年12月29日|不再计入/);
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

test('七日逐日滚动与两段独立比较分开，剔除单只后可核算其余产品',()=>{
  for(const [a,before,after,code,from,to,left,right,pct,count] of [
    ['BTC',-38279.5105,-10495.1647856,'IBIT',-37162.3003,-5860.871,-1117.2102,-4634.2937856,'72.58%',12],
    ['ETH',-285396.43908373,-20179.42211681,'ETHA',-186173.4382,157382.2255,-99223.00088373,-177561.64761681,'92.93%',13]
  ]){
    const {f,text,comparisonLine}=result(a,'2026-12-16'), c=f.comparison;
    assert.equal(c.before.net,before);assert.equal(c.after.net,after);
    assert.notEqual(c.before.net,f.roll.previous);
    assert.equal(c.products.length,count);
    assert.deepEqual(c.driver.top,{code,from,to,shift:(ticks(to)-ticks(from))/1e8});
    assert.equal(c.driver.from,left);assert.equal(c.driver.to,right);
    assert.ok(text.includes(comparisonLine)&&comparisonLine.includes(pct));
    assert.ok(comparisonLine.includes(code));
    assert.deepEqual([c.before.negative,c.after.negative],a==='BTC'?[5,5]:[7,4]);
  }
});

test('所有可比历史日期都用相邻十四条原表日变，逐基金核平，不借未来数据',()=>{
  for(const a of ['BTC','ETH']){
    const s=db[a];
    let total=0, full=0;
    for(const [i,r] of s.days.entries()){
      const report=daily.report(a,s,i), c=report.f.comparison;
      if(!c){assert.equal(report.comparisonLine,'');continue}
      total++;
      const slice=s.days.slice(i-13,i+1);
      assert.deepEqual([...c.before.days,...c.after.days],slice);
      assert.equal(new Set(slice.map(x=>x.date)).size,14);
      assert.equal(ticks(c.before.net),sum(slice.slice(0,7)));
      assert.equal(ticks(c.after.net),sum(slice.slice(7)));
      assert.equal(ticks(c.shift),sum(slice.slice(7))-sum(slice.slice(0,7)));
      for(const p of [c.before,c.after]){
        assert.equal(p.negative+p.positive+p.flat,7);
        assert.equal(p.days.filter(x=>x.delta===0).length,p.flat);
      }
      if(c.reason){
        assert.equal(c.driver,null);assert.equal(c.products.length,0);
        assert.equal(c.breakdown,null);
        const changed=s.funds.some((_,k)=>{
          const count=slice.filter(x=>Number.isFinite(x.p[k][0])).length;
          return count>0&&count<14;
        });
        if(changed){
          assert.match(c.reason,/披露范围/);
        }else{
          // Separately rounded fund rows can differ from the reported total by one tick.
          // Verify the discrepancy independently and require strict suppression of attribution.
          const gaps=slice.map(x=>x.p.reduce((n,[held,change])=>{
            if(!Number.isFinite(held)){assert.ok(change==null||change===0);return n}
            assert.ok(Number.isFinite(change));
            return n+ticks(change);
          },0)-ticks(x.delta));
          assert.equal(gaps.reduce((n,v)=>n+Math.abs(v),0),1);
          assert.match(c.reason,/未完全核平/);
          assert.ok(c.reason.includes((gaps.findIndex(v=>v!==0)<7?'前':'近')+'七个交易日相差 0.00000001 枚'));
          assert.equal(report.productLine,'');
        }
        continue;
      }
      full++;
      assert.equal(c.products.length,s.funds.filter((_,k)=>slice.every(x=>Number.isFinite(x.p[k][0]))).length);
      let previous=Infinity;
      for(const p of c.products){
        const j=s.funds.findIndex(f=>f.code===p.code);
        const v=slice.map(x=>ticks(x.p[j][1]));
        const add=(x,y)=>x+y;
        assert.equal(ticks(p.from),v.slice(0,7).reduce(add,0));
        assert.equal(ticks(p.to),v.slice(7).reduce(add,0));
        assert.equal(ticks(p.shift),ticks(p.to)-ticks(p.from));
        assert.ok(Math.abs(p.shift)<=previous);previous=Math.abs(p.shift);
      }
      if(c.driver){
        assert.equal(ticks(c.driver.shift),c.products.slice(1).reduce((n,p)=>n+ticks(p.shift),0));
        assert.ok(c.driver.shift*c.shift<0);
      }
      if(i%101===0) assert.equal(daily.report(a,{...s,days:s.days.slice(0,i+1)},i).text,report.text);
    }
    assert.ok(total>500&&full>500&&total>full);
  }
});

test('未标日期的列在正序与倒序均阻断比较。七日、滚动和十四日分别恢复',()=>{
  const cut=result('BTC','2025-06-23').f;
  assert.equal(cut.run,1);assert.equal(cut.window.length,0);assert.match(cut.warning,/AHP/);
  assert.equal(result('BTC','2025-07-01').f.window.length,7);
  assert.equal(result('BTC','2025-07-01').f.roll,null);
  assert.ok(result('BTC','2025-07-02').f.roll);
  assert.equal(result('BTC','2025-07-10').f.comparison,null);
  assert.equal(result('BTC','2025-07-11').f.comparison.before.days[0].date,'2025-06-23');
  // New ETH data shifts every column to the right. Fixture the reverse order
  // and the missing middle column independently from the current workbook.
  const days=db.ETH.days.filter(r=>r.date<='2026-12-18').slice(-8)
    .map((r,i)=>({...r,col:String.fromCharCode('W'.charCodeAt(0)-i*2)}));
  const sheet={...db.ETH,days,loose:[{col:'J'}]};
  assert.equal(daily.facts('ETH',{...sheet,loose:[]},days.length-1).window.length,7);
  const f=daily.facts('ETH',sheet,sheet.days.length-1);
  assert.equal(f.gap,'J');assert.equal(f.window.length,0);
});

test('跨零、持平、缺列、极小基数、明细舍入差与同幅变动不误报贡献',()=>{
  const take=(old,now)=>{
    const days=[null,...Array(7).fill(old),...Array(7).fill(now)].map((pair,i)=>({
      date:'2026-03-'+String(i+1).padStart(2,'0'),col:'B',total:300,
      p:[[100,pair?.[0]],[200,pair?.[1]]],delta:pair?(ticks(pair[0])+ticks(pair[1]))/1e8:null
    }));
    const s={days,funds:[{code:'A',region:'美国'},{code:'B',region:'美国'}]};
    return {s,...daily.report('ETH',s,14)};
  };
  for(const [old,now] of [[[1,-1],[2,0]], [[-1,0],[2,0]], [[1,0],[0,0]], [[0,0],[0,0]],[[.00000001,0],[500,0]]]){
    const {comparisonLine}=take(old,now);assert.doesNotMatch(comparisonLine,/%|NaN|Infinity/);
  }
  const {f,s}=take([-1,0],[1,2]);
  assert.equal(f.comparison.driver,null);assert.equal(f.comparison.before.negative,7);
  assert.equal(daily.facts('ETH',s,13).comparison,null);
  s.days[3].p[0][1]+=.00000001;
  assert.match(daily.facts('ETH',s,14).comparison.reason,/未完全核平/);
  s.days[3].p[1][1]=null;
  assert.equal(daily.facts('ETH',s,14).comparison,null);
  const back=take([1,0],[1,0]).s;
  back.days[4].date='2026-04-01';
  assert.equal(daily.facts('ETH',back,14).comparison,null);
});

test('产品按七日净额划分，增持只数、差额为正和少减持有独立分母',()=>{
  const b=result('BTC','2026-12-16'),e=result('ETH','2026-12-16');
  for(const [n,prev,now,add,cut] of [
    [b,[3,8,1],[5,7,0,9,4,3,2],877.0223,-11372.1870856],
    [e,[2,11,0],[3,9,1,7,3,3,2],157494.30234521,-177673.72446202]
  ]){
    const c=n.f.comparison,g=c.breakdown.groups;
    assert.deepEqual([g.up.previous,g.down.previous,g.flat.previous],prev);
    assert.deepEqual(['up','down','flat','better','less','turnUp','turnDown'].map(k=>g[k].rows.length),now);
    assert.equal(g.up.to,add);assert.equal(g.down.to,cut);
    assert.equal(ticks(add)+ticks(cut),ticks(c.after.net));
    assert.ok(n.text.endsWith(n.productLine));
  }
  assert.match(b.productLine,/7\.71%/);assert.match(e.productLine,/99\.93%/);
  assert.deepEqual(b.f.comparison.breakdown.groups.less.rows.map(p=>p.code).sort(),['BITB','HODL','IBIT','MSBT']);
  assert.equal(e.f.comparison.breakdown.lead.code,'ETHA');
  assert.equal(daily.selectProducts(e.f.comparison,'one-1').rest.to,88613.57788319);
  assert.equal(daily.selectProducts(e.f.comparison,'one-0').rest.to,-177561.64761681);
  for(const bad of ['__proto__','constructor','one-99','one-01','one--1','flat',''])assert.equal(daily.selectProducts(b.f.comparison,bad),null);
  assert.equal(daily.selectProducts(result('BTC','2025-06-23').f.comparison),null);
  assert.equal(result('ETH','2026-03-20').productLine,'');
});

test('遍历原表，所有分组及剔除任一产品后的合计均按八位小数核平',()=>{
  for(const a of ['BTC','ETH']){
    const s=db[a];
    assert.equal(new Set(s.funds.map(p=>p.code)).size,s.funds.length);
    for(let i=0;i<s.days.length;i++){
      const n=daily.report(a,s,i),c=n.f.comparison;
      if(!c?.breakdown){assert.equal(n.productLine,'');continue}
      const g=c.breakdown.groups, source=s.days.slice(i-13,i+1);
      const values=s.funds.map((p,j)=>{
        if(!source.every(r=>Number.isFinite(r.p[j][0]))) return null;
        const add=seq=>seq.reduce((v,r)=>v+ticks(r.p[j][1]),0);
        return {code:p.code,a:add(source.slice(0,7)),b:add(source.slice(7))};
      }).filter(Boolean);
      const check={all:()=>true,up:v=>v.b>0,down:v=>v.b<0,flat:v=>!v.b,
        better:v=>v.b>v.a,less:v=>v.a<v.b&&v.b<0,turnUp:v=>v.a<0&&v.b>0,turnDown:v=>v.a>0&&v.b<0};
      const agg=(arr,k)=>arr.reduce((sum,v)=>sum+v[k],0);
      const up=agg(values.filter(check.up),'b'), loss=-agg(values.filter(check.down),'b');
      assert.equal(c.breakdown.offset,up&&loss?Math.min(up,loss)/Math.max(up,loss):null);
      for(const [key,test] of Object.entries(check)){
        const pick=values.filter(test);
        assert.deepEqual(g[key].rows.map(p=>p.code).sort(),pick.map(v=>v.code).sort());
        assert.equal(ticks(g[key].to),agg(pick,'b'));assert.equal(ticks(g[key].from),agg(pick,'a'));
      }
      for(const key of [...Object.keys(g),...c.products.map((_,j)=>'one-'+j)]){
        const selected=daily.selectProducts(c,key);
        if(!selected){assert.equal(g[key].rows.length,0);continue}
        if(key.startsWith('one-'))assert.equal(selected.name,c.products[+key.slice(4)].code);
        const rest=values.filter(v=>!selected.rows.some(p=>p.code===v.code));
        assert.equal(rest.length,selected.rest?.count||0);
        assert.equal(agg(rest,'a'),ticks(selected.rest?.from||0));
        assert.equal(agg(rest,'b'),ticks(selected.rest?.to||0));
        assert.equal(ticks(c.shift),ticks(selected.shift)+ticks(selected.rest?.shift||0));
      }
    }
  }
});

test('小额、无单边、并列、精确抵消和接近百分之百均不误判',()=>{
  const fixture=(x,y,z)=>{
    const s={funds:['A','B','C'].map(code=>({code,region:'美国'})),days:Array.from({length:15},(_,i)=>{
      const v=i===14?[x,y,z]:[0,0,0];
      return {date:'2026-02-'+String(i+1).padStart(2,'0'),col:'X',total:300000,
        p:v.map(n=>[100000,n]),delta:v.reduce((t,n)=>t+ticks(n),0)/1e8};
    })};
    return daily.report('BTC',s,14);
  };
  const zero=fixture(0,0,0);assert.doesNotMatch(zero.productLine,/%/);assert.equal(zero.f.comparison.breakdown.share,null);
  const tie=fixture(1,1,-2);assert.equal(tie.f.comparison.breakdown.lead,null);assert.match(tie.productLine,/正好抵消/);
  assert.doesNotMatch(fixture(1,0,0).productLine,/%/);
  assert.doesNotMatch(fixture(-1,0,0).productLine,/%/);
  assert.match(fixture(100,0.00000001,-70).productLine,/接近 100%/);
  assert.match(fixture(0.00000001,-400,0).productLine,/不足 0.01%/);
  assert.ok(result('BTC','2026-06-05').f.comparison.breakdown.groups.turnUp.rows.some(p=>p.code==='HODL'&&p.to===.009));
  assert.ok(result('ETH','2025-01-06').f.comparison.breakdown.groups.turnDown.rows.some(p=>p.code==='ETHV'&&p.to===-.004));
});

test('逐日剔除与下一交易日滚动分开核算，持平值上下相差一亿分之一枚',()=>{
  for(const [a,stress,balance,omit] of [['BTC',-4416.2494856,19633.1960856,'4,416.25'],['ETH',-1226.18281681,22919.58776226,'1,226.18']]){
    const n=result(a,'2026-12-16'),c=n.f.dayCheck;
    assert.equal(c.falling,7);assert.equal(c.flips,0);assert.equal(c.stress,stress);
    assert.equal(c.leaders[0].row.date,'2026-12-14');assert.equal(c.cases[0].row.date,'2026-12-08');
    assert.equal(c.balance,balance);assert.equal(c.base,-balance);
    assert.ok(n.omissionLine.includes(omit)&&n.omissionLine.includes('12月14日'));
    assert.ok(n.text.includes(n.omissionLine));
    for(const diff of [-1,0,1])assert.equal(daily.trialNext(c,((ticks(balance)+diff)/1e8).toFixed(8)).net,diff/1e8);
  }
  const prev=result('BTC','2026-12-15');
  assert.equal(prev.f.dayCheck.flips,4);assert.match(prev.omissionLine,/4 次转为净增持/);
  const neg=result('BTC','2026-12-14');
  assert.equal(neg.f.dayCheck.balance,-5453.544);assert.match(neg.omissionLine,/只有剔除12月4日/);
  assert.equal(daily.trialNext(neg.f.dayCheck,'−5,453.544').net,0);
  const cross=result('ETH','2026-01-02');
  assert.equal(cross.f.dayCheck.flips,1);assert.match(cross.omissionLine,/2025年12月24日/);
  assert.equal(cross.f.dayCheck.balance,32712.62008167);
});
test('全部历史有效七日逐行独立加总六笔，能与下一笔真实的可比七日核平',()=>{
  for(const a of ['BTC','ETH']){
    const s=db[a];
    let valid=0, consecutive=0;
    for(let i=0;i<s.days.length;i++){
      const n=daily.report(a,s,i),c=n.f.dayCheck;
      if(!n.f.window.length){assert.equal(c,null);assert.equal(n.omissionLine,'');continue}
      valid++;
      const w=s.days.slice(i-6,i+1);
      assert.equal(c.cases.length,7);
      const direct=w.map((_,i)=>w.reduce((v,r,j)=>i===j?v:v+BigInt(ticks(r.delta)),0n));
      for(const [j,x] of c.cases.entries()){
        assert.equal(x.row,w[j]);assert.equal(BigInt(ticks(x.remaining)),direct[j]);
        assert.equal(x.flip,BigInt(ticks(n.f.net))*direct[j]<0n);
      }
      assert.equal(c.rising+c.falling+c.flat,7);
      assert.equal(c.flips,c.cases.filter(x=>x.flip).length);
      assert.equal(c.balance,c.base===0?0:-Number(direct[0])/1e8);
      assert.equal(daily.trialNext(c,c.balance.toFixed(8)).net,0);
      const next=daily.facts(a,s,i+1);
      if(next?.roll){
        consecutive++;
        assert.equal(daily.trialNext(c,next.row.delta.toFixed(8)).net,next.net);
      }
    }
    assert.ok(valid>500&&consecutive>500);
  }
});
test('原七日为零、恰好抵消、最大日并列和非法试算输入',()=>{
  const make=values=>daily.report('ETH',{funds:[{code:'e',region:'美国'}],days:[null,...values].map((x,i)=>({
    date:'2026-01-0'+(i+1),col:'E',delta:x,total:100,p:[[100,x]]
  }))},values.length);
  const zero=make([1,-1,0,0,0,0,0]), c=zero.f.dayCheck;
  assert.deepEqual([c.flips,c.flat,c.rising,c.falling],[0,5,1,1]);assert.doesNotMatch(zero.omissionLine,/转为/);
  const flat=make([1,-1,0,0,0,0,2]);
  assert.equal(flat.f.dayCheck.flat,1);assert.equal(flat.f.dayCheck.flips,0);assert.match(flat.omissionLine,/1 次持平/);
  const tie=make([3,3,-2,-2,0,0,0]);
  assert.equal(tie.f.dayCheck.leaders.length,2);assert.equal(tie.f.dayCheck.flips,2);assert.match(tie.omissionLine,/2 次净减持/);
  const blank=make(Array(7).fill(0)).f.dayCheck;
  assert.equal(blank.balance,0);
  for(const input of ['nan','',' ',null,'+','--2','0.000000001','1,23','12345678','1e3','0x12','5abc','1 2','.']){
    assert.equal(daily.trialNext(c,input),null);
  }
  for(const [s,n] of [['+1，234.56',1234.56],[' −.01 ',-.01],['-0',0],['.123',.123],['9999999.99999999',9999999.99999999]])
    assert.equal(daily.trialNext(blank,s).net,n);
  assert.equal(daily.trialNext(null,'1'),null);
  assert.equal(result('BTC','2025-06-23').f.dayCheck,null);
  assert.equal(result('BTC','2025-07-01').f.dayCheck.cases.length,7);
});

test('回看固定持平值，样本最大值和最近高于持平值的日期分别核算',()=>{
  for(const [a,n,above,latest,high,after] of [
    ['BTC',30,0,null,'2026-12-08',-10495.1647856],
    ['BTC',90,0,null,'2026-09-21',-4305.8598856],
    ['ETH',30,1,'2026-12-10','2026-12-10',1120.79935132],
    ['ETH',90,21,'2026-12-10','2026-08-27',66668.54515317]
  ]){
    const s=db[a],i=s.days.findIndex(r=>r.date==='2026-12-16');
    const b=daily.benchmark(s,i,n);
    assert.deepEqual([b.rows.length,b.above,b.flat,b.below],[n,above,0,n-above]);
    assert.equal(b.rows.at(-1).date,n===30?'2026-11-04':'2026-08-11');
    assert.equal(b.latest?.date??null,latest);
    assert.deepEqual([b.highest.date,b.highest.net],[high,after]);
    assert.equal(b.target,a==='BTC'?19633.1960856:22919.58776226);
  }
  const btc=(date,n=90)=>daily.benchmark(db.BTC,db.BTC.days.findIndex(r=>r.date===date),n);
  assert.equal(btc('2025-06-23'),null);
  assert.equal(btc('2025-07-01').rows.length,7);
  assert.equal(btc('2025-04-17').rows.at(-1).date,'2025-04-03');
  assert.equal(btc('2025-10-01').rows.at(-1).date,'2025-09-23');
  assert.equal(btc('2026-12-16',31),null);
});

test('零持平值、负持平值、相差一亿分之一、极值并列和未来记录',()=>{
  const build=values=>({funds:[{region:'美国',code:'T'}],days:[null,...values,999].map((x,i)=>({
    date:'2026-01-'+String(i+1).padStart(2,'0'),col:String.fromCharCode(65+i),total:100,delta:x,p:[[100,x]]
  }))});
  const s=build([0,-.00000001,.00000001,0,0,0,0]);
  const z=daily.benchmark(s,7);
  assert.deepEqual([z.target,z.above,z.flat,z.below],[0,1,5,1]);
  assert.equal(z.highest.date,'2026-01-04');
  assert.equal(z.rows[0].date,'2026-01-08');
  const t=build([-1,-.99999999,-1.00000001,1,1,1,0]);
  const b=daily.benchmark(t,7);
  assert.deepEqual([b.target,b.above,b.flat,b.below],[-1,5,1,1]);
  assert.equal(b.highest.date,'2026-01-07');
  assert.equal(b.lowest.net,-.00000001);
  assert.equal(b.rows[5].net,.00000001);
  assert.equal(b.latest.date,'2026-01-08');
  assert.equal(daily.benchmark(t,6),null);
});

test('两个币种全部披露日，回看只取连续原列，逐项加回六日合计',()=>{
  for(const a of ['BTC','ETH']){
    const s=db[a];
    const checks=s.days.map((_,i)=>daily.facts(a,s,i));
    for(const [i,f] of checks.entries()){
      const b=daily.benchmark(s,i,90);
      if(!f.dayCheck){assert.equal(b,null);continue}
      // An eighth comparable day lets the preceding seven-day window roll back once.
      let start=i;
      while(start>i-83&&checks[start].roll)start--;
      const expected=s.days.slice(start-6,i+1).reverse();
      assert.equal(b.rows.length,expected.length);
      const base=BigInt(sum(s.days.slice(i-5,i+1)));
      let up=0,flat=0;
      for(const [j,r] of expected.entries()){
        const item=b.rows[j],net=base+BigInt(ticks(r.delta));
        assert.equal(item.date,r.date);assert.equal(item.col,r.col);
        assert.equal(item.delta,r.delta);assert.equal(BigInt(ticks(item.net)),net);
        if(net>0n)up++;
        if(!net)flat++;
      }
      assert.deepEqual([b.above,b.flat,b.below],[up,flat,expected.length-up-flat]);
      assert.equal(b.highest.delta,Math.max(...expected.map(r=>r.delta)));
      assert.equal(b.lowest.delta,Math.min(...expected.map(r=>r.delta)));
    }
  }
});

test('同向排名限定完整披露区间，上一笔同等变化不含所选日',()=>{
  const btc=result('BTC','2026-12-16'),eth=result('ETH','2026-12-16');
  for(const [note,n,rank,count,date,amount] of [
    [btc,30,11,24,'2026-12-14',-6078.9153],[btc,90,14,47,'2026-12-14',-6078.9153],
    [eth,30,5,5,'2026-12-10',24040.38711358],[eth,90,32,32,'2026-12-10',24040.38711358]
  ]){
    const r=daily.dayRank(note.f,n);
    assert.deepEqual([r.rank,r.count,r.last.date,r.last.delta],[rank,count,date,amount]);
    assert.equal(r.from.date,n===30?'2026-11-04':'2026-08-11');
    assert.equal(r.tied,1);
    assert.ok(note.text.includes(note.rankLine));
  }
  assert.match(btc.rankLine,/47 天净减持.*排第 14/);
  assert.match(eth.rankLine,/32 天净增持.*最少.*12月10日.*0\.92%/);
  assert.equal(daily.dayRank(btc.f,7),null);
  assert.equal(result('BTC','2025-07-01').ranking,null);
  assert.equal(result('BTC','2025-04-17').rankLine,'');
  assert.equal(result('BTC','2025-10-01').rankLine,'');
});

test('初始持仓、首个同向日、反向大额、并列、零净变化和八位差异',()=>{
  function make(end){
    const vals=[null,...Array(30-end.length).fill(0),...end,-888,999];
    const s={funds:[{code:'T',region:'美国'}],days:vals.map((delta,i)=>({
      date:new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10),total:100,col:'A',delta,p:[[100,delta]]
    }))};
    assert.equal(daily.report('ETH',s,29).ranking,null);
    return daily.report('ETH',s,30);
  }
  const tied=make([-10.00000001,-10,-9,500,-10]);
  assert.deepEqual(tied.ranking.entries.map(x=>x.place),[1,2,2,4]);
  assert.equal(tied.ranking.last.date,'2026-01-28');
  assert.equal(tied.ranking.last.delta,-10);
  assert.equal(tied.ranking.rank,2);
  assert.equal(tied.ranking.tied,2);
  assert.match(tied.rankLine,/并列排第 2/);
  const first=make([-40,10]);
  assert.equal(first.ranking.last,null);assert.match(first.rankLine,/只有/);
  const most=make([10,1,-200,15]);
  assert.equal(most.ranking.last,null);assert.match(most.rankLine,/最多/);
  assert.equal(make([10,0]).ranking,null);
  assert.match(make([2,2,2]).rankLine,/都一样/);
  assert.match(make([3,2,2]).rankLine,/并列最少/);
  assert.match(make([1,.00000001]).rankLine,/还不到上一次净增持.*的 0\.01%/);
});

test('两张表按时间倒推每个有效区间，核实名次、并列和最近一次同向等量或以上',()=>{
  for(const a of ['BTC','ETH']){
    const s=db[a];
    const checks=s.days.map((_,i)=>daily.facts(a,s,i));
    for(const [i,day] of s.days.entries()){
      const note=daily.report(a,s,i);
      let count=checks[i].dayCheck?7:0;
      while(count>=7&&count<90&&checks[i-count+7].roll)count++;
      const limit=count>=90?90:count>=30?30:0;
      assert.equal(note.ranking?.limit??0,day.delta?limit:0);
      for(const n of [30,90]){
        const r=daily.dayRank(note.f,n);
        if(!day.delta||count<n){assert.equal(r,null);continue}
        const direction=Math.sign(day.delta),delta=Math.abs(ticks(day.delta));
        const same=s.days.slice(i+1-n,i+1).filter(x=>x.delta*direction>0);
        const bigger=same.filter(x=>Math.abs(ticks(x.delta))>delta);
        const tied=same.filter(x=>Math.abs(ticks(x.delta))===delta);
        const last=same.slice(0,-1).reverse().find(x=>Math.abs(ticks(x.delta))>=delta);
        assert.deepEqual([r.rank,r.tied,r.count],[bigger.length+1,tied.length,same.length]);
        assert.equal(r.last,last??null);
        assert.equal(r.previous,same.at(-2)??null);
        assert.equal(r.entries.length,same.length);
        assert.equal(r.today,day);
        for(let j=1;j<r.entries.length;j++){
          assert.ok(Math.abs(r.entries[j-1].row.delta)>=Math.abs(r.entries[j].row.delta));
        }
      }
    }
  }
});

test('12月17日两只产品与其余产品的每日方向和期间净值',()=>{
  const btc=result('BTC','2026-12-17'),eth=result('ETH','2026-12-17');
  for(const x of ['IBIT 和 FBTC','23,005.27','91.39%','1,509.18','628.35','63.71%'])assert.ok(btc.text.includes(x),x);
  for(const x of ['ETHA 和 ETHB','32,577.95','8,886.42','137,978.47','137,206.53','771.94'])assert.ok(eth.text.includes(x),x);
  assert.match(eth.title,/六天净增持.*六天净减持/);
  for(const n of [btc,eth])assert.doesNotMatch(n.text,/不再计入|刚移出/);
});

test('机构按地区和名称归并，核对两币所有可用日期的产品净值、方向和其余机构',()=>{
  for(const asset of ['BTC','ETH']){
    const s=db[asset];
    for(const [i,row] of s.days.entries()){
      const f=daily.facts(asset,s,i);
      for(const days of [1,7]){
        const model=daily.issuers(s,f,days);
        if(!f.usable || days===7 && f.window.length!==7){
          assert.equal(model,null);continue;
        }
        const sample=s.days.slice(i+1-days,i+1);
        const ids=s.funds.flatMap((p,j)=>sample.every(d=>Number.isFinite(d.p[j][0]))?[j]:[]);
        if(sample.some(r=>r.p.filter(p=>Number.isFinite(p[0])).length!==ids.length)){
          assert.equal(model,null);continue;
        }
        if(!model){
          const gap=sum(sample)-sample.reduce((n,r)=>n+ids.reduce((v,j)=>v+ticks(r.p[j][1]),0),0);
          assert.notEqual(gap,0);continue;
        }
        assert.equal(model.to,row.date);assert.equal(model.from,sample[0].date);
        assert.equal(ticks(model.net),sum(sample));
        assert.equal(model.counted,ids.length);
        const seen=[];
        let prev=Infinity;
        for(const g of model.groups){
          assert.ok(Math.abs(g.net)<=prev);prev=Math.abs(g.net);
          for(const p of g.parts){
            seen.push(p.id);
            assert.equal(g.name,s.funds[p.id].name);
            assert.equal(g.region,s.funds[p.id].region);
            assert.equal(ticks(p.net),sample.reduce((n,r)=>n+ticks(r.p[p.id][1]),0));
          }
          const byDay=sample.map(r=>g.parts.reduce((n,p)=>n+ticks(r.p[p.id][1]),0));
          assert.equal(g.up,byDay.filter(n=>n>0).length);
          assert.equal(g.down,byDay.filter(n=>n<0).length);
          assert.equal(ticks(g.net),byDay.reduce((n,v)=>n+v,0));
          assert.equal(ticks(g.net)+ticks(g.rest),ticks(model.net));
        }
        assert.deepEqual(seen.sort((a,b)=>a-b),ids);
      }
    }
  }
});
test('12月17日产品合并、缺失持仓及七日比较边界',()=>{
  const f=result('ETH','2026-12-17').f;
  const e=daily.issuers(db.ETH,f,7),day=daily.issuers(db.ETH,f,1);
  assert.equal(e.counted,13);assert.equal(e.groups.length,11);
  assert.deepEqual(e.groups[0].parts.map(p=>p.code),['ETHA','ETHB']);
  assert.equal(e.groups[0].net,137978.4702);
  assert.deepEqual([e.groups[0].up,e.groups[0].down],[6,1]);
  assert.equal(day.groups[0].net,32577.9454);
  assert.equal(day.groups[1].net,-8817.1349);
  const b=daily.issuers(db.BTC,result('BTC','2026-12-17').f);
  assert.equal(b.counted,12);
  assert.equal(b.groups[0].net,-792.01);
  assert.ok(!b.groups.flatMap(g=>g.parts).some(p=>p.code==='DEFI'));
  const changed=structuredClone(f);
  changed.window[0].p[5]=[null,0];
  assert.equal(daily.issuers(db.ETH,changed,7),null);
  for(const d of ['2024-05-27','2025-04-02','2024-01-10']){
    assert.equal(daily.issuers(db.BTC,result('BTC',d).f),null);
  }
  const flat={row:{p:[[10,0],[5,0]],date:'2026-12-17',delta:0},usable:true};
  const groups=daily.issuers({funds:[{name:'A',region:'美国'},{name:'A',region:'香港'}]},flat);
  assert.equal(groups.groups.length,2);
  assert.ok(groups.groups.every(g=>g.net===0&&g.up===0&&g.down===0));
});

test('机构按每日合并净额统计，持平、缺报和产品切换结束连续计数',()=>{
 const f=result('BTC','2026-12-17').f;
 const v=daily.issuers(db.BTC,f,7);
 assert.equal(v.groups.find(g=>g.parts[0].code==='IBIT').streak.length,5);
 assert.equal(v.groups.find(g=>g.parts[0].code==='FBTC').streak.length,6);
 assert.equal(v.groups.find(g=>g.parts[0].code==='GBTC').streak.length,11);
 assert.deepEqual(daily.offset([{net:-3},{net:1},{net:0},{net:1}]),{up:2,down:3,inc:2,dec:1,percent:200/3});
 assert.equal(daily.offset([{net:0}]).percent,null);
 assert.equal(daily.offset([{net:-1}]).percent,null);
 const eth=result('ETH','2026-12-17').f;
 const e=daily.issuers(db.ETH,eth,7);
 assert.equal(e.offset.percent.toFixed(2),'99.44');
 assert.equal(e.groups[0].streak.length,3);
 for(const replacement of [[null,null],[1,null],[1,0],[1,-5000000]]){
  const value=structuredClone(eth);
  value.sample[1].p[2]=replacement;value.sample[1].p[3]=[1,0];
  assert.equal(daily.issuers(db.ETH,value).groups[0].streak.length,1);
 }
});
test('异常仅使用所选日和更早的可比样本，持仓相等不算创新高',()=>{
 const b=result('BTC','2026-12-17').f;
 assert.ok(daily.highlights(b).includes('总持仓创近 90 日新低'));
 assert.deepEqual(daily.highlights(result('BTC','2025-04-02','ACJ').f),[]);
 const rows=Array.from({length:30},(_,i)=>({p:[[8,1]],delta:i===0?5:i<5?-1:2,total:i===0?10:8}));
 const f={row:rows[0],usable:true,sample:rows};
 assert.deepEqual(daily.highlights(f),['此前连续 4 日净减持，今日转为净增持','单日净变化绝对值在近 30 日第 1','总持仓创近 30 日新高']);
 rows[10].total=10;
 assert.equal(daily.highlights(f).length,2);
 rows[0].delta=0;
 assert.deepEqual(daily.highlights(f),['此前连续 4 日净减持，今日净变化为零']);
 f.sample=rows.slice(0,3);
 assert.deepEqual(daily.highlights(f),[]);
});
