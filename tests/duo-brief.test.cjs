'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const read=name=>readFileSync(join(__dirname,'..',name),'utf8');
const app=read('app.js').split('initState();render();')[0];
const comparison=require('../duo-brief.js');
const data={window:{}};
runInNewContext(read('data.js'),data);

function exportChart(hash,prepare){
  const events=[],texts=[],out={texts},busy=[];
  const mount={addEventListener(){},querySelector(){return null}};
  const button={dataset:{do:'duoPNG'},disabled:false,
    setAttribute(){busy.push(this.disabled)},removeAttribute(){busy.push(this.disabled)}};
  let tx=0,ty=0;
  const ctx=new Proxy({
    translate(dx,dy){tx+=dx;ty+=dy},
    restore(){tx=ty=0},
    measureText(s){return {width:s.length*18}},
    fillText(s,x,y,w){
      assert.ok(Number.isFinite(x+y+w)&&x+tx>=0&&x+tx<=1600&&y+ty>=0&&y+ty<=1000&&w>0,[s,x,y,w].join('/'));
      texts.push(s);
    }
  },{get:(o,key)=>o[key]??((...args)=>{
    for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),key);
  })});
  const canvas={getContext(){return ctx},toBlob(f){out.finish=()=>f({})}};
  const env={document:{querySelector:()=>mount,querySelectorAll:()=>[],createElement:()=>canvas,
    addEventListener(type,fn){if(type==='click')events.push(fn)}},
    history:{state:null},localStorage:{getItem(){return null},setItem(){}},navigator:{userAgent:''},
    addEventListener(){},location:{hash,hostname:'',pathname:'/'},URLSearchParams,URL,structuredClone,out,
    ETF_BASE:structuredClone(data.window.ETF_BASE),ETF_MARKET:structuredClone(data.window.ETF_MARKET),
    ETF_METRICS:require('../metrics.js'),ETF_DAILY:require('../daily.js'),
    ETF_DUO_BRIEF:{...comparison,draw(c,m){out.m=m;comparison.draw(c,m)}}};
  env.window=env;
  if(prepare)prepare(env);
  runInNewContext(app+`
    initState();
    out.toolbar=page===4?(duoData=duoRun(duo),duoControls()):toolRow();
    deliverFile=(_,file)=>{out.name=file};
    toast=message=>{out.warning=message};
  })();`,env);
  const click=events.find(f=>f.toString().includes('switch(action)'));
  click({target:{closest:()=>button}});
  assert.match(out.toolbar,/data-do="duoPNG"/);
  if(out.warning){assert.equal(button.disabled,false);return out}
  assert.equal(button.disabled,true);
  out.finish();
  assert.deepEqual(busy,[true,false]);
  assert.equal(canvas.width,3200);assert.equal(canvas.height,2000);
  assert.equal(texts.filter(s=>s==='@PhyrexNi').length,2);
  assert.doesNotMatch(texts.join(' '),/undefined|NaN|Infinity|null/);
  return out;
}

const date='2026-12-22';
const home='#page=0&date='+date;
test('BTC and ETH overview buttons export the same US market comparison, with one shared baseline',()=>{
  const {name,m,texts,toolbar}=exportChart(home+'&asset=BTC');
  const eth=exportChart(home+'&asset=ETH');
  assert.match(toolbar,/data-do="briefPNG"/);
  assert.equal(name,'BTC_ETH_现货ETF双币简报_US_2026-12-14_2026-12-22.png');
  assert.equal(name,eth.name);
  assert.deepEqual(eth.texts,texts);
  assert.equal(m.base,'2026-12-11');
  assert.equal(m.rows.length,7);
  assert.equal(m.total.BTC.units,-26435.663);
  assert.equal(m.total.ETH.units,24066.46537169);
  assert.equal(m.focus.label,'贝莱德');
  assert.equal(m.focus.asset,'ETH');
  assert.equal(m.focus.rest,-25513.53642831);
  assert.equal(m.total.BTC.net.toFixed(2),'-1198133962.84');
  assert.equal(m.total.ETH.net.toFixed(2),'36721399.89');
  for(const s of ['美国现货 ETF','−2.26%','+0.49%','−17,142.61','4,985,764.58','+3,672.14','−119,813.40'])
    assert.ok(texts.includes(s),s);
  for(const a of ['BTC','ETH']){
    const ticks=m.table.filter(r=>!r.total).reduce((v,r)=>v+r.values[a].ticks,0n);
    assert.equal(ticks,m.total[a].ticks);
  }
});

