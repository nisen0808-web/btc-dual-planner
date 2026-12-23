'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {join}=require('node:path');
const read=file=>readFileSync(join(__dirname,'..',file),'utf8');
const brief=require('../brief-png.js');
const data={window:{}};
runInNewContext(read('data.js'),data);
const app=read('app.js').split('initState();render();')[0];

// Run the dashboard up to its first render, then click its real action.
// Only the browser primitives for canvas, file delivery and focus are stubbed.
function exportBrief(hash,select=[]){
  const events=[],output={texts:[],scales:[],busy:[],marks:[]};
  const mount={addEventListener(){},querySelector(){return null}};
  const button={dataset:{do:'briefPNG'},disabled:false,
    setAttribute(){output.busy.push(this.disabled)},removeAttribute(){output.busy.push(this.disabled)}};
  const ctx=new Proxy({
    createLinearGradient(){return {addColorStop(){}}},
    measureText(s){return {width:s.length*16}},
    scale(x,y){output.scales.push([x,y])},
    roundRect(x,y,w,h){
      if(h===12&&x>=1225&&x<1399)output.marks.push({x,w});
    },
    fillText(s,x,y,w){
      assert.ok(Number.isFinite(x+y+w)&&x>=0&&x<=1600&&y>=0&&y<=900&&w>0);
      output.texts.push(s);
    }
  },{get:(obj,key)=>obj[key]??(()=>{})});
  const canvas={getContext(){return ctx},toBlob(callback){output.finish=()=>callback({})}};
  const env={
    document:{querySelector:()=>mount,querySelectorAll:()=>[],createElement:()=>canvas,
      addEventListener(name,fn){if(name==='click')events.push(fn)}},
    localStorage:{getItem(){return null},setItem(){}},history:{state:null},addEventListener(){},
    location:{hash,hostname:'',pathname:'/'},navigator:{userAgent:''},URLSearchParams,URL,structuredClone,
    ETF_BASE:structuredClone(data.window.ETF_BASE),ETF_MARKET:data.window.ETF_MARKET,
    ETF_METRICS:require('../metrics.js'),ETF_DAILY:require('../daily.js'),
    ETF_BRIEF:{...brief,draw(c,m){output.m=m;brief.draw(c,m)}},output
  };
  env.window=env;
  runInNewContext(read('issuer-impact.js'),env);
  runInNewContext(app+`
    initState();
    output.toolbar=toolRow();
    window.ETF_IMPACT.render(asset,S(),current,issuerSpan,null,issuerName);
    deliverFile=(_,file)=>{output.name=file};
    toast=message=>{throw Error(message)};
  })();`,env);
  for(const id of select){
    const chip={dataset:{impact:id},getAttribute(){return null},closest(){return mount}};
    events.find(f=>f.toString().includes('data-impact'))({target:{closest:()=>chip}});
  }
  const click=events.find(f=>f.toString().includes('switch(action)'));
  click({target:{closest:()=>button}});
  assert.equal(button.disabled,true);
  output.finish();
  assert.deepEqual(output.busy,[true,false]);
  assert.equal(canvas.width,3200);assert.equal(canvas.height,1800);
  assert.deepEqual(output.scales[0],[2,2]);
  assert.equal(output.texts.filter(t=>t==='@PhyrexNi').length,2);
  assert.doesNotMatch(output.texts.join(' '),/NaN|undefined|Infinity|null/);
  return output;
}

test('BTC overview saves a distinct watermarked dashboard brief for the selected session',()=>{
  const {m,toolbar,name,texts}=exportBrief('#asset=BTC&date=2026-12-22');
  assert.match(toolbar,/data-do="briefPNG".*保存 PNG.*BTC 简报/);
  assert.equal(name,'BTC_现货ETF简报_2026-12-22.png');
  assert.equal(m.days.length,7);
  assert.equal(m.days[6].date,m.date);
  assert.equal(m.stock.length,1);
  assert.equal(m.stock[0].symbol,'IBIT');
  assert.equal(brief.number(m.daily),'−1,415.44');
  assert.equal(brief.number(m.week),'−26,435.66');
  assert.equal(brief.number(m.month),'−41,857.77');
  assert.equal(brief.number(m.summary.rest),'−1,596.44');
  for(const value of ['84,446,256 股','$2,186,448,766.30','剔除贝莱德后','−1,596.44','47,054.60 USDT'])
    assert.ok(texts.includes(value),value);
});

test('ETH merges issuer holdings but shows both share volumes and correct USD total',()=>{
  const {m,texts,name,marks}=exportBrief('#asset=ETH&date=2026-12-22');
  assert.equal(name,'ETH_现货ETF简报_2026-12-22.png');
  assert.equal(m.stock.map(v=>v.symbol).join('/'),'ETHA/ETHB/ETHA + ETHB');
  assert.equal(m.rows[0].code,'ETHA + ETHB');
  assert.equal(brief.number(m.summary.own),'−21,690.62');
  assert.equal(brief.number(m.summary.rest),'+4,613.96');
  assert.equal(marks.length,5);
  marks.forEach(({x,w},i)=>{
    assert.ok(w>=2);
    assert.ok(m.rows[i].net>0?x>=1313:x+w<=1311);
  });
  for(const value of ['+4,613.96','+24,022.88','$337,670,619.13','$17,299,860.18','$354,970,479.31'])
    assert.ok(texts.includes(value),value);
  assert.doesNotMatch(texts.join(' '),/IBIT/);
});

test('English, day-sum basis, 7-session issuer window and multiple exclusions follow the dashboard',()=>{
  const {m,toolbar,name,texts}=exportBrief('#asset=ETH&date=2026-12-22&issuers=7&basis=sum&lang=en',['multi','1']);
  assert.match(toolbar,/Save PNG/);
  assert.equal(name,'ETH_Spot_ETF_Brief_2026-12-22_7sessions_sum.png');
  assert.equal(m.span,7);
  assert.equal(brief.number(m.rows[0].net),'+49,580.00');
  assert.equal(brief.number(m.month),'−138,905.92');
  assert.equal(brief.number(m.summary.rest),'−17,002.31');
  assert.ok(texts.includes('Excluding ETHA + ETHB + FETH'));
  assert.doesNotMatch(texts.join(' '),/[\u4e00-\u9fff]/);
});

test('First disclosure and duplicate dates do not fabricate a week or replace missing changes with zero',()=>{
  const base=exportBrief('#asset=BTC&date=2024-01-10');
  assert.equal(base.m.daily,null);
  assert.equal(base.m.week,null);
  assert.equal(base.m.summary,null);
  assert.equal(base.texts.filter(s=>s.startsWith('上市以来')).length,1);
  for(const col of ['ACJ','ACL']){
    const {m,name}=exportBrief('#asset=BTC&date=2025-04-02&col='+col+'&issuers=7');
    assert.equal(name,'BTC_现货ETF简报_2025-04-02_'+col+'.png');
    assert.equal(m.week,null);
    assert.equal(m.days.length,0);
    assert.equal(m.month,null);
    assert.equal(m.span,1);
  }
});

test('Chart values stay within the plot and on the correct side of zero',()=>{
  for(const v of [[0,0,0],[1,2,3],[-1,-2,-3],[-1e5,0,.00001],[9,-2,0,33,-35]]){
    const {zero,ends}=brief.bars(v,390,540);
    assert.ok(zero>=390&&zero<=540);
    ends.forEach((y,i)=>{
      assert.ok(y>=390-1e-8&&y<=540+1e-8);
      assert.equal(Math.sign(zero-y),Math.sign(v[i]));
    });
  }
});
