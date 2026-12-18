const fs=require('node:fs'),assert=require('node:assert/strict');
const {join}=require('node:path');
const {test}=require('node:test');
const root=join(__dirname,'..');
const events={},listeners={},stack=[{url:'#asset=BTC&date=2024-05-28',state:null}];let pos=0,pushes=0,replaces=0;
global.window=global;
global.location={hash:stack[0].url,hostname:'nisen0808-web.github.io',origin:'https://nisen0808-web.github.io',pathname:'/btc-dual-planner/'};
global.scrollTo=()=>{};
function fire(type){for(const fn of events[type]||[])fn({type})}
function set(p){
 if(p<0||p>=stack.length)return;
 pos=p;location.hash=stack[pos].url;
 fire('popstate');fire('hashchange')
}
global.history={
 get state(){return stack[pos].state},
 get length(){return stack.length},
 pushState(state,unused,url){stack.splice(pos+1);stack.push({state:structuredClone(state),url});pos++;location.hash=url;pushes++},
 replaceState(state,unused,url){stack[pos]={state:structuredClone(state),url};location.hash=url;replaces++},
 back(){set(pos-1)},forward(){set(pos+1)}
};
function manual(url){
 stack.splice(pos+1);stack.push({url,state:null});pos++;location.hash=url;fire('hashchange')
}
global.addEventListener=(type,fn)=>(events[type]??=[]).push(fn);
const mount={addEventListener(){},scrollIntoView(){},querySelector(){return null}};
global.document={querySelector:()=>mount,querySelectorAll:()=>[],addEventListener(type,fn){(listeners[type]??=[]).push(fn)}};
global.localStorage={getItem(){return null},setItem(){}};
require(join(root,'data.js'));
global.ETF_METRICS=require(join(root,'metrics.js'));
const raw=fs.readFileSync(join(root,'app.js'),'utf8');
const js=raw.split('initState();render();')[0];
function checks(){
 let renders=0;
 render=()=>{stateURL();renders++};
 function view(pageNo,assetCode){assert.equal(page,pageNo);assert.equal(asset,assetCode)}
 function go(p){listeners.click.find(f=>f.toString().includes('switch(action)'))({target:{closest:()=>({dataset:{do:'page',v:String(p)}})}})}
 initState();render();view(0,'BTC');assert.equal(current.date,'2024-05-28');assert.equal(stack.length,1);
 const home=location.hash;
 go(1);view(1,'BTC');assert.equal(stack.length,2);
 hfrom='2024-04-01';hto='2024-08-01';filter='inc';historySort='delta';historyDesc=false;pageNo=1;render();
 assert.equal(stack.length,2);
 const hist=location.hash;
 moveTo(current,0,true);
 assert.equal(stack.length,3);
 let prev=renders;history.back();assert.equal(renders,prev+1);
 view(1,'BTC');assert.equal(pageNo,1);assert.equal(hfrom,'2024-04-01');assert.equal(hto,'2024-08-01');assert.equal(filter,'inc');assert.equal(historySort,'delta');assert.equal(historyDesc,false);assert.equal(location.hash,hist);
 history.back();assert.equal(location.hash,home);view(0,'BTC');
 history.forward();view(1,'BTC');assert.equal(location.hash,hist);
 history.forward();view(0,'BTC');assert.equal(current.date,'2024-05-28');
 moveTo(latest(),0,true);assert.equal(stack.length,3);
 changeAsset('ETH');view(0,'ETH');assert.equal(stack.length,4);
 history.back();view(0,'BTC');history.forward();view(0,'ETH');
 go(2);view(2,'ETH');assert.equal(fundId,2);fundId=6;render();assert.equal(stack.length,6);
 history.back();view(2,'ETH');assert.equal(fundId,2);history.forward();assert.equal(fundId,6);
 go(3);view(3,'ETH');assert.deepEqual(labCfg.ids,[6]);labCfg.period='month';labCfg.metric='avg';labCfg.window=10;render();
 assert.equal(stack.length,7);const lab=location.hash;
 go(4);view(4,'ETH');assert.equal(stack.length,8);
 history.back();view(3,'ETH');assert.equal(location.hash,lab);assert.deepEqual(labCfg.ids,[6]);assert.equal(labCfg.period,'month');assert.equal(labCfg.metric,'avg');assert.equal(labCfg.window,10);
 history.forward();view(4,'ETH');duo.valuation='net';duo.group='ethUp';render();const duourl=location.hash;
 go(5);view(5,'ETH');assert.equal(stack.length,9);
 history.back();view(4,'ETH');assert.equal(location.hash,duourl);assert.equal(duo.valuation,'net');assert.equal(duo.group,'ethUp');
 history.forward();view(5,'ETH');insight.review.full=true;insight.review.order='up';insight.research.grain='week';render();
 const pre=location.hash;
 rvGo('2026-12-10','2026-12-11');assert.equal(stack.length,10);assert.equal(insight.from,'2026-12-10');
 const post=location.hash;
 history.back();assert.equal(location.hash,pre);assert.equal(rvReturnDate,'2026-12-11');assert.equal(insight.review.order,'up');assert.equal(insight.research.grain,'week');
 history.forward();assert.equal(location.hash,post);assert(insight.back);
 listeners.click.find(f=>f.toString().includes("op==='restore'"))({target:{closest:()=>({dataset:{rv:'restore'}})}});
 assert.equal(location.hash,pre);assert.equal(stack.length,10);assert.equal(position(),8);
 history.forward();assert.equal(location.hash,post);
 go(0);view(0,'ETH');assert.equal(stack.length,11);
 rvGo('2026-12-11','2026-12-11');view(5,'ETH');assert.equal(stack.length,12);
 history.back();view(0,'ETH');
 manual('#asset=BTC&date=2025-04-02&col=ACJ');view(0,'BTC');assert.equal(current.col,'ACJ');
 manual('#asset=BTC&page=2&fund=10&date=2025-04-02&col=ACL');view(2,'BTC');assert.equal(current.col,'ACL');assert.equal(fundId,10);
 manual('#asset=BTC&date=undated&col=AHP');view(0,'BTC');assert.equal(current.col,'AHP');
 manual('#page=3&asset=ETH&funds=2,3&kind=area&period=week&metric=cumulative');view(3,'ETH');assert.deepEqual(labCfg.ids,[2,3]);assert.equal(labCfg.kind,'area');
 manual('#page=1&asset=ETH&from=2023-05-42&to=%22%3E%3Cscript%3E&filter=loose&sort=__proto__&p=-20');view(1,'ETH');
 assert(!location.hash.includes('script'));assert.equal(hfrom,'');assert.equal(hto,'');assert.equal(filter,'all');assert.equal(historySort,'date');assert.equal(pageNo,0);
 manual('#page=3&asset=ETH');labCfg.custom=true;labPersonal={name:'NOT-PUBLIC-MARKER',rows:[{date:'2013-11-11',v:12345678}]};render();go(1);history.back();
 assert(labCfg.custom);assert(!JSON.stringify(stack).includes('NOT-PUBLIC-MARKER'));assert(!JSON.stringify(stack).includes('12345678'));
 manual('#page=0&asset=BTC&date=2026-12-16');view(0,'BTC');
 manual('#asset=ETH');view(0,'ETH');
 manual('#overview');view(0,'BTC');
 assert.ok(renders>40)
}