test('Source scope includes Hong Kong in ETH and never changes the US default',()=>{
  const {m,texts}=exportChart('#page=4&scope=source&to='+date+'&span=paired7');
  assert.equal(m.total.ETH.units,24022.88139476);
  assert.equal(m.focus.rest,-25557.12040524);
  assert.equal(m.total.BTC.units,-26435.663);
  assert.ok(texts.includes('−17,076.67'));
  assert.match(texts.join(' '),/覆盖地区可能不同/);
});

test('Single issuer and longer comparison range use all observations, with seven detail columns',()=>{
  const {m,texts}=exportChart('#page=4&scope=blackrock&to='+date+'&span=paired30');
  assert.equal(m.rows.length,30);
  assert.equal(m.trend.length,31);
  assert.equal(m.first.date,'2026-11-10');
  assert.equal(m.last.date,date);
  assert.equal(m.table.length,3);
  assert.ok(texts.includes('ETHA + ETHB'));
  assert.ok(texts.includes('最近七日'));
  assert.ok(texts.includes('IBIT'));
  for(const a of ['BTC','ETH'])assert.equal(m.table[0].values[a].ticks+m.table[1].values[a].ticks,m.table[2].values[a].ticks);
});

test('A missing price suppresses the affected valuation without dropping coin quantities or changing dates',()=>{
  const {m}=exportChart(home,env=>{delete env.ETF_MARKET.marketHistory.ETH['2026-12-16']});
  assert.equal(m.rows.length,7);assert.equal(m.total.ETH.units,24066.46537169);
  assert.equal(m.total.ETH.net,null);assert.ok(Number.isFinite(m.total.BTC.net));
  assert.ok(m.table.every(r=>r.values.ETH.net===null));
});

test('An unmatched day within the reporting window is omitted without reaching into earlier dates',()=>{
  const {m}=exportChart(home,env=>{
    const row=env.ETF_BASE.ETH.days.find(r=>r.date==='2026-12-16');
    const id=env.ETF_BASE.ETH.funds.findIndex(f=>f.code==='ETHA');
    row.p[id][1]=null;
  });
  assert.equal(m.rows.length,6);
  assert.equal(m.skipped,1);
  assert.equal(m.first.date,'2026-12-14');
  assert.ok(!m.rows.some(r=>r.date==='2026-12-16'));
});

test('Unmatched or ambiguous overview dates must not silently export an older report',()=>{
  for(const d of ['2024-01-11','2025-04-02&col=ACJ','2025-04-02&col=ACL']){
    const out=exportChart('#asset=BTC&page=0&date='+d);
    assert.match(out.warning,/配对/);
    assert.equal(out.name,undefined);
  }
});

test('A single day, English export, very small numbers and flat scales remain readable',()=>{
  const en=exportChart(home+'&asset=ETH&lang=en');
  assert.doesNotMatch(en.texts.join(' '),/[\u4e00-\u9fff]/);
  const single=exportChart('#page=4&scope=us&from='+date+'&to='+date);
  assert.equal(single.m.rows.length,1);
  assert.equal(single.m.trend.length,2);
  assert.equal(comparison.fmt(-.0001),'−0.00010');
  for(const values of [[0,0],[1,1],[-2.4,.45],[.00012,-.00006],[-6,-8],[900,300]]){
    const {min,max,ticks}=comparison.axis(values);
    assert.ok(min<max&&min<=Math.min(...values)&&max>=Math.max(...values));
    assert.ok(ticks.includes(0));
  }
});
