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