function views(){
 asset='BTC';page=0;
 const pick=day=>{current=dateSet(day).at(-1);return customStats()};
 const partial=pick('2024-05-27');
 assert.match(partial,/已披露持仓量/);
 assert.doesNotMatch(partial,/826,366|99\.56%/);
 assert.match(pick('2024-05-28'),/\+0\.29%/);
 assert.match(pick('2024-06-05'),/\+2\.68%/);
 const unit=pick('2025-09-30');
 assert.match(unit,/\+29,726\.65/);
 assert.match(unit,/持仓差 −33,205\.78/);
 pick('2025-09-22');
 assert.equal(current.full.find(x=>x.code==='DEFI').chg,null);
 assert.equal(current.full.find(x=>x.code==='DEFI').rawChange,-178);
 assert.equal(flowSlice('BTC','source',current.date,current.date)[0].d,-3155);
 assert.ok(Math.abs(flowSlice('BTC','us',current.date,current.date)[0].d+3154.8272)<1e-7);
 pick('2026-12-16');
 assert.deepEqual(distribution(current),[2,7,4]);
 assert.match(tableContent(),/−0\.00009/);
 countFloor=0;
 assert.deepEqual(distribution(current),[2,8,3]);
 for(asset of ['BTC','ETH']){
  current=latest();
  for(page of [0,1,2,3,4,5]){
   if(page===5)insightRead();if(page===4)duoRead();if(page===3)labCfg=labDefaults();
   const html=page===5?insightPage():page===4?duoPage():page===3?labPage():page===2?fundPage():page===1?historyTable():overview();
   assert(!/NaN|undefined|Infinity/.test(html),asset+' view '+page)
  }
 }
}
// Exercise the deployed closures with a local DOM stub. No network, timers or live prices.
function run(fn){
 const source=js+'\n('+fn.toString()+')();})();';
 require('node:vm').runInThisContext('(function(assert,stack,manual,listeners,position){'+source+'})')
  (assert,stack,manual,listeners,()=>pos);
}
test('网页统计卡片、只数切换及六个页面',()=>{run(views);for(const k of Object.keys(events))delete events[k];for(const k of Object.keys(listeners))delete listeners[k]});
test('页面导航、浏览器前进后退与粘贴链接',()=>run(checks));

