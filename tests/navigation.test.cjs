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
global.ETF_DAILY=require(join(root,'daily.js'));
global.ETF_RESEARCH=require(join(root,'research.js'));
global.ETF_RESEARCH_VIEW=require(join(root,'research-view.js'));
global.ETF_VOLUME=require(join(root,'volume-study.js'));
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
 // Saved ETH links must still select the original date when a newer pair is inserted at I.
 manual('#asset=ETH&date=2026-12-16&col=I');view(0,'ETH');
 assert.equal(current.date,'2026-12-16');assert.equal(current.total,4966132.7613366);
 manual('#asset=ETH&date=2026-12-17&col=I');view(0,'ETH');
 assert.equal(current.date,'2026-12-17');assert.equal(current.total,4989824.28471728);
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
 assert.match(unit,/<b>−33,205\.78<\/b>/);
 assert.match(unit,/累计日变 \+29,726\.65/);
 pick('2025-09-22');
 assert.equal(current.full.find(x=>x.code==='DEFI').chg,null);
 assert.equal(current.full.find(x=>x.code==='DEFI').rawChange,-178);
 assert.equal(flowSlice('BTC','source',current.date,current.date)[0].d,-3155);
 assert.ok(Math.abs(flowSlice('BTC','us',current.date,current.date)[0].d+3154.8272)<1e-7);
 pick('2026-12-16');
 assert.deepEqual(distribution(current),[2,7,3]);assert.equal(missingDisclosure(current),1);
 assert.match(tableContent(),/−0\.00009/);
 countFloor=0;
 assert.deepEqual(distribution(current),[2,8,2]);assert.match(countLine(current),/未披露 1/);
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
 let exported=[],pictured=[],exportFund=-1;
 saveCSV=(records,id)=>{exported=records.map(r=>r.col);exportFund=id};
 saveRangeImage=(records,id)=>{pictured=records.map(d=>d.r.col);exportFund=id};
 const auditFiles=(want,id=-1)=>{
  node('[data-do="rangeCSV"]').onclick();
  assert.deepEqual(exported,want);assert.equal(exportFund,id);
  node('[data-do="rangePNG"]').onclick();
  assert.deepEqual(pictured,want);assert.equal(exportFund,id);
 };
 try{
  asset='BTC';
  for(const [n,end,pattern] of [[7,'2025-04-10',/−8,421\.90/],[30,'2025-05-14',/\+54,141\.74/],[90,'2025-08-12',/\+170,575\.42/]]){
   open(end);pick(n);
   const want=series().slice(current.index-n+1,current.index+1).map(r=>r.col);
   assert.equal(want[0],'ACL');auditFiles(want);
   assert.ok(html().includes('>'+n+' 条记录 ·'));
   assert.match(html(),pattern);assert.match(html(),/从 ACL 列起/);
   detail();assert.equal(page,1);assert.deepEqual(cols(false),want);
   assert.match(screenURL(),/fromCol=ACL/);
   initState();assert.deepEqual(cols(false),want);
   assert.match(historyTable(),/从 ACL 列起/);
  }
  open('2025-04-02','ACJ');assert.match(html(),/截至 ACJ 列/);
  pick(7);assert.match(html(),/−1,439\.70/);assert.match(html(),/截至 ACJ 列/);
  auditFiles(series().slice(current.index-6,current.index+1).map(r=>r.col));
  detail();assert.match(location.hash,/toCol=ACJ/);
  initState();assert.equal(cols(false).length,7);assert.equal(cols(false).at(-1),'ACJ');
  open('2025-04-10');pick(7);
  node('[data-do="rangeLab"]').onclick();assert.equal(page,3);assert.equal(labCfg.fromCol,'ACL');
  assert.equal(labRun(series(),{...labCfg,custom:null}).stats.net,-8421.898065);
  open('2025-04-10');pick(7);
  node('#intervalFund').value='2';node('#intervalFund').onchange();
  auditFiles(series().slice(current.index-6,current.index+1).map(r=>r.col),2);detail();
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


function pairedAudit(){
 const load=query=>{
  location.hash='#page=4&scope=blackrock&'+query;initState();
  const html=duoPage();stateURL();
  assert.doesNotMatch(html,/NaN|undefined/);
  return html
 };
 let html=load('span=7&to=2026-12-16&audit=all');
 assert.equal(duo.from,'2026-12-10');assert.equal(duoData.cash.n,5);
 assert.match(html,/ETH 是 BTC 的 3\.51 倍/);assert.match(html,/\+\$143,029,212\.32/);
 html=load('span=paired7&to=2026-12-16&audit=all&ap=999');
 assert.equal(duo.from,'2026-12-08');assert.equal(duoData.cash.n,7);
 assert.equal(duo.auditIndex,0);assert.doesNotMatch(screenURL(),/&ap=/);
 assert.match(html,/BTC 是 ETH 的 1\.10 倍/);assert.match(html,/\+\$237,451,966\.74/);
 assert.match(screenURL(),/span=paired7/);assert.match(screenURL(),/audit=all/);
 assert.equal(flowMultiple(duoData.cash.BTC.net,duoData.cash.ETH.net),'BTC 减 · ETH 增');
 html=load('from=2025-06-18&to=2025-06-23&value=net&audit=missing');
 const s=duoData.cash;
 assert.equal(s.days.length,3);assert.equal(s.n,2);
 assert.equal(s.BTC.shown.net,496225119.77);assert.equal(s.ETH.shown.net,40983883.78);
 assert.equal(flowTotals(flowSlice('ETH','blackrock',duo.from,duo.to)).shown.net,21249741.41);
 assert.match(html,/BTC 无记录/);assert.match(html,/−\$19,734,142\.37/);
 assert.equal(s.days[1].date,'2025-06-20');assert(!auditIncluded(s.days[1],'ETH','sold'));
 assert.equal(duo.audit,'missing');assert.match(html,/未计入双币对比/);
 html=load('from=2025-06-20&to=2025-06-20&value=net&audit=missing');
 assert.match(html,/暂无可比金额/);assert.match(html,/BTC 无记录/);
 assert.equal(duoData.cash.ETH.shown.net,null);assert.equal(duoData.cash.n,0);
 html=load('span=paired7&to=2024-07-23&audit=all');
 assert.match(html,/ETH 缺净变化/);assert.match(html,/可比日不足/);
 assert.equal(duoData.cash.n,1);assert.equal(duoData.cash.BTC.shown.added,71618059.75);
 assert.equal(duoData.cash.ETH.shown.added,265045485.36);
 html=load('from=2026-03-16&to=2026-03-16&audit=all');
 assert.match(html,/−6,948\.2435/);assert.match(html,/\+14,896/);assert.match(html,/\+7,947\.7565 ETH/);
 assert.equal(duoData.cash.ETH.shown.added,18525584.58);assert.equal(duoData.cash.ETH.sold,0);
 html=load('from=2025-04-01&to=2025-04-02&audit=all');
 assert.equal(duoData.cash.days.length,2);assert.equal(duoData.cash.n,1);assert.match(html,/原表 ACL 列/);
 html=load('span=90&to=2026-12-16&group=bothUp&p=2&order=asc&value=sold&audit=all&ap=3');
 const url=screenURL();assert.match(url,/ap=3/);assert.equal(duo.auditIndex,2);
 assert.equal(load(url.slice(url.indexOf('scope=blackrock&')+'scope=blackrock&'.length)),html);
 assert.equal(screenURL(),url);
 load('span=90&to=2026-12-16&value=bad&audit=%3Cimg%3E&ap=1e8');
 assert.equal(duo.audit,'');assert.doesNotMatch(screenURL(),/audit=|ap=|img/);
 // A trailing reported zero without a holding cannot supply a missing net change.
 const full=[{region:'美国',code:'ETHA',hold:3,chg:null},{region:'美国',code:'ETHB',hold:null,chg:0}];
 assert.equal(scopeAmounts('ETH',{full},'blackrock').d,null);
 assert.deepEqual(partialNames(full),['ETHA']);
 full[0].chg=0;assert.equal(scopeAmounts('ETH',{full},'blackrock').d,0);
 assert.deepEqual(partialNames(full),[]);
 const incomplete={valid:true,date:'2026-12-16',BTC:{d:2,price:100000,partial:['FBTC']},ETH:{d:3,price:2500,partial:[]}};
 assert.match(auditBlock({audit:'',preset:'7'},{days:[incomplete],n:1},0),/只合计已披露的产品/);
 assert.match(auditDay(incomplete,{scope:'us',valuation:'added'},false),/FBTC 缺日变/);
 full[0].chg=10;full[1].hold=20;full[1].chg=-4;
 assert.equal(scopeAmounts('ETH',{full},'blackrock').d,6);
 const sample=flowTotals([{d:6,price:100000},{d:-2,price:100000},{d:0,price:100000}]);
 assert.deepEqual(sample.shown,{net:400000,added:600000,sold:-200000});
 assert.equal(sample.n,3);assert.equal(sample.plus,1);assert.equal(sample.minus,1);
 assert.equal(flowMultiple(sample.added,140000),'BTC 是 ETH 的 4.29 倍');
 assert.equal(flowMultiple(sample.sold,-200000),'金额相同');
 const synthetic=[[2,-4],[-1,3],[0,1],[1,-1]].map(([b,e],i)=>({
  date:'2024-07-'+(22+i),BTC:{h:20,d:b},ETH:{h:i===3?null:30,d:e}
 }));
 const b0=marketHistory.BTC,e0=marketHistory.ETH;
 try{
  marketHistory.BTC=Object.fromEntries(synthetic.map(r=>[r.date,10]));
  marketHistory.ETH=Object.fromEntries(synthetic.slice(1).map(r=>[r.date,10]));
  const q=flowPaired(synthetic);
  assert.equal(q.n,2);assert.deepEqual(q.BTC.shown,{net:-10,added:0,sold:-10});
  assert.deepEqual(q.ETH.shown,{net:40,added:40,sold:0});
  assert.equal(flowMultiple(q.BTC.net,q.ETH.net),'BTC 减 · ETH 增')
 }finally{marketHistory.BTC=b0;marketHistory.ETH=e0}
 const missing=pairDay({date:'2000-01-01',BTC:{h:1,d:5},ETH:{h:1,d:6}});
 assert.equal(missing.valid,false);assert.deepEqual(missing.issues,['BTC 缺价格','ETH 缺价格']);
}
function exactCash(){
 assert.equal(flowUSD(dayShown(1135.7313,111750)),'+$126,917,972.78');
 assert.equal(flowUSD(dayShown(-130.89,104640.5)),'−$13,696,395.05');
 assert.equal(dayShown(.00000001,10000),.0001);
 assert.equal(dayShown(1,null),null);assert.equal(dayShown(1,0),null);
 assert.equal(flowTotals([{d:.005,price:1},{d:.005,price:1}]).shown.added,.01);
 assert.equal(flowTotals([{d:.1,price:1},{d:.2,price:1},{d:-.3,price:1}]).net,0);
 const checks=[['ETH','blackrock','2025-03-26','2025-08-06','added',5928818999.47],
  ['BTC','fidelity','2025-05-13','2025-05-19','net',77694533.33]];
 for(const [a,scope,from,to,key,expected] of checks){
  const rows=flowSlice(a,scope,from,to),matched=pairBook({scope,from,to});
  assert.equal(matched[a].shown[key],expected);
  if(key==='net'){
   assert.equal(flowTotals(rows).shown.net,expected);
   const m=rvModel(a,scope,rows,{unit:'usd'});assert.equal(m.items[0].display,expected);
   assert.equal(rvPoints(m,m.items[0],'total').at(-1).y,expected)
  }
 }
 // Independent reference: parse base-10 coin strings and two-place prices.
 const decimal=(n,k)=>BigInt(Math.abs(n).toFixed(k).replace('.',''))*(n<0?-1n:1n);
 const show=q=>{
  const v=q<0n?-q:q;
  return Number(v<100000000n?String(v)+'e-10':String((v+50000000n)/100000000n)+'e-2')*(q<0n?-1:1)
 };
 let count=0;
 for(const scope of Object.keys(duoScopes)){
  const rows=duoSeries(scope).filter(r=>r.date<='2026-12-16');
  const totals=flowPaired(rows),book=pairBook({scope,from:rows[0].date,to:rows.at(-1).date});
  assert.equal(totals.n,602);assert.equal(book.n,totals.n);
  for(const a of ['BTC','ETH']){
   let sold=0n,added=0n;
   for(const r of rows){
    if(r.ETH.d==null||r.BTC.d==null)continue;
    const price=priceAt(a,r.date);assert.ok(price>0);
    const q=decimal(r[a].d,8)*decimal(price,2);
    if(q<0n)sold+=q;else added+=q;
    assert.equal(dayShown(r[a].d,price),show(q),scope+' '+a+' '+r.date);count++
   }
   const expected={net:show(added+sold),added:show(added),sold:show(sold)};
   assert.deepEqual(totals[a].shown,expected);assert.deepEqual(book[a].shown,expected);
  }
 }
 assert.equal(count,10836)
}
test('双币金额核对与分享保留可比日、部分披露和各产品净额',()=>run(pairedAudit));
test('九种范围的 10,836 笔当日估值及区间累计与独立十进制计算一致',()=>run(exactCash));

function reportSwitch(){
 initState();
 asset='BTC';current=dateSet('2026-12-16')[0];
 const b=dailyNotes(asset,current);
 assert.match(dailyCard(),/复制双币日报/);assert.match(dailyCard(),/12\/07 · BQM/);
 assert.match(dailyCard(),/与上一交易日比较/);
 assert.match(dailyCard(),/2026-11-27 至 2026-12-07/);
 assert.match(dailyCard(),/2026-12-08 至 2026-12-16/);
 assert.match(dailyCard(),/查看 12 只产品/);
 assert.match(dailyCard(),/除 IBIT 外合计/);assert.match(dailyCard(),/−3,517.08/);
 assert.ok(!dailyCard().includes('DEFI'));
 asset='ETH';current=dateSet('2026-12-16')[0];
 assert.equal(b.both,dailyNotes(asset,current).both);assert.match(dailyCard(),/0.61%/);
 assert.match(dailyCard(),/查看 13 只产品/);
 assert.match(dailyCard(),/除 ETHA 外合计/);assert.match(dailyCard(),/−78,338.65/);
 current=dateSet('2026-03-20')[0];
 assert.match(dailyCard(),/只比较合计/);assert.doesNotMatch(dailyCard(),/外合计/);
 current=dateSet('2025-06-20')[0];
 assert.equal(dailyNotes(asset,current).both,null);assert.doesNotMatch(dailyCard(),/复制双币日报/);
 asset='BTC';
 current=dateSet('2025-06-23')[0];
 assert.match(dailyCard(),/AHP/);assert.doesNotMatch(dailyCard(),/periodCheck/);
 for(current of dateSet('2025-04-02')){
   assert.equal(dailyNotes(asset,current).both,null);assert.ok(dailyCard().includes(current.col+' 列'))
 }
 current=S().loose[0];assert.equal(dailyCard(),'');
}
test('日报跟随所选列，双币复制固定同日顺序且不借用邻日',()=>run(reportSwitch));

test('日报按钮实际调用复制，权限受限时保留完整可选正文',async()=>{
 const env=Object.getOwnPropertyDescriptor(global,'navigator');
 const attempts=[],fallback=[];
 let reject=false;
 Object.defineProperty(global,'navigator',{configurable:true,value:{clipboard:{async writeText(s){
  if(reject)throw new Error('clipboard unavailable');
  attempts.push(s);
 }}}});
 const orig=document.querySelector;
 let selected=false;
 document.querySelector=()=>({...mount,select(){selected=true}});
 try{
  const task=require('node:vm').runInThisContext('(function(fallback,rejectNow){return '+js.replace(/^\(\(\)=>/,'(async()=>')+
   "\nasset='BTC';current=dateSet('2026-12-16')[0];toast=()=>{};modal=(title,html)=>fallback.push(html);"+
   "await copyDaily(false);await copyDaily(true);asset='ETH';current=dateSet('2026-12-16')[0];await copyDaily(true);"+
   "await copyDaily(false);rejectNow();await copyDaily(true);current=dateSet('2025-06-20')[0];await copyDaily(true);"+
   "current=dateSet('2026-12-17')[0];issuerSpan=7;await copyDaily(false,true);})();})");
  await task(fallback,()=>{reject=true});
  assert.equal(attempts.length,4);
  assert.equal(attempts[1],attempts[2]);
  assert.equal(attempts[1],attempts[0]+'\n\n'+attempts[3]);
  assert.match(attempts[0],/5,911.94/);assert.match(attempts[3],/0\.61%/);
  assert.match(attempts[0],/72.58%/);assert.match(attempts[3],/92.93%/);
  assert.match(attempts[1],/IBIT · [\d,]+ 股/);assert.match(attempts[1],/ETHA · [\d,]+ 股/);
   assert.match(attempts[1],/ETHB · [\d,]+ 股/);assert.match(attempts[1],/ETHA \+ ETHB · [\d,]+ 股/);
   assert.doesNotMatch(attempts[1],/不再计入|移出日|逐日剔除/);
  assert.equal(fallback.length,2);assert.ok(selected);
  assert.match(fallback[1],/近七个交易日机构净变化/);
  assert.match(fallback[1],/137,978.47/);
  assert.doesNotMatch(fallback[1],/不再计入|逐日剔除/);
  assert.ok(fallback[0].includes(attempts[1]));
 }finally{
  document.querySelector=orig;
  if(env)Object.defineProperty(global,'navigator',env);else delete global.navigator;
 }
});

function productDetails(){
 initState();asset='BTC';current=dateSet('2026-12-16')[0];
 const both=dailyNotes(asset,current).both;
 const f=ETF_DAILY.facts(asset,db[asset],current.index);
 const less=periodResult(f,'less');
 assert.match(less,/减持量减少 · 4 只合计/);assert.match(less,/其余 8 只合计/);assert.match(less,/−6,614.27/);
 assert.doesNotMatch(less,/FBTC|EZBC/);assert.equal(periodResult(f,'flat'),'');
 assert.equal(periodResult(f,'one-88'),'');
 const root={querySelectorAll:()=>[],querySelector:s=>s==='#periodProduct'?select:box};
 const select={value:'all'},box={innerHTML:''},node={closest:()=>root};
 filterPeriod(node,'one-0');assert.equal(select.value,'one-0');
 assert.match(box.innerHTML,/除 IBIT 外合计/);assert.match(box.innerHTML,/2026-12-16 · BRC/);
 assert.equal(box.innerHTML.match(/2026-\d\d-\d\d · /g).length,14);
 filterPeriod(node,'turnUp');assert.equal(select.value,'all');assert.match(box.innerHTML,/由减转增 · 3 只合计/);
 assert.equal(dailyNotes(asset,current).both,both);
 asset='ETH';current=dateSet('2026-12-16')[0];filterPeriod(node,'one-1');
 assert.match(box.innerHTML,/除 FETH 外合计/);assert.match(box.innerHTML,/\+88,613.58/);
 assert.ok(box.innerHTML.includes('2026-12-16 · '+current.col));
 assert.match(dailyCard(),/99\.93%/);assert.match(both,/7\.71%/);assert.match(both,/99\.93%/);
 current=dateSet('2026-03-20')[0];assert.doesNotMatch(dailyCard(),/periodDistribution|periodFilters|periodFigures/);
}
test('产品筛选、逐只核对、恢复、切换币种及双币复制互不干扰',()=>run(productDetails));

function dayTrial(){
 initState();asset='BTC';current=dateSet('2026-12-16')[0];
 const text=dailyNotes(asset,current).both;
 const card=dailyCard();
 assert.match(card,/19,633.1960856/);assert.match(card,/4,416.25/);
 assert.equal((card.match(/class="dayBar"/g)||[]).length,7);
 const out={},field={value:'0',focus(){},setAttribute(k,v){this[k]=v}};
 const el={closest:()=>({querySelector:s=>s==='input'?field:out})};
 updateTrial(el,'balance');assert.equal(field.value,'19633.1960856');assert.equal(out.textContent,'七日持平');
 updateTrial(el,'sign');assert.match(out.textContent,/净减持 39,266.3921712/);
 updateTrial(el,'same');assert.equal(field.value,'-5889.5225756');
 field.value='25000';updateTrial(el);assert.match(out.textContent,/净增持 5,366.8039144/);
 assert.equal(dailyNotes(asset,current).both,text);
 field.value='1e4';updateTrial(el);assert.equal(field['aria-invalid'],'true');assert.doesNotMatch(out.textContent,/净增持/);
 updateTrial(el,'zero');assert.equal(field['aria-invalid'],'false');assert.match(out.textContent,/净减持 19,633.1960856/);
 asset='ETH';current=dateSet('2026-12-16')[0];
 updateTrial(el,'balance');assert.equal(field.value,'22919.58776226');assert.equal(out.textContent,'七日持平');
 assert.match(dailyCard(),/22,919.58776226/);assert.equal(dailyNotes(asset,current).both,text);
 asset='BTC';current=dateSet('2025-06-23')[0];
 assert.doesNotMatch(dailyCard(),/nextFlowValue|dayOmissions/);
 current=dateSet('2025-07-01')[0];assert.match(dailyCard(),/nextFlowValue/);
}
test('试算预设、正负切换和错误恢复不污染复制正文，不跨越断点',()=>run(dayTrial));

function historicalTrial(){
 initState();asset='BTC';current=dateSet('2026-12-16')[0];
 const copy=dailyNotes(asset,current).both;
 const card=dailyCard();
 assert.match(card,/30 个可比披露日中有 0 天高于该值/);
 assert.match(card,/净减持 10,495.1647856/);
 assert.doesNotMatch(card,/最近高于持平值/);
 const out={},field={value:'77',focus(){},scrollIntoView(){},setAttribute(k,v){this[k]=v},closest(){return trial}};
 const trial={querySelector:s=>s==='input'?field:out};
 const summary={},body={},preview={},sel={value:'0'};
 const root={querySelector:s=>s==='.benchSummary'?summary:field};
 const box={dataset:{limit:'30'},closest:()=>root,querySelectorAll:()=>[],
   querySelector:s=>s==='.benchBody'?body:s==='#benchDate'?sel:preview};
 const el={closest:()=>box};
 benchAction(el,'benchRange','90');
 assert.match(body.innerHTML,/2026-09-21/);
 assert.match(summary.textContent,/90 个可比披露日中有 0 天/);
 assert.equal(field.value,'77');
 const b=ETF_DAILY.benchmark(db[asset],current.index,90);
 benchAction(el,'benchPick',String(b.rows.indexOf(b.highest)));
 assert.match(preview.innerHTML,/净减持 4,305.8598856/);
 benchAction(el,'benchApply');
 assert.equal(field.value,'15327.3362');assert.match(out.textContent,/净减持 4,305.8598856/);
 sel.value='0';benchAction(el,'date');benchAction(el,'benchApply');
 assert.equal(field.value,'-5889.5225756');
 assert.equal(dailyNotes(asset,current).both,copy);
 asset='ETH';current=dateSet('2026-12-16')[0];
 assert.match(dailyCard(),/30 个可比披露日中有 1 天/);
 assert.match(dailyCard(),/净增持 1,120.79935132/);
 assert.match(dailyCard(),/最近高于持平值/);
 asset='BTC';current=dateSet('2025-07-01')[0];
 assert.match(dailyCard(),/连续可比记录仅 7 天/);
 current=dateSet('2025-06-23')[0];assert.doesNotMatch(dailyCard(),/flowBench|benchDate/);
}
test('回看日期和试算联动，切换窗口不更改输入，切换币种或日期不带入旧样本',()=>run(historicalTrial));

function reportRanks(){
 initState();asset='ETH';current=dateSet('2026-12-16')[0];
 const copy=dailyNotes(asset,current).both;
 assert.match(copy,/净减持量排第 14/);
 assert.match(copy,/净增持量最少/);
 assert.doesNotMatch(copy,/核对排名|查看当天日报/);
 const view=dailyCard();
 assert.match(view,/核对排名/);assert.match(view,/第 32 名/);assert.match(view,/24,040.38711358/);
 assert.equal(view.match(/aria-current="date"/g).length,1);
 const result={},buttons=['30','90'].map(v=>({dataset:{v},setAttribute(k,m){this[k]=m}}));
 const root={querySelectorAll:()=>buttons,querySelector:()=>result};
 const el={dataset:{do:'rankDays',v:'30'},closest:s=>s==='[data-do]'?el:root,getAttribute:()=>null};
 const click=listeners.click.findLast(fn=>fn.toString().includes("case 'rankDays'"));
 click({target:el});
 assert.match(result.innerHTML,/第 5 名/);
 assert.match(result.innerHTML,/2026-11-04 至 2026-12-16/);
 assert.equal(buttons[0]['aria-pressed'],'true');
 assert.equal((result.innerHTML.match(/<tr/g)||[]).length,6);
 assert.equal(dailyNotes(asset,current).both,copy);
 const earlier=dateSet('2026-12-10')[0];
 assert.ok(result.innerHTML.includes('data-do="record" data-v="'+earlier.index+'"'));
 asset='BTC';current=dateSet('2026-12-16')[0];assert.match(dailyCard(),/第 14 名/);
 current=dateSet('2025-07-01')[0];assert.doesNotMatch(dailyCard(),/rankCheck/);
}
test('排名切换只改变核对表，逐日按钮和双币复制保留原日期口径',()=>run(reportRanks));

function orgQuickCheck(){
 location.hash='#asset=ETH&date=2026-12-17&col=I';initState();
 const one=dailyNotes(asset,current).one;
 assert.match(dailyCard(),/机构净变化/);
 assert.match(issuerPanel(one),/32,577.95/);
 assert.match(issuerSummary(one),/ETHA \+ ETHB/);
 assert.doesNotMatch(issuerSummary(one),/刚移出|不再计入|剔除|undefined|NaN/);
 const root={outerHTML:''};
 const click=listeners.click.findLast(fn=>fn.toString().includes("case 'issuerSpan'"));
 const el={dataset:{do:'issuerSpan',v:'7'},closest:s=>s==='[data-do]'?el:root};
 click({target:el});
 assert.equal(issuerSpan,7);
 assert.match(location.hash,/issuers=7/);
 assert.match(root.outerHTML,/137,978\.47/);assert.match(root.outerHTML,/81,676\.90/);
 assert.match(issuerSummary(one),/近七个交易日机构/);
 initState();assert.equal(issuerSpan,7);
 assert.match(dailyCard(),/2026-12-09 至 2026-12-17/);
 let title='',body='';modal=(t,b)=>{title=t;body=b};issuerList();
 assert.equal(title,'ETH 机构净变化');
 assert.equal((body.match(/class="orgItem"/g)||[]).length,11);
 assert.match(body,/137,206\.53/);assert.match(body,/ETHB/);
 assert.match(body,/增 6 天 · 减 1 天/);
 el.dataset.v='1';click({target:el});assert.doesNotMatch(location.hash,/issuers=/);
 assert.match(root.outerHTML,/32,577.95/);
 asset='BTC';current=dateSet('2024-05-27')[0];assert.doesNotMatch(dailyCard(),/issuerSpan|copyDigest/);
 current=dateSet('2025-06-23')[0];assert.match(dailyCard(),/七日明细不足/);
 assert.match(issuerSummary(dailyNotes(asset,current).one),/AHP/);
 current=dateSet('2025-04-02')[0];
 assert.doesNotMatch(dailyCard(),/issuerSpan|copyDigest|copyBriefs/);
}
test('切换机构周期、保留分享状态、展开机构明细及核对摘要',()=>run(orgQuickCheck));

function fallbackDates(){
 const go=hash=>{location.hash=hash;initState()};
 go('#asset=BTC&date=2026-12-12&page=0');
 assert.equal(current.date,'2026-12-11');assert.match(dateMessage(),/2026-12-12.*2026-12-11/);
 go('#asset=ETH&date=2024-01-01');
 assert.equal(current.date,S().start);assert.match(dateMessage(),/2024-01-01/);
 go('#asset=ETH&date=2026-02-31');
 assert.equal(current,latest());assert.match(dateMessage(),/有效的记录日期/);
 go('#asset=ETH&date=2026-12-16&col=I');
 assert.equal(current.date,'2026-12-16');assert.equal(dateMessage(),'');
 go('#asset=BTC&date=2025-04-02&col=ACJ');assert.equal(current.col,'ACJ');
 go('#asset=ETH&date=2025-04-02');
 const prompts=[];modal=(t,html)=>prompts.push(html);render=()=>{};
 changeAsset('BTC');assert.equal(prompts.length,1);
 assert.match(prompts[0],/ACJ/);assert.match(prompts[0],/ACL/);
 pickDate(dateSet('2025-04-02')[0]);assert.equal(current.col,'ACJ');
 go('#asset=BTC&date=2025-06-23&issuers=7');stateURL();
 assert.equal(issuerSpan,1);assert.doesNotMatch(location.hash,/issuers=/);
}
test('周末、披露前、无效日期、ETH旧列链接和跨币种双列',()=>run(fallbackDates));

function overviewTools(){
 render=()=>stateURL();
 const click=listeners.click.findLast(fn=>fn.toString().includes("case 'peerSpan'"));
 function act(doName,v){const el={dataset:{do:doName,v},closest:()=>el};click({target:el});return el}
 location.hash='#asset=BTC&page=0';initState();stateURL();
 assert.equal(followLatest,true);
 assert.match(location.hash,/latest=1/);assert.doesNotMatch(location.hash,/date=|col=/);
 const book=location.hash;
 changeAsset('ETH');assert.equal(current,latest());assert.equal(followLatest,true);
 act('pinDay');assert.match(location.hash,/date=/);assert.match(location.hash,/col=/);
 assert.equal(followLatest,false);
 act('latest');assert.equal(followLatest,true);
 location.hash=book;initState();act('pinDay');
 const pin=location.hash,at=current;
 const simulated={...at,date:'2099-01-02',index:at.index+1,col:'ZZZ'};
 S().days.push(simulated);
 try{
  location.hash=book;initState();assert.equal(current,simulated);
  location.hash=pin;initState();assert.equal(current,at);assert.equal(followLatest,false);
 }finally{S().days.pop()}
 pickDate(dateSet('2026-12-17')[0]);assert.equal(followLatest,false);
 act('dayBasis','hold');assert.match(location.hash,/basis=hold/);assert.match(customStats(),/累计日变/);
 act('dayBasis','sum');assert.match(location.hash,/basis=sum/);
 assert.match(act('peerSpan','30').outerHTML,/2026-11-05/);assert.match(location.hash,/peers=30/);
 initState();assert.equal(peerSpan,30);
 const focus=dailyFocus(dailyNotes(asset,current).one);
 assert.match(focus,/90 日新低/);
 const f=dailyNotes(asset,current).one;
 const old=issuerView;
 const g=old(f).single.groups.slice(0,5);
 try{
  const mock=(values)=>{issuerView=()=>({selected:{span:1,groups:g.map((a,i)=>({...a,net:values[i]})),net:6,offset:{percent:null}}})};
  mock([3,2,1,0,0]);assert.doesNotMatch(issuerSummary(f),/其余机构/);
  mock([3,2,1,.2,-.2]);assert.match(issuerSummary(f),/其余机构合计 0\.00/);
 }finally{issuerView=old}
}
test('总览书签跟随新增记录、手动锁定、切换口径与摘要去零',()=>run(overviewTools));
test('原版口径默认为持仓差，分享还原选项，历史排序和年内累计同步',()=>run(function basisChecks(){
 const expected={BTC:['−35,136.68','−146,001.01','+529,615.26'],ETH:['−142,110.99','−1,103,107.85','+1,932,688.00']};
 const cumulative={BTC:['−35,135.52','−145,956.46','+523,790.22'],ETH:['−142,109.74','−1,103,068.99','+1,931,967.03']};
 panelPref().metrics=['delta','seven','month','year','since'];
 for(const code of ['BTC','ETH']){
  for(const mode of ['','hold','sum','unknown']){
   location.hash='#asset='+code+'&date=2026-12-18'+(mode?'&basis='+mode:'');
   initState();stateURL();
   const holding=mode!=='sum',values=holding?expected[code]:cumulative[code];
   assert.equal(holdBasis,holding);
   assert.ok(screenURL().includes('basis='+(holding?'hold':'sum')));
   const html=customStats();
   for(const v of values)assert.ok(html.includes('<b>'+v+'</b>'),code+' '+mode+' '+v);
   assert.ok(lower().includes(values[1])&&lower().includes(values[2]));
   assert.equal(cardMetric(current,'seven'),current.seven);
   assert.equal(cardMetric(current,'delta'),current.delta);
   assert.match(basisControls(),/原版日报按持仓差/);
   page=1;historySort='month';historyDesc=true;stateURL();
   assert.ok(detailURL().includes('basis='+(holding?'hold':'sum')));
   initState();assert.equal(holdBasis,holding);
   const key=holding?'monthHold':'month';
   const amounts=historyItems(false).map(x=>x[key]).filter(Number.isFinite);
   assert.deepEqual(amounts,[...amounts].sort((a,b)=>b-a));
   assert.ok(historyTable().includes(holding?'月内持仓差':'月内累计日变'));
  }
 }
}));

function peerChecks(){
 const end='2026-12-17';
 const blackrock=n=>peerWindow(end,n).pairs.find(p=>p.scope==='blackrock');
 for(const [n,from] of [[7,'2026-12-09'],[30,'2026-11-05'],[90,'2026-08-12']]){
  const {dates,pairs}=peerWindow(end,n);
  assert.equal(dates[0],from);assert.equal(dates.at(-1),end);
  assert.equal(pairs.length,7);
  for(const p of pairs){
   assert.equal(p.n,n);
   for(const a of ['BTC','ETH']){
    const codes=duoScopes[p.scope][a==='BTC'?1:2];
    const value=dates.reduce((total,d)=>total+db[a].lookup.get(d)[0].full.filter(f=>f.region==='美国'&&codes.includes(f.code)).reduce((v,f)=>v+f.chg,0)*priceAt(a,d),0);
    assert.ok(Math.abs(value-p[a].net)<.0001);
   }
  }
 }
 const b=blackrock(7);
 assert.equal(b.BTC.shown.net,-425888533.16);assert.equal(b.ETH.shown.net,202187613.53);
 assert.equal(peerLabel(b),'减 BTC · 增 ETH');
 const date='2026-12-15',list=db.ETH.lookup.get(date),ethb=list[0].full.find(x=>x.code==='ETHB'),value=ethb.chg,price=marketHistory.ETH[date];
 try{
  ethb.chg=null;
  assert.equal(blackrock(7).n,6);assert.equal(blackrock(7).ETH,null);
  ethb.chg=value;marketHistory.ETH[date]=null;
  assert.equal(blackrock(7).BTC,null);marketHistory.ETH[date]=price;
  db.ETH.lookup.set(date,[...list,list[0]]);assert.equal(blackrock(7).n,6);
  db.ETH.lookup.delete(date);assert.equal(blackrock(7).n,6);
  assert.equal(peerWindow(end,7).dates[0],'2026-12-09');
 }finally{db.ETH.lookup.set(date,list);ethb.chg=value;marketHistory.ETH[date]=price}
 assert.ok(peerWindow('2024-04-01',7).pairs.every(p=>!p.BTC));
}
test('双币七家美国机构使用相同日期，逐日复算金额，缺价缺产品不回填',()=>run(peerChecks));

function exportChecks(){
 const drawn=[],marks=[];
 let height=1220;
 const bounds=(x,y)=>assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=1600&&y>=0&&y<=height);
 const ctx={save(){},restore(){},beginPath(){},stroke(){},moveTo:bounds,lineTo:bounds,
  fillRect(x,y,w,h){bounds(x,y);bounds(x+w,y+h)},
  fillText(s,x,y,w){bounds(x,y);assert.ok(w>0);assert.doesNotMatch(s,/undefined|NaN|Infinity/);drawn.push(s);if(s==='@PhyrexNi')marks.push([x,y,this.globalAlpha])}};
 for(asset of ['BTC','ETH']){
  current=dateSet('2026-12-17')[0];page=0;issuerSpan=7;holdBasis=false;
  drawn.length=0;marks.length=0;height=1220;
  const note=dailyNotes(asset,current).one;
  drawDailyImage(ctx,note);
  assert.ok(drawn.includes(asset+' 现货 ETF 看板简图'));
  assert.ok(marks.some(([x,y,opacity])=>x===800&&y>500&&y<700&&opacity<.08));
  assert.ok(drawn.includes(asset==='BTC'?'−2,137.53':'+23,691.52'));
  for(const fund of current.funds)assert.ok(drawn.includes(fund.code));
  if(asset==='BTC'){
   const i=drawn.indexOf('DEFI');
   assert.deepEqual(drawn.slice(i+1,i+4),['—','—','—']);
   assert.ok(drawn.includes('−35,322.21'));assert.ok(drawn.includes('持仓差 −35,323.36'));
   drawn.length=0;holdBasis=true;drawDailyImage(ctx,note);
   assert.ok(drawn.includes('−35,323.36'));assert.ok(drawn.includes('累计日变 −35,322.21'));
  }else assert.ok(drawn.some(x=>x.includes('99.44%')));
  height=1080;
  for(const n of [1,7,90,series().length]){
   const data=series().slice(0,n).map(r=>({r,h:r.covered?r.total:null,v:r.delta}));
   drawRangeImage(ctx,data,-1);
  }
  const id=2;
  drawRangeImage(ctx,series().slice(-30).map(r=>({r,h:r.full[id].hold,v:r.full[id].chg})),id);
  clearFilters();page=1;pageNo=1;filter='dec';historyDesc=false;
  const rows=historyItems(false),content=csvText(rows);
  assert.ok(rows.length>20);assert.ok(rows.every(r=>r.delta<0));
  assert.equal(content.charCodeAt(0),0xfeff);
  assert.equal(content.split('\r\n').length,rows.length+2);
  assert.ok(content.split('\r\n')[1].startsWith('"'+rows[0].date+'","'+rows[0].col+'"'));
  const csv=csvText([current],id);
  assert.ok(csv.includes(current.full[id].code));assert.ok(csv.includes(String(current.full[id].chg)));
 }
 assert.equal(csvCell(0),'0');assert.equal(csvCell(100),'100');assert.equal(csvCell(null),'');
 assert.equal(csvCell(.00000001),'0.00000001');assert.equal(csvCell('=a"b'),'"\'=a""b"');
 asset='BTC';const twin=dateSet('2025-04-02');
 assert.ok(csvText(twin).includes('"ACJ"'));assert.ok(csvText(twin).includes('"ACL"'));
 height=1220;for(current of [twin[0],series()[0],dateSet('2024-05-27')[0]])drawDailyImage(ctx,dailyNotes(asset,current).one);
}
test('日报与区间图核对水印、数值、边界和缺值，CSV 保留筛选顺序及精度',()=>run(exportChecks));

function dataConsistency(){
 let missing=0,withheld=0;
 for(asset of ['BTC','ETH'])for(const r of series()){
  const f=window.ETF_DAILY.facts(asset,S(),r.index);
  assert.equal(r.seven,f.window.length===7?f.net:null);
  if(r.rawSeven!=null&&r.seven==null){assert.equal(r.sevenPct,null);withheld++}
  const total=distribution(r).reduce((a,b)=>a+b,0);
  assert.equal(total+missingDisclosure(r),r.funds.length);
  assert.ok(r.full.every(x=>x.hold!=null||x.chg==null));
  if(asset==='BTC'&&r.date<='2026-12-17'&&r.funds.some(f=>f.code==='DEFI'&&f.hold==null&&f.rawChange===0))missing++;
 }
 assert.equal(missing,312);assert.ok(withheld>=57);
 asset='BTC';current=dateSet('2026-12-17')[0];
 assert.deepEqual(distribution(current),[3,7,2]);assert.equal(missingDisclosure(current),1);
 current=dateSet('2025-06-23')[0];assert.equal(current.seven,null);assert.equal(current.rawSeven,16992.245317);
 assert.doesNotMatch(customStats(),/16,992\.25/);
 assert.match(msg(),/不可连续比较/);
 assert.doesNotMatch(csvText([current]),/16992\.245317/);
 asset='ETH';current=dateSet('2026-12-17')[0];issuerSpan=1;
 const f=dailyNotes(asset,current).one,labels=[];
 const ctx={fillRect(){},fillText(t){labels.push(t)},save(){},restore(){}};
 drawDailyImage(ctx,f);
 for(const output of [labels.join(' '),issuerSummary(f),dailyCard()]){
  assert.match(output,/近七日机构减持抵消增持的 99\.44%/);assert.match(output,/27\.54%/);
 }
 const samples=f.f.sample;
 assert.ok(dataSignals(f.f)[0].includes('90 日'));
 const n=samples.filter(d=>Math.abs(d.delta)<=Math.abs(current.delta)).length;
 assert.ok(dataSignals(f.f)[0].includes((n/90*100).toFixed(1)));
 const src=samples.slice(0,6).map((r,i)=>({...r,total:500+i}));
 const old=src.map(r=>marketHistory.ETH[r.date]);
 try{
  src.forEach((r,i)=>marketHistory.ETH[r.date]=3000-i);
  const mock={...f.f,sample:src};
  assert.match(dataSignals(mock).join(' '),/背离/);
  marketHistory.ETH[src[1].date]=null;assert.doesNotMatch(dataSignals(mock).join(' '),/背离/);
 }finally{src.forEach((r,i)=>marketHistory.ETH[r.date]=old[i])}
}
test('所有原列与日报七日窗口一致，缺报不计平，摘要和图片同步，背离遇缺价中断',()=>run(dataConsistency));

function bookAndTrend(){
 const go=h=>{location.hash=h;initState();stateURL()};
 go('#asset=ETH&date=2026-12-17&report=issuer&issuer=blackrock');
 let m=issuerModel();
 assert.equal(m.net,771.93561842);assert.equal(m.group.net,137978.4702);
 assert.equal(m.group.rest,-137206.53458158);
 assert.match(issuerPage(),/方向反转/);
 for(const k of Object.keys(brandNames))for(const n of [7,30,90]){
  issuerKey=k;peerSpan=n;
  const v=issuerModel();
  assert.equal(v.data.length,n);assert.equal(v.pair.n,n);
  assert.equal(sumUnits(v.data.map(d=>d.own)),v.group.net);
  assert.equal(sumUnits(v.data.map(d=>d.b)),v.group.rest);
  assert.ok(Math.abs(100*Math.abs(v.group.net)/window.ETF_DAILY.issuers(S(),window.ETF_DAILY.facts(asset,S(),current.index,90),n).groups.reduce((s,g)=>s+Math.abs(g.net),0)-v.share)<.000001);
  assert.doesNotMatch(issuerPage(),/NaN|undefined|Infinity/);
 }
 issuerKey='blackrock';peerSpan=7;
 const stored=marketHistory.ETH['2026-12-15'];
 try{
  marketHistory.ETH['2026-12-15']=null;
  const p=issuerModel().pair;
  assert.equal(p.n,6);assert.equal(p.ETH,null);assert.equal(p.daily[4].a,null);assert.equal(p.daily[4].b,null);
  assert.equal(p.daily[0].date,'2026-12-09');
  assert.match(issuerPage(),/6\/7/);
 }finally{marketHistory.ETH['2026-12-15']=stored}
 go('#asset=BTC&date=2026-12-17&report=week');
 assert.equal(periodReport().net,-19901.257342);
 assert.equal(periodReport().from,'2026-12-14');
 assert.equal(periodReport().rows.length,4);
 assert.equal(periodReport().top.net,-9956.8677);
 go('#asset=ETH&date=2026-12-17&report=month');
 assert.equal(periodReport().from,'2026-12-01');assert.equal(periodReport().net,current.month);
 assert.equal(periodReport().rows.length,13);
 go('#asset=BTC&date=2025-09-30&report=month');
 assert.equal(periodReport().net,current.month);assert.equal(periodReport().model,null);
 assert.match(periodReport().summary,/披露地区有变化/);
 go('#asset=BTC&date=2025-04-02&col=ACJ&report=week');
 assert.equal(periodReport().rows.at(-1).col,'ACJ');assert.ok(!periodReport().rows.some(r=>r.col==='ACL'));
 assert.equal(periodReport().model,null);assert.match(calendarReport(),/同日多列/);
 go('#asset=BTC&date=2025-06-23&report=month');assert.equal(periodReport().model,null);
}
test('机构剔除、集中度和双币断点，周月报不跨越所选列和统计边界',()=>run(bookAndTrend));

function compactRoutes(){
 const orig=document.querySelector,els={};
 const get=k=>els[k]??={innerHTML:'',dataset:{},scrollIntoView(){}};
 document.querySelector=k=>['#nav','#actions','#main','#foot','#modal','#readerDate'].includes(k)?get(k):null;
 const click=listeners.click.findLast(fn=>fn.toString().includes("case 'reader'"));
 function act(op,v){const el={dataset:{do:op,v},closest:()=>el};click({target:el})}
 try{
  location.hash='#asset=BTC&latest=1&report=week';initState();render();
  assert.match(get('#main').innerHTML,/周报/);assert.match(location.hash,/latest=1/);
  act('language');assert.equal(english,true);assert.match(get('#main').innerHTML,/Weekly/);
  act('reader','month');assert.match(location.hash,/report=month/);assert.match(get('#main').innerHTML,/Monthly/);
  act('firm','fidelity');act('setSpan','30');assert.match(location.hash,/issuer=fidelity/);
  assert.match(get('#main').innerHTML,/Fidelity/);assert.match(location.hash,/peers=30/);
  initState();assert.equal(issuerKey,'fidelity');assert.equal(lens,'issuer');assert.equal(english,true);
  act('reader','');assert.match(get('#main').innerHTML,/Products/);
  assert.doesNotMatch(get('#main').innerHTML,/undefined|NaN|Infinity/);
  const themeNow=night;act('appearance');assert.equal(night,!themeNow);act('appearance');
  act('pinDay');assert.match(location.hash,/date=/);assert.doesNotMatch(location.hash,/latest=1/);
  act('asset','ETH');assert.match(get('#main').innerHTML,/ETH Spot ETF/);
  act('reader','week');act('language');assert.match(get('#main').innerHTML,/周报/);
  location.hash='#asset=BTC&report=issuer&issuer=__proto__';initState();assert.equal(issuerKey,'blackrock');
 }finally{document.querySelector=orig}
}
test('实际渲染入口切换中英文、外观、固定日期、币种和机构报告，并复原分享链接',()=>run(compactRoutes));

function extraCharts(){
 const texts=[];
 let height;
 function bounds(x,y){assert.ok(Number.isFinite(x)&&x>=0&&x<=1600&&Number.isFinite(y)&&y>=0&&y<=height)}
 const c={fillText(s,x,y,w){texts.push(s);bounds(x,y);assert.ok(w>0);assert.doesNotMatch(s,/NaN|undefined|Infinity/)},
  fillRect(x,y,w,h){bounds(x,y);bounds(x+w,y+h)},beginPath(){},stroke(){},lineTo:bounds,moveTo:bounds,save(){},restore(){}};
 for(asset of ['BTC','ETH'])for(english of [true,false])for(lens of ['week','month','issuer','']){
  for(current of [series()[0],dateSet('2026-12-17')[0]]){
   texts.length=0;
   height=lens==='issuer'?1170:1160;
   if(lens==='issuer')drawIssuerImage(c,issuerModel());else drawPeriodImage(c,periodReport());
   assert.ok(texts.includes('@PhyrexNi'));assert.ok(texts.join('').includes(current.date));
   assert.ok(!seriesGraph('Chart',[{date:'day',a:0,b:null}],'one','two','USD').includes('NaN'));
  }
 }
}
test('双币走势及中英文报告图按尺寸检查文字、水印、坐标和单日边界',()=>run(extraCharts));

function checkManifest(){
 const m={version:'abc',updated:'2026-12-19T00:00:00Z',sheets:{},volumeThrough:Object.fromEntries(traded.map(k=>[k,Object.keys(sipBook[k]).at(-1)]))};
 for(const a of ['BTC','ETH']){
  const q=db[a].days.at(-1);
  m.sheets[a]={date:q.date,column:q.col,count:db[a].days.length,total:q.total,delta:q.delta,
   held:q.p.filter(([h])=>h!=null).length,complete:q.p.filter(([h,d])=>h!=null&&d!=null).length};
 }
 assert.ok(matchesRelease(m,'abc'));assert.ok(!matchesRelease(m,'other'));
 receipt={state:'ok',info:m};assert.match(statusBody(),/版本已核对/);
 m.sheets.ETH.delta++;assert.ok(!matchesRelease(m,'abc'));
 receipt={state:'stale'};assert.match(statusBody(),/版本不一致/);
 receipt={state:'unavailable'};assert.match(statusBody(),/未能联网核对/);
}
test('新版本、旧缓存、数值修订与离线状态分别处理',()=>run(checkManifest));
test('网页参与验真的公开数据序列化与构建文件完全相同',()=>{
 const contents=fs.readFileSync(join(root,'data.js'),'utf8');
 const src=js+'\nreturn serializedData();})();';
 const fresh=require('node:vm').runInThisContext('(function(){return '+src.slice(0,-1)+'})')();
 assert.equal(fresh,contents);
});

function stockMath(){
 const day='2026-12-17',items=stockSummary([day]);
 assert.deepEqual(items.map(x=>x.shares),[66645336,14276550,1400651,15677201]);
 assert.deepEqual(items.map(x=>x.usd),[1728267913.08,477043251.74,26653910.91,503697162.65]);
 assert.deepEqual(items.map(x=>stockPrice(x.vwap)),['$25.932316','$33.414463','$19.029659','—']);
 assert.deepEqual(stockSummary([day,day]),items);
 const week=stockSummary(stockDates('2026-12-09',day));
 assert.deepEqual(week.map(x=>x.usd),[12897667199.23,2107377285.21,147969328.76,2255346613.97]);
 const before=stockSummary(['2026-03-11']);
 assert.ok(before[1].usd>0);assert.equal(before[2].shares,null);assert.equal(before[3].usd,null);
 const fixture={IBIT:{a:[0,null]},ETHA:{a:[1,1.005]},ETHB:{a:[1,2.005]}};
 const values=stockSummary(['a'],fixture);
 assert.equal(values[0].shares,0);assert.equal(values[0].usd,0);assert.equal(values[0].vwap,null);
 assert.equal(values[1].usd,1.01);assert.equal(values[2].usd,2.01);assert.equal(values[3].usd,3.01);
 fixture.ETHB.a=[1,null];const partial=stockSummary(['a'],fixture);
 assert.equal(partial[2].shares,1);assert.equal(partial[2].usd,null);assert.equal(partial[3].shares,2);assert.equal(partial[3].usd,null);
 delete fixture.ETHB.a;assert.equal(stockSummary(['a'],fixture)[3].shares,null);
 assert.equal(stockSummary(['a','b'],fixture)[1].usd,null);
 assert.ok(stockSummary([]).every(x=>x.usd==null&&x.shares==null));
 for(const k of traded)for(const [date,[shares,vwap]] of Object.entries(sipBook[k])){
  const item=stockSummary([date])[traded.indexOf(k)];
  assert.equal(item.shares,shares);
  if(shares>0&&vwap!=null)assert.ok(Math.abs(item.usd-vwap*shares)<.00501);
  else assert.equal(item.usd,shares===0?0:null);
 }
}
test('SIP 股数按各自 VWAP 换算，先加总再取分，空值、休市和零值分别处理',()=>run(stockMath));
function stockViews(){
 location.hash='#asset=ETH&date=2026-12-17&report=volume';initState();stateURL();
 assert.equal(lens,'volume');assert.equal(stockSpan().length,7);
 assert.match(volumePage(),/503,697,162\.65/);assert.match(volumePage(),/25\.932316/);
 assert.match(overview(),/66,645,336/);assert.match(issuerPage(),/2,255,346,613\.97/);
 const click=listeners.click.findLast(fn=>fn.toString().includes("case 'volMetric'"));
 const act=(op,v)=>{const el={dataset:{do:op,v},closest:()=>el};click({target:el})};
 render=()=>stateURL();
 act('volSpan','30');act('volMetric','shares');initState();
 assert.equal(volSpan,30);assert.equal(volMetric,'shares');assert.equal(stockSpan().at(-1),'2026-12-17');
 assert.match(location.hash,/report=volume/);assert.match(volumePage(),/逐日成交股数/);
 act('volSpan','0');assert.ok(stockSpan().length>700);
 english=true;assert.match(volumePage(),/Daily shares traded/);
 english=false;act('volSpan','7');
 const labels=[],ctx={fillRect(){},save(){},restore(){},fillText(s){labels.push(s)}};
 drawDailyImage(ctx,dailyNotes(asset,current).one);
 assert.ok(labels.includes('$503,697,162.65'));assert.ok(labels.includes('14,276,550'));
 const ethCSV=csvText([current]);
 assert.match(ethCSV,/ETHA \+ ETHB 估算成交额/);assert.match(ethCSV,/503697162\.65/);
 assert.match(csvText([current],2),/14276550,33\.414463,477043251\.74/);
 lens='week';assert.match(calendarReport(),/贝莱德 ETF 成交量/);
 assert.match(periodReport().summary,/USD/);
 asset='BTC';current=dateSet('2026-12-17')[0];labels.length=0;
 drawDailyImage(ctx,dailyNotes(asset,current).one);
 assert.ok(labels.includes('$1,728,267,913.08'));assert.ok(labels.includes('66,645,336'));
 const twin=dateSet('2025-04-02');
 const shares=String(sipBook.IBIT['2025-04-02'][0]);
 assert.equal(csvText(twin).split(shares).length-1,1);
 assert.equal(stockDates('2025-04-01','2025-04-02').length,2);
 assert.deepEqual(stockDates('2024-05-27','2024-05-27'),[]);
 assert.doesNotMatch(stockBlock(['2024-05-27']),/NaN|undefined|Infinity/);
}
test('成交量页分享与切换，日报图、机构、周报和历史明细匹配，同日两列只导出一次成交量',()=>run(stockViews));

test('分析与双币默认使用七个交易日，兼容旧的自然日链接',()=>run(function ranges(){
 initState();asset='BTC';current=dateSet('2026-12-18')[0];
 duoRead();assert.equal(duo.preset,'paired7');assert.equal(duo.from,'2026-12-10');
 insightRead();assert.equal(insight.span,'s7');assert.equal(insight.from,'2026-12-10');
 for(const n of [7,30,90]){
  insightRead(new URLSearchParams({span:'s'+n,to:'2026-12-18'}));
  assert.equal(insightRecords().filter(x=>Number.isFinite(x.usd)).length,n);
  duoRead(new URLSearchParams({span:'paired'+n,to:'2026-12-18'}));
  assert.equal(duoRun(duo).rows.filter(x=>pairDay(x).valid).length,n);
  insightRead(new URLSearchParams({span:''+n,to:'2026-12-18'}));assert.equal(insight.from,add('2026-12-18',1-n));
 }
}));
test('研究、成交及报告导出使用相同选中日',()=>run(function selection(){
 initState();asset='ETH';current=dateSet('2026-12-18')[0];
 for(const html of [studyPage(),volumePage()]){
  assert.doesNotMatch(html,/NaN|Infinity|undefined/);assert.match(html,/ETHA/);
 }
 for(const kind of ['week','month','']){
  const {summary}=periodReport(kind);
  assert.match(summary,/ETHA · /);assert.match(summary,/ETHB · /);assert.match(summary,/ETHA \+ ETHB · /);
 }
 assert.match(dailyNotes(asset,current).one.text,/9,994,019 股/);
}));
test('原版日报按币种和日期下载，保留看板简图，缺档或重复日期不串图',()=>{
 const html=fs.readFileSync(join(root,'index.html'),'utf8');
 const manifest=html.match(/<script id="daily-archive" type="application\/json">([^<]*)<\/script>/)[1];
 for(const a of ['BTC','ETH']){
  const png=fs.readFileSync(join(root,'reports','2026-12-18',a+'-ETF-2026-12-18.png'));
  assert.equal(JSON.parse(manifest)[a+'-2026-12-18'],require('node:crypto').createHash('sha256').update(png).digest('hex').slice(0,12));
 }
 const query=document.querySelector;
 document.querySelector=s=>s==='#daily-archive'?{textContent:manifest}:query(s);
 try{run(function archivedReports(){
  initState();
  for(asset of ['BTC','ETH']){
   current=dateSet('2026-12-18')[0];
   const html=dailyCard();
   assert.ok(html.includes('href="reports/2026-12-18/'+asset+'-ETF-2026-12-18.png?v='));
   assert.ok(html.includes('download="'+asset+'_现货ETF日报_2026-12-18.png"'));
   assert.match(html,/保存简图/);
   assert.equal(originalReport(asset,{...current,dup:true}),'');
   assert.equal(originalReport(asset,{date:'1999-01-01'}),'');
  }
 })}finally{document.querySelector=query}
});
test('同日简介、双币复制、详细数据及机构贡献分别取正确内容',()=>{
 const old=window.ETF_EDITORIALS,previous=window.ETF_IMPACT;
 try{
  require('../editorials.js');
  window.ETF_IMPACT=require('../issuer-impact.js');
  run(function combinedView(){
   location.hash='#asset=ETH&date=2026-12-18&issuers=7';initState();
   const day=window.ETF_EDITORIALS[current.date];
   const note=dailyNotes(asset,current),html=dailyCard();
   assert.equal(note.one.text,day.ETH);
   assert.equal(note.both,day.BTC+'\n\n'+day.ETH);
   assert.match(note.one.fullText,/9,994,019 股/);
   assert.match(html,/复制正式简介/);
   assert.match(html,/复制详细数据/);
   assert.match(html,/机构贡献分析 · ETH/);
   assert.match(html,/−116,116\.58/);
   assert.ok(day.ETH.split('\n\n').every(p=>html.includes(p)));
   current=dateSet('2026-12-17')[0];
   assert.ok(!dailyNotes(asset,current).one.editorial);
   assert.ok(!dailyCard().includes(day.ETH.split('\n')[0]));
  });
 }finally{window.ETF_EDITORIALS=old;window.ETF_IMPACT=previous}
});