function intervals(){
 // Exercise the actual dialog callbacks, including the handoff to the
 // historical table. The stub only supplies native form element properties.
 render=()=>stateURL();
 const previous=[document.querySelector,document.querySelectorAll];
 const buttons=[-1,0,7,30,90].map(days=>({dataset:{days:String(days)}}));
 const fields={};
 const node=key=>fields[key]??=( {validity:{valid:true},showModal(){},scrollIntoView(){}} );
 document.querySelector=node;
 document.querySelectorAll=s=>s==='[data-days]'?buttons:[];
 const open=(date,col,which=-1)=>{
  current=dateSet(date).find(r=>r.col===col)||dateSet(date).at(-1);
  page=which<0?0:2;
  if(which>=0)fundId=which;
  node('#intervalFund').value=String(which);
  node('#intervalTo').value=date;
  node('#intervalFrom').value=openingDate();
  analyseRange();
 };
 const pick=n=>buttons.find(b=>+b.dataset.days===n).onclick();
 const html=()=>node('#intervalData').innerHTML;
 const detail=()=>node('[data-do="rangeDetail"]').onclick();
 const cols=one=>historyItems(one).map(d=>d.col).reverse();
 try{
  asset='BTC';
  for(const [n,end,pattern] of [[7,'2025-04-10',/−8,421\.90/],[30,'2025-05-14',/\+54,141\.74/],[90,'2025-08-12',/\+170,575\.42/]]){
   open(end);pick(n);
   const want=series().slice(current.index-n+1,current.index+1).map(r=>r.col);
   assert.equal(want[0],'ACL');
   assert.ok(html().includes('>'+n+' 条记录 ·'));
   assert.match(html(),pattern);assert.match(html(),/从 ACL 列起/);
   detail();assert.equal(page,1);assert.deepEqual(cols(false),want);
   assert.match(screenURL(),/fromCol=ACL/);
   initState();assert.deepEqual(cols(false),want);
   assert.match(historyTable(),/从 ACL 列起/);
  }
  open('2025-04-02','ACJ');assert.match(html(),/截至 ACJ 列/);
  pick(7);assert.match(html(),/−1,439\.70/);assert.match(html(),/截至 ACJ 列/);
  detail();assert.match(location.hash,/toCol=ACJ/);
  initState();assert.equal(cols(false).length,7);assert.equal(cols(false).at(-1),'ACJ');
  open('2025-04-10');pick(7);
  node('[data-do="rangeLab"]').onclick();assert.equal(page,3);assert.equal(labCfg.fromCol,'ACL');
  assert.equal(labRun(series(),{...labCfg,custom:null}).stats.net,-8421.898065);
  open('2025-04-10');pick(7);
  node('#intervalFund').value='2';node('#intervalFund').onchange();detail();
  assert.equal(page,2);assert.equal(fundId,2);assert.equal(cols(true).length,7);
  initState();assert.equal(cols(true)[0],'ACL');
  open('2025-04-10');pick(7);
  node('#includeDay').onclick();assert.match(html(),/>8 条记录/);assert.match(html(),/−10,292\.85/);
  detail();assert.equal(cols(false)[0],'ACJ');assert.doesNotMatch(location.hash,/fromCol/);
  open('2025-04-02','ACJ');pick(7);
  node('#intervalFrom').value='2025-04-02';node('#intervalFrom').onchange();
  detail();assert.deepEqual(cols(false),['ACJ','ACL']);assert.doesNotMatch(location.hash,/toCol/);
  open('2025-04-10');pick(7);pick(0);detail();assert.ok(cols(false).includes('ACJ'));
  open('2024-01-11');pick(7);assert.match(html(),/历史不足 7 条/);
  location.hash='#asset=BTC&page=1&from=2025-04-02&to=2025-04-10&fromCol=ABX&toCol=ACJ';
  initState();stateURL();assert.doesNotMatch(location.hash,/fromCol|toCol/);
  assert.equal(cols(false).length,8);
  changeAsset('ETH');assert.equal(hfrom,'');assert.equal(hto,'');
  open('2026-12-16');pick(7);assert.match(html(),/−20,179\.42/);detail();
  assert.equal(cols(false).length,7);
 }finally{[document.querySelector,document.querySelectorAll]=previous}
}

function institutions(){
 asset='BTC';current=dateSet('2024-08-01')[0];
 assert.equal(current.extra[0],-9.8887);
 assert.equal(current.gray,265.8406);
 assert.equal(current.delta,-1373.20628539);
 assert.match(msg(),/灰度产品日变合计 \+265\.8406/);
 assert.match(lower(),/灰度持仓变化.*?\+265\.84.*?灰度原表汇总.*?−9\.89/);
 assert.equal(flowSlice('BTC','grayscale',current.date,current.date)[0].d,current.gray);
 assert.equal(duoSeries('grayscale').find(r=>r.date===current.date).BTC.d,current.gray);
 for(asset of ['BTC','ETH']){
  const codes=asset==='BTC'?['GBTC','BTC']:['ETHE','ETH'];
  for(const r of series()){
   const funds=r.full.filter(f=>codes.includes(f.code));
   const valid=funds.filter(f=>f.chg!=null);
   if(!valid.length||funds.every(f=>f.hold==null))assert.equal(r.gray,null);
   else assert.ok(Math.abs(r.gray-valid.reduce((s,f)=>s+f.chg,0))<1e-7);
  }
  assert.deepEqual(series().filter(r=>r.date<='2026-12-16'&&r.grayDiff).map(r=>r.date),asset==='BTC'?['2024-08-01']:[]);
 }
}

function ranks(){
 for(const [coin,day,code] of [['BTC','2024-11-11','EZBC'],['ETH','2025-01-13','ETH']]){
  asset=coin;current=dateSet(day)[0];
  const id=S().funds.findIndex(f=>f.code===code);
  assert.equal(fullChanges(current,id,7),0);
  const rows=flowSlice(asset,'us',series()[current.index-6].date,day);
  const m=rvModel(asset,'us',rows,{unit:'units'});
  const item=m.items.find(f=>f.id===id);
  assert.equal(item.units,0);assert.equal(item.share,null);
  assert.equal(rvPoints(m,item,'total').at(-1).y,0);
  assert.ok(!rankedFunds(current,7).some(f=>f.code===code));
 }
 asset='BTC';current=dateSet('2026-12-16')[0];
 assert.equal(rankedFunds(current,1).find(f=>f.code==='MSBT').net,-0.00009);
 assert.ok(rankedFunds(current,1).every(f=>f.net!==null&&f.net!==0));
 assert.equal(rankedFunds(series()[0],7).length,0);
}
test('区间快捷选取、原列边界及明细分享',()=>run(intervals));
test('机构口径核对并保留原表差异',()=>run(institutions));
test('零净变化不进入排行，非零小额保留',()=>run(ranks));

function labBoundaries(){
 render=()=>stateURL();
 asset='BTC';page=2;period=3;fundId=4;current=dateSet('2025-04-02')[0];
 const result=()=>labRun(series(),{...labCfg,custom:null});
 labOpenChart();
 assert.equal(page,3);assert.deepEqual(labCfg.ids,[4]);
 assert.equal(result().stats.net,-133);
 assert.equal(result().daily.length,61);
 assert.equal(result().daily.at(-1).col,'ACJ');
 assert.match(screenURL(),/toCol=ACJ/);
 const saved=labClean(JSON.parse(JSON.stringify(labCfg)));
 assert.equal(saved.toCol,'ACJ');
 initState();assert.equal(current.col,'ACJ');assert.equal(result().stats.net,-133);
 labSetEdges(labCfg);assert.equal(result().stats.net,1367);
 stateURL();assert.doesNotMatch(screenURL(),/toCol/);
 for(const [n,end,net] of [[7,'2025-04-10',-8421.898065],[30,'2025-05-14',54141.743977],[90,'2025-08-12',170575.41862]]){
  labCfg={...labDefaults(),to:end};labTail(labCfg,n);
  assert.equal(result().stats.net,net);
  assert.equal(result().stats.count,n);
  assert.equal(result().daily[0].col,'ACL');
  assert.match(labShortcuts(labCfg),new RegExp('data-arg="'+n+'" aria-pressed="true"'));
  stateURL();assert.match(screenURL(),/fromCol=ACL/);
  initState();assert.equal(result().stats.net,net);
  assert.equal(labClean(labCfg).fromCol,'ACL');
 }
 labCfg={...saved,ids:[]};labTail(labCfg,7);
 assert.equal(result().stats.net,-1439.700556);
 assert.equal(result().daily.at(-1).col,'ACJ');
 for(const cuts of [{fromCol:'ACL',toCol:'ACJ'},{fromCol:'ZZZ',toCol:'ACZ'}]){
  labCfg=labClean({asset,from:'2025-04-02',to:'2025-04-02',...cuts});
  assert.equal(result().daily.length,2);assert.ok(!labCfg.fromCol&&!labCfg.toCol)
 }
 asset='ETH';labCfg=labClean({asset,from:'2025-04-02',to:'2025-04-02',toCol:'ACJ'});
 assert.ok(!labCfg.toCol);
 labCfg={...labDefaults(),to:'2026-12-16'};labTail(labCfg,7);
 assert.equal(result().stats.net,-20179.42211681);
}
function labMoney(){
 for(const [a,id,from,to] of [['BTC',3,'2025-07-16','2025-07-18'],['ETH',1,'2025-01-02','2025-01-10']]){
  asset=a;
  const opts={from,to,ids:[id],metric:'cumulative'};
  for(const period of ['day','week','month']){
   const {points,stats}=labRun(series(),{...opts,period});
   assert.equal(stats.net,0);assert.equal(stats.mean,0);assert.equal(points.at(-1).y,0);
   for(const metric of ['avg','sum']){
    const r=labRun(series(),{...opts,period,metric,window:points.length});
    assert.equal(r.points.at(-1).y,0)
   }
  }
 }
 asset='BTC';
 const custom=[{date:'2025-04-02',v:1e-12,h:1},{date:'2025-04-03',v:2e-12,h:2}];
 const result=labRun([],{custom,from:'2025-04-02',to:'2025-04-03',fromCol:'ACL',metric:'cumulative'});
 assert.equal(result.stats.valid,2);assert.equal(result.stats.net,3e-12);
 assert.equal(result.points.at(-1).y,3e-12);
 assert.equal(labShortcuts({custom:true}),'');
 const missing=labRun([],{custom:[...custom,{date:'2025-04-04',h:null,v:null}],metric:'sum',window:2});
 assert.equal(missing.points.at(-1).y,null);
 const noDaily=labRun(series(),{from:'2024-01-10',to:'2024-01-10',metric:'cumulative'});
 assert.equal(noDaily.stats.net,null);assert.equal(noDaily.points[0].y,null)
}
test('自定义分析保持图表、记录条数、方案与分享链接的原列范围',()=>run(labBoundaries));
test('内置基金抵消精确归零，私有小数和缺值保持原样',()=>run(labMoney));

function detailLinks(){
 const params=()=>new URLSearchParams(location.hash.slice(1));
 const click=(needle,dataset)=>listeners.click.findLast(fn=>fn.toString().includes(needle))({target:{closest:()=>({dataset})}});
 const change=(needle,id,value)=>listeners.change.findLast(fn=>fn.toString().includes(needle))({target:{id,value,validity:{valid:true}}});
 const range='&asset=BTC&scope=source&from=2026-09-18&to=2026-12-16';
 const original=document.querySelector,fields={};
 document.querySelector=k=>fields[k]??={scrollIntoView(){}};
 function load(hash){location.hash=hash;initState();render()}
 render=()=>{
  if(page===5)insightPage();
  if(page===4)duoPage();
  if(page===3){labOutput=labRun(series(),{...labCfg,custom:null});labTable()}
  if(page===1||page===2)historyTable(page===2);
  stateURL()
 };
 try{
  // Review controls and daily valuation order are independent.
  load('#page=5'+range+'&sort=shift&unit=coin&list=all&map=week&window=10');
  const initial=stack.length;
  change('fx-filter','fx-filter','up');
  click('dataset.fxi',{fxi:'sort',item:'d'});click('dataset.fxi',{fxi:'step',item:'1'});
  assert.equal(stack.length,initial);assert.equal(params().get('by'),'d');assert.equal(params().get('p'),'2');
  assert.equal(params().get('sort'),'shift');assert.equal(params().get('filter'),'up');
  const fx=detailURL();assert.equal(new URL(fx).search,'');assert.equal(params().has('view'),false);
  assert.equal(screenURL(),fx.replace('&view=table',''));
  load(new URL(fx).hash);
  assert.equal(tableLanding,true);assert.equal(fxFilter,'up');assert.equal(fxOrder,'d');assert.equal(fxPage,1);assert(fxDesc);
  assert.deepEqual(insight.review,{order:'shift',unit:'units',full:true});assert.equal(insight.research.grain,'week');
  assert.equal(insightRecords().length,63);assert.match(insightTable(),/26 天/);
  assert.equal(insightTable().match(/data-fxi="date" data-item="([^"]+)"/)[1],'2026-10-01');
  assert.equal(detailURL(),fx);
  rvGo('2026-12-15','2026-12-16');
  assert.equal(fxPage,0);assert.equal(fxFilter,'all');assert.equal(fxOrder,'date');assert(!tableLanding);
  assert.equal(insight.review.order,'shift');assert.match(insight.back.url,/filter=up/);
  load('#'+insight.back.url);assert.equal(fxPage,1);assert.equal(fxOrder,'d');assert.equal(fxFilter,'up');
  change('fx-filter','fx-filter','missing');assert.equal(fxPage,0);
  assert.match(insightTable(),/没有匹配的记录/);assert(!params().has('p'));
  load('#page=5'+range+'&filter=bad&order=no&by=__proto__&p=123456&view=wrong');
  assert.equal(fxFilter,'all');assert.equal(fxOrder,'date');assert(fxDesc);assert(!tableLanding);assert.equal(fxPage,0);
  load('#page=5'+range+'&p=99999&filter=up&by=price&order=asc');
  assert.equal(params().get('p'),'2');assert.equal(fxDesc,false);assert.equal(fxOrder,'price');
  // Same-day cutoff, selected funds and sort must survive in the same link.
  load('#page=3&asset=BTC&from=2025-01-02&to=2025-04-02&toCol=ACJ&funds=4');
  click('dataset.lab,',{lab:'sort',arg:'v'});click('dataset.lab,',{lab:'next'});
  assert.equal(params().get('p'),'2');assert.equal(params().get('by'),'v');
  const lab=detailURL(),body=fields['#labTable'].innerHTML;
  load('#page=3');assert.equal(labPaging,0);assert.equal(labOrder,'date');
  load(new URL(lab).hash);assert.equal(fields['#labTable'].innerHTML,body);
  assert.equal(labOutput.stats.net,-133);assert.equal(labCfg.toCol,'ACJ');assert.equal(labPaging,1);
  assert.match(body,/aria-sort="descending"/);assert.match(body,/复制明细链接/);
  load('#page=3&from=2025-01-02&to=2025-04-02&metric=cumulative&by=y&order=asc&p=99999');
  assert.equal(labOrder,'y');assert.equal(labDesc,false);assert.equal(params().get('p'),'6');
  load('#page=3&metric=net&by=y&p=-9');assert.equal(labOrder,'date');assert.equal(labPaging,0);
  labCfg.custom=true;labPaging=12;labOrder='h';labDesc=false;stateURL();
  assert.equal(detailButton(),'');assert.equal(detailURL(),'');assert.doesNotMatch(location.hash,/&(by|order|p|view|funds|from)=/);
  // Date order, page and direction on the paired table.
  load('#page=4'+range);
  click('dataset.duo)',{duo:'sort'});click('dataset.duo)',{duo:'step',value:'1'});
  const pair=detailURL();assert.match(pair,/order=asc/);assert.equal(params().get('p'),'2');
  load(new URL(pair).hash);assert.equal(duo.index,1);assert.equal(duo.ascending,true);
  assert.equal(duoFiltered()[15].date,'2026-10-09');assert.match(duoTable(),/查看 2026-10-09 对比/);
  load('#page=4'+range+'&group=bothUp&p=9999&order=asc');
  assert.equal(duo.index,Math.max(0,Math.ceil(duoFiltered().length/15)-1));assert.equal(duo.group,'bothUp');
  load('#page=4'+range+'&p=0&order=oops');assert(!duo.ascending);assert.equal(duo.index,0);
  for(const p of [1,2]){
   load('#page='+p+'&asset=BTC&fund=2&from=2025-04-02&fromCol=ACL&to=2025-04-10');
   assert.match(detailURL(),/fromCol=ACL/);
   change('switch(el.id)','filter','loose');assert.equal(filter,'loose');assert.equal(hfrom+hto,'');
   assert(!historyEdges.first);assert(!params().has('fromCol'));assert(!params().has('to'));
   change('switch(el.id)','hfrom','2025-01-01');assert.equal(filter,'all');assert.equal(hfrom,'2025-01-01');
  }
  load('#page=1'+range+'&filter=loose&view=table');
  assert.deepEqual(historyItems(false).map(r=>r.col),['AHP']);assert.equal(hfrom+hto,'');
  assert.equal(params().get('view'),'table');assert.match(historyTable(),/未标日期的记录不计入区间统计/);
  load('#page=0&view=table');assert(!tableLanding);assert.equal(detailURL(),'');
 }finally{document.querySelector=original}
}
test('明细链接保留筛选、原列、排序与页码，拒绝非法参数及导入数据',()=>run(detailLinks));
