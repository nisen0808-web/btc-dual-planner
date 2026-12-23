(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metrics=window.ETF_METRICS;
if(!window.ETF_BASE||!window.ETF_MARKET||!metrics){
 const target=document.getElementById('main');
 if(target)target.textContent='数据未加载完整，请刷新页面后重试。';
 return
}
const {marketHistory,initialQuote}=window.ETF_MARKET;
const paths={
 home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 hist:'M3 10a9 9 0 1 1 1.8 7.4M3 4v6h6M12 7v5l3 2',
 chart:'M3 3v18h18M7 15l4-5 3 3 6-8',
 book:'M12 6C10 4 6 3 2 4v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2Zm0 0v15',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5M12 7.5v.2',
 upload:'M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 download:'M12 3v13m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3',
 left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6', down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1',
 wallet:'M3 8.5V6a2 2 0 0 1 2-2h13v4M3 8h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm18 4h-5a2 2 0 0 0 0 4h5',
 daily:'M2 12h4l4-9 4 18 4-9h4',bars:'M4 19V9m5 10V5m5 14v-6m5 6V3',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',cross:'M6 6l12 12M6 18 18 6',
 sort:'m8 9 4-4 4 4m-8 6 4 4 4-4',table:'M3 3h18v18H3zM3 9h18M3 15h18M10 9v12',
 image:'M3 3h18v18H3zM3 17l5-5 4 4 3-3 6 6M15 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 layers:'m2 7 10-5 10 5-10 5-10-5zm0 5 10 5 10-5M2 17l10 5 10-5',
 more:'M5 12h.2m6.8 0h.2m6.8 0h.2',close:'M6 6l12 12M6 18 18 6', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2'};
const ico=(i,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>`;
function coin(k){return `<svg class="coin" viewBox="0 0 32 32" aria-hidden="true">${k=='BTC'?'<circle cx="16" cy="16" r="16" fill="#F69A1A"/><path fill="white" transform="rotate(14 16 16)" d="M9 7.8h4V4.6h2.1v3.2h2V4.6h2.1V8c6.2.8 6.4 6.3 2.7 7.7 4.8 1.2 4 8.3-2.7 8.5v3.2h-2v-3.1h-2.1v3.1H13v-3.1H8.5l.5-2.8h1.6c.7 0 1-.3 1-1v-9c0-.6-.4-1-1.2-1H9zM15.2 10.3v4.4c6.4.2 6.3-4.6 0-4.4Zm0 6.8v4.5c7.6.3 7.7-4.7 0-4.5Z"/>':'<circle cx="16" cy="16" r="16" fill="#657CED"/><path fill="#FFF" d="m16 3 8 13-8 4.7L8 16Zm0 19 8-4.7L16 29 8 17.3Z"/><path fill="#bccaff" d="m16 3 8 13-8 4.7Zm0 19 8-4.7L16 29Z"/><path fill="#8ea1fa" d="m16 12 8 4-8 4.7L8 16Z" opacity=".7"/>'}</svg>`}
const navs=['持仓总览','历史记录','基金追踪','自定义分析','<span class="duoLong">BTC / ETH 对比</span><span class="duoShort">双币对比</span>','资金分析'],PURPLE='#265a84',POS='#209678',NEG='#d75a6a',palette=['#315c7c','#5f879d','#649e96','#a5bbc6','#a9aaa2','#d3dbe1'];
const aliases={GBTC:'灰度',BTC:'灰度迷你',IBIT:'贝莱德',FBTC:'富达',ARKB:'ARK 21Shares',BITB:'Bitwise',HODL:'VanEck',BRRR:'Valkyrie',BTCO:'景顺银河',EZBC:'富兰克林',DEFI:'Hashdex',MSBT:'摩根士丹利',BTCW:'WisdomTree 美国','BTCW / WBIT':'WisdomTree 全球','3042 / 83042 / 9042':'华夏比特币',BRRAP:'博时 HashKey','03439 / 09439':'嘉实比特币',BTCC:'Purpose','BTCX.B':'CI Galaxy',BTCQ:'3iQ',EBIT:'Evolve',BTCE:'ETC Group',ETHE:'灰度',ETH:'灰度迷你',ETHA:'贝莱德',ETHB:'贝莱德',FETH:'富达',ETHW:'Bitwise',ETHV:'VanEck',EZET:'富兰克林',QETH:'景顺银河',TETH:'21Shares','3046/83046/9046':'华夏 ETH','03009/09009':'博时 HashKey','03179/09179':'嘉实 ETH'};
const short=f=>Object.hasOwn(aliases,f.code)?aliases[f.code]:f.name;

const readKey='phyrex-read-v3';
const fontOptions=[85,90,95,100,105,110,115,120,125,130];
const safeScale=n=>fontOptions.includes(n)?n:100;
function readPrefs(){
 try{const t=JSON.parse(localStorage.getItem(readKey));return {ui:safeScale(t.ui),numbers:safeScale(t.numbers)}}catch{return {ui:100,numbers:100}}
}
let typeStyle=readPrefs(),typeTick=0;
const scale=()=>typeStyle.ui/100;
function paintType(){
 const el=document.documentElement;if(!el)return;
 el.style.fontSize=(16*scale())+'px';
 el.style.setProperty('--reading',String(scale()));
 el.style.setProperty('--values',String(typeStyle.numbers/100));
 el.dataset.large=typeStyle.ui>=115?'yes':'no';
 el.dataset.bigvalues=typeStyle.numbers*typeStyle.ui>=12000?'yes':'no'
}
function fitValues(){
 if(!document.documentElement)return;
 const items=$$('.rvStats b,.rvNow b,.rvNow small,.rvThen b,.rvDiff b,.rvRow>.rvShare,.fxVal,.fxCell>.valuation,.fxCell>.cashColumn,.sgCard>b,.duoVal>.valuation,.stat>.valuation,.rankCash>.valuation,.labKpi>.valuation,.labFacts .valuation,.duoVal>span,.duoStats strong,.labKpi strong,.labFacts strong,.number > b,.rankLine strong,.watchRow>span:not(.watchFund),.cmpItem strong,.periodFigure,.pairRow .between>:last-child,.statExample strong,.pmSum strong,.ordered b,.intervalStat b,.dateLink>span');
 items.forEach(x=>x.style.removeProperty('font-size'));
 const changes=[];
 for(const el of items){
  let avail=el.clientWidth;
  if(el.matches('.number > b')){
   const unit=el.parentElement.querySelector('.unit');
   avail=el.parentElement.clientWidth-(unit?.offsetWidth?unit.offsetWidth+8:0)
  }
  if(!avail)continue;
  const w=Math.max(el.scrollWidth,el.getBoundingClientRect().width);
  if(w>avail+1)changes.push([el,Math.max(10.5,Math.floor(10*parseFloat(getComputedStyle(el).fontSize)*(avail-1)/w)/10)])
 }
 for(const [node,fs] of changes)node.style.fontSize=fs+'px'
}
function sizePicker(){
 const sample=page===4&&duoData?.last?`<div class="statExample"><small>${duoScopes[duo.scope][0]} · ${duoData.last.date}</small><strong>${num(duoData.last.BTC.h)} BTC</strong><strong>${num(duoData.last.ETH.h)} ETH</strong></div>`:`<div class="statExample"><div class="between"><small>${asset} · 总持仓量</small><small>${current.date||'未标日期'}</small></div><strong>${num(current.total)}</strong><div class="row"><small>当日净变化</small>${sign(current.delta)}</div></div>`;
 const slider=(k,label)=>`<div class="fontGroup"><div class="between"><label for="fs-${k}">${label}</label><output id="val-${k}">${typeStyle[k]}%</output></div><div class="fontRail"><button aria-label="缩小${label}" data-step="-5" data-key="${k}">${ico('minus',16)}</button><input type="range" id="fs-${k}" min="85" max="130" step="5" value="${typeStyle[k]}"><button aria-label="放大${label}" data-step="5" data-key="${k}">${ico('plus',16)}</button></div></div>`;
 modal('字体大小',sample+slider('ui','页面字号')+slider('numbers','数据字号')+`<p class="explain">页面字号调整菜单、图表和正文。数据字号可单独放大指标卡和表格里的数字。修改会保存在本浏览器。</p><div class="between fontFoot">${button('fontBase','恢复默认','hist','plain')}${button('close','完成','check','primary')}</div>`,'typography');
 const update=()=>{
  for(const k of ['ui','numbers']){
   $('#fs-'+k).value=typeStyle[k];$('#val-'+k).textContent=typeStyle[k]+'%';
   for(const b of $$('.fontRail [data-key="'+k+'"]'))b.disabled=!fontOptions.includes(typeStyle[k]+Number(b.dataset.step))
  }
  paintType();cancelAnimationFrame(typeTick);typeTick=requestAnimationFrame(()=>{plot();mountCompare();labDraw();fitValues()});
  try{localStorage.setItem(readKey,JSON.stringify(typeStyle))}catch{$('.typography .explain').textContent='浏览器未允许保存偏好，改动在本次打开期间生效。'}
 };
 for(const k of ['ui','numbers'])$('#fs-'+k).oninput=e=>{typeStyle[k]=safeScale(Number(e.target.value));update()};
 for(const b of $$('.fontRail button'))b.onclick=()=>{const k=b.dataset.key;typeStyle[k]=safeScale(typeStyle[k]+Number(b.dataset.step));update()};
 $('[data-do="fontBase"]').onclick=()=>{typeStyle={ui:100,numbers:100};update()};update()
}
const formatterCache=new Map();
function digits(n,min=0,max=20,withSign=false){
 if(n==null||!Number.isFinite(n))return '—';
 const k=min+','+max;
 if(!formatterCache.has(k))formatterCache.set(k,new Intl.NumberFormat('en-US',{minimumFractionDigits:min,maximumFractionDigits:max,useGrouping:true}));
 return (n<0?'−':withSign&&n>0?'+':'')+formatterCache.get(k).format(Math.abs(n))
}
function axisNumber(v,step){
 const dp=Math.min(12,Math.max(0,2-Math.floor(Math.log10(Math.abs(step)||1))));
 const clean=+v.toFixed(dp);
 return digits(clean,0,dp)
}
function chartPadding(labels,width){
 const px=(width<420?11.5:12)*scale();
 return Math.ceil(Math.min(width*.49,Math.max(38,...labels.map(x=>String(x).length*px*.572+13))))
}
const githubHome='https://nisen0808-web.github.io/btc-dual-planner/';
function onPages(){return location.hostname==='nisen0808-web.github.io'&&location.pathname.startsWith('/btc-dual-planner/')}
const detailTargets=['','#historybox','#historybox','#labTable','#duoTable','#fxTable'];
function canShareDetail(){return !!detailTargets[page]&&!(page===3&&labCfg?.custom)}
function detailButton(){
 return canShareDetail()?button('shareDetail','复制明细链接','copy','plain micro detailLink'):''
}
function detailURL(){
 if(!canShareDetail())return '';
 const h=new URLSearchParams(location.hash.slice(1));
 h.set('view','table');
 return githubHome+'#'+h.toString()
}
async function shareDetail(){
 const url=detailURL();if(!url)return;
 try{await navigator.clipboard.writeText(url);toast('已复制明细链接，打开后直接定位到当前表格。')}
 catch{
  modal('复制明细链接',`<p class="explain">链接保留当前筛选、排序和页码。只包含公开数据。</p><input class="field sharePath" aria-label="明细链接" readonly value="${esc(url)}">`);
  $('.sharePath').select()
 }
}
function landOnTable(){
 const audit=page===4&&duo?.audit&&!tableLanding;
 if(!audit&&(!tableLanding||!canShareDetail()))return;
 const target=$(audit?'#fxPair':detailTargets[page]);if(!target)return;
 // On reload the browser can replay a desktop scroll offset after first paint.
 const align=()=>requestAnimationFrame(()=>{
  if(target.isConnected&&(tableLanding||audit&&duo?.audit))target.scrollIntoView({block:'start'})
 });
 if(document.readyState==='complete')align();
 else window.addEventListener('pageshow',align,{once:true})
}
function screenURL(){
 if(page===5)return githubHome+'#'+insightParams().toString();
 if(page===4)return githubHome+'#'+duoParams().toString();
 if(onPages())return location.origin+location.pathname+location.hash;
 return githubHome
}
async function shareRecord(){
 if(page===3&&labCfg.custom){toast('自定义数据仅供本页使用。');return}
 const url=screenURL();
 if(english){
  try{await navigator.clipboard.writeText(url);toast('Link copied.')}
  catch{modal('Copy link','<input class="field sharePath" readonly value="'+esc(url)+'">');$('.sharePath').select()}
  return
 }
 if(page===5){
  try{await navigator.clipboard.writeText(url);toast('已复制资金分析链接。')}
  catch{modal('分享资金分析',`<p class="explain">包含币种、统计范围和日期区间。</p><input class="field sharePath" aria-label="资金分析链接" readonly value="${esc(url)}">`);$('.sharePath').select()}
  return
 }
 if(page===4){
  try{await navigator.clipboard.writeText(url);toast('已复制 BTC 与 ETH 对比链接。')}
  catch{modal('分享 BTC 与 ETH 对比',`<p class="explain">包含对比范围、日期、金额口径及明细筛选。</p><input class="field sharePath" aria-label="对比链接" readonly value="${esc(url)}">`);$('.sharePath').select()}
  return
 }
 try{await navigator.clipboard.writeText(url);toast(!onPages()?'已复制 GitHub 看板地址。':page===3?'已复制分析链接。':page===0&&followLatest?'已复制跟随最新披露的链接。':'已复制固定日期的链接。')}catch{
  modal(!onPages()?'分享 GitHub 看板':page===3?'分享当前分析':page===0&&followLatest?'分享最新数据':'分享当前日期',`<p class="explain">${onPages()?(page===0&&followLatest?'链接每次打开会跟随最新披露。':'链接包括币种、日期、区间和已选的分析条件。'):'链接打开 GitHub 数据总览。'}不包含导入数据或个人布局。</p><input class="field sharePath" aria-label="当前日期链接" readonly value="${esc(url)}">`);$('.sharePath').select()
 }
}



function openingDate(){
 const end=current.date||S().end;
 return period?[S().start,until(end,period)].sort().at(-1):S().start
}
// A shortcut counts source columns. Dates alone cannot identify a boundary
// inside a day that has more than one record.
function rangeEdges(first,last){
 return {
  first:first?.dup&&first!==dateSet(first.date)[0]?first:null,
  last:last?.dup&&last!==dateSet(last.date).at(-1)?last:null
 }
}
function readEdges(from,to,fromCol,toCol){
 const first=fromCol&&dateSet(from).find(r=>r.col===fromCol);
 const last=toCol&&dateSet(to).find(r=>r.col===toCol);
 return first&&last&&first.index>last.index?{}:rangeEdges(first,last)
}
function inRange(r,from,to,edges){
 if(!from&&!to)return true;
 if(!r.date||(from&&r.date<from)||(to&&r.date>to))return false;
 return !(r.date===from&&edges.first&&r.index<edges.first.index||
          r.date===to&&edges.last&&r.index>edges.last.index)
}
function edgeNote({first,last}){
 return [first&&first.date+' 从 '+first.col+' 列起',last&&last.date+' 截至 '+last.col+' 列'].filter(Boolean).join('，')
}
// Browser-only downloads. No upload, external assets or live quotes are needed.
function csvCell(v){
 if(v==null)return '';
 if(typeof v==='number'){
  if(!Number.isFinite(v))return '';
  // Preserve cent-rounded USD totals without exposing binary floating-point tails.
  return Number(v.toFixed(2))===v?String(v):v.toFixed(8).replace(/\.?0+$/,'');
 }
 const t=String(v);
 return '"'+(/^\s*[=+@-]/.test(t)?"'":'')+t.replace(/"/g,'""')+'"';
}
function csvText(rows,id=-1){
 const one=id>=0, fund=S().funds[id], common=['纽约日期','原表列','币种','记录说明','纽约16点价格(USDT)'];
 const title=one?[fund.code+' 持仓',fund.code+' 日净变化']:['已披露总持仓','当日净变化','近七个可比日净变化','本月累计日变','本月持仓差','年内累计日变','年内持仓差','起始累计日变','起始持仓差',
  ...S().funds.flatMap(f=>[f.region+' '+f.code+' 持仓',f.region+' '+f.code+' 日净变化'])];
 const headers=english?['NY date','Column','Asset','Notes','USDT at 16:00 NY',...(one?[fund.code+' holdings',fund.code+' change']:['Total holdings','Daily change','7 sessions','MTD change','MTD balance difference','YTD change','YTD balance difference','Change since inception','Balance difference since inception',...S().funds.flatMap(f=>[f.code+' holdings',f.code+' daily change'])])]:common.concat(title);
 const keys=one?traded.includes(fund.code)?[fund.code]:[]:asset==='BTC'?['IBIT']:volumeKeys.slice(1);
 const headersStock=stockColumns(keys),seenSessions=new Set();
 const lines=[headers.concat(headersStock),...rows.map(r=>{
  const cells=one?[r.full[id].hold,r.full[id].chg]:[r.total,r.delta,r.seven,r.month,r.monthHold,r.year,r.yearHold,r.since,r.sinceHold,...r.full.flatMap(f=>[f.hold,f.chg])];
  const note=[!r.date?'未标日期':'',r.dup?'同日多列':'',r.covered===false?'部分披露':'',...r.reasons].filter(Boolean).join(' / ');
  const stock=keys.length&&r.date&&!seenSessions.has(r.date)?stockValues(r.date,keys):headersStock.map(()=>null);
  seenSessions.add(r.date);
  return [r.date,r.col,asset,english?[r.dup?'Repeated date':'',r.covered===false?'Partial':'',r.reasons.length?'Review source column':''].filter(Boolean).join(' / '):note,priceAt(asset,r.date),...cells,...stock];
 })];
 return '\ufeff'+lines.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
function deliverFile(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;a.rel='noopener';a.target='_blank';
 document.body.appendChild(a);
 try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)}
}
function saveCSV(rows,id,label){
 if(!rows.length){toast('当前筛选没有记录。');return}
 const dates=rows.map(r=>r.date).filter(Boolean).sort();
 const stem=id<0?'ETF':S().funds[id].code.replace(/[^\w.-]+/g,'-');
 const span=dates.length?dates[0]+'_'+dates.at(-1):'未标日期';
 try{deliverFile(new Blob([csvText(rows,id)],{type:'text/csv;charset=utf-8'}),asset+'_'+stem+'_'+label+'_'+span+'.csv')}
 catch{toast('浏览器无法保存 CSV，请用系统浏览器打开。')}
}
function saveHistoryRows(){
 if(page!==1&&page!==2)return;
 saveCSV(historyItems(page===2),page===2?fundId:-1,'筛选');
}
function pngFile(filename,height,draw,done=()=>{}){
 try{
  const canvas=document.createElement('canvas');
  canvas.width=3200;canvas.height=height*2;
  const c=canvas.getContext('2d');
  c.scale(2,2);draw(c);
  // The image is complete before asynchronous encoding so navigation cannot change it.
  canvas.toBlob(blob=>{
   try{
    if(!blob)throw Error('PNG');
    if(/iP(ad|hone|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){
     const src=URL.createObjectURL(blob);
     modal('长按图片保存','<p class="explain">也可以打开原图后保存。</p><a target="_blank" rel="noopener" href="'+src+'"><img alt="ETF 图表" style="display:block;width:100%" src="'+src+'"></a>');
     $('#modal').addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(src),120000),{once:true});
    }else deliverFile(blob,filename+'.png');
   }catch{toast(tr('暂时无法保存图片，请用系统浏览器重试。','Could not save the image. Try your system browser.'))}
   finally{done()}
  },'image/png');
 }catch{done();toast(tr('浏览器无法绘制高清图片。','Unable to render a high-resolution image.'))}
}
function duoBriefButton(){
 const title=page===4?'按所选区间和范围保存 BTC 与 ETH 净变化对比图':
  tr('截至所选日期，比较近七个披露日的美国 BTC 与 ETH 现货 ETF','Compare US spot BTC and ETH ETFs over the last seven reporting dates');
 return '<button type="button" class="duoSave" data-do="duoPNG" title="'+esc(title)+'" aria-label="'+
   tr('保存 BTC + ETH 双币简报 PNG','Save BTC + ETH comparison PNG')+'"><span class="duoMarks">'+coin('BTC')+coin('ETH')+'</span>'+
   tr('双币简报 PNG','BTC + ETH PNG')+'</button>';
}
// The comparison uses reported daily changes and actual historical closes.
// Both sides must be present on the same date. Never backfill an unmatched date.
function saveDuoBrief(el){
 if(el.disabled||!(page===4&&duo||page===0&&!lens&&current?.date))return;
 const api=window.ETF_DUO_BRIEF;
 if(!api)return toast(tr('请刷新网页后再保存双币简报。','Refresh the page to load the comparison.'));
 const config=page===4?duo:{scope:'us',to:current.date};
 const dates=[...new Set(duoAssets.flatMap(a=>[...db[a].lookup.keys()]))].sort();
 function read(date,scope){
  const pair={date};
  for(const a of duoAssets){
   const list=db[a].lookup.get(date);
   if(list?.length!==1)return null;
   const r=list[0];
   if(r.covered===false)return null;
   const {h,d,funds}=scopeAmounts(a,r,scope);
   const required=duoScopes[scope][a==='BTC'?1:2];
   if(!Number.isFinite(h)||partialNames(funds).length)return null;
   if(required&&(funds.length!==required.length||funds.some(f=>!Number.isFinite(f.hold))))return null;
   const universe=scope==='source'?r.regions:funds.filter(f=>Number.isFinite(f.hold)).map(f=>f.code);
   pair[a]={h,d,price:priceAt(a,date),universe:universe.join('|')};
  }
  return pair;
 }
 const model=api.snapshot({...config,english,dates,scopes:duoScopes,read,flowTotals,sumUnits});
 if(!model)return toast(tr('所选日期缺少可配对的 BTC 和 ETH 数据，请换一个交易日。','Choose a date with matching BTC and ETH records.'));
 el.disabled=true;el.setAttribute('aria-busy','true');
 pngFile(model.filename,api.height,c=>api.draw(c,model),()=>{
  el.disabled=false;el.removeAttribute('aria-busy');
 });
}
function saveBriefPNG(el){
 if(page!==0||lens||!current?.date||el.disabled)return;
 const api=window.ETF_BRIEF;
 if(!api||!window.ETF_DAILY)return toast(tr('简报组件尚未载入，请刷新页面。','Refresh the page to load the PNG exporter.'));
 // Capture the current values now. Encoding is asynchronous and must not reread the dashboard.
 const f=window.ETF_DAILY.facts(asset,S(),current.index,7);
 const issuers=issuerView({f}).selected;
 const impact=window.ETF_IMPACT;
 const selection=issuers&&impact?.selection?.(impact.model(asset,S(),current,issuers.span,f,issuerName));
 const brief=api.snapshot({f,issuers,selection,holdBasis,english,issuerName,scope:english?regionEN(f.scope):f.scope,
  stock:stockSummary([current.date]),price:priceAt(asset,current.date)});
 el.disabled=true;el.setAttribute('aria-busy','true');
 pngFile(brief.filename,api.height,c=>api.draw(c,brief),()=>{
  el.disabled=false;el.removeAttribute('aria-busy');
 });
}
function printSheet(c,height,heading,meta,lead){
 const ink='#122942',muted='#526b81',paper='#ffffff',rule='#dfebf2',blue='#23679b';
 const color=n=>n>0?'#067f65':n<0?'#c23e53':ink;
 const num=(v,sign=false)=>digits(v,2,v&&Math.abs(v)<.01?8:2,sign);
 const box=(x,y,w,h,fill=paper)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const label=(s,x,y,w,pt=20,fill=ink,bold=500,align='left')=>{
  c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';
  c.font=bold+' '+pt+'px "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';
  c.fillText(String(s),x,y,w);
 };
 const tiles=items=>{
  const size=1512/items.length;
  items.forEach(([title,v,signed,sub],i)=>{
   const x=44+i*size;
   box(x,177,size-9,137);
   label(title,x+15,206,size-38,20,muted);
   label(num(v,signed),x+15,249,size-38,31,signed?color(v):ink,700);
   label(sub,x+15,291,size-38,17,muted);
  });
 };
 const finish=note=>{
  c.save();c.globalAlpha=.052;
  label('@PhyrexNi',800,height*.555,1360,220,blue,800,'center');c.restore();
  label(note,45,height-41,1280,18,muted);
  label('@PhyrexNi',1554,height-41,205,24,blue,700,'right');
 };
 box(0,0,1600,height,'#eff4f8');box(0,0,1600,151,ink);
 box(44,32,8,42,asset==='BTC'?'#f8ad40':'#94afff');
 label(heading,72,54,810,38,paper,700);
 label(meta,1555,56,642,23,'#c9dce9',500,'right');
 label(lead,45,112,1508,25,'#e9f6fe',550);
 return {ink,muted,paper,rule,blue,color,num,box,label,tiles,finish};
}
function drawDailyImage(c,note){
 const {f,title}=note,r=f.row,span=issuerView(note).selected;
 const events=focusLines(note);
 const head=asset+' 现货 ETF 看板简图';
 const {ink,muted,rule,blue,color,num,box,label,tiles,finish}=printSheet(c,1220,head,r.date+'  ·  纽约时间  /  '+f.scope+'  /  单位 '+asset,title);
 const basis=holdBasis?'持仓差':'累计日变';
 const group=(code,name)=>[name+' · '+basis,r[periodKey(code)],true,(holdBasis?'累计日变 ':'持仓差 ')+num(holdBasis?r[code]:r[code+'Hold'],true)];
 tiles([[r.covered?'总持仓':'已披露持仓',r.total,false,r.funds.filter(g=>g.hold!=null).length+' 只披露持仓'],
  ['当日净变化',r.delta,true,'原表 '+r.col+' 列'],['七个交易日净变化',f.window.length===7?f.net:null,true,'连续可比披露日'],
  group('month',+r.date.slice(5,7)+' 月'),group('year','年内'),group('since','自起始日')]);
 box(44,335,677,457);
 label('近七个交易日',69,372,300,24,ink,700);
 label('每日净变化',694,372,300,18,muted,500,'right');
 if(f.window.length===7){
  const max=Math.max(...f.window.map(d=>Math.abs(d.delta)));
  box(360,412,1,350,rule);
  f.window.forEach((d,i)=>{
   const y=435+i*50,w=max?Math.abs(d.delta)/max*180:0;
   label(d.date.slice(5),69,y,90,20,muted);
   if(w)box(d.delta<0?360-w:361,y-10,w,20,color(d.delta));
   label(num(d.delta,true),696,y,150,20,color(d.delta),650,'right');
  });
 }else label('没有连续七个可比披露日，暂停比较',80,560,595,22,muted);
 box(44,811,677,333);
 label(span?(span.span===7?'近七日':'当日')+'机构净变化':'披露说明',69,852,380,24,ink,700);
 if(span){
  label('按绝对值排序',694,852,255,18,muted,500,'right');
  span.groups.slice(0,3).forEach((g,i)=>{
   const y=909+48*i;
   label(issuerName(g),69,y,255,21,ink,600);
   label(runLabel(g),340,y,136,18,muted);
   label(num(g.net,true),694,y,200,22,color(g.net),650,'right');
  });
  box(68,1042,627,1,rule);
  label((span.span===7?'近七日 · ':'当日 · ')+offsetLine(span),69,1075,620,21,blue,650);
  label('截至当日的连续方向 · 同地区、同机构产品合并统计',69,1112,620,17,muted);
 }else label(f.warning||'机构数据不可比',69,921,620,20,muted);
 box(740,335,816,809);
 label('产品持仓与净变化',765,372,350,24,ink,700);
 label(events.slice(0,2).join(' · ')||'按原表产品顺序',1532,372,520,19,blue,600,'right');
 box(761,406,773,43,'#edf4f8');
 const fields=(cells,y,header=false)=>{
  const right=[773,1174,1351,1524];
  cells.forEach((v,j)=>label(header||!j?v:num(v,j>1),right[j],y,[215,177,158,161][j],header?18:20,
    header?muted:j>1?color(v):ink,header||!j?600:500,j?'right':'left'));
 };
 fields(['产品','持仓','当日','近七日'],428,true);
 const step=Math.min(41,480/Math.max(r.funds.length,1));
 r.funds.forEach((fund,i)=>{
  const y=454+step*(i+.5);
  if(i%2)box(761,y-step/2,773,step,'#f5f8fb');
  const related=f.window.map(d=>d.full[fund.id]);
  const week=related.length===7&&related.every(p=>Number.isFinite(p?.hold)&&Number.isFinite(p.chg))?sumProp(related,'chg'):null;
  fields([fund.code,fund.hold,fund.hold==null?null:fund.chg,week],y);
 });
 stockStamp({label,box,ink,muted,blue},[r.date]);
 label('Alpaca SIP · 成交股数 × 当日 VWAP。— 表示未披露或不可比。',765,1122,760,17,muted);
 finish(f.warning||'当日和七日按原表日变统计。月内、年内、上市以来按'+basis+'统计，另一口径见小字。');
}
function saveDailyImage(){
 const note=dailyNotes(asset,current)?.one;
 if(note)pngFile(asset+'_现货ETF看板简图_'+current.date+(current.dup?'_'+current.col:''),1220,c=>drawDailyImage(c,note));
}
function drawRangeImage(c,data,id){
 const first=data[0].r,last=data.at(-1).r,stamp=r=>r.date+(r.dup?' '+r.col:'');
 const name=id<0?'全部产品':S().funds[id].code;
 const hs=data.filter(d=>Number.isFinite(d.h)),vs=data.filter(d=>Number.isFinite(d.v));
 const end=hs.at(-1),dH=hs.length>1?diff(end.h,hs[0].h):null;
 const alerts=[data.some(x=>x.r.dup)?'同日多列分别计入':'',id<0&&new Set(data.map(x=>x.r.regions.join())).size>1?'披露地区有变化':'',data.some(x=>x.r.covered===false)?'有部分披露记录':''].filter(Boolean);
 const caption='共 '+data.length+' 条原表记录，持仓有效 '+hs.length+' 条，日变有效 '+vs.length+' 条'+(alerts.length?'  ·  '+alerts.join('  ·  '):'');
 const {ink,muted,rule,blue,color,num,box,label,tiles,finish}=printSheet(c,1080,asset+' 现货 ETF  /  '+name,stamp(first)+' 至 '+stamp(last)+'  ·  '+asset,caption);
 const net=vs.length?sumProp(vs,'v'):null;
 tiles([['区间净变化',net,true,'只合计有日变的记录'],['首末持仓差',dH,true,hs.length>1?stamp(hs[0].r)+' 至 '+stamp(end.r):'有效持仓不足两条'],
 ['增持合计',vs.length?(sumProp(vs.filter(x=>x.v>0),'v')??0):null,true,vs.filter(x=>x.v>0).length+' 条增持记录'],
 ['减持合计',vs.length?(sumProp(vs.filter(x=>x.v<0),'v')??0):null,true,vs.filter(x=>x.v<0).length+' 条减持记录']]);
 const n=data.length,left=221,w=1292,dx=w/n,x=i=>left+dx*(i+.5);
 const dates=Array.from(new Set(Array.from({length:6},(_,i)=>Math.round((n-1)*i/5))));
 function grid(y,title,values){
  box(44,y,1512,326);label(title,69,y+36,760,23,ink,700);
  for(let i=0;i<values.length;i++){
   const py=y+76+i*94;
   box(left,py,w,1,rule);label(num(values[i]),207,py,150,17,muted,500,'right');
  }
  for(const i of dates)label(stamp(data[i].r),Math.min(1475,Math.max(260,x(i))),y+299,159,16,muted,500,'center');
 }
 const vals=hs.map(r=>r.h),max=hs.length?Math.max(...vals):0,min=hs.length?Math.min(...vals):0;
 const lo=max===min?min-1:min,hi=max===min?max+1:max;
 grid(335,'持仓量',hs.length?[hi,(hi+lo)/2,lo]:[]);
 if(!hs.length)label('所选区间没有持仓记录',221,489,900,22,muted);
 else{
  let connected=false;
  c.beginPath();c.lineWidth=3;c.strokeStyle=blue;c.lineJoin='round';
  data.forEach((d,i)=>{
   if(!Number.isFinite(d.h)){connected=false;return}
   const y=411+(hi-d.h)/(hi-lo)*188;
   if(connected)c.lineTo(x(i),y);else c.moveTo(x(i),y);
   if(n<=90||!connected)box(x(i)-3,y-3,6,6,blue);
   connected=true;
  });c.stroke();
  label('末笔 '+stamp(end.r)+'    '+num(end.h),1528,371,670,19,blue,650,'right');
 }
 const amount=Math.max(0,...vs.map(x=>Math.abs(x.v)));
 grid(676,'逐日净变化',!vs.length?[]:amount?[amount,0,-amount]:[null,0,null]);
 const base=846;
 if(!vs.length)label('所选区间没有独立日变记录',221,base,900,22,muted);
 else{
  const bw=Math.max(.55,Math.min(dx*.74,56));
  box(left,base,w,1,'#8396aa');
  data.forEach((d,i)=>{
   if(!Number.isFinite(d.v)){box(x(i)-bw/2,base-2,bw,4,'#b3bfcc');return}
   const h=amount?Math.abs(d.v)/amount*94:0;
   if(h)box(x(i)-bw/2,d.v>0?base-h:base,bw,h,color(d.v));
  });
  label('增持',1392,712,70,19,color(1),600);label('减持',1470,712,70,19,color(-1),600);
 }
 finish('纽约日期  /  按原表记录等距排列，持仓缺失处断开，日变缺失用灰色短线标出。单笔数值可在区间 CSV 中核对。');
}
function saveRangeImage(data,id){
 const code=id<0?'ETF':S().funds[id].code.replace(/[^\w.-]+/g,'-');
 pngFile(asset+'_'+code+'_'+data[0].r.date+'_'+data.at(-1).r.date,1080,c=>drawRangeImage(c,data,id));
}
function analyseRange(){
 const end=current.date||S().end,one=page===2;
 const options=[[-1,asset+' 全部基金'],...S().funds.map((f,i)=>[i,f.code+' · '+short(f)+' · '+f.region])];
 modal('区间统计',`<div class="intervalTools">${opt('intervalFund',options,one?fundId:-1,'统计范围')}<div class="intervalDates"><label>开始日期<input type="date" class="field" id="intervalFrom" value="${openingDate()}" min="${S().start}" max="${S().end}"></label><label>结束日期<input type="date" class="field" id="intervalTo" value="${end}" min="${S().start}" max="${S().end}"></label></div>
 <div class="intervalShort">${[[0,'本月'],[7,'近 7 条'],[30,'近 30 条'],[90,'近 90 条'],[-1,'全部']].map(([n,k])=>`<button data-days="${n}">${k}</button>`).join('')}</div></div>
 <div id="intervalData" aria-live="polite"></div><div class="intervalFoot">${button('rangePNG','保存区间图','','soft')}${button('rangeCSV','导出 CSV','','soft')}${button('rangeLab','自定义分析','explore','soft')}${button('rangeDetail','查看逐日明细','right','primary')}</div>`,'intervalDialog');
 const from=$('#intervalFrom'),to=$('#intervalTo'),which=$('#intervalFund'),detail=$('[data-do="rangeDetail"]');
 const analyse=$('[data-do="rangeLab"]'),picture=$('[data-do="rangePNG"]'),csv=$('[data-do="rangeCSV"]');
 let dataset=[],edges=rangeEdges(null,current),requested=0;
 const refresh=()=>{
  const a=from.value,b=to.value,id=+which.value;
  dataset=[];
  const fail=t=>{$('#intervalData').innerHTML=`<div class="emptyRange">${t}</div>`;picture.disabled=csv.disabled=detail.disabled=analyse.disabled=true};
  if(!a||!b||!from.validity.valid||!to.validity.valid||a>b)return fail('请在已有历史内选择起止日期，结束日不能早于开始日。');
  const list=series().filter(r=>inRange(r,a,b,edges));
  if(!list.length)return fail('这个区间没有带日期的记录。');
  dataset=list.map(r=>({r,h:id<0?(r.covered?r.total:null):r.full[id].hold,v:id<0?r.delta:r.full[id].chg}));
  const hs=dataset.filter(x=>x.h!=null),vs=dataset.filter(x=>x.v!=null),pos=vs.filter(x=>x.v>0),neg=vs.filter(x=>x.v<0);
  if(!vs.length&&!hs.length)return fail('所选基金在这段时间没有披露数据。');
  picture.disabled=csv.disabled=detail.disabled=analyse.disabled=false;
  const up=pos.sort((x,y)=>y.v-x.v)[0],down=neg.sort((x,y)=>x.v-y.v)[0];
  const amt=flowValue(sumProp(vs,'v')),deltaH=diff(hs.at(-1)?.h,hs[0]?.h);
  const extreme=(t,x)=>`<div class="intervalStat"><small>${t}</small>${x?`<button class="dateLink" data-when="${x.r.index}">${flowValue(x.v)}<small>${x.r.date} ${x.r.dup?'· '+x.r.col:''} ${ico('right',13)}</small></button>`:'<b>—</b>'}</div>`;
  const card=(t,v,sub)=>`<div class="intervalStat"><small>${t}</small><b>${v}</b><small>${sub}</small></div>`;
  const cash=flowTotals(vs.map(x=>({d:x.v,price:priceAt(asset,x.r.date)})));
  const notes=['净变化只累计有值的日变，持仓差比较区间内首末两笔可比持仓。'];
  if(id<0&&list.some(r=>r.covered===false))notes.push('持仓差跳过缺少美国持仓的 BTC 记录。');
  if(requested>list.length)notes.push('历史不足 '+requested+' 条，仅统计已有的 '+list.length+' 条。');
  const cut=edgeNote(edges);
  if(cut)notes.push(cut+'。<button type="button" class="linky" id="includeDay">纳入同日全部记录</button>');
  else if(list.some(r=>r.dup))notes.push('同日多条记录分别计入。');
  if(id<0&&asset==='BTC'&&new Set(list.map(r=>r.regions.join(','))).size>1)notes.push('期间披露地区有变化。');
  if(vs.length!==list.length)notes.push('有 '+digits(list.length-vs.length)+' 条没有日变值。');
  $('#intervalData').innerHTML=`<div class="rangeUnit"><span>${digits(list.length)} 条记录 · 日变有效 ${digits(vs.length)} 条</span><span>单位 ${asset}</span></div><div class="rangeGrid">
   ${card('区间净变化',amt,'逐日净变化累计')}${card('首末持仓差',hs.length>1?flowValue(deltaH):'—',hs.length?hs[0].r.date+' 至 '+hs.at(-1).r.date:'无持仓')}
   ${card('增持合计',vs.length?flowValue(sumProp(pos,'v')??0):'—',digits(pos.length)+' 条增持记录')}${card('减持合计',vs.length?flowValue(sumProp(neg,'v')??0):'—',digits(neg.length)+' 条减持记录')}
   ${card('按当日价累计',flowColored(cash.shown.net),'历史估值 · '+digits(cash.n)+' 条') }${card('按最新报价折算',usdValue(cash.units,asset,'column'),'同一批可估值记录') }
   ${extreme('单条最大增持',up)}${extreme('单条最大减持',down)}</div><p class="rangeNotes">${notes.join('')}</p>`;
  if(cut)$('#includeDay').onclick=wholeDates;
  fitValues();$$('[data-when]').forEach(b=>b.onclick=()=>{if(id>=0)fundId=id;clearFilters();moveTo(series()[+b.dataset.when],id>=0?2:0,true)})
 };
 function wholeDates(){edges={};requested=0;refresh()}
 from.onchange=to.onchange=wholeDates;
 which.onchange=refresh;
 $$('[data-days]').forEach(el=>el.onclick=()=>{
  const n=+el.dataset.days,stop=edges.last?.date===to.value?edges.last:lastOn(to.value);
  if(!stop||!to.validity.valid)return refresh();
  const first=n>0?series()[Math.max(0,stop.index-n+1)]:null;
  requested=n>0?n:0;
  edges=rangeEdges(first,stop);
  to.value=stop.date;
  from.value=first?first.date:n===-1?S().start:[stop.date.slice(0,7)+'-01',S().start].sort().at(-1);
  refresh()
 });
 analyse.onclick=()=>{
  refresh();if(analyse.disabled||!dataset.length)return;
  labOpenRange(from.value,to.value,edges,+which.value,dataset.at(-1).r)
 };
 picture.onclick=()=>{refresh();if(!picture.disabled&&dataset.length)saveRangeImage(dataset,+which.value)};
 csv.onclick=()=>{refresh();if(!csv.disabled&&dataset.length)saveCSV(dataset.map(d=>d.r),+which.value,'区间')};
 detail.onclick=()=>{refresh();if(detail.disabled||!dataset.length)return;const id=+which.value;clearFilters();hfrom=from.value;hto=to.value;historyEdges=edges;if(id>=0)fundId=id;moveTo(dataset.at(-1).r,id>=0?2:1,true);$('#historybox')?.scrollIntoView({block:'start'})};refresh()
}
function chartSummary(){
 if(!current.date)return '';
 const rows=series().slice(0,current.index+1).filter(r=>r.date>=openingDate());
 const one=page===2;let values=rows.map(r=>one?r.full[fundId].chg:r.delta).filter(v=>v!=null);
 return `<div class="chartFoot"><span>${rows[0].date} – ${current.date} · 日变合计 ${flowValue(sumUnits(values))}</span><div class="chartActions">${button('saveTrend','保存区间图','','micro soft')}${button('interval','区间统计','calendar','micro plain')}${labBtn('explore','自定义分析'+ico('arrow',14),'','chartGo')}</div></div>`
}


let panels;const num=(n,signed=false,dp=panels?.views[panels.active]?.dp??2)=>digits(n,dp,dp,signed);
const delta=n=>num(n,true,n&&Math.abs(n)<.005?Math.min(10,Math.max(5,panelPref().dp,-Math.floor(Math.log10(Math.abs(n))))):panelPref().dp);
const cl=n=>n>0?'up':n<0?'down':'';
const pct=(n,signed=false)=>n==null||!isFinite(n)?'—':(n&&Math.abs(n)<.005?num(n,signed,Math.min(10,Math.max(4,1-Math.floor(Math.log10(Math.abs(n)))))):num(n,signed,2))+'%';
const iso=dt=>dt.toISOString().slice(0,10);
const dt=s=>new Date(s+'T00:00:00Z');
const add=(s,n)=>iso(new Date(+dt(s)+n*86400000));
const dateCN=s=>s?`${s.slice(0,4)}年${+s.slice(5,7)}月${+s.slice(8)}日`:'未标日期';
const nice=s=>s?s.slice(5).replace('-','/'):'—';
function colNo(c){return [...c].reduce((v,t)=>v*26+t.charCodeAt(0)-64,0)}
function column(n){let s='';while(n>0){n--;s=String.fromCharCode(n%26+65)+s;n=Math.floor(n/26)}return s}
const sum=(vals)=>vals.some(n=>n!=null)?vals.reduce((x,v)=>x+(v??0),0):null;
// Sum public coin quantities at source precision. A cancelling sequence of
// changes must be exactly zero when filtering and ranking funds.
const toUnits=value=>Math.round(value*1e8);
function sumUnits(values){
 let units=0,seen=false;
 for(const value of values)if(Number.isFinite(value)){
  units+=toUnits(value);seen=true
 }
 return seen?units/1e8:null
}
const sumProp=(arr,prop)=>(['chg','delta','v'].includes(prop)?sumUnits:sum)(arr.map(x=>x[prop]));
const duoScopes={
 us:['美国现货 ETF'],source:['原表汇总'],
 blackrock:['贝莱德',['IBIT'],['ETHA','ETHB']],
 fidelity:['富达',['FBTC'],['FETH']],
 grayscale:['灰度',['GBTC','BTC'],['ETHE','ETH']],
 bitwise:['Bitwise',['BITB'],['ETHW']],
 vaneck:['VanEck',['HODL'],['ETHV']],
 invesco:['景顺银河',['BTCO'],['QETH']],
 franklin:['富兰克林',['EZBC'],['EZET']]
};
function scopeAmounts(a,r,scope){
 if(scope==='source')return {h:r.total,d:r.delta,funds:[]};
 const codes=duoScopes[scope][a==='BTC'?1:2];
 const funds=r.full.filter(f=>f.region==='美国'&&(!codes||codes.includes(f.code)));
 const h=sumProp(funds,'hold');
 // A carry-forward formula can leave a zero or write-off beside a blank holding.
 return {h,d:sumProp(funds.filter(f=>Number.isFinite(f.hold)),'chg'),funds}
}
const diff=(a,b)=>a==null||b==null?null:a-b;
const ratio=(n,b)=>n==null||!b?null:n/b*100;
const selected=(a,b)=>String(a)===String(b)?' selected':'';
const opts=(items,val)=>items.map(i=>`<option value="${esc(i[0])}"${selected(i[0],val)}>${esc(i[1])}</option>`).join('');
function opt(id,items,val,name){return `<select id="${id}" class="field" aria-label="${name}">${opts(items,val)}</select>`}
const sign=n=>`<span class="${cl(n)}">${delta(n)}</span>`;
const square=(action,icon,label,disabled=false,extra='')=>`<button data-do="${action}" ${extra} class="square" title="${label}" aria-label="${label}" ${disabled?'disabled':''}>${ico(icon,17)}</button>`;
const button=(act,name,ic='',css='',attr='')=>`<button class="btn ${css}" data-do="${act}" ${attr}>${ic?ico(ic,17):''}${name}</button>`;
const tab=(act,i,title,on)=>`<button data-do="${act}" data-v="${i}" aria-pressed="${on}" class="${on?'on':''}">${title}</button>`;
const monthAt=(date,j=0)=>{let z=dt(date.slice(0,7)+'-01');z.setUTCMonth(z.getUTCMonth()+j);return iso(z).slice(0,7)};
const until=(s,m)=>{let z=dt(s),d=z.getUTCDate();z.setUTCDate(1);z.setUTCMonth(z.getUTCMonth()-m);z.setUTCDate(Math.min(d,new Date(Date.UTC(z.getUTCFullYear(),z.getUTCMonth()+1,0)).getUTCDate()));return iso(z)};
function notices(a,r,prev){
 const arr=[];
 if(!r.date)return ['原表这组持仓与变化没有日期，单独保留，不计入按日期统计的指标。'];
 if(r.grayDiff)arr.push('灰度产品日变合计 '+digits(r.gray,2,8,true)+' '+a+'，原表灰度汇总为 '+digits(r.extra[0],2,8,true)+' '+a+'。机构统计按产品合计，原表总净变化保留。');
 if(r.dup)arr.push('原表同一天有两份数据，按原列顺序分别展示，未改写日期。');
 if(a=='BTC'&&r.date==='2025-09-22')arr.push('从这天起，BTC 持仓只覆盖美国。较上次持仓减少的数量中，有 '+num(Math.abs(r.total-prev.total-r.delta))+' 枚不属于原表净减持。');
 if(r.covered===false)arr.push('美国持仓未披露，合计仅含'+r.regions.join('、')+'。保留原表日变，暂停显示月内、年内、上市以来累计及变化率。');
 if(r.covered&&prev?.covered===false&&r.dailyBase)arr.push('上一条记录缺少美国持仓，当日变化率以 '+r.dailyBase+' 的持仓为基数。');
 if(Math.abs(r.total-sumProp(r.funds,'hold'))>.005)arr.push('原表总持仓与产品明细相差 '+num(Math.abs(r.total-sumProp(r.funds,'hold')))+' 枚。总持仓采用原表汇总，分布按已披露明细之和计算。');
 if(r.delta!=null&&Math.abs(r.delta-sumProp(r.funds,'chg'))>.005&&r.date!=='2025-09-22')arr.push('产品日变与汇总不一致，采用原表汇总。');
 if(prev?.covered&&r.covered&&r.delta!=null&&Math.abs(r.total-prev.total-r.delta)>1&&!arr.length)arr.push('当日净变化与相邻两次总持仓之差相差 '+num(Math.abs(r.total-prev.total-r.delta))+' 枚，保留原表变化列。');
 return arr;
}
function compute(raw){
 const out={};
 for(const a of ['BTC','ETH']){
  const parts=raw[a],days=parts.days.map(d=>({...d})),loose=parts.loose.map(d=>({...d})),all=[...days,...loose], lookup=new Map();
  for(const d of days){if(!lookup.has(d.date))lookup.set(d.date,[]);lookup.get(d.date).push(d)}
  for(const r of days)r.dup=lookup.get(r.date).length>1;
  metrics.enrich(a,days,parts.funds);
  for(const [i,r] of all.entries()){
   r.index=i;r.dup=(lookup.get(r.date)?.length||0)>1;
   r.full=parts.funds.map((f,j)=>{
    const [hold,rawChange]=r.p[j],unconfirmed=hold==null&&rawChange!=null&&rawChange!==0;
    return {...f,id:j,hold,rawChange,unconfirmed,chg:hold==null?null:rawChange}
   });
   r.regions=[...new Set(r.full.filter(x=>x.hold!=null).map(x=>x.region))];
   r.funds=r.full.filter(x=>x.hold!=null||x.rawChange!=null&&(r.regions.includes(x.region)&&x.rawChange===0));
   r.denom=sumProp(r.funds,'hold');
   r.full.forEach(f=>f.share=ratio(f.hold,r.denom));
   r.gray=scopeAmounts(a,r,'grayscale').d;
   r.grayDiff=r.gray!=null&&r.extra[0]!=null&&Math.abs(r.gray-r.extra[0])>1e-7;
   r.reasons=notices(a,r,days[i-1]);
  }
  const sheet=out[a]={days,all,loose,funds:parts.funds,lookup,start:days[0].date,end:days.at(-1).date};
  // Keep the source-column sum for audit only. Rank, sort and export the comparable figure.
  const comparable=window.ETF_DAILY?.sevenCoverage?.(sheet);
  for(const r of days){
   r.rawSeven=r.seven;
   if(!comparable?.[r.index])r.seven=r.sevenPct=null;
  }
 }
 return out
}
let source=window.ETF_BASE,db=compute(source),asset='BTC',page=0,period=3,current=db.BTC.days.at(-1),fundId=2,query='',region='',sort='hold',desc=true,include=false,month='',pageNo=0,hfrom='',hto='',filter='all',fundView=0,historySort='date',historyDesc=true,pending=null;
const S=()=>db[asset],series=()=>S().days,latest=()=>series().at(-1),dateSet=(s)=>S().lookup.get(s)||[],lastOn=(date)=>series().findLast(r=>r.date<=date),size=20;
// Restore the same public view on first load, pasted links, Back and Forward.
// Imported rows, custom labels and private panel settings never enter a URL.
let activeRoute=null,activeHash='',reviewJump=false,historyEdges={},tableLanding=false;
// URLs number pages from 1. The table clamps the index after filtering.
function tableIndex(h,key='p'){
 const n=h.get(key);return /^[1-9]\d{0,4}$/.test(n)?Number(n)-1:0
}
function writeTable(h,index,descending,by='date',filter='all'){
 if(index>0)h.set('p',index+1);
 if(!descending)h.set('order','asc');
 if(by!=='date')h.set('by',by);
 if(filter!=='all')h.set('filter',filter)
}
function setHistoryFilter(value){
 filter=value;
 if(filter==='loose'){hfrom=hto='';historyEdges={}}
}
function readHistoryFilters(h){
 const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d>=S().start&&d<=S().end&&Number.isFinite(+dt(d))&&iso(dt(d))===d;
 if(validDate(h.get('from')))hfrom=h.get('from');
 if(validDate(h.get('to')))hto=h.get('to');
 historyEdges=readEdges(hfrom,hto,h.get('fromCol'),h.get('toCol'));
 const validFilters=['all','inc','dec','flat','checks'];
 if(S().loose.length)validFilters.push('loose');
 if(validFilters.includes(h.get('filter')))setHistoryFilter(h.get('filter'));
 if(['date','total','delta',...(page===1?['seven','month']:[])].includes(h.get('sort')))historySort=h.get('sort');
 historyDesc=h.get('order')!=='asc';
 pageNo=tableIndex(h)
}
function writeHistoryFilters(h){
 if(hfrom)h.set('from',hfrom);
 if(hto)h.set('to',hto);
 if(historyEdges.first)h.set('fromCol',historyEdges.first.col);
 if(historyEdges.last)h.set('toCol',historyEdges.last.col);
 if(filter!=='all')h.set('filter',filter);
 if(historySort!=='date')h.set('sort',historySort);
 if(!historyDesc)h.set('order','asc');
 if(pageNo)h.set('p',pageNo+1)
}
let issuerSpan=1,dateNotice=null,followLatest=false,peerSpan=7,holdBasis=true;
const periodKeys=['month','year','since'];
const periodKey=k=>holdBasis&&periodKeys.includes(k)?k+'Hold':k;
function dateTarget(date,col){
 const records=dateSet(date);
 const exact=S().all.find(r=>r.col===col&&(r.date||'undated')===date);
 if(exact||records.length)return {row:exact||records.at(-1),reason:''};
 if(!date)return {row:latest(),reason:''};
 const valid=/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(+dt(date))&&iso(dt(date))===date;
 if(!valid)return {row:latest(),reason:'链接没有有效的记录日期'};
 return {row:lastOn(date)||series()[0],reason:date+' 没有 '+asset+' 披露记录'};
}
function dateMessage(){
 if(!dateNotice||dateNotice.row!==current||page>2)return '';
 return '<div role="status" class="notice warn dateFallback">'+esc(dateNotice.reason)+'，已显示 '+esc(current.date)+'。'+
    button('cal','选择其他日期','','micro')+'</div>';
}
function initState(){
 const h=new URLSearchParams(location.hash.slice(1));
 const entry=history.state?.etfHash===location.hash?history.state:null;
 activeRoute=null;reviewJump=false;
 clearFilters();query=region='';include=false;labResetTable();
 asset=h.get('asset')==='ETH'?'ETH':'BTC';
 page=['0','1','2','3','4','5'].includes(h.get('page'))?+h.get('page'):0;
 followLatest=page===0&&!h.has('date');
 peerSpan=page===0&&['30','90'].includes(h.get('peers'))?+h.get('peers'):7;
 holdBasis=page>1||h.get('basis')!=='sum';
 const resolved=dateTarget(h.get('date'),h.get('col'));
 current=resolved.row;
 english=page===0&&h.get('lang')==='en'&&!!current.date;
 lens=page===0&&current.date&&['issuer','week','month','volume','study'].includes(h.get('report'))?h.get('report'):'';
 volSpan=['0','30','90'].includes(h.get('volspan'))?+h.get('volspan'):7;
 volMetric=h.get('measure')==='shares'?'shares':'usd';
 issuerKey=Object.hasOwn(brandNames,h.get('issuer'))?h.get('issuer'):'blackrock';
 dateNotice=resolved.reason?resolved:null;
 issuerSpan=page===0&&h.get('issuers')==='7'?7:1;
 const fund=h.get('fund');fundId=/^\d{1,3}$/.test(fund)&&S().funds[+fund]?+fund:2;
 period=['0','1','3','6','12'].includes(h.get('range'))?+h.get('range'):panelPref().period;
 if(page===1||page===2)readHistoryFilters(h);
 if(page===3&&!(entry?.localLab&&labPersonal&&labCfg?.custom&&labCfg.asset===asset))labFromParams(h);
 tableLanding=h.get('view')==='table'&&canShareDetail();
 if(page===4){duoRead(h);current=lastOn(duo.to)||current}
 if(page===5){
  insightRead(h);
  if(entry?.reviewBack)insight.back=entry.reviewBack;
  rvReturnDate=entry?.heatAnchor||null
 }
}
function stateURL(){
 const h=page===5?insightParams():page===4?duoParams():new URLSearchParams({asset,date:current.date||'undated',col:current.col,page,range:period});
 if(page===0){
  if(followLatest&&current===latest()){h.delete('date');h.delete('col');h.set('latest','1')}
  else followLatest=false;
  if(lens)h.set('report',lens);
  if(lens==='issuer')h.set('issuer',issuerKey);
  if(lens==='volume'){
   if(volSpan!==7)h.set('volspan',volSpan);
   if(volMetric==='shares')h.set('measure','shares');
  }
  if(english)h.set('lang','en');
  if(peerSpan!==7)h.set('peers',peerSpan);
 }
 if(page===0||page===1)h.set('basis',holdBasis?'hold':'sum');
 if(page===0 && issuerSpan===7){
  const f=window.ETF_DAILY?.facts(asset,S(),current.index);
  if(window.ETF_DAILY?.issuers(S(),f,7))h.set('issuers','7');
  else issuerSpan=1;
 }
 if(page===2)h.set('fund',fundId);
 if(page===1||page===2)writeHistoryFilters(h);
 if(page===3)labLinkParams(h);
 if(tableLanding&&canShareDetail())h.set('view','table');
 const hash='#'+h.toString(),route=page+'/'+asset+(page===2?'/'+fundId:'');
 const push=activeRoute!==null&&(route!==activeRoute||reviewJump&&hash!==activeHash);
 const entry={etfHash:hash};
 if(page===3&&labCfg?.custom){entry.localLab=true;tableLanding=false}
 if(page===5&&insight.back)entry.reviewBack=insight.back;
 try{
  if(push&&typeof history.pushState==='function'){
   // Save the selected cell on the originating entry before drilling down.
   if(reviewJump&&page===5&&insight.back)history.replaceState({...history.state,heatAnchor:insight.back.anchor},'',activeHash);
   history.pushState(entry,'',hash)
  }else history.replaceState(entry,'',hash)
  if('scrollRestoration' in history)history.scrollRestoration=tableLanding?'manual':'auto'
 }catch{}
 activeRoute=route;activeHash=hash;reviewJump=false
}
let timer;
function toast(t){clearTimeout(timer);const el=$('#toast');el.textContent=t;el.classList.add('on');timer=setTimeout(()=>el.classList.remove('on'),3300)}
function close(){if($('#modal').open)$('#modal').close()}
function modal(title,body,type=''){const m=$('#modal');m.className=type;m.innerHTML=`<div class="body"><div class="between"><h2>${title}</h2>${square('close','cross','关闭')}</div>${body}</div>`;if(!m.open)m.showModal();m.scrollTop=0}
function moveTo(rec,view=page,scroll=false,notice=null,follow=false){if(!rec)return;followLatest=follow&&view===0&&rec===latest();dateNotice=notice;tableLanding=false;current=rec;page=view;query='';region='';pageNo=0;include=false;close();render();if(scroll)window.scrollTo(0,0)}
function changeAsset(k){
 if(k===asset)return;
 const d=current.date;
 asset=k;fundId=2;clearFilters();
 if(page===0&&followLatest){moveTo(latest(),0,false,null,true);return}
 const pick=dateTarget(d);
 moveTo(pick.row,page,false,pick.reason?pick:null);
 if(dateSet(d).length>1)chooseDate(d);
}
function heading(){
 if(page===3)return labHeading();
 const r=current,i=r.index,coinTabs=`<div class="seg">${['BTC','ETH'].map(k=>tab('asset',k,coin(k)+k,k===asset)).join('')}</div>`;
 return `<div class="between titleRow"><div class="row lead"><h1>${['现货 ETF 看板','历史记录','基金追踪'][page]}</h1>${coinTabs}</div>
 <div class="row datebar"><span class="ny">纽约时间</span><div class="ctrl dateBox">${square('prev','left','上一条记录',i===0)}<button class="dateBtn" data-do="cal" aria-label="选择日期，${dateCN(r.date)}">${ico('calendar')}${dateCN(r.date)}${ico('down',15)}</button>${square('next','right','下一条记录',i>=series().length-1)}</div>${button('latest','最新','','soft',r===latest()&&(page!==0||followLatest)?'disabled':'')}</div></div>`
}
function msg(){let r=current, notes=[...r.reasons];if(r.seven==null&&r.rawSeven!=null)notes.push('近七条原表记录不可连续比较，七日指标留空。原列合计可在区间统计核对。');
 if(r.sevenPct!=null&&r.sevenBase!==series()[r.index-7]?.date)notes.push('近七日变化率跳过未披露美国持仓的记录，基数取自 '+r.sevenBase+'。');
 if(!r.index)notes.unshift('这是原表初始持仓日，没有当日净变化。');if(!notes.length)return '';
 return `<div class="notice ${r.index?'warn':''}">${ico('info')}<span>${esc(notes.join(' '))}</span>${r.dup?dateSet(r.date).map(d=>button('record','原表 '+d.col+' 列','',d===r?'micro soft':'micro',`data-v="${d.index}"`)).join(''):''}</div>`}
function spark(values,color,id){
 const a=values.filter(v=>v!=null);if(a.length<2)return '';
 const lo=Math.min(...a),hi=Math.max(...a),pad=(hi-lo)||1;
 const ps=values.map((v,i)=>v==null?null:[(i*110/(values.length-1)+1).toFixed(2),(hi===lo?18:30-(v-lo)/pad*25).toFixed(2)]);
 let segments=[];for(const p of ps){if(!p){segments.push([]);continue}if(!segments.length)segments.push([]);segments.at(-1).push(p)}
 return `<svg class="spark" role="img" aria-label="最近 ${values.length} 条记录的走势" viewBox="0 0 112 36" preserveAspectRatio="none"><defs><linearGradient id="sp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".21"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs>${segments.filter(g=>g.length).map(p=>`<path d="M${p.join(' L')} L${p.at(-1)[0]},35 H${p[0][0]}Z" fill="url(#sp${id})"/><path d="M${p.join(' L')}" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`
}
function breakdown(){
 const list=current.funds.filter(f=>f.hold>0).sort((a,b)=>b.hold-a.hold),d=list.slice(0,5).map(x=>({title:x.code.split('/')[0].trim(),name:short(x),share:x.share,id:x.id}));
 if(list.length>5)d.push({title:'其他',name:'',share:sumProp(list.slice(5),'share'),id:-1});
 let arc=0;return `<section class="panel breakdown"><div class="between panelHead"><h2>持仓分布</h2><span class="small muted">${list.length} 只持仓非零</span></div><div class="donutWrap"><div class="ring"><svg viewBox="0 0 128 128" role="img" aria-label="基金持仓占比">${d.map((x,i)=>{let len=x.share*3.26725636,off=arc;arc+=len;let l=Math.max(.08,len-Math.min(2,len*.1));return `<circle data-arc="${i}" data-do="fund" data-v="${x.id}" cx="64" cy="64" r="52" fill="none" stroke="${palette[i]}" stroke-width="17.5" stroke-dasharray="${l} ${326.725636-l}" stroke-dashoffset="${-off}" transform="rotate(-90 64 64)"/>`}).join('')}</svg><div class="ringC"><span>${esc(d[0]?.title)}</span><b>${pct(d[0]?.share)}</b></div></div><div class="shares">${d.map((x,i)=>`<button data-slice="${i}" data-do="fund" data-v="${x.id}"><span class="key"><i class="dot" style="background:${palette[i]}"></i><span class="sym">${esc(x.title)}</span> <small>${esc(x.name)}</small></span><strong>${pct(x.share)}</strong></button>`).join('')}</div></div></section>`
}


const compact=(n)=>axisNumber(n,Math.abs(n));

// The right scale shares the horizontal grid lines, not the holdings' unit or range.
function marketAxis(data,ticks,top,end){
 const prices=data.map(p=>p.quote).filter(Number.isFinite);
 if(!prices.length||ticks<1)return null;
 const low=Math.min(...prices),high=Math.max(...prices);
 const span=Math.max(high-low,high*.008,.02);
 const minStep=span*1.135/ticks,power=10**Math.floor(Math.log10(minStep));
 const step=power*([1,1.2,1.25,1.5,1.6,1.8,2,2.25,2.5,2.75,3,3.5,4,4.5,5,6,7,7.5,8,9,10].find(k=>power*k>=minStep)??10);
 const snap=step/10;
 const floor=Math.max(0,Math.round(((low+high)/2-step*ticks/2)/snap)*snap);
 const ceiling=floor+step*ticks;
 const labels=Array.from({length:ticks+1},(_,j)=>digits(Math.max(0,Math.round((ceiling-step*j)*100)/100),0,2));
 return {labels,py:q=>top+(ceiling-q)/(ceiling-floor)*(end-top),count:prices.length}
}
function marketPath(data,x,py){
 let path='',marks='';
 data.forEach((p,i)=>{
  if(p.quote==null)return;
  const start=data[i-1]?.quote==null,stop=data[i+1]?.quote==null;
  const cx=x(i).toFixed(2),cy=py(p.quote).toFixed(2);
  path+=(start?'M':'L')+cx+' '+cy;
  if(start&&stop||i===data.length-1)marks+=`<circle class="priceMark" cx="${cx}" cy="${cy}" r="${i===data.length-1?3.9:2.5}"/>`
 });
 return `<path class="priceStroke" d="${path}" stroke-width="${data.length>230?1.45:1.95}"/>`+marks
}
function marketLegend(on,asset,count,length){
 const control=$('#priceCurve');if(!control||!control.setAttribute)return;
 control.setAttribute('aria-pressed',String(on));
 const covered=digits(count)+' / '+digits(length);
 control.title=asset+' 历史价格（右轴，USDT） · Binance 纽约时间 16:00 · '+covered+' 条有价格数据。点击'+(on?'隐藏':'显示')+'价格线。';
 control.querySelector('small').textContent=on&&!count?'暂无':''
}
function plot(){
 const box=$('#graph');if(!box)return;
 const h=box.clientHeight,w=box.clientWidth;if(w<50)return;
 const showPrice=panelPref().priceLine!==false;
 box.onfocus=box.onkeydown=box.onclick=box.onpointermove=box.onpointerleave=box.onblur=null;
 for(const name of ['role','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext'])box.removeAttribute?.(name);
 marketLegend(showPrice,asset,0,0);
 const mobile=w<455,bottom=h-Math.ceil(26*scale()),top=showPrice?Math.ceil(17*scale()+9):16,end=h*.575,barTop=end+20*scale(),zero=(bottom+barTop)/2;
 let all=series(),cut=current.date;if(!cut){box.innerHTML='<div class="fallback">没有日期，无法展示时间走势。</div>';return}
 let left=period?until(cut,period):S().start;
 let data=all.slice(0,current.index+1).filter(x=>x.date>=left).map(d=>{
 const f=page===2?d.full[fundId]:null;
 const q=priceAt(asset,d.date);
 return {rec:d,quote:Number.isFinite(q)&&q>0?q:null,y:f?f.hold:d.total,dy:f?f.chg:d.delta,skip:!f&&d.covered===false}
 });
 let active=data.filter(x=>x.y!=null&&!x.skip);
 if(active.length===0&&data.some(x=>x.skip)){data.forEach(d=>d.skip=false);active=data.filter(x=>x.y!=null)}
 if(!active.length){box.innerHTML='<div class="fallback">这段时间没有已披露的持仓数据。<br>可选择「全部」查看更早记录。</div>';return}
 movingValues(data,all);const vs=active.flatMap(x=>[x.y,...Object.values(x.ma)]);let lo=Math.min(...vs),hi=Math.max(...vs),span=hi-lo||Math.max(hi*.015,1);
 if(lo==hi){lo-=span/2;hi+=span/2}
 const step=span/3.85,pow=Math.pow(10,Math.floor(Math.log10(step))),unit=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>n>=step/pow)*pow;
 let min=Math.floor((lo-span*.045)/unit)*unit,max=Math.ceil((hi+span*.045)/unit)*unit;
 if(max-min>unit*6.1){min=Math.floor(lo/unit)*unit;max=Math.ceil(hi/unit)*unit}
 const n=data.length,mx=Math.max(...data.map(d=>Math.abs(d.dy||0))),cap=mx?Math.ceil(mx/Math.pow(10,Math.floor(Math.log10(mx))))*Math.pow(10,Math.floor(Math.log10(mx))):1;
 const yLabels=Array.from({length:Math.round((max-min)/unit)+1},(_,i)=>axisNumber(max-unit*i,unit));
 const ticks=yLabels.length-1;
 const axis=showPrice?marketAxis(data,ticks,top,end):null;
 marketLegend(showPrice,asset,data.filter(p=>p.quote!=null).length,n);
 const lhs=[...yLabels,compact(-cap),compact(cap)],rhs=axis?.labels||[];
 const fits=(labels,px)=>Math.ceil(Math.max(...labels.map(t=>t.length),0)*px*.598)+13;
 const defaultPx=scale()*(mobile?11.5:12);
 const maxWidth=w*(mobile?.52:.41);
 const chars=Math.max(1,Math.max(...lhs.map(s=>s.length))+Math.max(0,...rhs.map(s=>s.length)));
 const labelPx=Math.min(defaultPx,Math.max(9.2,(maxWidth-26)/(.598*chars)));
 const sp=Math.min(w*.36,fits(lhs,labelPx)),right=w-(axis?Math.min(w*.33,fits(rhs,labelPx)):13),dx=right-sp;
 const x=i=>sp+dx*(n===1?.5:i/(n-1)),y=v=>top+(max-v)/(max-min)*(end-top);
 const t=(u,v,txt,anchor='end',cls='')=>{
  const available=v<h-5?(anchor==='end'?u-1:w-u-1):dx;
  const size=Math.min(labelPx,Math.max(8,available/(String(txt).length*.61)));
  return `<text class="${cls}" x="${u}" y="${v}" text-anchor="${anchor}" style="font-size:${size.toFixed(2)}px">${txt}</text>`
 };
 const line=(a,b,c,d,col='#e8eaf2',dashes='')=>`<line x1="${a}" x2="${c}" y1="${b}" y2="${d}" stroke="${col}" stroke-width="1" stroke-dasharray="${dashes}"/>`;
 let html=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${PURPLE}" stop-opacity=".095"/><stop offset="100%" stop-color="${PURPLE}" stop-opacity=".008"/></linearGradient></defs>`;
 if(axis)html+=t(right+9,Math.ceil(labelPx*.85),'USDT','start','priceAxis');
 for(let i=0;i<=ticks;i++){
  const v=max-unit*i,l=yLabels[i];
  html+=line(sp,y(v),right,y(v),'#e7e9f1','4 4')+t(sp-9,y(v)+4,l);
  if(axis)html+=t(right+9,y(v)+4,axis.labels[i],'start','priceAxis');
 }
 html+=`<text x="${(sp+right)/2}" y="${h*.385}" text-anchor="middle" style="font-weight:700;font-size:${Math.min(115,w*.144)}px;fill:#203b55;opacity:.034;letter-spacing:-2px">@PhyrexNi</text>`;
 let bw=Math.max(.5,Math.min(17,dx/n*.65)),chunks=[],chunk=[];
 data.forEach((a,i)=>{if(a.skip||a.y==null){if(chunk.length)chunks.push(chunk);chunk=[]}else chunk.push([x(i),y(a.y)])});if(chunk.length)chunks.push(chunk);
 for(const c of chunks){
  let path='M'+c.map(([u,v])=>u.toFixed(2)+' '+v.toFixed(2)).join(' L');
  html+=`<path d="${path} V${end} H${c[0][0]} Z" fill="url(#area)"/><path d="${path}" stroke="${PURPLE}" stroke-width="${n>230?1.65:2.25}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(c.length===1)html+=`<circle cx="${c[0][0]}" cy="${c[0][1]}" r="3.5" fill="${PURPLE}"/>`
 }
 html+=maLines(data,x,y,!!axis);
 if(axis)html+=marketPath(data,x,axis.py);
 let last=data.at(-1);if(last.y!=null&&!last.skip)html+=line(sp,y(last.y),right,y(last.y),'#b5c9da','3 5')+`<circle cx="${x(n-1)}" cy="${y(last.y)}" r="7" fill="#dfe9ef"/><circle cx="${x(n-1)}" cy="${y(last.y)}" r="4.6" fill="${PURPLE}" stroke="white" stroke-width="1.6"/>`;
 if(mx){
  html+=line(sp,zero,right,zero,'#d8dce8')+t(sp-10,zero+4,'0')+t(sp-10,barTop+4,compact(cap))+t(sp-10,bottom+3,compact(-cap));
  data.forEach(({dy:v},i)=>{if(!v)return;const ht=Math.max(1,Math.abs(v)/cap*(zero-barTop));html+=`<rect x="${(x(i)-bw/2).toFixed(2)}" y="${(v<0?zero:zero-ht).toFixed(2)}" width="${bw}" height="${ht.toFixed(2)}" rx="${Math.min(1.35,bw/4)}" fill="${v<0?NEG:POS}" opacity=".92"/>`})
 }
 let count=Math.min(n,Math.max(2,Math.floor(dx/((period==0||period===12?108:84)*scale()))+1));
 for(let j=0;j<count;j++){
  let i=count===1?0:Math.round((n-1)*j/(count-1)),d=data[i].rec.date;
  html+=t(x(i),h-3,period==0||period===12?d.slice(0,7).replace('-','/'):nice(d),j===count-1&&count>1?'end':j===0&&count>1?'start':'middle')
 }
 box.innerHTML=html+'<g id="crosshair"></g></svg><div class="tip" hidden></div>';
 let tip=box.querySelector('.tip'),cross=box.querySelector('#crosshair'),at=n-1;
 const getIndex=e=>Math.max(0,Math.min(n-1,Math.round((e.clientX-box.getBoundingClientRect().left-sp)/dx*(n-1))));
 const describe=i=>{
  const r=data[i];
  box.setAttribute?.('aria-valuenow',String(i+1));
  box.setAttribute?.('aria-valuetext',r.rec.date+'，持仓 '+num(r.y)+' '+asset+'，净变化 '+delta(r.dy)+(showPrice?'，'+asset+' 价格 '+(r.quote==null?'暂无':usdText(r.quote)+' USDT'):''))
 };
 box.setAttribute?.('role','slider');box.setAttribute?.('aria-valuemin','1');box.setAttribute?.('aria-valuemax',String(n));describe(at);
 const focus=i=>{at=i;describe(i);const r=data[i],u=x(i);cross.innerHTML=line(u,top-4,u,bottom,'#8598ac','4 3')+
 (axis&&r.quote!=null?`<circle class="priceMark" cx="${u}" cy="${axis.py(r.quote)}" r="4.5"/>`:'')+(r.skip||r.y==null?'':`<circle cx="${u}" cy="${y(r.y)}" r="4.5" stroke="white" stroke-width="2" fill="${PURPLE}"/>`);
 tip.innerHTML=`<b>${r.rec.date} ${r.rec.dup?' · '+r.rec.col:''}</b><div class="between"><span class="muted">持仓</span>${num(r.y)}</div>${showPrice?`<div class="between"><span class="muted">${asset} 当日价格</span><b class="priceTip">${r.quote==null?'—':usdText(r.quote)+' USDT'}</b></div>`:''}<div class="between"><span class="muted">净变化</span>${sign(r.dy)}</div>${r.dy==null?'':`<div class="between tipCash"><span>按最新报价折算</span>${usdValue(r.dy)}</div>`}${Object.entries(r.ma).map(([k,v])=>'<div class="between"><span class="muted">MA'+k+'</span>'+num(v)+'</div>').join('')}${r.skip?'<small style="color:#ffd489">当日仅有部分地区数据</small>':''}`;
 tip.hidden=false;tip.style.top='14px';tip.style.left=Math.max(1,Math.min(w-tip.offsetWidth,u>w*.52?u-tip.offsetWidth-12:u+12))+'px'};
 box.onfocus=()=>focus(at);box.onpointermove=e=>focus(getIndex(e));box.onpointerleave=box.onblur=()=>{tip.hidden=true;cross.innerHTML=''};
 box.onclick=e=>moveTo(data[e.detail===0?at:getIndex(e)].rec);box.onkeydown=e=>{
  const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1};
  if(Object.hasOwn(steps,e.key))focus(Math.max(0,Math.min(n-1,at+steps[e.key])));
  else if(e.key==='Home'||e.key==='End')focus(e.key==='End'?n-1:0);
  else if(e.key==='Enter'||e.key===' ')moveTo(data[at].rec);
  else if(e.key==='Escape'){tip.hidden=true;cross.innerHTML=''}
  else return;
  e.preventDefault()
 }
}
function logo(f){
 const row=f.code;
 let b='#4f628b',str=short(f).slice(0,1);
 if(['IBIT','ETHA','ETHB'].includes(row)){b='#131313';str='B'}
 else if(['FBTC','FETH'].includes(row)){b='#179052';str='<svg width="21" height="21" viewBox="0 0 24 24"><path fill="white" d="M2 18 12 4l10 14-10-8zM6 19l6-6 6 6z"/></svg>'}
 else if(['GBTC','BTC','ETH','ETHE'].includes(row)){b='#34394c';str='G'}
 else if(row.startsWith('BIT')||row==='ETHW'){b='#1863e4';str='b'}
 else if(row==='ARKB'){b='#7765bc';str='A'}
 else if(f.region==='香港'){b='#d64b4b';str=esc(str)}
 else str=esc(str);
 return `<span class="logo" style="background:${b}">${str}</span>`
}
function nameCell(f){return `<div class="product" title="${esc(f.name)} · ${esc(f.code)}">${logo(f)}<div><b class="code">${esc(f.code.split('/')[0].trim())}</b><span class="cname">${esc(short(f))}</span></div></div>`}
const countKey='phyrex-etf-count-floor';
let countFloor=.01;
try{if(localStorage.getItem(countKey)==='0')countFloor=0}catch{}
function distribution(r){
 const totals=[0,0,0];
 for(const f of r.funds){
  if(!Number.isFinite(f.hold))continue;
  const dir=metrics.direction(f.chg,countFloor);
  if(dir!==null)totals[dir>0?0:dir<0?1:2]++
 }
 return totals
}
function countButton(){
 return `<button type="button" class="countMode" data-count-mode aria-pressed="${!!countFloor}" title="仅调整增减持基金只数，明细与累计金额不变。点击切换">${countFloor?'绝对值 &lt; 0.01 枚计平':'仅 0 计平'} ${ico('settings',13)}</button>`
}
document.addEventListener('click',e=>{
 if(!e.target.closest?.('[data-count-mode]'))return;
 countFloor=countFloor?0:.01;
 try{localStorage.setItem(countKey,String(countFloor))}catch{}
 render();$('[data-count-mode]')?.focus({preventScroll:true});
 toast(countFloor?'变化量的绝对值小于 0.01 枚计为持平，明细数值保留。':'只将零变化计为持平，明细数值保留。')
});
function missingDisclosure(r){return r.funds.filter(p=>p.hold==null||p.chg==null).length}
function countLine(r){const dist=distribution(r),missing=missingDisclosure(r);return r.delta==null?'':`<div class="row counts">${dist.map((n,i)=>`<span class="key"><i class="dot" style="background:${[POS,NEG,'#a3a9bc'][i]}"></i>${['增持','减持','持平'][i]} ${n}</span>`).join('')}${missing?'<span class="key">未披露 '+missing+'</span>':''}</div>`}
const sortTitle=(key,name,hist=false)=>{let active=key===(hist?historySort:sort);return `<button data-do="${hist?'hsort':'sort'}" data-v="${key}" class="${active?'on':''}">${name}${ico(active?((hist?historyDesc:desc)?'down':'up'):'sort',14)}</button>`}
function sortBy(a,b,key,reversed){
 let l=a[key],r=b[key];if(l==null||r==null)return (l==null)-(r==null);
 return (reversed?-1:1)*(l>r?1:l<r?-1:0);
}
function fundTable(){
 const r=current,regs=[...new Set((include?r.full:r.funds).map(f=>f.region))];
 return `<section class="panel cardTable" id="fundpanel"><div class="between tabletop"><div class="row mayWrap"><h2>基金持仓明细</h2>${countLine(r)}${r.delta==null?'':countButton()}</div>
 <div class="filters">${regs.length>1?opt('region',[['','全部地区'],...regs.map(k=>[k,k])],region,'地区'):''}<label class="ctrl search">${ico('search',17)}<input type="search" placeholder="搜索基金或代码" aria-label="搜索基金或代码" id="search" value="${esc(query)}"></label>${button("fieldEditor","列设置","gridcols","micro")}</div></div><div class="scroller" id="fundrows">${tableContent()}</div><div class="between tablebottom"><span id="numFunds">共 ${fundList().length} 只基金 · 点击查看走势</span>${r.funds.length!==r.full.length?button('include',include?'仅看当日有数据的基金':'显示全部历史产品（'+r.full.length+'）','','plain micro'):''}</div></section>`
}
function lower(){
 const r=current,basis=holdBasis?'持仓差':'累计日变',facts=[['本周净变化',r.week],['年内'+basis,r[periodKey('year')]],['上市以来'+basis,r[periodKey('since')]],['当日增持合计',sum(r.funds.filter(x=>x.chg>0).map(x=>x.chg))??(r.delta!=null?0:null)],['当日减持合计',sum(r.funds.filter(x=>x.chg<0).map(x=>x.chg))??(r.delta!=null?0:null)]];
 const names=asset==='BTC'?['灰度持仓变化','其他持仓变化']:['灰度持仓变化','美国持仓变化','美国持仓变化（除灰度）','其他持仓变化','美国除灰度外增比'];
 const item=(t,v,p=false)=>`<div class="detailRow"><span class="muted">${esc(t)}</span><b class="${cl(v)}">${p?pct(v==null?null:v*100,true):delta(v)}${p?'':usdValue(v)}</b></div>`;
 return `<div class="lower"><section class="panel"><h2>持仓变化 <small>（${asset}）</small></h2>${facts.map(v=>item(...v)).join('')}</section>
 <section class="panel"><h2>地区与机构 <small>（${asset}）</small></h2>${r.regions.map(n=>{const f=r.funds.filter(x=>x.region===n);return `<div class="detailRow"><span class="muted">${esc(n)} · ${f.length} 只</span><span>${num(sumProp(f,'hold'))}　${flowValue(sumProp(f,'chg'))}</span></div>`}).join('')}${r.gray==null?'':item('灰度持仓变化',r.gray)}${r.grayDiff||r.gray==null&&r.extra[0]!=null?item('灰度原表汇总（供核对）',r.extra[0]):''}${r.extra.map((v,j)=>j===0||v==null||names[j]==='美国持仓变化'?'':item(names[j],v,j===4)).join('')}</section></div>`
}
function fundPage(){
 const f=current.full[fundId],days=series().filter(x=>x.p[fundId][0]!=null),has=days.length>0;
 const detail=[['当日持仓',num(f.hold)+' '+asset],['当日净变化',flowValue(f.chg)],['持仓占比',pct(f.share)],['首笔非零持仓',days.find(x=>x.p[fundId][0]!==0)?.date??'—'],['最近披露',days.at(-1)?.date??'—'],['原表费率',f.fee==null?'—':pct(f.fee*100)]];
 return msg()+`<section class="panel single"><div class="between fundpicker"><div class="row">${nameCell(f)}<span class="muted small">${esc(f.region)}</span></div>${opt('picker',S().funds.map((x,i)=>[i,x.code+' · '+short(x)+' · '+x.region]),fundId,'选择基金')}</div></section>
 ${f.hold==null&&has?`<div class="notice">当天未披露这只基金的持仓量。${button('gotoFund','查看最近披露日 '+days.at(-1).date,'calendar','micro',`data-v="${days.at(-1).index}"`)}</div>`:''}
 <div class="grid">${chartBox('基金持仓走势')}<section class="panel"><h2>基金概况</h2><p class="muted small plainInfo">${esc(f.name)} · ${esc(f.code)}</p>${detail.map(([k,v])=>`<div class="detailRow"><span class="muted">${k}</span><b>${v}</b></div>`).join('')}<div class="plainInfo">${button('overview','返回当日总览','home','soft micro')}</div></section></div>${historyTable(true)}`
}


function historyItems(one){
 const value=(r,k)=>one?r.full[fundId][k==='total'?'hold':'chg']:r[k];
 const list=S().all.filter(r=>{
  let v=value(r,'delta'),h=value(r,'total');
  if(one&&h==null&&v==null)return false;
  if(!inRange(r,hfrom,hto,historyEdges))return false;
  return filter==='all'||filter==='inc'&&v>0||filter==='dec'&&v<0||filter==='checks'&&r.reasons.length||filter==='flat'&&v===0||filter==='loose'&&!r.date
 });
 const key=one&&!['date','total','delta'].includes(historySort)?'date':periodKey(historySort);
 return list.sort((a,b)=>{if(one&&key!='date')return sortBy({v:value(a,key)},{v:value(b,key)},'v',historyDesc);return sortBy(a,b,key,historyDesc)||((historyDesc?-1:1)*(a.index-b.index))});
}
function pager(total,p,cap=size,tag='p'){
 const pages=Math.max(1,Math.ceil(total/cap));
 return `<div class="row paging">${square(tag+'Prev','left','上一页',p<=0)}${opt(tag+'Select',Array.from({length:pages},(_,i)=>[i,`${i+1} / ${pages}`]),p,'选择页码')}${square(tag+'Next','right','下一页',p>=pages-1)}</div>`
}
function historyTable(one=false){
 const rows=historyItems(one);
 pageNo=Math.min(Math.max(0,pageNo),Math.max(0,Math.ceil(rows.length/size)-1));
 const a=rows.slice(pageNo*size,(pageNo+1)*size),h=(k,n)=>sortTitle(k,n,true);
 return `<section class="panel cardTable" id="historybox"><div class="tabletop"><div class="between"><h2>${one?'基金历史':'每日持仓'} <small>· ${rows.length.toLocaleString('en-US')} 条</small></h2>${one?'':countButton()}</div>
 <div class="histFilters"><label for="hfrom">日期范围</label><input aria-label="开始日期" type="date" class="field" id="hfrom" min="${S().start}" max="${S().end}" value="${hfrom}"><span class="muted">至</span><input type="date" class="field" aria-label="结束日期" id="hto" min="${S().start}" max="${S().end}" value="${hto}">
 ${opt('filter',[['all','全部记录'],['inc','净增持'],['dec','净减持'],['flat','零变化'],['checks','需留意的记录'],...(S().loose.length?[['loose','未标日期']]:[])],filter,'记录类型')}${button('resetFilters','重置','','plain micro')}${button('rowsCSV','导出筛选 CSV','','soft micro',rows.length?'':'disabled')}${button('interval','区间图表','','plain micro')}${detailButton()}</div>
 ${filter==='loose'?'<div class="plainInfo small">未标日期的记录不计入区间统计。选择日期后恢复显示全部类型。</div>':''}
 ${edgeNote(historyEdges)?'<div class="plainInfo small">'+esc(edgeNote(historyEdges))+'。<button type="button" class="linky" data-do="wholeDates">纳入同日全部记录</button></div>':''}
 ${hfrom&&hto&&hfrom>hto?'<div class="invalid plainInfo small">开始日期不能晚于结束日期。</div>':''}
 </div>${one?'':basisControls()}<div class="scroller"><table><thead><tr><th>${h('date','纽约日期')}</th><th>${h('total','持仓量 ('+asset+')')}</th><th>${h('delta','净变化')}</th><th>当日价格 (USDT)</th><th>当日估值 (USD)</th>${one?'<th>持仓占比</th>':`<th>${h('seven','七日净变化')}</th><th>${h('month',holdBasis?'月内持仓差':'月内累计日变')}</th><th>增 / 减 / 平 / 未披露</th>`}<th>原列</th><th>查看</th></tr></thead><tbody>
 ${a.map(r=>{const f=r.full[fundId],c=r===current;return `<tr class="${c?'picked':''}" data-do="${one?'gotoFund':'record'}" data-v="${r.index}" tabindex="0"><td class="histDates">${r.date||'未标日期'}${r.dup?'<span class="flag amber">'+r.col+'</span>':r.index===0?'<span class="flag">初始</span>':r.reasons.length?'<span class="flag amber">注</span>':''}</td><td>${num(one?f.hold:r.total)}</td><td>${flowValue(one?f.chg:r.delta)}</td><td>${usdText(priceAt(asset,r.date))}</td><td>${flowColored(dayShown(one?f.chg:r.delta,priceAt(asset,r.date)))}</td>${one?' <td>'+pct(f.share)+'</td>':`<td>${flowValue(r.seven)}</td><td>${flowValue(r[periodKey('month')])}</td><td>${r.delta==null?'—':[...distribution(r),missingDisclosure(r)].join(' / ')}</td>`}<td class="muted">${r.col}</td><td><button class="linky" data-do="record" data-v="${r.index}">当日明细</button></td></tr>`}).join('')||'<tr><td colspan="${one?8:10}"><div class="fallback">所选范围内没有记录。<br>未披露的日期不会自动补值。</div></td></tr>'}
 </tbody></table></div><div class="between tablebottom"><span>${S().start} 至 ${S().end} · ${one?'按基金原始列展示':'按原始记录逐条展示'} · 小字按最新报价折算</span>${pager(rows.length,pageNo)}</div></section>`
}
function calView(start=false){
 if(start)month=(current.date||S().end).slice(0,7);
 const s=S(),first=month+'-01',d=dt(first),lead=(d.getUTCDay()+6)%7,daysN=dt(add(monthAt(first,1)+'-01',-1)).getUTCDate(),yy=+month.slice(0,4),mm=+month.slice(5),months=Array.from({length:12},(_,i)=>[i+1,i+1+'月']).filter(([m])=>!(yy===+s.start.slice(0,4)&&m<+s.start.slice(5,7)||yy===+s.end.slice(0,4)&&m>+s.end.slice(5,7)));
 modal('选择纽约日期',`<div class="between">${square('calprev','left','上个月',month<=s.start.slice(0,7))}<div class="calLabel">${opt('yy',Array.from({length:+s.end.slice(0,4)-+s.start.slice(0,4)+1},(_,i)=>[+s.start.slice(0,4)+i,(+s.start.slice(0,4)+i)+'年']),yy,'年份')}${opt('mm',months,mm,'月份')}</div>${square('calnext','right','下个月',month>=s.end.slice(0,7))}</div>
 <div class="calGrid">${[...'一二三四五六日'].map(x=>'<span>'+x+'</span>').join('')}${'<span></span>'.repeat(lead)}${Array.from({length:daysN},(_,j)=>{let day=add(first,j),rows=dateSet(day);return `<button data-do="date" data-v="${day}" class="${day===current.date?'picked':''} ${!rows.length?'none':rows.length>1?'odd':''}" ${!rows.length?'disabled':''} title="${day} ${rows.length?rows.length+' 条记录':'原表无持仓记录'}">${j+1}</button>`}).join('')}</div><div class="between calFooter"><input type="date" aria-label="直接输入日期" id="exact" class="field" value="${current.date||''}" min="${s.start}" max="${s.end}"><button class="linky" data-do="first">最早记录</button><button class="linky" data-do="latest">最新</button></div><p class="small muted plainInfo" id="calhint">灰色日期无持仓记录。${asset==='BTC'?'橙点表示同日有两份数据。':''}</p>`,'cal')
}
function chooseDate(d){if(!d)return;const records=dateSet(d);
 if(!records.length){let hint=$('#calhint');if(hint)hint.textContent=`${d} 没有持仓记录，请选其他日期。`;return}
 if(records.length>1){modal('同一日期有多条记录',`<p class="explain">${d} 在原表出现多次，按列分别保留。</p>${records.map(r=>option('byIndex','table','原表 '+r.col+' 列',num(r.total)+' '+asset+' · 净变化 '+delta(r.delta),r.index)).join('')}`);return}
 pickDate(records[0]);
}
function pickDate(r){if(!r)return;followLatest=false;dateNotice=null;current=r;region='';query='';include=false;close();if(page===1)page=0;render()}
function jumps(i){if(0<=i&&i<series().length)pickDate(series()[i])}
function option(a,icon,title,desc,val=''){return `<button class="option" data-do="${a}" data-v="${val}"><span class="stamp">${ico(icon,21)}</span><span><b>${esc(title)}</b><small>${esc(desc)}</small></span></button>`}
function help(){
 const a=db.BTC,e=db.ETH;
 modal('数据说明',`<div class="copy"><p>数据由 @PhyrexNi 整理。公开版收录 BTC 和 ETH 现货 ETF 历史数据，不含个人工作簿。日期按纽约时间，单位是币的枚数。</p>
 <div class="box" style="margin:0 0 14px">${['BTC','ETH'].map(k=>`<div style="margin-bottom:7px"><b>${k} · ${digits(db[k].days.length)} 条</b>　<span class="muted small">${db[k].funds.length} 只历史产品</span><div class="small muted" style="margin-top:4px">${db[k].start} 至 ${db[k].end}，共 ${digits(db[k].lookup.size)} 个日期</div></div>`).join('')}</div>
 <h3>历史覆盖范围</h3><p>BTC 早期包括美国、全球、香港、加拿大及德国的产品，自 2025 年 9 月 22 日起只披露美国的持仓。ETH 包括美国和香港。不同日期的覆盖范围可能变化，不能把总持仓的每次变化都视作买卖。</p>
 <h3>自定义分析</h3><p>选择多只基金合并计算，或从 Excel 粘贴数据。移动平均与滚动合计使用连续完整的记录、周或月。图上点选某一期可定位到明细。基金方案保存到当前浏览器，导入的自定义序列不保存、不上传。</p><h3>字号与数字显示</h3><p>点顶部的 Aa 分别调节页面字号和数字字号，设置只在本浏览器生效。数量按千分位显示。日历格内的数量取整，悬停或选中可查看精确值。</p><h3>自定义面板</h3><p>使用「自定义面板」挑选组件和指标，拖动或用箭头排列，选择宽度后保存。点击「+」以当前面板为基础新建方案。已保存的布局仅保留在当前浏览器。日期和币种在各布局间沿用，手动切换图表区间会保存至当前布局。</p><h3>统计方法</h3><p>总持仓和当日变化取原表汇总。七日只统计连续可比披露日。缺报、重复日期、未标日期或地区切换导致不可比时留空。未披露持仓的产品不计作持平。区间统计按原列顺序取最近 7、30 或 90 条。手动修改日期时纳入同日全部记录。本周从周一算起。总览与原版日报默认用当日持仓减去上月末、上年末或初始持仓。总览可切换为累计日变，初始持仓不计入日变。披露范围调整也会影响持仓差。数据不足时显示「—」。</p>
 <p>变化率用净变化除以区间开始前最后一条可比持仓。首月、首年和上市以来使用初始持仓。BTC 未披露美国持仓的日期保留原表日变，但不作为可比基数。</p>
 <p>初始日只列持仓。默认将变化量绝对值小于 0.01 枚的基金计为持平，可切换为仅零值计持平。此设置只影响基金只数，不改动明细或合计。未披露的变化不计数。部分基金的变化为零、持仓为空，因此变化统计的基金数可能多于持仓披露数。无持仓披露且变化非零的原列仅供查看，不计入单只基金的增减。占比按当日已披露基金持仓之和计算。总览中小图为最近 25 条记录，主图可点选日期，图表区间截至所选日。美国未披露的几天仅保留局部持仓，趋势线留空。MA7、MA20 分别取最近 7、20 条完整持仓的平均值。日历、月报和单只基金月内净变化按原表日变累计。排行仅列净变化非零的基金，按绝对值排列。近七日要求连续可比，近 30 条按原列顺序累加，缺少日变的基金不参与排名。</p>
 ${rvMethod()}${flowMethod()}${marketExplanation()}<h3>原表核对</h3><p>同一日期有多条记录时，按原表列顺序显示。没有表头的记录单列，不推算日期、不纳入按日累计。</p>${a.lookup.get('2025-04-02')?.length>1?option('duplicate','calendar','BTC · 2025-04-02','查看同日两条不同记录'):''}${a.loose.map((r,i)=>option('loose','table','BTC · 未标日期的 '+r.col+' 列','持仓 '+num(r.total)+' BTC',i)).join('')}
 ${option('checks','info','查看需留意的记录','同日多列、统计范围变化及较大差异')}<p style="margin-top:12px">公开数据按已披露的统计日期展示。自选和布局只保存在当前浏览器，分享链接不会包含个人设置。</p></div>`)
}
function render(){
 if(page!==0||!current.date){english=false;lens=''}
 theme();
 const lastOffset=rememberScroll();
 $('#nav').innerHTML=[0,4,5,1,2,3].map(i=>`<button data-do="page" data-v="${i}" class="${page===i?'active':''}" ${page===i?'aria-current="page"':''}><span class="wideNav">${navs[i]}</span><span class="miniNav">${['总览','历史','基金','自定义','双币对比','资金分析'][i]}</span></button>`).join('');
 $('#actions').innerHTML=`<button data-do="font" class="plain fontTrigger" title="字体大小" aria-label="字体大小"><b>Aa</b><span class="desk">字号</span></button><button data-do="help" aria-label="数据说明" class="plain" title="数据说明">${ico('book',18)}<span class="desk">数据说明</span></button><button data-do="share" class="plain" title="复制当前视图链接" aria-label="复制当前视图链接">${ico('copy',18)}<span class="desk">分享</span></button>${wallButton()}`;
 if(english){
  $('#nav').innerHTML='<button data-do="language">中文全站</button>';
  $('#actions').innerHTML='<button data-do="share" class="plain">Copy link</button>';
 }
 $('#duoChart')?._pairDispose?.();
 const reading=page===0&&(english||lens);
 $('#main').innerHTML=reading?compactHeader()+toolRow()+receiptPanel()+(dateNotice?'<p class="reportWarning">'+esc(tr(dateNotice.reason+'，当前显示 ','Selected date unavailable. Showing ')+current.date)+'</p>':'')+(lens==='volume'?volumePage():lens==='study'?studyPage():lens==='issuer'?issuerPage():lens?calendarReport():englishDaily()):page===5?insightPage():page===4?duoPage():heading()+dateMessage()+quoteStrip()+(page===3?labPage():page===0?toolRow()+receiptPanel()+overview():page===1?historyTable():fundPage());
 if(reading)$('#readerDate').onchange=e=>{const d=e.target.value;if(d){if(dateSet(d).length>1){chooseDate(d);return}const pick=dateTarget(d);moveTo(pick.row,0,false,pick.reason?pick:null)}};
 $('#foot').innerHTML=`<div>数据整理与维护 <a href="https://x.com/PhyrexNi" target="_blank" rel="noopener noreferrer">@PhyrexNi</a></div><div class="row"><span>数据截至 ${S().end} · 纽约时间</span><button class="sourceBtn" data-do="help">${ico('info',15)}数据说明</button></div>`;$('#foot').className='wrap between';
 document.title=page===5?asset+' 资金分析 · '+insight.to+' | Phyrex 现货 ETF 数据库':page===4?`BTC 与 ETH 对比 · ${duo.to} | Phyrex 现货 ETF 数据库`:`${asset} · ${current.date||current.col} | Phyrex 现货 ETF 数据库`;
 if(english){document.title=asset+' Spot ETF · '+current.date+' | Phyrex';$('#foot').innerHTML='@PhyrexNi · New York dates · '+S().end}
 if(!reading){plot();bindRing();afterRender(lastOffset);viewMount()}
 stateURL()
}
function bindRing(){
 const groups=$$('.shares button'),arcs=$$('[data-arc]');if(!groups.length)return;
 const focus=i=>{const btn=groups[i];$('.ringC span').textContent=btn.querySelector('.sym').textContent;$('.ringC b').textContent=btn.querySelector('strong').textContent;arcs.forEach((n,j)=>n.style.opacity=j===i?'1':'.55')};
 [...groups,...arcs].forEach((el,i)=>{el.onpointerenter=el.onfocus=()=>focus(i%groups.length);el.onpointerleave=el.onblur=()=>{focus(0);arcs.forEach(n=>n.style.opacity='1')}})
}



function clearFilters(){historyEdges={};hfrom=hto='';filter='all';pageNo=0;historySort='date';historyDesc=true}
function changePage(n){pageNo=n;render();$('#historybox')?.scrollIntoView({block:'start'})}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||el.disabled)return;
 const action=el.dataset.do,v=el.dataset.v,i=+v;
 switch(action){
  default:panelEvents(action,v,i);break;
  case 'issuerAll':issuerList();break;
  case 'issuerSpan':issuerChange(el,i);break;
  case 'copyDigest':copyDaily(false,true);break;
  case 'copyBrief':case 'copyBriefs':copyDaily(action==='copyBriefs');break;
  case 'nextFlow':updateTrial(el,v);break;
  case 'rankDays':changeRank(el,i);break;
  case 'benchRange':case 'benchPick':case 'benchApply':benchAction(el,action,v);break;
  case 'periodFilter':filterPeriod(el,v);break;
  case 'home':e.preventDefault();lens='';moveTo(latest(),0,true,null,true);break;
  case 'reader':openView(v);break;
  case 'volSpan':if([0,7,30,90].includes(i)){volSpan=i;render()}break;
  case 'volMetric':if(['usd','shares'].includes(v)){volMetric=v;render()}break;
  case 'stockCSV':saveStockCSV();break;
  case 'firm':openView('issuer',v);break;
  case 'language':if(!current.date){toast('请先选定日期。');break}english=!english;render();break;
  case 'appearance':night=!night;try{localStorage.setItem('etf.night',night?'1':'0')}catch{}theme();render();break;
  case 'verifyNow':verifyRelease();break;
  case 'reloadSite':location.reload();break;
  case 'setSpan':if([7,30,90].includes(i)){peerSpan=i;render()}break;
  case 'openChart':toggleGraph(el);break;
  case 'saveTrend':{
   const id=page===2?fundId:-1;
   const data=series().slice(0,current.index+1).filter(r=>r.date>=openingDate()).map(r=>({r,h:id<0?(r.covered?r.total:null):r.full[id].hold,v:id<0?r.delta:r.full[id].chg}));
   if(data.length)saveRangeImage(data,id);break
  }
  case 'periodImage':savePeriodImage();break;
  case 'periodCopy':copyPeriodText();break;
  case 'periodCSV':saveCSV(periodReport().rows,-1,lens);break;
  case 'firmPNG':saveIssuerImage();break;
  case 'firmCSV':saveIssuerCSV();break;
  case 'enCSV':saveCSV(series().slice(0,current.index+1),-1,'history');break;
  case 'page':
  if(i===0&&page===0&&lens){openView('');break}
  if(i===5&&page!==5){
   const config=page===4?{scope:duo.scope,from:duo.from,to:duo.to}:insight&&current.date===lastOn(insight.to)?.date?insightParams():{};
   insightRead(new URLSearchParams(config))
  }
  if(i===4&&page===5){
   const base=duoSeries(insight.scope)[0]?.date;
   if(insight.to>=base)duoRead(new URLSearchParams({scope:insight.scope,from:insight.from<base?base:insight.from,to:insight.to}));
   else{duoRead(new URLSearchParams({scope:insight.scope,to:S().end}));toast('所选时段早于共同持仓起始日，已显示最新对比。')}
   current=lastOn(duo.to)||current
  }else if(i===4&&page!==4){
   if(!duo||duoData?.last?.date!==current.date&&duo.to!==current.date){
     const cfg=new URLSearchParams();if(duo)cfg.set('scope',duo.scope);
     duoRead(cfg)
   }
   current=lastOn(duo.to)||current
  }
  if(i===3&&page!==3&&!(labCfg?.custom&&labCfg.asset===asset)){
   const scoped=(page===1||page===2)&&hfrom&&hto&&hfrom<=hto&&filter==='all';
   if(scoped){labOpenRange(hfrom,hto,historyEdges,page===2?fundId:-1,historyEdges.last||lastOn(hto));break}
   if(page===0||page===2){labOpenChart();break}
   labCfg=labDefaults();labResetTable()
  }
  clearFilters();moveTo(current,i,true);break;
  case 'font':sizePicker();break;
  case 'interval':analyseRange();break;
  case 'share':shareRecord();break;
  case 'shareDetail':shareDetail();break;
  case 'help':if(page===5)insightMore();else if(page===4)duoAbout();else help();break;
  case 'close':close();pending=null;break;
  case 'asset':changeAsset(v);break;
  case 'cal':calView(true);break;
  case 'prev':case 'next':jumps(current.index+(action==='prev'?-1:1));break;
  case 'first':pickDate(series()[0]);break;
  case 'latest':if(page===0)moveTo(latest(),0,false,null,true);else pickDate(latest());break;
  case 'pinDay':pickDate(current);break;
  case 'dayBasis':holdBasis=v==='hold';render();break;
  case 'peerSpan':if([7,30,90].includes(i)){peerSpan=i;stateURL();const box=el.closest('.peerCompare');box.outerHTML=peerPanel(true);$('.peerCompare [aria-pressed="true"]')?.focus?.({preventScroll:true})}break;
  case 'reportPNG':saveDailyImage();break;
  case 'briefPNG':saveBriefPNG(el);break;
  case 'duoPNG':saveDuoBrief(el);break;
  case 'previewReport':case 'viewArchive':window.ETF_ARCHIVE?.open(asset,current.date,modal,action==='previewReport');break;
  case 'copyFull':copyDaily(false,false,true);break;
  case 'rowsCSV':saveHistoryRows();break;
  case 'calprev':case 'calnext':month=monthAt(month+'-01',action==='calprev'?-1:1);calView();break;
  case 'date':chooseDate(v);break;
  case 'byIndex':pickDate(S().all[i]);break;
  case 'record':moveTo(S().all[i],0,true);break;
  case 'overview':moveTo(current,0,true);break;
  case 'gotoFund':{let p=pageNo;moveTo(S().all[i],2,true);if(p){pageNo=p;render()}break}
  case 'fund':if(i<0){if(!$('#fundpanel')){modal('当日基金持仓',current.funds.slice().sort((a,b)=>b.hold-a.hold).map(f=>`<button class="watchLine" data-do="fund" data-v="${f.id}">${nameCell(f)}<span>${num(f.hold)}　${pct(f.share)}</span></button>`).join(''));break}sort='hold';desc=true;include=false;query=region='';render();$('#fundpanel')?.scrollIntoView({block:'start'});break}
   fundId=i;clearFilters();moveTo(current,2,true);break;
  case 'period':period=i;panelPref().period=i;persistPanels();render();break;
  case 'sort':desc=sort===v?!desc:v!=='code';sort=v;render();break;
  case 'include':include=!include;query=region='';render();break;
  case 'hsort':historyDesc=historySort===v?!historyDesc:true;historySort=v;pageNo=0;render();break;
  case 'pPrev':case 'pNext':changePage(pageNo+(action==='pNext'?1:-1));break;

  case 'wholeDates':historyEdges={};pageNo=0;render();break;
  case 'resetFilters':clearFilters();render();break;
  case 'checks':clearFilters();filter='checks';moveTo(current,1,true);break;
  case 'loose':asset='BTC';moveTo(S().loose[i],0,true);break;
  case 'duplicate':asset='BTC';moveTo(dateSet('2025-04-02')[0],0,true);chooseDate('2025-04-02');break;

 }
});
document.addEventListener('change',e=>{
 const el=e.target,v=el.value;
 switch(el.id){
  case 'periodProduct':filterPeriod(el,v);break;
  case 'benchDate':benchAction(el,'date',v);break;
  case 'decimals':panelEvents('decimals',v,+v);break;

  case 'yy':case 'mm':month=$('#yy').value+'-'+$('#mm').value.padStart(2,'0');month=[S().start.slice(0,7),month,S().end.slice(0,7)].sort()[1];calView();break;
  case 'exact':chooseDate(v);break;
  case 'region':region=v;render();break;
  case 'picker':fundId=+v;clearFilters();render();break;
  case 'filter':setHistoryFilter(v);pageNo=0;render();break;
  case 'hfrom':case 'hto':if(v&&!el.validity.valid){el.reportValidity();break}historyEdges={};if(v&&filter==='loose')filter='all';if(el.id==='hfrom')hfrom=v;else hto=v;pageNo=0;render();break;
  case 'pSelect':changePage(+v);break
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='nextFlowValue')return updateTrial(e.target);
 if(e.target.id==='search'){
 query=e.target.value;$('#fundrows').innerHTML=tableContent();$('#numFunds').textContent='共 '+fundList().length+' 只基金 · 点击查看走势'
}});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('tr[data-do]'))e.target.click();
 
});
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))close()});
let resized;window.addEventListener('resize',()=>{clearTimeout(resized);resized=setTimeout(()=>{plot();mountCompare();labDraw();fitValues()},95)});
// Workspace settings contain presentation preferences only. 
Object.assign(paths,{
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
 grid:'M3 3h11v10H3zM18 3h3v10h-3zM3 17h7v4H3zM14 17h7v4h-7z',
 plus:'M12 5v14M5 12h14',check:'m4 12 5 5L20 6',minus:'M5 12h14',
 star:'m12 2.8 2.9 5.9 6.5 1-4.7 4.5 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.5 6.5-1z',
 drag:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1',
 pie:'M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8Z',
 rank:'M3 4v16M7 6h14M7 12h10M7 18h6',
 copy:'M8 8h12v13H8zM4 16H3V3h12v1',
 dual:'M3 8h17l-5-5m6 13H4l5 5',gridcols:'M3 4h18v16H3zM9 4v16m6-16v16',
 world:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0Zm0 0h18m-9-9c-5 4-5 14 0 18 5-4 5-14 0-18Z',
 remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-7 4v7m4-7v7',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
});
const WIDGETS={
 trend:['持仓走势','chart',4],rank:['增减持排行','rank',2],shares:['持仓分布','pie',2],calendar:['增减持日历','calendar',2],watch:['自选基金','star',2],
 table:['基金持仓明细','table',6],compare:['基金对比','daily',4],pair:['双币速览','dual',3],flows:['持仓变化','bars',3],regions:['地区与机构','world',3],
 heat:['资金流热力图','grid',6],extremes:['历史极值','rank',6],diverge:['价量背离','dual',6],review:['基金贡献','bars',6]
};
const METRICS={
 total:['总持仓量','wallet',PURPLE,'#f0edff','按原表汇总'],delta:['当日净变化','daily','#3882ed','#eaf2ff','相对前次'],
 seven:['近七个交易日净变化','bars','#089a82','#e2f8f2','连续七个可比披露日'],month:['月内净变化','calendar','#df8010','#fff1db','月内变化'],
 week:['本周净变化','calendar','#3578d9','#eaf2ff','周一起累计'],year:['年内净变化','chart','#8660e4','#f1ebff','年内变化'],
 since:['上市以来净变化','hist','#03927d','#dcf9f3','相对初始日'],pos:['当日增持合计','up','#079970','#e5faf3','增持基金'],
 neg:['当日减持合计','down','#d54862','#fff0f2','减持基金'],share3:['前三大持仓占比','pie','#6755da','#eeeaff','按当日持仓']
};
const FIELDS={hold:'持仓量',chg:'当日净变化',share:'持仓占比',seven:'七个交易日净变化',mtd:'月内净变化',region:'地区',mini:'近 20 条走势'};
const keysOf=o=>Object.keys(o),dup=o=>JSON.parse(JSON.stringify(o));
const WATCH_DEFAULT={BTC:[2,3,0,1,5],ETH:[2,3,4,0,1]};
const layoutsKey='phyrex-view-settings-2',widthLabels={2:'1/3',3:'1/2',4:'2/3',6:'整行'};
function createView(type){
 const spec=[
  ['综合看板','trend4 rank2 shares2 calendar2 watch2 table6 flows3 regions3','total delta seven month',3],
  ['每日复盘','calendar2 trend4 table6 flows2 regions2 pair2','delta seven week month',1],
  ['基金对比','compare4 watch2 rank2 shares2 pair2 table6','total delta share3 year',6]
 ][type];
 return {type,name:spec[0],items:spec[1].split(' ').map(x=>({key:x.slice(0,-1),w:+x.slice(-1)})),metrics:spec[2].split(' '),fields:['hold','chg','share','seven','region','mini'],period:spec[3],dp:2,ma:[7],watch:dup(WATCH_DEFAULT),compare:{},rank:1,compact:false}
}
function sanitizeView(v){
 if(!v||!Array.isArray(v.items)||!Array.isArray(v.metrics)||typeof v.name!=='string'||!v.name.trim())throw Error();
 const base=createView([0,1,2].includes(v.type)?v.type:0);
 const okKeys=(list,ref)=>[...new Set((Array.isArray(list)?list:[]).filter(k=>typeof k==='string'&&Object.hasOwn(ref,k)))];
 const items=okKeys(v.items.map(x=>x.key),WIDGETS).map(key=>{const w=v.items.find(x=>x.key===key).w;const item={key,w:[2,3,4,6].includes(w)?w:WIDGETS[key][2]};
  if(['trend','compare','table'].includes(key)&&['short','tall'].includes(v.items.find(x=>x.key===key).height))item.height=v.items.find(x=>x.key===key).height;
  return item});
 const metrics=okKeys(v.metrics,METRICS).slice(0,8),fields=okKeys(v.fields,FIELDS);
 if(!items.length&&!metrics.length)throw Error();
 const valid=(ids,a)=>Array.isArray(ids)?[...new Set(ids.filter(x=>Number.isInteger(x)&&db[a].funds[x]))]:[];
 const out={...base,items,metrics,fields:fields.length?fields:base.fields,name:v.name.trim().slice(0,20),compact:v.compact===true};
 if([0,1,3,6,12].includes(v.period))out.period=v.period;
 if([2,4,6].includes(v.dp))out.dp=v.dp;
 if([1,7,30].includes(v.rank))out.rank=v.rank;
 out.priceLine=v.priceLine!==false;out.research=cleanResearch(v.research);
 if(Array.isArray(v.ma))out.ma=[7,20].filter(n=>v.ma.includes(n));
 for(const a of ['BTC','ETH']){
  const w=valid(v.watch?.[a],a);if(w.length)out.watch[a]=w;
  const c=v.compare?.[a],ids=valid(c?.ids,a).slice(0,5);if(ids.length>=2)out.compare[a]={ids,mode:c.mode==='flow'?'flow':'hold'}
 }
 return out
}
function unpackPanels(o){
 if(o?.version!==2||!Array.isArray(o.views)||!o.views.length||o.views.length>24)throw Error();
 const views=o.views.map(sanitizeView);
 return {version:2,views,active:Number.isInteger(o.active)&&views[o.active]?o.active:0}
}
function loadViews(){try{return unpackPanels(JSON.parse(localStorage.getItem(layoutsKey)))}catch{return {version:2,views:[0,1,2].map(createView),active:0}}}
panels=loadViews();let draft=null,editorPage='',creating=false,selectedTile='',dragKey='',activeWatch=null,settingsRestore=null;
function panelPref(){return panels.views[panels.active]}
function persistPanels(){try{localStorage.setItem(layoutsKey,JSON.stringify(panels));return true}catch{toast('浏览器未允许保存布局，改动仅在本次打开期间有效。');return false}}
function selectLayout(i,txt=''){
 if(!panels.views[i])return;
 inlineLayout=null;
 panels.active=i;period=panelPref().period;sort='hold';desc=true;include=false;region=query='';draft=null;
 close();render();if(persistPanels()&&txt)toast(txt);
 const active=$('.layoutTabs .selectedView'),rail=$('.layoutTabs');if(active&&rail)rail.scrollLeft=Math.max(0,active.offsetLeft-rail.offsetLeft-16);
}
function panelBar(){
 return `<div class="layoutBar"><div class="layoutTabs" aria-label="面板方案">${panels.views.map((p,j)=>`<button data-do="view" data-v="${j}" class="${j===panels.active?'selectedView':''}" aria-pressed="${j===panels.active}" title="${esc(p.name)}">${ico(['home','calendar','daily'][p.type],16)}<span>${esc(p.name)}</span></button>`).join('')}${square('newView','plus','新建面板')}</div>
 <div class="row viewTools">${button('interval','区间与导出','calendar','plain quickRange')}${opt('decimals',[[2,'2 位小数'],[4,'4 位小数'],[6,'6 位小数']],panelPref().dp,'持仓及变化小数位')}<button type="button" class="btn quickEdit" data-layout="start" aria-label="调整布局" title="在总览拖动组件、调整尺寸">${ico('grid',16)}<span>调整布局</span></button>${button('editView','自定义面板','settings','editView')}</div></div>`
}
function hintText(t){return `<span class="muted hintText">${esc(t)}</span>`}
function cardMetric(r,k){
 if(k==='share3'){const a=r.funds.filter(f=>f.hold>0).sort((x,y)=>y.hold-x.hold);return a.length?sumProp(a.slice(0,3),'share'):null}
 if(k==='pos'||k==='neg'){const x=r.funds.filter(f=>f.chg!=null);return x.length?(sumProp(x.filter(f=>k==='pos'?f.chg>0:f.chg<0),'chg')??0):null}
 return r[periodKey(k)]
}
function basisControls(){
 if(page!==1&&!panelPref().metrics.some(k=>periodKeys.includes(k))&&!panelPref().items.some(i=>i.key==='flows'))return '';
 const scope=page===1?'月内变化':'月内、年内、上市以来';
 const note=page===1?'当日与七日按原表日变统计。':'原版日报按持仓差，PNG 简报和简图跟随所选口径。当日与七日均按原表日变。';
 return '<div class="basisControls"><span>'+scope+'</span><div class="seg" role="group" aria-label="累计口径">'+tab('dayBasis','hold','持仓差',holdBasis)+tab('dayBasis','sum','累计日变',!holdBasis)+'</div><small>'+note+'</small></div>';
}
function customStats(){
 const r=current,p=panelPref(),list=p.metrics,ncols=list.length<=4?list.length:list.length===6?3:4;
 if(!list.length)return '';
 return `<section class="stats customStats" style="--count:${ncols}">${list.map((k,j)=>{
  const accumulated=periodKeys.includes(k),useHold=holdBasis&&accumulated;
  const [label,,,,note]=METRICS[k],n=cardMetric(r,k),signed=!['total','share3'].includes(k),ratio0=useHold?ratio(n,r.total-n):r[k+'Pct'];
  const text=k==='share3'?pct(n):signed?delta(n):num(n);
  const title=k==='total'&&r.covered===false?'已披露持仓量':k==='month'&&r.date?Number(r.date.slice(5,7))+' 月净变化':label;
  const hold=r[k+'Hold'];
  const explanation=accumulated?(useHold?'期末持仓减基准持仓，累计日变另列。基准日 ':'累计原表日变，持仓差另列。基准日 ')+(r[k+'Base']||'—'):note;
  const sub=r.covered===false&&['delta','seven'].includes(k)?'变化率 —':k==='total'?(r.regions.length>2?r.regions.length+' 个地区':esc(r.regions.join('、')))+'<span class="statCount"> · '+r.full.filter(f=>f.hold!=null).length+' 只</span>':
    k==='pos'||k==='neg'?distribution(r)[k==='pos'?0:1]+' 只'+(k==='pos'?'增持':'减持'):note;
  return `<div class="stat stat-${k}"><div class="label" title="${explanation}">${title}</div><div class="number ${signed?cl(n):''}" style="--digits:${text.length}" title="${n==null?'未披露':digits(n)+(k==='share3'?'%':' '+asset)}"><b>${text}</b>${k==='share3'?'':`<span class="unit">${asset}</span>`}</div>${k==='share3'?'':usdValue(n,asset,'sub',signed)}<div class="statfoot">${ratio0!=null?`<span class="chip ${cl(ratio0)}">${pct(ratio0,true)}</span>`:''}<span class="${accumulated?'holdingGap':ratio0!=null?'desk':''}">${accumulated?(r.covered===false?'缺少美国持仓':useHold?'累计日变 '+(r[k]==null?'—':delta(r[k])):hold==null?'暂无可比数据':'持仓差 '+delta(hold)):sub}</span></div></div>`
 }).join('')}</section>`
}
function fullChanges(r,id,n){
 if(!r.date||r.index+1<n||(n===7&&r.seven==null))return null;
 const tail=series().slice(r.index-n+1,r.index+1).map(x=>x.full[id].chg);
 return tail.every(x=>x!=null)?sumUnits(tail):null
}
function rankedFunds(r,n){
 return r.full.map(f=>({...f,net:n===1?f.chg:fullChanges(r,f.id,n)}))
  .filter(f=>f.net!=null&&f.net!==0).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net))
}
function dailyRank(){
 const r=current,n=panelPref().rank,arr=rankedFunds(r,n);
 const byDate=r.date&&series().slice(Math.max(0,r.index-n+1),r.index+1).some(x=>x.dup);
 const max=Math.abs(arr[0]?.net||1),list=arr.slice(0,7),mask=n>1?'最近 '+n+' 条日变完整且合计非零的基金':'日变非零的基金';
 return `<div class="between panelHead"><h2>增减持排行</h2><div class="switch rankSwitch">${[[1,'当日'],[7,'7 条'],[30,'30 条']].map(([v,t])=>tab('rankN',v,t,n===v)).join('')}</div></div>
 <div class="rankMeta">按净变化绝对值排序 · ${asset}${byDate?' · 排行按原列，贡献按日取末列':''}</div><div class="rankRows">${list.map(f=>`<button class="rankLine" data-do="fund" data-v="${f.id}" title="${esc(f.name)} · ${digits(f.net,0,20,true)} ${asset}"><span class="row rankName">${logo(f)}${rankGlyph(f)}</span><span class="rBar"><i class="${cl(f.net)}" style="width:${Math.max(1,Math.abs(f.net)/max*100)}%"></i></span><span class="rankCash"><strong class="${cl(f.net)}">${delta(f.net)}</strong>${usdValue(f.net)}</span></button>`).join('')||'<div class="fallback">暂无完整的非零变化记录</div>'}</div>
 <div class="rankFoot between"><span>${n>1?'连续 '+n+' 条有数据':'非零变化'} · ${arr.length} 只</span><span class="rvRankLinks">${r.date?'<button class="linky" data-rv="rank">'+(byDate?'按日看贡献':'基金贡献')+'</button>':''}<button class="linky" data-do="allRanks" title="${mask}">查看全部 ${ico('right',14)}</button></span></div>`
}
function rankDialog(){
 const n=panelPref().rank,rows=rankedFunds(current,n);
 modal('基金净变化排行',`<p class="explain">${dateCN(current.date)} · ${n===1?'当日':'最近 '+n+' 条完整变化合计'} · ${asset}</p>${rows.map(f=>`<button class="watchLine" data-do="fund" data-v="${f.id}">${nameCell(f)}${flowValue(f.net)}</button>`).join('')||'<div class="fallback">该区间没有日变完整且合计非零的基金。</div>'}`)
}
function watchWidget(){
 const arr=panelPref().watch[asset].map(i=>current.full[i]).filter(Boolean);
 return `<div class="between panelHead"><h2>自选基金</h2>${button('watchEdit','管理','settings','micro plain')}</div>
 <div class="watchLegend"><span>基金</span><span>持仓量 (${asset})</span><span>当日变化</span></div><div class="watchRows">${arr.map(f=>`<button data-do="fund" data-v="${f.id}" class="watchRow"><span class="watchFund">${logo(f)}<span><b>${esc(f.code.split('/')[0])}</b><small>${esc(short(f))}</small></span></span><span>${num(f.hold)}</span>${flowValue(f.chg)}</button>`).join('')}</div>
 <div class="watchSum between"><span>所选基金净变化</span>${arr.some(f=>f.chg==null)?hintText('日变不全'):flowValue(sumProp(arr,'chg'))}</div>`
}
function watchDialog(){
 activeWatch=[...panelPref().watch[asset]];
 modal('管理自选基金',`<div class="explain">按勾选顺序显示，BTC 和 ETH 可分别设置。</div><div class="watchBox">${current.full.map(f=>`<label class="watchLine">${nameCell(f)}<span class="row"><small>${esc(f.region)}</small><input type="checkbox" value="${f.id}" name="wch" ${activeWatch.includes(f.id)?'checked':''}></span></label>`).join('')}</div><div class="between wFoot"><span id="wCount"></span>${button('watchSave','保存自选','check','primary')}</div>`);
 const update=()=>{$('#wCount').textContent='已选 '+activeWatch.length+' 只';$('[data-do="watchSave"]').disabled=!activeWatch.length};
 $$('input[name="wch"]').forEach(el=>el.onchange=()=>{activeWatch=activeWatch.filter(i=>i!==+el.value);if(el.checked)activeWatch.push(+el.value);update()});update()
}
function pairWidget(){
 return `<div class="between panelHead"><h2>双币速览</h2>${hintText(current.date||'未标日期')}</div><div class="pairGrid">${['BTC','ETH'].map(a=>{
  const rows=db[a].lookup.get(current.date)??[],d=a===asset?current:rows.length===1?rows[0]:null;
  return `<button data-do="pairAsset" data-v="${a}" ${!d&&!rows.length?'disabled':''} class="pairRow"><span class="pairAsset">${coin(a)}${a}${ico('right',15)}</span>${d?`<span class="between"><small>总持仓</small><b>${num(d.total)}</b></span><span class="between"><small>当日变化</small>${flowValue(d.delta,a)}</span><span class="between"><small>近七日</small>${flowValue(d.seven,a)}</span>`:hintText(rows.length?'有两份记录，点击选择':'当日无对应记录')}</button>`
 }).join('')}</div>`
}
function extraPanel(key){
 const h=lower().split('<section class="panel">')[key==='flows'?1:2].split('</section>')[0];return h
}
function widgetBody(key){
 if(key==='review')return rvWidget();
 if(['heat','extremes','diverge'].includes(key))return insightWidget(key);
 return ({trend:()=>chartBox('持仓走势'),rank:dailyRank,shares:breakdown,calendar:monthWidget,watch:watchWidget,table:fundTable,compare:compareWidget,pair:pairWidget,flows:()=>extraPanel('flows'),regions:()=>extraPanel('regions')})[key]()
}
function volumeLines(a,dates){
 const items=stockSummary(dates).slice(...(a==='BTC'?[0,1]:[1]));
 if(items.every(v=>!v.bars))return [];
 return [tr('二级市场成交 · 美元成交额按每日股数和各自 VWAP 估算','Secondary market · Est. turnover from daily shares × VWAP'),
  ...items.map(v=>v.symbol+' · '+shareCount(v.shares)+tr(' 股',' shares')+' · '+stockCash(v.usd)+' USD')];
}
function reportWithVolume(a,r){
 const one=window.ETF_DAILY.report(a,db[a],r.index);
 const lines=volumeLines(a,[r.date]);
 const fullText=lines.length?one.text+'\n\n'+lines.join('\n'):one.text;
 const editorial=!r.dup&&db[a].lookup.get(r.date)?.length===1&&window.ETF_EDITORIALS?.[r.date]?.[a];
 if(typeof editorial!=='string'||!editorial.trim())return {...one,text:fullText};
 return {...one,editorial:true,text:editorial,fullText,paragraphs:editorial.split(/\n\n+/)};
}
function dailyNotes(a,r){
 if(!window.ETF_DAILY||!r?.date)return null;
 const one=reportWithVolume(a,r);
 const other=a==='BTC'?'ETH':'BTC', match=db[other].lookup.get(r.date);
 if(r.dup||db[a].lookup.get(r.date)?.length!==1||match?.length!==1)return {one,both:null};
 const next=reportWithVolume(other,match[0]);
 return {one,both:(a==='BTC'?[one,next]:[next,one]).map(n=>n.text).join('\n\n')};
}
function issuerName(g){
 const fund=S().funds[g.parts[0].id];
 const local=g.name.match(/（([^）]+)）$/)?.[1];
 return local&&g.parts.length>1?local:short(fund);
}
function issuerVal(n){
 return digits(n,2,n!==0&&Math.abs(n)<.01?8:2,true);
}
function issuerDates(a){
 return a.span===1?a.to:a.from+' 至 '+a.to;
}
function issuerView(note){
 const single=window.ETF_DAILY.issuers(S(),note.f,1);
 const week=single&&window.ETF_DAILY.issuers(S(),note.f,7);
 return {single,week,selected:issuerSpan===7&&week?week:single};
}
function runLabel(g,detail=false){
 const s=g.streak;
 if(!s?.length)return detail?'当日持平':'';
 const label=(s.limited?'至少':'')+(s.length>1?'连':'')+(s.net>0?'增':'减')+' '+s.length+' 日';
 return detail?label+' · 共 '+issuerVal(s.net):s.length>1?label:'';
}
function offsetLine(a){
 const o=a.offset;
 if(o.percent===null)return o.inc?o.inc+' 家净增持，无机构净减持':o.dec?o.dec+' 家净减持，无机构净增持':'各机构净变化均为零';
 const rate=o.percent<.005?'不足 0.01%':o.percent>99.995&&o.up!==o.down?'接近 100%':o.percent.toFixed(2)+'%';
 return o.up===o.down?'增减持完全抵消':(o.up>o.down?'减持抵消增持的 ':'增持抵消减持的 ')+rate;
}
function offsetBlock(a){
 const o=a.offset;
 return '<div class="orgOffset"><strong>'+offsetLine(a)+'</strong><span>'+o.inc+' 家增持 '+digits(o.up,2,o.up<.01?8:2)+' · '+o.dec+' 家减持 '+digits(o.down,2,o.down<.01?8:2)+'</span></div>';
}
function issuerPanel(note){
 const {week,selected:a}=issuerView(note);
 if(!a)return '';
 const max=Math.max(...a.groups.map(g=>Math.abs(g.net)));
 const toggle=(v,label)=>'<button type="button" data-do="issuerSpan" data-v="'+v+'" aria-pressed="'+(a.span===v)+'" '+
  (v===7&&!week?'disabled title="没有连续七个可比交易日的完整产品数据"':'')+'>'+label+'</button>';
 const lines=a.groups.slice(0,3).map(g=>{
  const ratio=max?Math.abs(g.net)/max:0;
  const label=issuerName(g),codes=g.parts.map(p=>p.code).join(' + ');
  return '<div class="orgLine"><span title="'+esc(codes)+'">'+esc(label)+(runLabel(g)?'<small class="'+cl(g.streak.net)+'">'+runLabel(g)+'</small>':'')+'</span>'+
   '<i class="orgTrack" aria-hidden="true"><i class="'+(g.net<0?'sell':'buy')+'" style="width:'+(ratio*50).toFixed(4)+'%"></i></i>'+
   '<b class="'+cl(g.net)+'">'+issuerVal(g.net)+'</b></div>';
 }).join('');
 return '<aside class="orgPanel" aria-label="机构净变化">'+
  '<div class="orgTop"><b>机构净变化 <small>· '+asset+'</small></b><div role="group" aria-label="机构统计范围">'+toggle(1,'当日')+toggle(7,'七个交易日')+'</div></div>'+
  '<div aria-live="polite" aria-atomic="true"><div class="orgCaption">'+issuerDates(a)+'<span>合计 <b class="'+cl(a.net)+'">'+issuerVal(a.net)+'</b></span></div>'+
  lines+offsetBlock(a)+(!week?'<small class="orgNote">七日明细不足，暂列当日。</small>':'')+'</div>'+
  '<div class="orgFoot"><span>按净变化绝对值排序</span><button data-do="issuerAll" type="button">查看全部 '+a.groups.length+' 家 '+ico('right',13)+'</button></div></aside>';
}
function issuerChange(el,v){
 if(page!==0||![1,7].includes(v)||el.disabled)return;
 const one=dailyNotes(asset,current)?.one, origin=el.closest('.orgPanel'), box=origin||$('.orgPanel'),fromImpact=!origin;
 if(!box||!one||(v===7&&!issuerView(one).week))return;
 issuerSpan=v;
 box.outerHTML=issuerPanel(one);
 const impact=$('.issuerImpact');
 if(impact&&window.ETF_IMPACT)impact.outerHTML=window.ETF_IMPACT.render(asset,S(),current,issuerSpan,one.f,issuerName);
 stateURL();
 $(fromImpact?'.issuerImpact [data-do="issuerSpan"][aria-pressed="true"]':'.orgPanel button[aria-pressed="true"]')?.focus?.({preventScroll:true});
}
function issuerList(){
 const one=dailyNotes(asset,current)?.one;
 if(!one)return;
 const a=issuerView(one).selected;
 if(!a)return;
 const amount=v=>'<b class="'+cl(v)+'">'+issuerVal(v)+'</b>';
 const lines=a.groups.map(g=>{
  const products=g.parts.map(p=>'<button type="button" data-do="fund" data-v="'+p.id+'"><span>'+esc(p.code)+'</span>'+amount(p.net)+ico('right',14)+'</button>').join('');
  const days=a.span===7?' · 增 '+g.up+' 天 · 减 '+g.down+' 天'+(g.up+g.down<7?' · 平 '+(7-g.up-g.down)+' 天':''):'';
  const k=Object.keys(brandNames).find(key=>g.region==='美国'&&g.parts.some(p=>duoScopes[key][asset==='BTC'?1:2].includes(p.code)));
  const more=k?actionBtn('firm',k,'查看机构趋势与剔除效果 ›'):'';
  return '<details class="orgItem"><summary><span>'+esc(issuerName(g))+'<small>'+esc(g.region)+' · '+g.parts.length+' 只'+days+'<br>截至当日 · '+runLabel(g,true)+'</small></span>'+amount(g.net)+'</summary>'+
    products+more+'<div>其余机构合计'+amount(g.rest)+'</div></details>';
 }).join('');
 modal(asset+' 机构净变化','<div class="orgList"><p>'+issuerDates(a)+' · 纽约时间</p>'+
  '<div class="orgTotal"><span>'+a.groups.length+' 家机构 · '+a.counted+' 只产品</span><span>'+amount(a.net)+' '+asset+'</span></div>'+
  offsetBlock(a)+'<p>连续天数从所选日向前计算，遇到持平、数据缺失或产品变化即停。抵消比例为较小一侧合计 ÷ 较大一侧合计。同一地区、同一机构的产品合并计算。仅含持仓及净变化均有披露的产品。展开查看明细，点产品代码查看基金历史。</p>'+lines+'</div>','orgDialog');
}
function issuerSummary(one){
 const {selected:a}=issuerView(one);
 if(!a)return '';
 const f=one.f, rows=a.groups.filter(g=>g.net!==0).slice(0,3);
 const lines=[f.row.date+' · '+f.scope+' '+asset+' 现货 ETF',
  '总持仓 '+digits(f.row.total,2,2)+' 枚，当日净变化 '+issuerVal(f.row.delta)+' 枚'+(f.window.length===7?'，近七个交易日 '+issuerVal(f.net)+' 枚':'')+'。'];
 if(rows.length){
  lines.push('',(a.span===7?'近七个交易日':'当日')+'机构净变化（'+asset+'）');
  for(const g of rows)lines.push(issuerName(g)+'（'+g.parts.map(p=>p.code).join(' + ')+'） '+issuerVal(g.net));
  if(a.groups.filter(g=>g.net!==0).length>rows.length)lines.push('其余机构合计 '+issuerVal(rows.reduce((v,g)=>v-Math.round(g.net*1e8),Math.round(a.net*1e8))/1e8));
 }
 lines.push(...volumeLines(asset,[f.row.date]));
 const focus=focusLines(one);
 for(const line of focus)lines.push(line+'。');
 if(a.offset.percent!=null&&!(a.span===7&&focus.some(x=>x.includes('抵消'))))lines.push((a.span===7?'近七个交易日':'当日')+'，'+offsetLine(a)+'。');
 if(f.warning)lines.push(f.warning);
 return lines.join('\n');
}

async function copyDaily(both,summary=false,full=false){
 const bundle=dailyNotes(asset,current);
 const text=summary&&bundle?issuerSummary(bundle.one):both?bundle?.both:full?bundle?.one.fullText:bundle?.one.text;
 if(!text){toast('该日期无法唯一配对，请分别查看两张表。');return}
 try{
  await navigator.clipboard.writeText(text);
  toast(summary?'已复制机构摘要。':both?'已复制同日 BTC 和 ETH 日报。':full?'已复制详细数据。':bundle?.one.editorial?'已复制正式简介。':'已复制这份日报。')
 }catch{
  modal(summary?'复制机构摘要':'复制日报','<p class="explain">浏览器未能自动复制。可直接复制下面已选中的文字。</p><textarea class="field dailyText" aria-label="日报正文" readonly>'+esc(text)+'</textarea>');
  const field=$('.dailyText');
  const select=()=>{field.focus?.({preventScroll:true});field.select();field.setSelectionRange?.(0,field.value.length)};
  field.addEventListener?.('click',select);
  select()
 }
}
function trialLabel(n){
 return n===0?'七日持平':'七日净'+(n>0?'增持 ':'减持 ')+digits(Math.abs(n),2,8)+' 枚';
}
function updateTrial(el,preset){
 const root=el.closest('.nextFlow');
 if(!root||!current?.date)return;
 const c=window.ETF_DAILY.facts(asset,db[asset],current.index)?.dayCheck;
 if(!c)return;
 const field=root.querySelector('input'),out=root.querySelector('output');
 const values={zero:0,same:current.delta,balance:c.balance};
 if(Object.hasOwn(values,preset))field.value=digits(values[preset],0,8).replaceAll(',','').replace('−','-');
 if(preset==='sign'){
   const s=field.value.trim();
   field.value=/^[-−]/.test(s)?s.slice(1):'-'+s.replace(/^\+/,'');
   field.focus();
 }
 const trial=window.ETF_DAILY.trialNext(c,field.value);
 const empty=!field.value.trim();
 field.setAttribute('aria-invalid',String(!trial&&!empty));
 out.className=trial?cl(trial.net):'';
 out.textContent=trial?trialLabel(trial.net):empty?'请输入假设的日变':'请输入数字，整数最多 7 位，小数最多 8 位';
}
function nextFlowBox(f){
 const c=f.dayCheck,first=c.cases[0].row;
 const btn=(key,name)=>'<button type="button" data-do="nextFlow" data-v="'+key+'">'+name+'</button>';
 return '<section class="nextFlow" aria-label="下一交易日试算"><h3>下一交易日试算 · '+f.asset+'</h3>'+
  '<p>移出 '+esc(first.date)+' 的 '+digits(first.delta,2,8,true)+' 枚后，余下六日合计 '+digits(c.base,2,8,true)+' 枚。</p>'+
  '<div class="flowTarget">七日持平所需日变 <b>'+digits(c.balance,2,8,true)+' 枚</b></div>'+
  '<label for="nextFlowValue">假设下一交易日净变化（枚）</label>'+
  '<div class="flowField"><input id="nextFlowValue" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="0" aria-describedby="trialRules">'+
  btn('sign','切换正负')+'</div><div class="flowPresets">'+btn('zero','零变化')+btn('same','沿用当日')+btn('balance','恰好持平')+'</div>'+
  '<output for="nextFlowValue" class="'+cl(c.base)+'" aria-live="polite">'+trialLabel(c.base)+'</output>'+
  '<p id="trialRules">正数为增持，负数为减持。假设披露范围不变，试算值不写入日报。</p></section>';
}
function dayOmissions(f,rowLabel){
 const c=f.dayCheck;
 const high=Math.max(...c.cases.map(x=>Math.abs(x.row.delta)),1e-8);
 const qty=n=>digits(n,2,n&&Math.abs(n)<.01?8:2,true);
 const rows=c.cases.map(x=>{
   const d=x.row.delta;
   const flag=x.flip?'转向':x.remaining===0&&f.net?'持平':'';
   return '<tr'+(flag?' class="dayTurn"':'')+'><th scope="row">'+esc(rowLabel(x.row))+'</th>'+
    '<td class="'+cl(d)+'"><div class="dayBar"><i aria-hidden="true" style="width:'+(50*Math.abs(d)/high)+'%"></i><span>'+qty(d)+'</span></div></td>'+
    '<td class="'+cl(x.remaining)+'">'+(flag?'<small>'+flag+'</small>':'')+qty(x.remaining)+'</td></tr>';
 }).join('');
 return '<h3>每次剔除一个交易日 · '+f.asset+'</h3>'+
  '<table class="dayOmissions" aria-label="逐日剔除后的六日净变化"><thead><tr><th scope="col">日期 · 列</th><th scope="col">当日净变化</th><th scope="col">其余六日合计</th></tr></thead><tbody>'+
   rows+'</tbody></table><p>每次只剔除左侧一天。六日合计与原七日合计一正一负时标为转向。先按原始精度计算，再四舍五入。</p>';
}
// Each historical day is a separate input for the next-session calculator.
function benchSummary(b){
 return '下期七日持平所需日变 '+digits(b.target,2,8,true)+' 枚，近 '+b.rows.length+' 个可比披露日中有 '+b.above+' 天高于该值。';
}
function benchSample(b){
 const {rows,above,flat,below,highest,lowest,latest}=b;
 const groups=[['高于',above,'above',1],['等于',flat,'equal',0],['低于',below,'below',-1]];
 const bar=groups.map(([,n,key])=>'<i class="'+key+'" style="flex:'+n+'"></i>').join('');
 const legend=groups.map(([label,n,key])=>'<span class="'+key+'">'+label+' <b>'+n+'</b> 天</span>').join('');
 const options=groups.filter(g=>g[1]).map(([label,n,,sign])=>
  '<optgroup label="'+label+'持平值 · '+n+' 天">'+rows.map((r,i)=>Math.sign(r.net)===sign?
   '<option value="'+i+'"'+(r===highest?' selected':'')+'>'+esc(r.date)+'　'+digits(r.delta,2,8,true)+'</option>':'').join('')+'</optgroup>').join('');
 const quick=(label,r)=>'<button type="button" data-do="benchPick" data-v="'+rows.indexOf(r)+'">'+label+'</button>';
 return '<p class="benchDates">'+esc(rows.at(-1).date)+' 至 '+esc(rows[0].date)+' · '+
   (rows.length<b.limit?'连续可比记录仅 '+rows.length+' 天，按实际天数统计':'含所选日，共 '+rows.length+' 天')+'</p>'+
  '<div class="benchBar" aria-hidden="true">'+bar+'</div><div class="benchLegend">'+legend+'</div>'+
  '<div class="benchPick">'+quick('单日最高',highest)+quick('单日最低',lowest)+(latest?quick('最近高于持平值',latest):'')+'</div>'+
  '<div class="benchTrial"><select id="benchDate" aria-label="选择历史日期及当日净变化（枚）">'+options+'</select>'+
   '<div class="benchPreview" aria-live="polite">'+benchPreview(highest)+'</div>'+
   '<button type="button" data-do="benchApply">代入上方试算</button></div>';
}
function benchPreview(r){
 return '<span>原表 '+esc(r.col)+' 列 · 代入后</span> <strong class="'+cl(r.net)+'">'+trialLabel(r.net)+'</strong>';
}
function benchPanel(b){
 const button=n=>'<button type="button" data-do="benchRange" data-v="'+n+'" aria-pressed="'+(b.limit===n)+'">'+n+' 日</button>';
 return '<section class="flowBench" aria-label="持平值与历史单日净变化对比" data-limit="'+b.limit+'">'+
  '<div class="benchHead"><h3>历史单日净变化与持平值对比</h3><div role="group" aria-label="回看披露日数">'+button(30)+button(90)+'</div></div>'+
  '<div class="benchBody">'+benchSample(b)+'</div>'+
  '<p>用所选历史日的净变化加上本期余下六日合计。每次都用同一个持平值，出现次数不代表未来概率。</p></section>';
}
function benchAction(el,action,v){
 const box=el.closest('.flowBench'),root=box?.closest('.dayCheck');
 if(!root||!current?.date)return;
 const limit=Number(action==='benchRange'?v:box.dataset.limit);
 const b=window.ETF_DAILY.benchmark(db[asset],current.index,limit);
 if(!b)return;
 if(action==='benchRange'){
   if(limit===Number(box.dataset.limit))return;
   box.dataset.limit=String(limit);
   for(const btn of box.querySelectorAll('[data-do="benchRange"]'))btn.setAttribute('aria-pressed',String(btn.dataset.v===v));
   box.querySelector('.benchBody').innerHTML=benchSample(b);
   root.querySelector('.benchSummary').textContent=benchSummary(b);
   return;
 }
 const select=box.querySelector('#benchDate');
 const i=Number(action==='benchPick'?v:select.value);
 if(!Number.isInteger(i)||!b.rows[i])return;
 const r=b.rows[i];
 if(action==='benchApply'){
   const field=root.querySelector('#nextFlowValue');
   field.value=digits(r.delta,0,8).replaceAll(',','').replace('−','-');
   updateTrial(field);
   field.focus({preventScroll:true});
   field.scrollIntoView({block:'center'});
   return;
 }
 select.value=String(i);
 box.querySelector('.benchPreview').innerHTML=benchPreview(r);
}
function dailyCheck(f,omissionLine){
 const line=(label,n)=>'<div><span>'+label+'</span><b class="'+cl(n)+'">'+digits(n,2,n&&Math.abs(n)<.01?8:2,true)+'</b></div>';
 const rows=f.window;
 if(!rows.length||!f.dayCheck)return '';
 const prior=f.roll;
 const rowLabel=r=>(r.date.slice(0,4)===f.row.date.slice(0,4)?r.date.slice(5):r.date).replaceAll('-','/')+' · '+r.col;
 const explanation=prior?line('截至上一交易日',prior.previous)+line('移出 '+rowLabel(prior.out),prior.out.delta)+line('计入 '+rowLabel(f.row),f.row.delta)+line('截至所选日',f.net):line('截至所选日',f.net);
 const b=window.ETF_DAILY.benchmark(db[f.asset],f.row.index,30);
 return '<p class="dayFinding">'+esc(omissionLine)+'</p><details class="dailyCheck dayCheck"><summary>核对七日变化 · 逐日剔除与下期试算'+
    (b?'<span class="benchSummary">'+benchSummary(b)+'</span>':'')+'</summary>'+
    '<div class="dailyAudit dayLayout"><div>'+dayOmissions(f,rowLabel)+'</div>'+nextFlowBox(f)+'</div>'+
    (b?benchPanel(b):'')+
    '<div class="dayRoll"><h3>七日合计'+(prior?' · 与上一交易日比较':'')+'</h3><div class="dailyMath">'+explanation+'</div>'+
    '<p>'+(prior?'两个七日有六天重合。上一交易日的七日合计减去移出日的净变化，再加上所选日的净变化。':'此前不足七个可比交易日。')+'按原始精度求和，显示时取舍小数。</p></div></details>';
}
function periodFilters(c){
 if(!c.breakdown)return '';
 const buttons=Object.entries(c.breakdown.groups).map(([key,g])=>
   '<button type="button" data-do="periodFilter" data-v="'+key+'" aria-pressed="'+(key==='all')+'"'+(!g.rows.length?' disabled':'')+'>'+
   g.name+' <b>'+g.rows.length+'</b></button>').join('');
 const options=c.products.map((p,i)=>'<option value="one-'+i+'">'+esc(p.code)+'</option>').join('');
 return '<div class="periodFilters" role="group" aria-label="按近七日结果或转向筛选">'+buttons+
   '<select id="periodProduct" aria-label="按产品查看十四天明细"><option value="all">逐只核对</option>'+options+'</select></div>';
}
function periodResult(f,key='all'){
 const c=f.comparison, {before,after,driver,products}=c;
 const picked=window.ETF_DAILY.selectProducts(c,key);
 if(!picked&&key!=='all')return '';
 const qty=n=>digits(n,2,n&&Math.abs(n)<.01?8:2,true);
 const single=key.startsWith('one-');
 const cell=(n,label)=>'<td data-label="'+label+'" class="'+cl(n)+'">'+qty(n)+'</td>';
 const tr=(label,p,kind='',tag='')=>'<tr class="'+kind+'"><th scope="row">'+esc(label)+
   (tag?'<small>'+tag+'</small>':'')+'</th>'+cell(p.from,'前七日')+cell(p.to,'近七日')+cell(p.shift,'差额')+'</tr>';
 const total=tr('全部产品',{from:before.net,to:after.net,shift:c.shift},'periodTotal');
 let subtotal='',rest='',audit='';
 if(key==='all'){
   if(driver)rest=tr('除 '+driver.top.code+' 外合计',driver,'periodRest');
 }else{
   subtotal=tr(picked.name+(single?'':' · '+picked.rows.length+' 只合计'),picked,'periodLead');
   if(picked.rest)rest=tr(single?'除 '+picked.name+' 外合计':'其余 '+picked.rest.count+' 只合计',picked.rest,'periodRest');
 }
 if(single){
   const j=db[f.asset].funds.findIndex(p=>p.code===picked.name);
   const days=(label,part)=>'<div><h3>'+label+' · '+esc(picked.name)+'</h3><div class="dailyRows">'+part.days.map(r=>{
     const n=r.p[j][1];
     return '<div><span>'+esc(r.date)+' · '+esc(r.col)+'</span><b class="'+cl(n)+'">'+digits(n,2,8,true)+'</b></div>';
   }).join('')+'</div></div>';
   audit='<div class="dailyAudit productDays">'+days('前七日',before)+days('近七日',after)+'</div>';
 }
 const tag=p=>p.from<0&&p.to>0?'由减转增':p.from>0&&p.to<0?'由增转减':p.from<p.to&&p.to<0?'减持量减少':
   p.from===0&&p.to!==0?(p.to>0?'由平转增':'由平转减'):p.to===0&&p.from!==0?'转为持平':'';
 const rows=single?'':(picked?.rows||[]).map(p=>tr(p.code,p,key==='all'&&p===driver?.top?'periodLead':'',tag(p))).join('');
 return '<table aria-label="'+f.asset+' 两段净变化，单位为枚"><thead><tr><th scope="col">净变化 · '+f.asset+'</th>'+
   '<th scope="col">前七日</th><th scope="col">近七日</th><th scope="col">差额</th></tr></thead>'+
   '<tbody>'+total+subtotal+rest+rows+'</tbody></table>'+audit;
}
function filterPeriod(el,key){
 const root=el.closest('.periodCheck');
 if(!root||!current?.date)return;
 const f=window.ETF_DAILY.facts(asset,db[asset],current.index);
 if(!f?.comparison?.breakdown)return;
 const html=periodResult(f,key);
 if(!html)return;
 for(const b of root.querySelectorAll('[data-do="periodFilter"]'))b.setAttribute('aria-pressed',String(b.dataset.v===key));
 root.querySelector('#periodProduct').value=key.startsWith('one-')?key:'all';
 root.querySelector('.periodResult').innerHTML=html;
}
function periodAudit(f,line,productLine){
 const c=f.comparison;
 if(!c)return '';
 const {before,after,products,reason,breakdown}=c;
 const range=p=>p.days[0].date+' 至 '+p.days[6].date;
 const tag=(label,p)=>'<div><b>'+label+'</b><span>'+esc(range(p))+'</span>'+
   '<span>净增持 '+p.positive+' 天 · 净减持 '+p.negative+' 天'+(p.flat?' · 持平 '+p.flat+' 天':'')+'</span>'+
   (breakdown?distribution(p===before):'')+'</div>';
 function distribution(previous){
   const gs=['up','down','flat'].map(k=>breakdown.groups[k]);
   const size=g=>previous?g.previous:g.rows.length;
   return '<div class="periodDistribution">'+gs.map(g=>'<span>'+g.name+' <b>'+size(g)+'</b> 只</span>').join('')+
     '<div aria-hidden="true">'+gs.map(g=>'<i style="flex:'+size(g)+'"></i>').join('')+'</div></div>';
 }
 return '<div class="periodBlock"><p>'+esc(line)+'</p>'+
   (productLine?'<p class="periodFigures">'+esc(productLine)+'</p>':'')+
   '<details class="dailyCheck periodCheck"><summary>对比前后七个交易日'+(reason?' · 查看区间':' · 查看 '+products.length+' 只产品')+'</summary>'+
   '<div class="periodRanges">'+tag('前七日',before)+tag('近七日',after)+'</div>'+
   '<p class="periodHint">差额等于近七日减去前七日，正数也可能是减持量减少。'+
   (reason?esc(reason):'每只产品先合计七天，仅零计为持平。筛选只影响下表，复制时保留完整日报。')+'</p>'+
   periodFilters(c)+'<div class="periodResult" aria-live="polite">'+periodResult(f)+'</div></details></div>';
}
function rankList(r){
 const {today,limit,count,rank,tied,last,entries,from}=r;
 const verb=today.delta>0?'净增持':'净减持';
 const dayButton=row=>'<button type="button" data-do="record" data-v="'+row.index+'" aria-label="查看 '+esc(row.date)+' 日报">'+esc(row.date)+'</button>';
 const max=Math.abs(entries[0].row.delta);
 const list=entries.map(({row,place})=>{
  const selected=row===today;
  const width=Math.abs(row.delta)/max*100;
  return '<tr'+(selected?' class="rankSelected" aria-current="date"':'')+'><td>'+place+'</td>'+
   '<th scope="row">'+(selected?'<strong>'+esc(row.date)+'</strong>':dayButton(row))+' <small>'+esc(row.col)+'</small></th>'+
   '<td class="'+cl(row.delta)+'"><div class="rankValue"><i aria-hidden="true" style="width:'+width+'%"></i>'+
   '<span>'+digits(Math.abs(row.delta),2,8)+'</span></div></td></tr>';
 }).join('');
 const lastInfo=last?'上一次'+verb+'量达到或超过本次的是 '+dayButton(last)+'，当天'+verb+' '+digits(Math.abs(last.delta),2,8)+' 枚。':
  '这 '+limit+' 个披露日里，此前没有一天的'+verb+'量达到本次水平。';
 return '<div class="rankFacts"><b>'+verb+'量'+(tied>1?'并列':'')+'第 '+rank+' 名'+(tied>1?'（'+tied+' 天同量）':'')+'</b>'+
  '<span>'+esc(from.date)+' 至 '+esc(today.date)+' · '+count+' 天'+verb+'</span></div>'+
  '<div class="rankPrev">'+lastInfo+'</div>'+
  '<div class="rankScroll" role="region" aria-label="按'+verb+'量从大到小排列" tabindex="0"><table aria-label="近 '+limit+' 个披露日的'+verb+'量排名">'+
  '<thead><tr><th scope="col">排名</th><th scope="col">日期 · 列</th><th scope="col">'+verb+'量（枚）</th></tr></thead><tbody>'+list+'</tbody></table></div>';
}
function rankCheck(note){
 const {rankLine,ranking:r}=note;
 const toggle=n=>'<button type="button" data-do="rankDays" data-v="'+n+'" aria-pressed="'+(r.limit===n)+'">'+n+' 日</button>';
 return '<details class="rankCheck"><summary><span>'+esc(rankLine)+'</span><small>核对排名</small></summary>'+
  '<div class="rankView"><div class="rankTools"><span>按同方向净变化的绝对值排序，含所选日。点日期查看当天日报。</span>'+
  (r.limit===90?'<div role="group" aria-label="排名统计范围">'+toggle(30)+toggle(90)+'</div>':'')+'</div>'+
  '<div class="rankResult" aria-live="polite">'+rankList(r)+'</div></div></details>';
}
function changeRank(el,n){
 const root=el.closest('.rankCheck');
 if(!root||!current?.date||el.getAttribute('aria-pressed')==='true')return;
 const api=window.ETF_DAILY;
 const r=api.dayRank(api.facts(asset,db[asset],current.index,90),n);
 if(!r)return;
 for(const btn of root.querySelectorAll('[data-do="rankDays"]'))btn.setAttribute('aria-pressed',String(+btn.dataset.v===n));
 root.querySelector('.rankResult').innerHTML=rankList(r);
}
// A single calendar for every US issuer. Do not replace a gap with an older day.
function peerWindow(to,span){
 const dates=[...new Set(duoAssets.flatMap(a=>[...db[a].lookup.keys()]))].filter(d=>d<=to).sort().slice(-span);
 const pairs=Object.entries(duoScopes).filter(([,s])=>s[1]).map(([scope,spec])=>{
  const legs={BTC:[],ETH:[]},issues=[],breaks=[],daily=[];
  for(const d of dates){
   const day={};
   for(const a of duoAssets){
    const list=db[a].lookup.get(d),r=list?.[0],price=priceAt(a,d);
    if(list?.length!==1){issues.push(d+' '+a+(list?' 多列':' 缺记录'));continue}
    const leg=scopeAmounts(a,r,scope),codes=spec[a==='BTC'?1:2],prev=db[a].days[r.index-1];
    if(!prev||r.covered===false||leg.funds.length!==codes.length||leg.funds.some(f=>!Number.isFinite(f.hold)||!Number.isFinite(f.chg)||!Number.isFinite(prev.full[f.id].hold))){
     issues.push(d+' '+a+' 产品缺报或开始披露');continue;
    }
    if(!Number.isFinite(price)||price<=0){issues.push(d+' '+a+' 缺价格');continue}
    const before=scopeAmounts(a,prev,scope);
    if(Math.abs(leg.h-before.h-leg.d)>.000001)breaks.push(d+' '+a);
    day[a]={d:leg.d,price};
   }
   const valid=!!(day.BTC&&day.ETH);
   daily.push({date:d,a:valid?dayDollars(day.BTC.d,day.BTC.price):null,b:valid?dayDollars(day.ETH.d,day.ETH.price):null});
   if(valid)for(const a of duoAssets)legs[a].push(day[a]);
  }
  const n=legs.BTC.length,ok=n===span;
  return {scope,name:spec[0],n,issues,breaks,daily,BTC:ok?flowTotals(legs.BTC):null,ETH:ok?flowTotals(legs.ETH):null};
 });
 const size=p=>p.BTC?Math.abs(p.BTC.net)+Math.abs(p.ETH.net):-1;
 return {dates,span,pairs:pairs.sort((a,b)=>size(b)-size(a))};
}
function peerLabel(p){
 if(!p.BTC)return '数据不足';
 const b=p.BTC.netTicks,e=p.ETH.netTicks;
 if(b===0n&&e===0n)return '均持平';
 if(b===0n||e===0n)return (b===0n?'ETH':'BTC')+((b||e)>0n?' 净增':' 净减');
 if((b>0n)!==(e>0n))return b>0n?'增 BTC · 减 ETH':'减 BTC · 增 ETH';
 if(b===e)return b>0n?'等额增持':'等额减持';
 return (b>0n?b>e:b<e)?(b>0n?'BTC 增持更多':'BTC 减持更多'):(b>0n?'ETH 增持更多':'ETH 减持更多');
}
function peerPanel(expand=false){
 if(!current.date)return '';
 const {dates,pairs,span}=peerWindow(current.date,peerSpan);
 const lead=pairs.find(p=>p.BTC&&p.BTC.netTicks*p.ETH.netTicks<0n);
 const headline=lead?lead.name+' · '+peerLabel(lead):pairs.filter(p=>p.BTC).length+' 家可比';
 const amount=x=>x?'<b class="'+cl(x.net)+'">'+flowUSD(x.shown.net).replace('$','')+'</b>':'<b>—</b>';
 const rows=pairs.map(p=>{
  const codes=flowFundName(p.scope,'BTC')+' / '+flowFundName(p.scope,'ETH');
  const note=p.issues.length?p.issues[0]+(p.issues.length>1?' 等':''):p.breaks.length?'有 '+p.breaks.length+' 处持仓差与日变不符':'';
  return '<div class="peerRow"><span>'+actionBtn('firm',p.scope,esc(p.name)+' ›')+'<small>'+esc(codes)+'</small></span>'+amount(p.BTC)+amount(p.ETH)+
   '<span class="peerDirection">'+peerLabel(p)+'<small>'+p.n+'/'+span+' 日'+(note?' · '+esc(note):'')+'</small></span></div>';
 }).join('');
 return '<details class="panel peerCompare"'+(expand||peerSpan!==7?' open':'')+'><summary><strong>同一机构的 BTC 与 ETH</strong><span>近 '+span+' 个交易日 · '+esc(headline)+'</span></summary>'+
  '<div class="peerTools"><div class="seg" role="group" aria-label="机构对比天数">'+[7,30,90].map(n=>tab('peerSpan',n,n+' 交易日',span===n)).join('')+'</div>'+
  '<small>'+dates[0]+' 至 '+dates.at(-1)+' · 美国现货 ETF · USDT 估算</small></div>'+
  '<div class="peerRow peerHeader"><span>机构 / 产品</span><span>BTC 净变化</span><span>ETH 净变化</span><span>方向</span></div>'+rows+
  '<p>两张表的披露日期取并集，所有机构共用同一区间。每日合并同一机构的产品，净变化枚数乘以当天纽约 16:00 的 Binance 价格后累加。按两项净额绝对值之和排序，金额仅作估算。缺报、同日多列、缺价或样本不足时留空，不向前补天数。</p></details>';
}
function quickBalances(f){
 const items=[[f.row.covered?'总持仓':'已披露持仓',f.row.total],['当日净变化',f.row.delta],['七日净变化',f.window.length===7?f.net:null]];
 return '<div class="quickBalances" aria-label="'+asset+' 持仓与变化">'+items.map(([title,n],i)=>
  '<span>'+title+'<b class="'+(i?cl(n):'')+'">'+(n==null?'—':i?issuerVal(n):digits(n,2,2))+'</b></span>').join('')+'</div>';
}
function focusLines(note){
 const changes=window.ETF_DAILY.highlights(note.f);
 const week=issuerView(note).week;
 if(week?.offset.percent>=90)changes.unshift('近七日机构'+offsetLine(week));
 return changes.slice(0,2);
}
function dailyFocus(note){
 const changes=focusLines(note);
 if(!changes.length)return '';
 return '<div class="todayFocus">'+changes.slice(0,2).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>';
}
function dateMode(){
 return '<div class="watchMode"><span>'+(followLatest?'每次打开跟随最新披露':'已固定 '+esc(current.date||current.col))+'</span>'+
 (followLatest?button('pinDay','固定这一天','','plain micro'):button('latest','跟随最新','','plain micro'))+'</div>';
}
// Compact views share the overview cursor. URLs contain only public selectors.
let lens='',issuerKey='blackrock',english=false,night=false;
try{night=localStorage.getItem('etf.night')==='1'}catch{}
const tr=(cn,en)=>english?en:cn;
const brandNames={blackrock:'BlackRock',fidelity:'Fidelity',grayscale:'Grayscale',bitwise:'Bitwise',vaneck:'VanEck',invesco:'Invesco Galaxy',franklin:'Franklin Templeton'};
const firmTitle=k=>tr(duoScopes[k]?.[0],brandNames[k]);
const actionBtn=(op,v,label,on=false)=>'<button type="button" data-do="'+op+'" data-v="'+esc(v)+'" aria-pressed="'+on+'">'+label+'</button>';
// Daily SIP bars. Share counts are integers; price is in USD per ETF share.
// Use integer 1e-8 dollars through aggregation. Only round displayed totals.
const traded=['IBIT','ETHA','ETHB'],volumeKeys=[...traded,'ETHA + ETHB'];
const sipBook=window.ETF_MARKET.sipVolume||{};
const exchanges=[...new Set([...traded.flatMap(k=>Object.keys(sipBook[k]||{})),...['BTC','ETH'].flatMap(k=>db[k].days.filter(r=>r.covered&&r.index>0).map(r=>r.date))])].sort();
let volSpan=7,volMetric='usd';
function stockSummary(days,book=sipBook){
 const dates=[...new Set(days.filter(Boolean))].sort();
 function collect(keys){
  let shares=0,gross=0n,bars=0,priced=0;
  for(const d of dates)for(const k of keys){
   const item=book[k]?.[d];
   if(!item||!Number.isSafeInteger(item[0])||item[0]<0)continue;
   const [qty,price]=item;
   shares+=qty;bars++;
   if(qty===0){priced++;continue}
   if(!Number.isFinite(price)||price<=0)continue;
   gross+=BigInt(qty)*BigInt(toUnits(price));priced++;
  }
  const required=dates.length*keys.length,complete=required>0&&bars===required&&Number.isSafeInteger(shares);
  const ok=complete&&priced===required;
  return {symbol:keys.join(' + '),shares:complete?shares:null,usd:ok?Number((gross+500000n)/1000000n)/100:null,
   vwap:ok&&shares>0&&keys.length===1?Number(gross)/1e8/shares:null,bars,priced,required};
 }
 return [...traded.map(k=>collect([k])),collect(['ETHA','ETHB'])];
}
function stockDates(from,to){
 return exchanges.filter(d=>d>=from&&d<=to);
}
function stockSpan(){
 const dates=exchanges.filter(d=>d<=current.date);
 return volSpan===0?dates:dates.slice(-volSpan);
}
const shareCount=n=>Number.isSafeInteger(n)?digits(n,0,0):'—';
const stockCash=v=>Number.isFinite(v)?'$'+digits(v,2,2):'—';
const stockPrice=v=>Number.isFinite(v)?'$'+digits(v,2,8):'—';
function stockBlock(dates,showLink=false){
 const items=stockSummary(dates);
 const period=dates.length>1?dates[0]+' — '+dates.at(-1)+' · '+dates.length+tr(' 个交易日',' sessions'):dates[0]||current.date;
 const link=showLink?actionBtn('reader','volume',tr('成交趋势与明细 ›','Volume history ›')):'';
 const rows=items.map((v,i)=>'<div class="stockRow'+(i===3?' combined':'')+'"><strong>'+v.symbol+'</strong><span><small>'+tr('成交股数','Shares')+'</small>'+shareCount(v.shares)+'</span>'+
  '<span class="stockPrice"><small>VWAP</small>'+(i===3?tr('分别折算','Separate VWAPs'):stockPrice(v.vwap))+'</span>'+
  '<b><small>'+tr('估算成交额','Est. turnover')+' · USD</small>'+stockCash(v.usd)+'</b></div>').join('');
 const gaps=items.slice(0,3).filter(v=>v.priced!==v.required||!v.required);
 const status=!dates.length?'<div class="stockGaps">'+tr('该期间没有美股成交记录。','No US trading records for these dates.')+'</div>':gaps.length?'<div class="stockGaps">'+tr('量价完整天数 ','Priced sessions ')+gaps.map(v=>v.symbol+' '+v.priced+'/'+v.required).join(' · ')+tr('，缺项以 — 标示，不补零。',' · Dashes denote unavailable data.')+'</div>':'';
 return '<section class="stockBlock"><div class="stockHead"><h3>'+tr('贝莱德 ETF 成交量','BlackRock ETF trading')+'</h3><span>'+esc(period)+' · NY</span>'+link+'</div>'+
 '<div class="stockRow stockLabels"><span>'+tr('产品','Product')+'</span><span>'+tr('成交量（股）','Volume (shares)')+'</span><span>'+tr('加权均价（USD / 股）','VWAP (USD/share)')+'</span><span>'+tr('估算成交额（USD）','Est. turnover (USD)')+'</span></div>'+
 rows+status+'<div class="stockSource">Alpaca SIP · '+tr('每天按各产品成交股数 × 当日 VWAP 估算后加总。二级市场成交额与 ETF 申赎净额分开统计。','Daily shares × VWAP for each fund, summed before rounding. Trading turnover is separate from net fund flows.')+'</div></section>';
}
function studyPage(){
 return window.ETF_RESEARCH_VIEW.render({base:window.ETF_BASE,market:window.ETF_MARKET,asset,index:current.index,span:peerSpan,english});
}
function volumePage(){
 const dates=stockSpan(),key=volMetric;
 const records=dates.map(date=>({date,rows:stockSummary([date])}));
 const points=(i,j)=>records.map(d=>({date:d.date,a:d.rows[i][key],b:d.rows[j][key]}));
 const unit=key==='usd'?'USD':tr('股','shares');
 const value=key==='usd'?stockCash:shareCount;
 const title=key==='usd'?tr('逐日估算成交额','Daily estimated turnover'):tr('逐日成交股数','Daily shares traded');
 const toolbar='<div class="stockTools"><div class="readerTabs">'+[7,30,90,0].map(n=>actionBtn('volSpan',n,n?n+tr(' 交易日',' sessions'):tr('全部','All'),volSpan===n)).join('')+'</div>'+
 '<div class="readerTabs">'+actionBtn('volMetric','shares',tr('股数','Shares'),key==='shares')+actionBtn('volMetric','usd','USD',key==='usd')+'</div>'+
 '<div class="readerActions">'+actionBtn('stockCSV','',tr('导出成交明细 CSV','Export CSV'))+'</div></div>';
 const table=readerTable([tr('纽约日期','Date'),...volumeKeys],records.slice().reverse().map(d=>[d.date,...d.rows.map(v=>value(v[key]))]));
 return '<section class="panel readerPanel stockView">'+stockBlock([current.date])+
 '<div class="stockDivider"></div>'+toolbar+
 (dates.length?stockBlock(dates)+window.ETF_VOLUME.render({base:window.ETF_BASE,market:window.ETF_MARKET,dates,metric:volMetric,english})+
 '<details class="volumeOverlay"><summary>'+tr('叠加对比两条成交曲线','Overlay volume series')+'</summary>'+seriesGraph(title,points(0,3),'IBIT','ETHA + ETHB',unit)+seriesGraph(title,points(1,2),'ETHA','ETHB',unit)+'</details>'+
 '<h3>'+title+' · '+unit+'</h3>'+table:'<p>'+tr('该日及此前没有成交记录。','No sessions yet.')+'</p>')+'</section>';
}
function stockColumns(keys){
 return keys.flatMap(k=>[k+tr(' 成交量(股)',' shares'),...(k===volumeKeys[3]?[]:[k+' VWAP (USD)']),k+tr(' 估算成交额(USD)',' est. turnover (USD)')]);
}
function stockValues(d,keys=volumeKeys){
 const items=stockSummary([d]);
 return items.filter(v=>keys.includes(v.symbol)).flatMap(v=>[v.shares,...(v.symbol===volumeKeys[3]?[]:[v.vwap]),v.usd]);
}
function saveStockCSV(){
 const dates=stockSpan();if(!dates.length)return;
 const lines=[[tr('纽约交易日','New York date'),...stockColumns(volumeKeys)],...dates.map(d=>[d,...stockValues(d)])];
 const data='\ufeff'+lines.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
 deliverFile(new Blob([data],{type:'text/csv;charset=utf-8'}),'IBIT_ETHA_ETHB_'+dates[0]+'_'+dates.at(-1)+'.csv');
}
function stockStamp(sheet,dates,wide=false){
 const {label,box,ink,blue,muted}=sheet;
 const all=stockSummary(dates);
 if(wide){
  box(63,966,1470,109,'#edf4f8');
  label(tr('二级市场 · 成交股数 / 估算成交额（USD）','Market volume · Shares / estimated turnover (USD)')+'   ·   Alpaca SIP / VWAP',78,983,1390,16,muted);
  all.forEach((v,j)=>{
   const x=80+j*364;
   label(v.symbol+'   '+shareCount(v.shares)+tr(' 股',' sh'),x,1014,335,18,ink,600);
   label(stockCash(v.usd),x,1050,335,23,blue,700);
  });
  return;
 }
 const rows=asset==='BTC'?all.slice(0,1):all.slice(1);
 box(761,945,773,149,'#edf4f8');
 label('成交量 · 股',777,964,201,17,blue,650);
 label('VWAP · USD / 股',1271,964,207,17,muted,550,'right');
 label('估算成交额 · USD',1518,964,237,17,muted,550,'right');
 rows.forEach((v,j)=>{
  const y=rows.length===1?1016:1001+j*35;
  label(v.symbol,777,y,146,18,ink,650);
  label(shareCount(v.shares),1093,y,156,18,ink,600,'right');
  label(j===2?'分别折算':stockPrice(v.vwap),1271,y,160,18,muted,550,'right');
  label(stockCash(v.usd),1518,y,232,19,blue,700,'right');
 });
 if(rows.length===1)label('美股二级市场成交额与基金净申赎分开统计。',777,1067,715,16,muted);
}

function toolRow(){
 const pages=[['',tr('日报','Daily')],['volume',tr('成交量','Volume')],['issuer',tr('机构','Issuers')],['study',tr('机构排行与回看','Research')],['week',tr('周报','Week')],['month',tr('月报','Month')]];
 const save=!lens&&current.date?'<button type="button" class="briefSave" data-do="briefPNG" title="'+
  esc(asset+' · '+current.date+tr(' · 保存带 @PhyrexNi 水印的横版简报',' · Save a landscape brief with the @PhyrexNi watermark'))+'">'+
  ico('download',17)+tr('保存 PNG','Save PNG')+'<span>'+asset+tr(' 简报',' brief')+'</span></button>':'';
 return '<div class="readerTools"><div class="readerTabs">'+pages.map(([v,t])=>actionBtn('reader',v,t,lens===v)).join('')+'</div><div class="readerModes">'+
 (save?duoBriefButton()+save:'')+actionBtn('language','',tr('English','中文'),english)+actionBtn('appearance','',night?tr('浅色','Light'):tr('深色','Dark'),night)+'</div></div>';
}
function theme(){
 const root=document.documentElement;
 if(!root)return;
 root.dataset.night=night?'1':'0';root.lang=english?'en':'zh-CN';
}
function openView(view,k){
 if(!['','week','month','issuer','volume','study'].includes(view))return;
 if(k&&Object.hasOwn(brandNames,k))issuerKey=k;
 if(view&&!current.date){toast(tr('请选择有日期的记录。','Choose a dated record.'));return}
 close();lens=view;reviewJump=true;render();window.scrollTo(0,0)
}
function compactHeader(){
 const label=tr('现货 ETF','Spot ETFs');
 return '<div class="readerHead"><div class="readerTabs">'+['BTC','ETH'].map(a=>actionBtn('asset',a,a,a===asset)).join('')+'</div>'+
 '<strong>'+label+'</strong><div class="readerDate"><button data-do="prev" aria-label="Previous" '+(current.index?'':'disabled')+'>‹</button>'+
 '<input type="date" aria-label="New York date" min="'+S().start+'" max="'+S().end+'" value="'+esc(current.date)+'" id="readerDate">'+
 '<button data-do="next" aria-label="Next" '+(current===latest()?'disabled':'')+'>›</button></div>'+
 actionBtn(followLatest?'pinDay':'latest','',followLatest?tr('固定日期','Pin date'):tr('跟随最新','Latest'),false)+'</div>';
}
const onScreenData=()=>JSON.stringify(window.ETF_BASE)+';\nwindow.ETF_MARKET='+JSON.stringify(window.ETF_MARKET);
function serializedData(){
 return 'window.ETF_BASE='+onScreenData().replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029')+';\n';
}
let receipt={state:'pending'},checkSequence=0,localDigest='';
function matchesRelease(m,hash){
 return m?.version===hash&&Number.isFinite(Date.parse(m.updated))&&
  traded.every(k=>m.volumeThrough?.[k]===(Object.keys(sipBook[k]||{}).at(-1)??null))&&['BTC','ETH'].every(a=>{
  const r=db[a].days.at(-1),s=m.sheets?.[a];
  return s&&s.count===db[a].days.length&&s.column===r.col&&s.date===r.date&&s.total===r.total&&s.delta===r.delta&&
   s.held===r.p.filter(p=>p[0]!=null).length&&s.complete===r.p.filter(p=>p.every(Number.isFinite)).length;
 });
}
function statusBody(){
 const {state,info}=receipt,stale=state==='stale',success=state==='ok';
 const cutoff=[db.BTC.end,db.ETH.end].sort().at(-1);
 const gaps=traded.filter(k=>!Number.isFinite(sipBook[k]?.[cutoff]?.[1]));
 const issue=(db.BTC.end!==db.ETH.end?tr('两表日期不同','Dates differ'):'')+
  (gaps.length?tr(' 成交数据未齐 ',' Volume pending ')+gaps.join(' / '):'');
 const label=success?tr('版本已核对','Version verified'):stale?tr('版本不一致，请刷新','Version mismatch · reload'):state==='pending'?tr('核对中','Verifying'):tr('未能联网核对','Verification unavailable');
 const time=success?new Date(Date.parse(info.updated)+8*3600000).toISOString().slice(0,16).replace('T',' ')+' SGT':'';
 const rows=['BTC','ETH'].map(a=>{
  const r=db[a].days.at(-1),valid=r.funds.filter(g=>Number.isFinite(g.hold)&&Number.isFinite(g.chg)).length;
  const absent=r.funds.filter(g=>g.hold==null||g.chg==null).map(g=>g.code);
  return '<div><b>'+a+' · '+r.date+'</b> '+valid+'/'+r.funds.length+' '+tr('只持仓和日变齐全','funds with holdings and change')+
   (absent.length?' · '+tr('未披露 ','Missing ')+esc(absent.join(', ')):'')+(r.covered===false?tr(' · 美国持仓缺失',' · US missing'):'')+
   '<small>'+db[a].days.length+' '+tr('条记录','rows')+' · '+digits(r.total,2,8)+' '+a+' · '+issuerVal(r.delta)+'</small></div>';
 }).join('');
 const dates=db.BTC.end===db.ETH.end?db.BTC.end:'BTC '+db.BTC.end+' / ETH '+db.ETH.end;
 return '<summary><span>'+tr('最新披露 ','Latest ')+dates+'</span> <span class="checkBadge '+state+'">'+label+'</span>'+(issue?'<span class="checkBadge stale">'+esc(issue)+'</span>':'')+(time?'<span>'+tr('数据更新 ','Updated ')+time+'</span>':'')+'</summary>'+
 '<div class="receiptRows">'+rows+'<div><small>'+tr('成交数据截至 ','Volume through ')+traded.map(k=>k+' '+esc(Object.keys(sipBook[k]||{}).at(-1)||'—')).join(' · ')+'</small>'+tr('核对当前数据与网站发布清单。完整度按当日列示的产品统计，披露日期为纽约时间。','The loaded data are checked against the published manifest. Coverage uses listed products. Dates are in New York time.')+
 (success?' · '+esc(info.version):'')+' '+actionBtn('verifyNow','',tr('重新核对','Retry'))+(stale?actionBtn('reloadSite','',tr('刷新页面','Reload')):'')+'</div></div>';
}
function receiptPanel(){return '<details id="receipt" class="receipt" '+(receipt.state==='stale'?'open':'')+'>'+statusBody()+'</details>'}
async function verifyRelease(){
 const id=++checkSequence;
 try{
  const result=await fetch('release.json?check='+Date.now(),{cache:'no-store'});
  if(!result.ok)throw Error('release');
  const info=await result.json();
  if(!localDigest){
   const bytes=new TextEncoder().encode(serializedData());
   const digest=await crypto.subtle.digest('SHA-256',bytes);
   localDigest=Array.from(new Uint8Array(digest).slice(0,6),n=>n.toString(16).padStart(2,'0')).join('');
  }
  if(id!==checkSequence)return;
  receipt={state:matchesRelease(info,localDigest)?'ok':'stale',info};
 }catch{if(id!==checkSequence)return;receipt={state:'unavailable'}}
 const target=$('#receipt');
 if(target){target.innerHTML=statusBody();if(receipt.state==='stale')target.open=true}
}
function watchRelease(){
 verifyRelease();
 window.addEventListener('online',verifyRelease);
 let last=Date.now();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>60000){last=Date.now();verifyRelease()}});
 setInterval(()=>{if(!document.hidden){last=Date.now();verifyRelease()}},300000);
}
function dataSignals(f){
 const rows=f.sample?.slice(0,90)||[];
 if(!f.usable||rows.length<6)return [];
 const out=[];
 if(rows.length>=30){
  const n=rows.length===90?90:30;
  const sample=rows.slice(0,n),rank=sample.filter(r=>Math.abs(r.delta)<=Math.abs(f.row.delta)).length;
  out.push(tr('净变化绝对值 · 近 '+n+' 日第 '+digits(rank/n*100,1,1)+' 百分位','Absolute change · '+n+' sessions · '+digits(rank/n*100,1,1)+' percentile'));
 }
 const six=rows.slice(0,6).reverse();
 if(six.every(r=>r.p.every(([h],i)=>Number.isFinite(h)===Number.isFinite(f.row.p[i][0])))){
  const series=six.map(r=>({date:r.date,h:r.total,d:r.delta,price:priceAt(f.asset,r.date)}));
  const d=sigWindows(series,5)[0];
  if(d&&d.kind!=='same')out.push(tr('近 5 日背离 · 价格 ','5-session divergence · price ')+pct(d.price,true)+tr('，持仓 ',', holdings ')+pct(d.hold,true));
 }
 return out;
}
function signalLine(f){
 const lines=dataSignals(f);
 return lines.length?'<div class="signalLine">'+lines.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'';
}

function zoomButton(){return '<button data-do="openChart" class="zoomBtn" type="button">'+tr('全屏','Expand')+'</button>'}
function toggleGraph(el){
 const box=el.closest('.readerGraph,.chartbox');
 if(!box)return;
 const on=box.classList.toggle('expandedPlot');
 el.textContent=on?tr('退出全屏','Exit'):tr('全屏','Expand');
 el.setAttribute('aria-pressed',String(on));
 requestAnimationFrame(()=>{if(box.classList.contains('chartbox'))plot();el.focus?.({preventScroll:true})});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.expandedPlot button[data-do="openChart"]')?.click?.()});
function metricBand(items){
 return '<div class="metricBand">'+items.map(([title,n,sub='',signed=true])=>'<div><small>'+esc(title)+'</small><b class="'+(signed?cl(n):'')+'">'+(n==null?'—':signed?issuerVal(n):digits(n,2,2))+'</b><small>'+esc(sub)+'</small></div>').join('')+'</div>';
}
function chartNumbers(points){
 const nums=points.flatMap(p=>[p.a,p.b]).filter(Number.isFinite);
 const low=Math.min(0,...nums),high=Math.max(0,...nums);
 return {low,high,range:high-low||1};
}
function chartPoints(points,left,top,w,h){
 const {low,high,range}=chartNumbers(points),x=i=>left+w*(points.length===1?.5:i/(points.length-1)),y=v=>top+(high-v)/range*h;
 return {x,y,levels:high===low?[0]:[high,(high+low)/2,low]};
}
function seriesGraph(title,points,first,second,unit){
 if(!points.length)return '';
 const {x,y,levels}=chartPoints(points,119,24,763,224);
 const draw=(k,color)=>{
  let path='',prev=false,dots='';
  points.forEach((p,i)=>{
   if(!Number.isFinite(p[k])){prev=false;return}
   const u=x(i),v=y(p[k]);
   path+=(prev?'L':'M')+u.toFixed(2)+' '+v.toFixed(2);
   if(points.length<=31||!prev||i===points.length-1)dots+='<circle cx="'+u+'" cy="'+v+'" r="3.3" fill="'+color+'"/>';
   prev=true;
  });
  return '<path d="'+path+'" stroke="'+color+'" fill="none" stroke-width="2.7" stroke-linejoin="round"/>'+dots;
 };
 const scale=levels.map(v=>'<path d="M119 '+y(v)+'H882" stroke="currentColor" opacity=".16"/><text x="108" y="'+(y(v)+5)+'" text-anchor="end">'+compactAxis(v)+'</text>').join('');
 const dates=[...new Set([0,Math.floor((points.length-1)/2),points.length-1])].map(i=>'<text x="'+x(i)+'" y="279" text-anchor="'+(!i?'start':i===points.length-1?'end':'middle')+'">'+esc(points[i].date)+'</text>').join('');
 const holes=points.map((p,i)=>!Number.isFinite(p.a)?'<path d="M'+x(i)+' 20v235" stroke="currentColor" opacity=".35" stroke-dasharray="3 5"/>':'').join('');
 return '<section class="readerGraph"><div class="between"><h3>'+esc(title)+' · '+esc(unit)+'</h3>'+zoomButton()+'</div><div class="readerLegend"><span>'+esc(first)+'</span>'+(second?'<span>'+esc(second)+'</span>':'')+'</div><div class="chartScroll"><svg viewBox="0 0 920 295" role="img" aria-label="'+esc(title)+'"><g fill="currentColor" font-size="16">'+scale+dates+'</g><path d="M119 '+y(0)+'H882" stroke="currentColor" opacity=".38"/>'+holes+draw('a','#3185d5')+(second?draw('b','#d88a27'):'')+'</svg></div></section>';
}
function compactAxis(v){
 const n=Math.abs(v);
 return n>=1e9?digits(v/1e9,0,2)+'B':n>=1e6?digits(v/1e6,0,2)+'M':n>=1e4?digits(v/1000,0,2)+'K':digits(v,0,n&&n<1?6:2);
}
function issuerModel(){
 const win=peerWindow(current.date,peerSpan),pair=win.pairs.find(p=>p.scope===issuerKey);
 const f=window.ETF_DAILY.facts(asset,S(),current.index,90);
 const model=window.ETF_DAILY.issuers(S(),f,peerSpan);
 const codes=duoScopes[issuerKey][asset==='BTC'?1:2];
 const group=model?.groups.find(g=>g.region==='美国'&&codes.every(t=>g.parts.some(p=>p.code===t)));
 const ok=!!group&&model.from===win.dates[0]&&f.sample.slice(0,peerSpan).every((r,i)=>r.date===win.dates.at(-1-i));
 const share=ok?ratio(Math.abs(group.net),model.offset.up+model.offset.down):null;
 const data=win.dates.map((date,i)=>{
  const list=dateSet(date),r=list.length===1?list[0]:null;
  const stats=r&&window.ETF_DAILY.issuers(S(),window.ETF_DAILY.facts(asset,S(),r.index));
  const leg=stats?.groups.find(g=>g.region==='美国'&&codes.every(t=>g.parts.some(p=>p.code===t)));
  return {date,a:leg?stats.net:null,b:leg?leg.rest:null,own:leg?.net??null,btc:pair.daily[i].a,eth:pair.daily[i].b};
 });
 return {pair,data,share,group:ok?group:null,net:ok?model.net:null,scope:f.scope,from:win.dates[0],to:current.date};
}
function issuerPage(){
 const {pair:p,data,share,group:g,net,scope,from,to}=issuerModel(),name=firmTitle(issuerKey);
 const codes=flowFundName(issuerKey,'BTC')+' / '+flowFundName(issuerKey,'ETH');
 const change=g&&net&&g.rest&&Math.sign(net)!==Math.sign(g.rest);
 const concentration=share==null?'':tr('机构净变化绝对值占比 ','Share of absolute issuer net changes ')+pct(share);
 const reason=!g?tr('完整可比日不足，区间净额留空。','Not enough comparable days to calculate totals.'):change?tr('剔除'+name+'后，净变化方向反转。','The direction reverses without '+name+'.'):'';
 const main=metricBand([[tr('全部产品','All products'),net,asset],[name,g?.net,g?g.parts.map(x=>x.code).join(' + '):''],[tr('其余机构','Other issuers'),g?.rest,asset]]);
 const peers=Object.keys(brandNames).map(k=>actionBtn('firm',k,esc(firmTitle(k)),issuerKey===k)).join('');
 const times=[7,30,90].map(n=>actionBtn('setSpan',n,n+tr(' 交易日',' sessions'),n===peerSpan)).join('');
 const quality=p.issues.length||p.breaks.length?'<details class="readerNotes"><summary>'+tr('核对缺报与持仓差异','Coverage and reconciliation')+' · '+(p.issues.length+p.breaks.length)+'</summary><p>'+esc(p.issues.map(t=>english?t.slice(0,14)+' unavailable':t).concat(p.breaks.map(t=>t+tr(' 持仓差与日变不同',' holdings difference differs from reported change'))).join(' / '))+'</p></details>':'';
 const diffText=english?'Combined US products. Each day’s net quantity change is valued at its 16:00 New York price. Both legs must be complete.':'仅统计美国产品。每日合并机构旗下产品后，按当日纽约 16:00 价格估算，两边均完整才汇总。';
 return '<section class="panel readerPanel"><div class="readerSelector">'+peers+'</div><div class="between readerInfo"><h2>'+esc(name)+' · '+asset+'</h2><div class="readerTabs">'+times+'</div></div>'+
 '<p>'+from+' — '+to+' · '+(english?regionEN(scope):esc(scope))+'</p>'+main+
 '<div class="readerBlurb">'+(reason?'<strong>'+esc(reason)+'</strong> ':'')+esc(concentration)+(g?' · '+tr('增持 '+g.up+' 日，减持 '+g.down+' 日',g.up+' up / '+g.down+' down sessions'):'')+'</div>'+
 seriesGraph(tr('逐日净变化','Daily change'),data,tr('全部产品','All products'),tr('剔除','Excluding ')+name,asset)+
 '<h2>'+tr('同一机构的双币资金偏好','BTC and ETH by issuer')+'</h2><p>'+esc(codes)+' · '+p.n+'/'+peerSpan+tr(' 日有效',' valid sessions')+'</p>'+
 metricBand([['BTC · USDT',p.BTC?.shown.net,flowFundName(issuerKey,'BTC')],['ETH · USDT',p.ETH?.shown.net,flowFundName(issuerKey,'ETH')]])+
 seriesGraph(tr('逐日净变化估值','Estimated daily net change'),p.daily,'BTC','ETH','USDT')+
 (issuerKey==='blackrock'?stockBlock(stockDates(from,to),true):'')+
 '<p>'+diffText+' '+tr('占比分母为各机构区间净变化绝对值之和。缺值断线，持仓差异保留原表日变。','Shares use the sum of absolute net changes. Gaps remain blank. Reported changes take priority over balance differences.')+'</p>'+quality+
 '<div class="readerActions">'+actionBtn('firmPNG','',tr('保存双图','Save charts'))+actionBtn('firmCSV','','CSV')+'</div>'+
 '<details class="readerNotes"><summary>'+tr('核对每日记录','Daily breakdown')+'</summary>'+readerTable([tr('纽约日期','NY date'),asset,name,tr('其余机构','Others'),'BTC · USDT','ETH · USDT'],data.map(d=>[d.date,d.a,d.own,d.b,d.btc,d.eth]))+'</details></section>';
}
function readerTable(labels,rows){
 return '<div class="readerTable"><table><thead><tr>'+labels.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>typeof x==='string'?'<td>'+esc(x)+'</td>':'<td class="'+cl(x)+'">'+(x==null?'—':issuerVal(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function saveIssuerCSV(){
 const m=issuerModel(),rows=[['NY Date',asset+' all',asset+' '+brandNames[issuerKey],asset+' excluding '+brandNames[issuerKey],'BTC value (USDT)','ETH value (USDT)'],...m.data.map(d=>[d.date,d.a,d.own,d.b,d.btc,d.eth])];
 deliverFile(new Blob(['\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),asset+'_'+issuerKey+'_'+m.from+'_'+m.to+'.csv');
}
function drawSeriesImage(c,page,top,title,points,labels){
 const {box,label,ink,muted,rule}=page;
 const {x,y,levels}=chartPoints(points,223,top+85,1260,216);
 box(44,top,1512,370);label(title,72,top+41,755,25,ink,650);
 levels.forEach(v=>{box(216,y(v),1280,1,rule);label(compactAxis(v),198,y(v),144,19,muted,500,'right')});
 box(216,y(0),1280,1,'#94a6b8');
 labels.forEach((name,j)=>{
  const color=j?'#c97916':'#246fb0',k=j?'b':'a';
  label(name,1160+j*356,top+41,329,20,color,650,'right');
  let joined=false;c.beginPath();c.lineWidth=3;c.strokeStyle=color;c.lineJoin='round';
  points.forEach((p,i)=>{
   if(!Number.isFinite(p[k])){joined=false;return}
   const u=x(i),v=y(p[k]);
   if(joined)c.lineTo(u,v);else c.moveTo(u,v);
   if(points.length<=31||!joined)box(u-3,v-3,6,6,color);joined=true;
  });c.stroke();
 });
 for(const i of new Set([0,Math.floor(points.length/2),points.length-1]))label(points[i].date,x(i),top+339,140,18,muted,400,'center');
}
function drawIssuerImage(c,m){
 const name=firmTitle(issuerKey),p=m.pair;
 const sheet=printSheet(c,1170,name+'  /  '+asset+' '+tr('现货 ETF','spot ETFs'),m.from+' — '+m.to+'  ·  NY',flowFundName(issuerKey,'BTC')+'   /   '+flowFundName(issuerKey,'ETH')+'   ·   '+p.n+'/'+peerSpan+tr(' 日双币估值齐全',' complete paired sessions'));
 sheet.tiles([[tr('全部','All')+' '+asset,m.net,true,english?regionEN(m.scope):m.scope],[name,m.group?.net,true,asset],[tr('其他机构','Other issuers'),m.group?.rest,true,asset],['BTC · USDT',p.BTC?.shown.net,true,name],['ETH · USDT',p.ETH?.shown.net,true,name]]);
 drawSeriesImage(c,sheet,332,tr('逐日净变化','Daily change')+' · '+asset,m.data,[tr('全部产品','All products'),tr('剔除','Excluding ')+name]);
 drawSeriesImage(c,sheet,720,name+tr(' · 逐日净变化估值',' · Daily estimates')+' · USDT',p.daily,['BTC','ETH']);
 sheet.finish(tr('双币估值仅含美国产品，按每日净变化与纽约 16:00 价格计算。缺值断线。','US products for paired estimates, valued daily at 16:00 New York. Gaps indicate unavailable data.'));
}
function saveIssuerImage(){
 const model=issuerModel();
 pngFile(asset+'_'+issuerKey+'_'+model.from+'_'+model.to,1170,c=>drawIssuerImage(c,model));
}

function regionEN(scope){
 const names={'美国':'US','香港':'Hong Kong','加拿大':'Canada','德国':'Germany','巴西':'Brazil','澳大利亚':'Australia','英国':'UK','瑞士':'Switzerland','欧洲':'Europe'};
 return scope.split('、').map(r=>names[r]||'Other markets').join(' / ');
}
function periodReport(kind=lens){
 const to=current.date,weekly=kind==='week',monthly=kind==='month';
 const start=weekly?add(to,-((dt(to).getUTCDay()+6)%7)):monthly?to.slice(0,7)+'-01':to;
 const rows=series().slice(0,current.index+1).filter(r=>r.date>=start);
 const f=window.ETF_DAILY.facts(asset,S(),current.index,90);
 const valid=rows.filter(r=>r.index>0&&Number.isFinite(r.delta));
 const net=valid.length===rows.length?sumUnits(valid.map(r=>r.delta)):null;
 const up=valid.filter(r=>r.delta>0),down=valid.filter(r=>r.delta<0);
 const hi=up.sort((a,b)=>b.delta-a.delta)[0],lo=down.sort((a,b)=>a.delta-b.delta)[0];
 const flags=[];
 if(rows.some(r=>r.dup))flags.push(tr('同日多列按所选原列顺序计入','Repeated dates use source column order'));
 if(new Set(rows.map(r=>r.regions.join('|'))).size>1)flags.push(tr('披露地区有变化','Coverage changed'));
 if(rows.some(r=>!r.covered))flags.push(tr('含部分披露记录','Partial disclosures'));
 if(valid.length!==rows.length)flags.push(tr('有初始持仓或日变缺失，暂停合计','Initial balance or missing changes, total withheld'));
 const comparable=f.sample?.length>=rows.length;
 if(!comparable&&!flags.length)flags.push(tr('期间记录不可连续比较','Non-comparable records'));
 const model=comparable?window.ETF_DAILY.issuers(S(),f,rows.length):null;
 const top=model?.groups.find(g=>g.net!==0);
 const amount=top?(english?top.parts.map(p=>p.code).join(' + '):issuerName(top))+' '+issuerVal(top.net)+' '+asset:'';
 const from=rows[0].date,title=weekly?tr('周报','Weekly'):monthly?tr('月报','Monthly'):tr('日报','Daily');
 const range=from===to?to:from+' — '+to;
 const summary=[asset+' '+tr('现货 ETF ','Spot ETF ')+title+' · '+range+' · NY'+(current.dup?' · '+current.col:''),
  tr('截至 ','Through ')+to+' · '+rows.length+tr(' 条记录',rows.length===1?' record':' records')+' · '+tr('期末持仓 ','Closing holdings ')+digits(current.total,2,2)+' '+asset,
  tr('累计日变 ','Reported change ')+(net==null?'—':issuerVal(net))+' '+asset+' · '+tr('增持 ','Up ')+up.length+' / '+tr('减持 ','Down ')+down.length+' / '+tr('持平 ','Flat ')+(valid.length-up.length-down.length)];
 if(amount)summary.push(tr('机构净变化绝对值最大 · ','Largest issuer change · ')+amount+tr('，其余合计 ',', others ')+issuerVal(top.rest)+' '+asset);
 if(hi||lo)summary.push([[hi,tr('最大增持','Largest increase')],[lo,tr('最大减持','Largest decrease')]].filter(([d])=>d).map(([d,t])=>t+' '+d.date+(d.dup?' '+d.col:'')+' '+issuerVal(d.delta)).join(' · '));
 summary.push(...volumeLines(asset,weekly||monthly?stockDates(start,to):[to]));
 if(flags.length)summary.push(flags.join(' · '));
 const points=rows.map(r=>({date:r.date+(r.dup?' '+r.col:''),a:r.index>0?r.delta:null}));
 return {title,range,start,to,from,rows,flags,net,hi,lo,up:up.length,down:down.length,amount,model,top,points,summary:summary.join('\n')};
}
function reportActions(){
 return '<div class="readerActions">'+actionBtn('periodCopy','',tr('复制摘要','Copy summary'))+actionBtn('periodImage','',tr('保存图片','Save image'))+actionBtn('periodCSV','',tr('导出 CSV','Export CSV'))+'</div>';
}
function calendarReport(){
 const p=periodReport(),n=p.rows.length;
 const firms=p.model?.groups.map(g=>[english?g.parts.map(f=>f.code).join(' + '):issuerName(g),g.net,g.rest,String(g.up)+' / '+g.down]);
 const table=firms?'<h3>'+tr('机构贡献','Issuer changes')+'</h3>'+readerTable([tr('机构','Issuer'),asset,tr('其余机构','Others'),tr('增 / 减天数','Up / down')],firms):'<p>'+tr('产品披露不连续或范围改变，暂停机构排名。','No issuer ranking across reporting changes.')+'</p>';
 return '<section class="panel readerPanel"><div class="readerInfo between"><h2>'+asset+' '+p.title+' · '+tr('截至 ','Through ')+p.to+'</h2>'+reportActions()+'</div>'+
 '<p>'+p.range+' · '+n+tr(' 条原表记录，按纽约日期统计。',n===1?' record · New York date.':' records · New York dates.')+'</p>'+
 metricBand([[tr('累计日变','Reported change'),p.net,asset],[tr('期末持仓','Closing holdings'),current.total,asset,false],[tr('最大增持','Largest increase'),p.hi?.delta,p.hi?.date],[tr('最大减持','Largest decrease'),p.lo?.delta,p.lo?.date]])+
 '<p>'+tr('增持 '+p.up+' 条，减持 '+p.down+' 条。','Up '+p.up+' / down '+p.down+'. ')+(p.top?tr('按净变化绝对值，','Largest change · ')+esc(p.amount)+tr(' 排首位，其余机构合计 ',', all other issuers ')+issuerVal(p.top.rest)+' '+asset:'')+'</p>'+
 (p.flags.length?'<p class="reportWarning">'+esc(p.flags.join(' · '))+'</p>':'')+
 stockBlock(stockDates(p.start,p.to),true)+
 seriesGraph(tr('逐日净变化','Daily changes'),p.points,asset,'',asset)+table+
 '<details class="readerNotes"><summary>'+tr('逐日明细','Daily records')+'</summary>'+readerTable([tr('纽约日期','Date'),tr('原列','Column'),tr('持仓','Holdings'),tr('净变化','Change')],p.rows.map(r=>[r.date,r.col,digits(r.total,2,8),r.delta]))+'</details></section>';
}
async function copyPeriodText(){
 const text=periodReport().summary;
 try{await navigator.clipboard.writeText(text);toast(tr('已复制','Copied'))}
 catch{modal(tr('复制摘要','Copy summary'),'<textarea class="field dailyText" readonly>'+esc(text)+'</textarea>');$('.dailyText').select()}
}
function drawPeriodImage(c,p){
 const daily=lens==='',name=asset+' '+tr('现货 ETF ','Spot ETF ')+p.title;
 const sheet=printSheet(c,1160,name,p.range+'  ·  NY'+(current.dup?'  /  '+current.col:''),
  tr('截至 ','Through ')+p.to+'    /    '+p.rows.length+tr(' 条记录',p.rows.length===1?' record':' records')+'    /    '+tr('增持 ','Up ')+p.up+'    /    '+tr('减持 ','Down ')+p.down);
 const {tiles,box,label,ink,muted,color,num}=sheet;
 tiles([[tr('累计日变','Reported change'),p.net,true,asset],[tr('期末持仓','Closing holdings'),current.total,false,asset],
 daily?['7 sessions',current.seven,true,asset]:[tr('最大增持','Largest increase'),p.hi?.delta,true,p.hi?.date||'—'],
 daily?['Month to date',current.month,true,asset]:[tr('最大减持','Largest decrease'),p.lo?.delta,true,p.lo?.date||'—']]);
 const points=daily?window.ETF_DAILY.facts(asset,S(),current.index,7).window.map(r=>({date:r.date,a:r.delta})):p.points;
 if(points.length)drawSeriesImage(c,sheet,332,tr('每日净变化','Daily net changes'),points,[asset]);
 else{box(44,332,1512,370);label('Fewer than 7 comparable sessions',77,487,1340,24,muted)}
 box(44,716,1512,366);
 label(tr('按净变化绝对值排序 · 前五家机构','Top five issuers by absolute net change'),74,758,780,24,ink,650);
 label(tr('区间净变化','Net change'),1160,758,300,20,muted,500,'right');
 label(tr('剔除后其余合计','Remaining issuers'),1500,758,300,20,muted,500,'right');
 if(p.model)p.model.groups.slice(0,5).forEach((g,i)=>{
  const y=796+i*37;
  if(i%2===0)box(64,y-17,1468,35,'#f2f6fb');
  label((english?'':issuerName(g)+'  /  ')+g.parts.map(f=>f.code).join(' + '),78,y,752,22,ink,600);
  label(num(g.net,true),1160,y,300,22,color(g.net),650,'right');
  label(num(g.rest,true),1500,y,295,22,color(g.rest),650,'right');
 });else label(tr('区间披露范围或产品不连续，暂停机构排名。','Incomplete coverage, ranking withheld.'),81,909,1300,23,muted);
 stockStamp(sheet,daily?[current.date]:stockDates(p.start,p.to),true);
 sheet.finish(p.flags.join(' · ')||tr('截至所选纽约日期，逐笔累计独立日变，不计入初始持仓。单位 ','Changes through the selected New York date, excluding initial balances. Unit ')+asset);
}
function savePeriodImage(){
 const p=periodReport();
 pngFile(asset+'_'+(lens||'daily')+'_'+p.to+(current.dup?'_'+current.col:'')+(english?'_EN':''),1160,c=>drawPeriodImage(c,p));
}
function englishDaily(){
 const f=window.ETF_DAILY.facts(asset,S(),current.index,90),groups=issuerView({f}),selected=groups.selected;
 const week=groups.week;
 const rate=a=>a?.offset.percent==null?'—':digits(a.offset.percent,2,2)+'%';
 const balances=metricBand([['Holdings',current.total,asset,false],['Daily change',current.delta,asset],['7 sessions',current.seven,asset],['Month to date',current.month,asset]]);
 const keys=Object.keys(brandNames).map(k=>actionBtn('firm',k,brandNames[k])).join('');
 return '<section class="panel readerPanel"><div class="between readerInfo"><h2>'+asset+' Spot ETF · '+current.date+'</h2>'+reportActions()+'</div><p>New York · '+esc(regionEN(f.scope))+' · '+esc(current.col)+'</p>'+balances+signalLine(f)+
 '<p>Offset between issuers · Daily '+rate(groups.single)+' / 7 sessions '+rate(week)+'. The smaller side is divided by the larger side.</p>'+
 (f.warning?'<p class="reportWarning">Limited history or changes in coverage. Non-comparable periods are left blank.</p>':'')+
 stockBlock([current.date],true)+
 '<h3>Issuer comparison</h3><div class="readerSelector">'+keys+'</div>'+
 (selected?'<p>Top issuer by absolute change · '+selected.span+' session(s) · '+esc(selected.groups[0].parts.map(p=>p.code).join(' + '))+' '+issuerVal(selected.groups[0].net)+' '+asset+'</p>':'')+
 '<h3>Products · '+asset+'</h3>'+readerTable(['Ticker','Holdings','Daily','7 sessions'],current.funds.map(p=>[p.code,digits(p.hold,2,8),p.chg,fullChanges(current,p.id,7)]))+
 '<div class="readerActions">'+actionBtn('enCSV','','Download history CSV')+'</div></section>';
}

function originalReport(a,row){
 if(row.dup||!/^\d{4}-\d\d-\d\d$/.test(row.date)||!['BTC','ETH'].includes(a))return '';
 const d=row.date;
 let revision;
 try{revision=JSON.parse($('#daily-archive')?.textContent||'{}')[a+'-'+d]}catch{return ''}
 if(!/^[0-9a-f]{12}$/.test(revision))return '';
 const href='reports/'+d+'/'+a+'-ETF-'+d+'.png?v='+revision;
 return '<a class="btn micro originalReport" download="'+a+'_现货ETF日报_'+d+'.png" href="'+href+'" target="_blank" rel="noopener" title="原版六图日报 · 月内、年内及上市以来按持仓差计算">下载原版日报</a>';
}
function dailyCard(){
 const notes=dailyNotes(asset,current);
 if(!notes)return '';
 const {one:{title,paragraphs,f,omissionLine,comparisonLine,productLine},both}=notes;
 const meta=asset+' · '+f.row.date+' · '+f.scope+' · '+f.row.col+' 列';
 const official=notes.one.editorial;
 const chart=issuerPanel(notes.one),highlight=official?'':dailyFocus(notes.one);
 const archive=window.ETF_ARCHIVE?.bar(asset,current)||'';
 const contribution=window.ETF_IMPACT?.render(asset,S(),current,issuerSpan,f,issuerName)||'';
 const original=originalReport(asset,current),simple=button('reportPNG','保存简图','','soft micro','title="按当前口径及机构周期导出看板简图"');
 const picture=original||simple;
 const rest=notes.one.rankLine?rankCheck(notes.one):'';
 const body=paragraphs.filter(s=>s!==notes.one.rankLine).map(s=>'<p>'+esc(s)+'</p>').join('');
 const digest=chart?button('copyDigest','复制摘要','copy','plain micro','title="日期、总持仓、净变化和当前所选期间的前三家机构"'):'';
 const copy=button('copyBrief',official?'复制正式简介':'复制日报',chart?'':'copy','plain micro');
 const twin=both?button('copyBriefs','复制双币日报','','plain micro'):'';
 return '<section class="panel dailyCard" aria-label="现货 ETF 日报"><div class="dailyMeta"><div><b>现货 ETF 日报</b><span>'+esc(meta)+'</span>'+dateMode()+'</div><div class="dailyButtons">'+picture+digest+copy+twin+'</div></div>'+
  '<div class="briefGrid'+(chart?' withOrgs':'')+'"><div class="briefLead"><h2>'+esc(official?asset+' 现货 ETF · '+current.date:title)+'</h2>'+highlight+quickBalances(f)+(official?'':signalLine(f))+'<div class="dailyBody">'+body+
  (rest?'<details class="longNote"><summary>历史排名与样本</summary>'+rest+'</details>':'')+'</div>'+
  (f.warning?'<p class="dailyCaution">'+esc(f.warning)+'</p>':'')+'</div>'+chart+'</div>'+archive+
  (f.window.length===7?'<details class="briefAudit"><summary><span>近七个交易日 <b class="'+cl(f.net)+'">'+issuerVal(f.net)+' '+asset+'</b></span><span>明细与试算</span></summary>'+
    (original||official?'<div class="archiveStrip"><small>简图跟随看板设置</small><div>'+(original?simple:'')+(official?button('copyFull','复制详细数据','','soft micro'):'')+'</div></div>':'')+
    dailyCheck(f,omissionLine)+periodAudit(f,comparisonLine,productLine)+'</details>':'')+'</section>'+contribution
}
function overview(){
 const live=inlineLayout?.view===panelPref(),p=live?inlineLayout:panelPref();
 return (live?layoutTools():panelBar())+msg()+(live?'':dailyCard())+(live||!current.date?'':'<section class="panel stockHome">'+stockBlock([current.date],true)+'</section>')+(live?'':basisControls())+customStats()+(live?'':peerPanel())+`<div class="workGrid ${p.compact?'tight':''} ${live?'layoutEditing':''}">${p.items.map(({key,w,height},i)=>{
  let s=widgetBody(key);
  if(!['shares','table','trend'].includes(key))s=`<section class="panel">${s}</section>`;
  if(live)s=layoutTile(p.items[i],i)+s.replace('<section ','<section inert ');
  return `<div class="workTile tile-${key}" style="--span:${w}" data-widget="${key}" data-height="${height||'auto'}">${s}</div>`
 }).join('')||'<div class="layoutEmpty">可从「添加组件」选择图表或明细。</div>'}</div>`
}




// The edit session owns only positions, density and sizes, never the stored view.
let inlineLayout=null,layoutDrag=null;
const layoutWidths=[2,3,4,6];
function layoutTools(){
 const p=inlineLayout;
 const available=Object.keys(WIDGETS).filter(k=>!p.items.some(o=>o.key===k));
 return `<section class="layoutTools" aria-label="调整面板布局">
 <div class="layoutRow"><strong>调整布局 <span>·　${esc(p.view.name)}</span></strong>
 <button type="button" data-layout="cancel" class="btn micro plain">取消</button>
 <button type="button" data-layout="copy" class="btn micro">另存为</button>
 <button type="button" data-layout="save" class="btn micro primary">保存布局</button></div>
 <div class="layoutRow layoutOptions">
 <select class="field" aria-label="添加组件" data-layout="add" ${available.length?'':'disabled'}>${opts([['',available.length?'＋ 添加组件':'已添加全部'],...available.map(k=>[k,WIDGETS[k][0]])],'')}</select>
 <label><input type="checkbox" data-layout="tight" ${p.compact?'checked':''}>紧凑</label>
 <button type="button" class="btn micro plain" data-layout="undo" ${p.steps.length?'':'disabled'}>撤销</button>
 <small>拖动左侧手柄排序，或用箭头前后移动。<span>拖动右侧边缘可调整宽度。</span></small>
 </div></section>
 <small class="layoutMobileNote">拖动手柄或点击箭头排序。手机上每个组件单独一行，宽度设置在桌面生效。</small>`
}
function layoutTile(item,index){
 const {key,w,height}=item,title=WIDGETS[key][0];
 const button=(op,label,icon,off=false)=>`<button type="button" data-layout="${op}" aria-label="${label}${title}" title="${label}" ${off?'disabled':''}>${ico(icon,16)}</button>`;
 const resizable=['trend','compare','table'].includes(key);
 return `<div class="layoutTileBar" role="group" aria-label="${title}布局">
 <button type="button" class="layoutGrip" data-layout="grip" title="拖动排序或用方向键前后移动" aria-label="拖动或用方向键移动${title}" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown">${ico('drag',20)}<span>${index+1}</span></button>
 ${button('prev','前移','left',index===0)}${button('next','后移','right',index===inlineLayout.items.length-1)}
 <select class="field" data-layout="width" aria-label="${title}桌面宽度" title="桌面宽度">${opts(layoutWidths.map(n=>[n,widthLabels[n]]),w)}</select>
 ${resizable?`<select class="field" data-layout="height" aria-label="${title}高度" title="高度">${opts([['auto','自动高度'],['short','较矮'],['tall','加高']],height||'auto')}</select>`:''}
 ${button('remove','移除','cross')}</div>
 <div class="layoutSizer" role="slider" tabindex="0" title="左右拖动调整宽度" aria-label="调整${title}宽度" aria-valuemin="1" aria-valuemax="4" aria-valuenow="${layoutWidths.indexOf(w)+1}" aria-valuetext="${widthLabels[w]}" data-layout="resize"></div>`
}
function layoutRepaint(key='',control='grip'){
 render();
 const field=$(key?'[data-widget="'+key+'"] [data-layout="'+control+'"]':'[data-layout="'+control+'"]');
 if(!field)return;
 const target=field.disabled?field.closest('[data-widget]')?.querySelector('[data-layout="grip"]')||$('[data-layout="save"]'):field;
 target?.focus({preventScroll:true});
 const box=target?.getBoundingClientRect();
 if(box&&key&&(box.top<($('.layoutTools')?.offsetHeight||0)+8||box.bottom>window.innerHeight-10))
  target.closest('[data-widget]')?.scrollIntoView({block:'start'})
}
function layoutApply(items,compact,key,control){
 const p=inlineLayout;
 p.steps.push({items:p.items,compact:p.compact});if(p.steps.length>40)p.steps.shift();
 p.items=items;p.compact=compact;
 layoutRepaint(key,control)
}
function layoutChange(key,op,value,focus=op){
 const p=inlineLayout;if(!p||p.view!==panelPref())return;
 const items=dup(p.items),i=items.findIndex(o=>o.key===key),item=items[i];
 if(op==='add'){
  if(i>=0||!Object.hasOwn(WIDGETS,key))return;
  items.push({key,w:WIDGETS[key][2]});focus='grip'
 }else if(!item)return;
 else if(op==='remove'){
  if(items.length===1&&!p.view.metrics.length){toast('请至少保留一个组件或一个指标。');return}
  items.splice(i,1);key=items[Math.min(i,items.length-1)]?.key||'';focus=key?'grip':'add'
 }else if(op==='width'){
  if(!layoutWidths.includes(+value)||item.w===+value)return;
  item.w=+value
 }else if(op==='height'){
  if(value==='auto')delete item.height;
  else if(['short','tall'].includes(value))item.height=value;
  else return
 }else if(['prev','next','drop'].includes(op)){
  const to=op==='drop'?items.findIndex(o=>o.key===value):i+(op==='prev'?-1:1);
  if(to<0||to>=items.length||to===i)return;
  items.splice(to,0,items.splice(i,1)[0])
 }else return;
 layoutApply(items,p.compact,key,focus)
}
function layoutCommit(newName){
 const p=inlineLayout;if(!p||p.view!==panelPref())return;
 const copy=newName!==undefined;
 if(copy){
  if(panels.views.length>=24){toast('最多可保存 24 套面板。');return}
  const error=!newName.trim()?'请输入面板名称。':panels.views.some(v=>v.name===newName.trim())?'该名称已使用，请换一个名称。':'';
  if(error){$('#layoutCopyError').textContent=error;$('#layoutCopyName').focus();return}
 }
 const updated=sanitizeView({...p.view,name:copy?newName:p.view.name,items:p.items,compact:p.compact});
 const index=copy?panels.views.length:panels.active;
 panels.views[index]=updated;inlineLayout=null;
 if(copy)selectLayout(index,'已另存为「'+updated.name+'」');
 else{render();if(persistPanels())toast('已保存「'+updated.name+'」')}
 $('.layoutBar')?.scrollIntoView({block:'nearest'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-layout]');if(!b||b.disabled)return;
 const op=b.dataset.layout,key=b.closest('[data-widget]')?.dataset.widget,p=inlineLayout;
 if(op==='start'){
  const view=panelPref();inlineLayout={view,items:dup(view.items),compact:view.compact,steps:[]};
  layoutRepaint('','add');return
 }
 if(!p||p.view!==panelPref())return;
 switch(op){
  case 'cancel':inlineLayout=null;layoutRepaint('','start');$('.layoutBar')?.scrollIntoView({block:'nearest'});break;
  case 'save':layoutCommit();break;
  case 'undo':{const last=p.steps.pop();if(last){Object.assign(p,last);layoutRepaint('','undo')}break}
  case 'copy':
   if(panels.views.length>=24){toast('最多可保存 24 套面板。');return}
   modal('另存为新面板',`<div class="layoutCopy"><label for="layoutCopyName">面板名称</label><input class="field" maxlength="20" id="layoutCopyName" value="${esc(uniqueName(p.view.name.slice(0,16)+' 副本'))}"><small id="layoutCopyError" aria-live="polite"></small><div class="row"><button type="button" class="btn plain" data-do="close">取消</button><button type="button" class="btn primary" data-layout="confirm">创建面板</button></div></div>`);
   $('#layoutCopyName').select();break;
  case 'confirm':layoutCommit($('#layoutCopyName').value);break;
  case 'prev':case 'next':case 'remove':layoutChange(key,op);break
 }
});
document.addEventListener('change',e=>{
 if(!inlineLayout)return;
 const el=e.target,op=el.dataset.layout;
 if(op==='add')layoutChange(el.value,'add');
 if(op==='width'||op==='height')layoutChange(el.closest('[data-widget]').dataset.widget,op,el.value);
 if(op==='tight')layoutApply(inlineLayout.items,el.checked,'','tight')
});
document.addEventListener('keydown',e=>{
 if(!inlineLayout||page!==0)return;
 if(e.target.id==='layoutCopyName'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();layoutCommit(e.target.value);return}
 if(e.key==='Escape'&&layoutDrag){e.preventDefault();layoutStop(false);return}
 const control=e.target.dataset.layout;
 if(!['grip','resize'].includes(control)||!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key))return;
 const key=e.target.closest('[data-widget]').dataset.widget;
 const earlier=['ArrowLeft','ArrowUp'].includes(e.key);e.preventDefault();
 if(control==='grip')layoutChange(key,earlier?'prev':'next',null,'grip');
 else{
  const w=inlineLayout.items.find(o=>o.key===key).w;
  layoutChange(key,'width',layoutWidths[layoutWidths.indexOf(w)+(earlier?-1:1)],'resize')
 }
});

// Pointer capture supports mouse, stylus and touch without disabling page scroll outside a handle.
function layoutDropZone(){
 const d=layoutDrag;
 if(!d||d.mode!=='grip')return;
 const el=document.elementFromPoint(d.x,d.y)?.closest('.layoutEditing [data-widget]');
 const next=el===d.tile?null:el;
 if(d.target!==next){
  d.target?.classList.remove('layoutTarget');d.target=next;
  d.target?.classList.add('layoutTarget')
 }
}
function layoutEdge(){
 const d=layoutDrag;if(!d||d.mode!=='grip')return;
 const offset=($('.layoutTools')?.offsetHeight||0)+58;
 const dy=d.y<offset?-Math.min(24,Math.ceil((offset-d.y)/3)):d.y>window.innerHeight-58?Math.min(24,Math.ceil((d.y-window.innerHeight+58)/3)):0;
 if(dy){window.scrollBy(0,dy);layoutDropZone()}
 d.frame=requestAnimationFrame(layoutEdge)
}
function layoutStop(commit){
 const d=layoutDrag;if(!d)return;
 layoutDrag=null;
 if(d.frame)cancelAnimationFrame(d.frame);
 d.tile.classList.remove('layoutMoving');d.target?.classList.remove('layoutTarget');
 if(d.handle.hasPointerCapture(d.id))d.handle.releasePointerCapture(d.id);
 const valid=commit&&d.tile.isConnected&&page===0&&d.draft===inlineLayout;
 if(d.mode==='resize'){
  d.tile.setAttribute('style',d.oldStyle);d.tile.querySelector('[data-layout="width"]').value=d.w;
  if(valid&&d.size!==d.w)layoutChange(d.key,'width',d.size,'resize');
  else if(d.tile.isConnected){plot();mountCompare();fitValues()}
 }else if(valid&&d.target)layoutChange(d.key,'drop',d.target.dataset.widget,'grip')
}
document.addEventListener('pointerdown',e=>{
 if(!inlineLayout||page!==0||layoutDrag||e.button!==0||!e.isPrimary)return;
 const handle=e.target.closest('[data-layout="grip"],[data-layout="resize"]');if(!handle)return;
 const tile=handle.closest('[data-widget]'),key=tile.dataset.widget;
 const w=inlineLayout.items.find(o=>o.key===key).w;
 e.preventDefault();handle.focus({preventScroll:true});handle.setPointerCapture(e.pointerId);
 layoutDrag={id:e.pointerId,key,tile,handle,w,size:w,draft:inlineLayout,mode:handle.dataset.layout,oldStyle:tile.getAttribute('style'),x0:e.clientX,x:e.clientX,y:e.clientY,unit:(tile.parentElement.clientWidth+(parseFloat(getComputedStyle(tile.parentElement).columnGap)||0))/6};
 tile.classList.add('layoutMoving')
});
document.addEventListener('pointermove',e=>{
 const d=layoutDrag;if(!d||d.id!==e.pointerId)return;
 if(!d.tile.isConnected){layoutStop(false);return}
 d.x=e.clientX;d.y=e.clientY;
 if(d.mode==='grip'){
  layoutDropZone();if(!d.frame)d.frame=requestAnimationFrame(layoutEdge)
 }else{
  const n=d.w+(d.x-d.x0)/d.unit;
  const w=layoutWidths.reduce((best,v)=>Math.abs(v-n)<Math.abs(best-n)?v:best,d.w);
  if(d.size!==w){
   d.size=w;d.tile.style.setProperty('--span',w);d.tile.querySelector('[data-layout="width"]').value=w
  }
 }
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
 if(layoutDrag?.id===e.pointerId)layoutStop(type==='pointerup')
});
window.addEventListener('blur',()=>layoutStop(false));

function uniqueName(value,except=-1,views=panels.views){
 const original=(value||'我的面板').trim().slice(0,20)||'我的面板';let name=original,i=2;
 while(views.some((p,j)=>j!==except&&p.name===name))name=original.slice(0,16)+' '+i++;
 return name
}
function editorStart(isNew=false,section='layout'){
 creating=isNew;draft=dup(panelPref());editorPage=section;
 if(creating)draft.name=uniqueName('我的面板');
 selectedTile=draft.items[0]?.key||'';openDesigner()
}
function pc(op,label,icon='',v='',attrs='',klass=''){
 return `<button type="button" class="${klass}" data-pc="${op}" data-v="${esc(v)}" ${attrs}>${icon?ico(icon,16):''}${label}</button>`
}
function toggleList(ref,keys,kind){
 return `<div class="pickList">${keysOf(ref).map(k=>{
 const on=keys.includes(k),el=ref[k];
 return pc('toggle',`<span>${typeof el==='string'?el:el[0]}</span><i>${ico(on?'check':'plus',14)}</i>`,typeof el==='string'?'gridcols':el[1],k,`aria-pressed="${on}"`,on?'picked':'')
 }).join('')}</div>`
}
function previewCell(k){
 const [t,ic]=WIDGETS[k];
 const types={
  trend:'<path d="M0 26 13 20 27 23 45 12 59 14 76 5 84 8 100 1V32H0Z" fill="currentColor" opacity=".11"/><path d="M0 26 13 20 27 23 45 12 59 14 76 5 84 8 100 1" fill="none" stroke="currentColor" stroke-width="2"/>',
  compare:'<path d="M0 30 24 18 45 23 57 11 73 15 100 3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M0 23 23 26 45 11 62 18 81 8 100 11" fill="none" stroke="#43b79e" stroke-width="2"/>'
 };
 if(k==='diverge')types[k]=types.compare;
 const drawing=types[k]?`<svg viewBox="0 0 100 32" preserveAspectRatio="none">${types[k]}</svg>`:k==='calendar'||k==='heat'?'<span class="calThumb">'+'<i></i>'.repeat(21)+'</span>':k==='shares'?'<span class="ringThumb"></span>':`<span class="linesThumb ${k}">${[94,76,58].map(w=>`<i style="width:${w}%"></i>`).join('')}</span>`;
 return `<span class="tileName">${ico('drag',14)}${t}</span>${drawing}`
}
function moveControls(items,index,name,group){
 const edge=items.length-1;
 return `<span class="moveControls">${pc('earlier','','left',group,`aria-label="前移${name}" title="前移" ${index<=0?'disabled':''}`)}${pc('later','','right',group,`aria-label="后移${name}" title="后移" ${index>=edge?'disabled':''}`)}${pc('omit','','cross',group,`aria-label="移除${name}" title="移除"`)}</span>`
}
function designerBody(){
 const p=draft,keys=p.items.map(o=>o.key),j=keys.indexOf(selectedTile),tile=p.items[j];
 if(editorPage==='layout')return `<div class="customGrid"><aside><h3>可选组件 <small>${keys.length} / ${keysOf(WIDGETS).length}</small></h3>${toggleList(WIDGETS,keys,'layout')}</aside><div class="previewPane">
 <div class="between"><h3>布局预览</h3>${hintText('拖动排序，点选调整宽度')}</div>
 <div class="miniWrap"><div class="miniLayout">${keys.map((k,i)=>pc('chooseTile',previewCell(k),'',k,`draggable="true" data-move="${k}" aria-pressed="${j===i}" style="--span:${p.items[i].w}"`,'miniTile'+(j===i?' target':''))).join('')||'<div class="emptyPrefs">请从组件列表添加图表或明细。</div>'}</div></div>
 ${tile?`<div class="tileControls"><div class="between"><strong>${WIDGETS[tile.key][0]}</strong>${moveControls(keys,j,WIDGETS[tile.key][0],tile.key)}</div><div class="row"><small>面板宽度</small><div class="switch">${[2,3,4,6].map(w=>pc('setSize',widthLabels[w],'',w,`aria-pressed="${tile.w===w}"`,tile.w===w?'on':'')).join('')}</div></div></div>`:''}
 <p class="editorHint">按所选宽度排列，窄屏自动换行。手机上每个组件独占一行。</p></div></div>`;
 const met=editorPage==='metrics',ref=met?METRICS:FIELDS,arr=met?p.metrics:p.fields;
 return `<div class="customGrid"><aside><h3>${met?'顶部指标':'明细列'} <small>${arr.length} / ${met?8:7}</small></h3>${toggleList(ref,arr,editorPage)}</aside><div class="previewPane">
 <div class="between"><h3>显示顺序</h3>${hintText('拖动或使用箭头排序')}</div>
 <div class="orderList">${arr.map((k,i)=>{
  const label=met?ref[k][0]:ref[k],v=met?cardMetric(current,k):null;
  return `<div draggable="true" data-move="${k}" class="ordered"><span class="orderedName">${ico('drag',16)}${label}</span>${met?`<b class="${['total','share3'].includes(k)?'':cl(v)}">${k==='share3'?pct(v):k==='total'?num(v):delta(v)}</b>`:''}${moveControls(arr,i,label,k)}</div>`
 }).join('')||'<p class="emptyPrefs">顶部指标已隐藏。</p>'}</div>
 ${!met&&!keys.includes('table')?pc('addTable','将基金明细添加到面板','plus','','','btn soft micro'):''}
 <p class="editorHint">${met?'指标随日期、币种同步更新，最多可选 8 个。月内、年内和上市以来按'+(holdBasis?'持仓差':'累计日变')+'显示，可在总览切换。':'基金名称固定在首列。近七日只统计连续可比的披露日，月内净变化从当月首条日变累计，缺值显示「—」。'}</p>
 </div></div>`
}
function editorPrefs(){
 const p=draft;
 return `<div class="prefsPane">
 <h3>显示设置</h3>
 <div class="detailRow"><span>图表默认区间</span>${opt('prefPeriod',[[1,'1 个月'],[3,'3 个月'],[6,'6 个月'],[12,'1 年'],[0,'全部']],p.period,'图表默认区间')}</div>
 <div class="detailRow"><span>持仓及变化小数位</span>${opt('prefDigits',[[2,'2 位'],[4,'4 位'],[6,'6 位']],p.dp,'面板小数位')}</div>
 <label class="detailRow"><span>紧凑排列</span><input type="checkbox" id="prefCompact" ${p.compact?'checked':''}></label>
 <h3>布局设置</h3>
 <p class="editorHint">面板和自选基金设置保存在当前浏览器。可以导入之前保存的布局文件。</p>
 <div class="row">${pc('loadViews','导入布局','upload','','','btn micro')}<input id="layoutFile" type="file" accept=".json" hidden></div>
 ${!creating&&panels.views.length>1?`<div class="deleteArea">${pc('deleteIt','删除此面板','remove','','','deleteIt')}</div>`:''}</div>`
}
function openDesigner(preserve=false){
 const pane=preserve?$('.editorContent')?.scrollTop||0:0,mini=preserve?$('.miniWrap')?.scrollTop||0:0;
 modal(creating?'新建面板':'自定义面板',`<div class="editorName"><label for="viewName">面板名称</label><input class="field" maxlength="20" id="viewName" value="${esc(draft.name)}" placeholder="填写面板名称">${pc('resetView','恢复模板','hist','','','btn micro plain')}</div>
 <div class="editorNav">${[['layout','组件布局'],['metrics','指标卡'],['fields','明细列'],['prefs','更多设置']].map(([k,t])=>pc('sub',t,'',k,`aria-pressed="${editorPage===k}"`,editorPage===k?'current':'')).join('')}</div>
 <div class="editorContent">${editorPage==='prefs'?editorPrefs():designerBody()}</div>
 <div class="editorFoot"><span class="editorWarning" aria-live="polite"></span><span class="row">${pc('cancel','取消','','','','btn plain')}${creating?'':pc('copyView','另存为','copy','','','btn')}${pc('saveView',creating?'创建面板':'保存布局','check','','','btn primary')}</span></div>`,'designer');
 $('.editorContent').scrollTop=pane;if($('.miniWrap'))$('.miniWrap').scrollTop=mini;
 $('#viewName').oninput=e=>draft.name=e.target.value;
 if(editorPage==='prefs'){
  $('#prefPeriod').onchange=e=>draft.period=+e.target.value;$('#prefDigits').onchange=e=>draft.dp=+e.target.value;$('#prefCompact').onchange=e=>draft.compact=e.target.checked;
  $('#layoutFile').onchange=e=>readViews(e.target.files[0])
 }
 $$('.designer [data-move]').forEach(el=>{
  el.ondragstart=e=>{dragKey=el.dataset.move;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragKey);el.classList.add('dragging')};
  el.ondragover=e=>{if(dragKey&&dragKey!==el.dataset.move){e.preventDefault();el.classList.add('dropTarget')}};
  el.ondragleave=e=>{if(!el.contains(e.relatedTarget))el.classList.remove('dropTarget')};
  el.ondragend=()=>{dragKey='';$$('.designer [data-move]').forEach(x=>x.classList.remove('dragging','dropTarget'))};
  el.ondrop=e=>{e.preventDefault();if(!dragKey)return;const k=dragKey;dragKey='';shiftTile(k,el.dataset.move)}
 })
}
function designerError(t){const el=$('.editorWarning');if(el)el.textContent=t;else toast(t)}
function editorArray(){return editorPage==='layout'?draft.items:draft[editorPage]}
function shiftTile(key,target){
 const arr=editorArray(),keys=arr.map(x=>x.key??x),index=keys.indexOf(key),to=typeof target==='number'?index+target:keys.indexOf(target);
 if(index<0||to<0||to>=arr.length)return;
 arr.splice(to,0,arr.splice(index,1)[0]);if(editorPage==='layout')selectedTile=key;
 openDesigner(true)
}
function toggleEditorItem(key){
 const list=editorArray(),index=list.findIndex(x=>(x.key??x)===key);
 if(index>=0){
  if(editorPage==='fields'&&list.length===1)return designerError('请至少保留一列。');
  list.splice(index,1);if(key===selectedTile)selectedTile=list[Math.min(list.length-1,index)]?.key||''
 }else if(editorPage==='layout'){list.push({key,w:WIDGETS[key][2]});selectedTile=key}
 else {if(editorPage==='metrics'&&list.length>=8)return designerError('最多 8 个指标，请先移除一个。');list.push(key)}
 openDesigner(true);
 if(index<0&&editorPage==='layout')$('.miniWrap').scrollTop=$('.miniWrap').scrollHeight
}
async function readViews(file){
 if(!file)return;
 try{
  if(file.size>512000)throw Error();
  const f=$('#layoutFile'),list=unpackPanels(JSON.parse(await file.text()));if(!f?.isConnected||!$('#modal').open)return;
  if(list.views.length+panels.views.length>24)return designerError('导入后超过 24 个面板，请先删除不需要的布局。');
  settingsRestore=list;modal('导入布局',`<div class="copy"><p>将追加 ${list.views.length} 套布局，保留现有面板。当前未保存的调整将被丢弃。</p><p>${list.views.map(p=>esc(p.name)).join('、')}</p></div><div class="row">${pc('applyBackup','确认导入','plus','','','btn primary')}${pc('back','返回','','','','btn')}</div>`)
 }catch{designerError('请选择有效的布局 JSON 文件。')}
}
function commitView(){
 if(creating&&panels.views.length>=24)return designerError('当前最多可保存 24 个面板。');
 if(!draft.name.trim())return designerError('请填写面板名称。');
 if(!draft.metrics.length&&!draft.items.length)return designerError('请至少选择一个指标或组件。');
 if(panels.views.some((o,i)=>(creating||i!==panels.active)&&o.name===draft.name.trim()))return designerError('已有同名面板，请换个名字。');
 const p=sanitizeView(draft);let i=panels.active;
 if(creating){panels.views.push(p);i=panels.views.length-1}else panels.views[i]=p;
 selectLayout(i,'已保存「'+p.name+'」')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-pc]');if(!el||el.disabled||!draft)return;
 let k=el.dataset.v;
 switch(el.dataset.pc){
 case 'sub':editorPage=k;openDesigner();break;
 case 'earlier':case 'later':shiftTile(k,el.dataset.pc==='later'?1:-1);break;
 case 'toggle':case 'omit':toggleEditorItem(k);break;
 case 'chooseTile':selectedTile=k;openDesigner(true);break;
 case 'addTable':draft.items.push({key:'table',w:6});openDesigner(true);break;
 case 'setSize':draft.items.find(x=>x.key===selectedTile).w=+k;openDesigner(true);break;
 case 'cancel':draft=null;close();break;
 case 'copyView':creating=true;draft.name=uniqueName(draft.name.trim()+' 副本');openDesigner();$('#viewName').select();break;
 case 'saveView':commitView();break;
 case 'resetView':{const name=draft.name;draft=createView(draft.type);draft.name=name;selectedTile=draft.items[0].key;openDesigner();break}
 case 'back':openDesigner();break;
 case 'deleteIt':modal('删除面板',`<p class="explain">删除「${esc(panelPref().name)}」的布局及自选设置，工作簿数据会保留。</p><div class="row deleteArea">${pc('removeIt','确认删除','remove','','','btn deleteIt')}${pc('back','返回','','','','btn')}</div>`);break;
 case 'removeIt':panels.views.splice(panels.active,1);selectLayout(Math.max(0,panels.active-1),'已删除面板');break;
 case 'loadViews':$('#layoutFile').value='';$('#layoutFile').click();break;
 case 'applyBackup':if(settingsRestore){const start=panels.views.length;for(const p of settingsRestore.views){p.name=uniqueName(p.name);panels.views.push(p)}selectLayout(start+settingsRestore.active,'布局导入成功');settingsRestore=null}break
 }
});


function periodTabs(){
 return `<div class="periods">${[[1,'1个月'],[3,'3个月'],[6,'6个月'],[12,'1年'],[0,'全部']].map(([k,t])=>tab('period',k,t,period===k)).join('')}</div>`
}
function chartBox(title){
 const p=panelPref();
 return `<section class="panel chartbox"><div class="between panelHead"><div class="graph-title"><h2>${title}</h2>${zoomButton()}</div>${periodTabs()}</div>
 <div class="row legend"><span class="key"><i class="dash"></i>${page===2?'基金持仓':'总持仓'} (${asset})</span><span class="key"><i style="background:${POS}"></i>净增持</span><span class="key"><i style="background:${NEG}"></i>净减持</span>
 <div class="maSet"><button type="button" data-do="priceLine" id="priceCurve" aria-pressed="${p.priceLine!==false}" aria-label="${asset} 价格 (USDT)" title="显示或隐藏 ${asset} 历史价格（右轴，USDT）"><span></span>${asset} 价格 (USDT)<small></small></button>${[7,20].map(n=>`<button type="button" data-do="ma" data-v="${n}" aria-pressed="${p.ma.includes(n)}" title="最近 ${n} 条完整持仓均值" style="--line:${n===7?'#b08245':'#528e8b'}"><span></span>MA${n}</button>`).join('')}</div></div>
 <div class="graph" id="graph" tabindex="0" aria-label="趋势图，点选日期查看数据，方向键移动，回车确认"></div>${chartSummary()}</section>`
}
function fundList(){
 const a=include?current.full:current.funds;
 let n=0;if(current.date)for(let i=current.index;i>0&&series()[i].date.slice(0,7)===current.date.slice(0,7);i--)n++;
 const fields=panelPref().fields;
 return a.filter(f=>(!region||region===f.region)&&[f.name,f.code,short(f),f.region].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(f=>({...f,seven:fields.includes('seven')?fullChanges(current,f.id,7):null,mtd:fields.includes('mtd')&&n?fullChanges(current,f.id,n):null})).sort((a,b)=>sortBy(a,b,sort,desc))
}
function tableContent(){
 const rows=fundList(),tail=current.date?series().slice(Math.max(0,current.index-19),current.index+1):[],fields=panelPref().fields;
 const header=k=>k==='mini'?FIELDS[k]:sortTitle(k,FIELDS[k]+(k==='hold'?' ('+asset+')':''));
 const col=(k,f)=>{
  if(k==='mini'){
   const vals=tail.map(r=>r.p[f.id][0]),c=vals.at(-1)>=vals.find(x=>x!=null)?POS:NEG;
   return `<td><div class="miniTrend">${spark(vals,c,'fund'+f.id)||'—'}</div></td>`
  }
  if(k==='region')return `<td class="muted">${esc(f.region)}</td>`;
  if(k==='chg'&&f.unconfirmed)return `<td title="当日未披露持仓，不计入基金净变化"><span>—</span><small class="rawOnly">原列 ${delta(f.rawChange)}</small></td>`;
  if(k==='share')return `<td><div class="sharebar"><i style="width:${Math.max(0,f.share||0)}%"></i></div><span class="sharetext">${pct(f.share)}</span></td>`;
  return `<td class="${k==='hold'?'':cl(f[k])}" title="${f[k]==null?'未披露或数据不足':digits(f[k],0,20,k!=='hold')}">${k==='hold'?num(f[k]):delta(f[k])}${k==='hold'?'':usdValue(f[k])}</td>`
 };
 return `<table><thead><tr><th>${sortTitle('code','基金 / 代码')}</th>${fields.map(k=>'<th>'+header(k)+'</th>').join('')}</tr></thead><tbody>${rows.map(f=>`<tr data-do="fund" data-v="${f.id}" tabindex="0"><td>${nameCell(f)}</td>${fields.map(k=>col(k,f)).join('')}</tr>`).join('')||`<tr><td class="fallback" colspan="${fields.length+1}">没有匹配的基金，可更改筛选条件。</td></tr>`}</tbody></table>`
}
function movingValues(data,all){
 const enabled=panelPref().ma;
 for(const d of data){
  d.ma={};
  for(const k of enabled){
   const i=d.rec.index;
   if(i<k-1)continue;
   const rows=all.slice(i-k+1,i+1);
   const v=rows.map(r=>page===2?r.full[fundId].hold:r.covered===false?null:r.total);
   if(v.every(n=>n!=null))d.ma[k]=sum(v)/k
  }
 }
}
function maLines(data,x,y,overlay){
 return panelPref().ma.map(k=>{
  let path='',connect=false;
  data.forEach((d,i)=>{let v=d.ma[k];if(v==null)connect=false;else{path+=(connect?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2);connect=true}});
  return path?`<path d="${path}" stroke="${k===7?'#b08245':'#528e8b'}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".88" stroke-dasharray="${overlay?'4 3':'none'}"/>`:''
 }).join('')
}
function panelEvents(action,v,i){
 switch(action){
 case 'view':selectLayout(i);break;
 case 'decimals':panelPref().dp=i;persistPanels();render();break;
 case 'editView':editorStart();break;
 case 'newView':editorStart(true);break;
 case 'fieldEditor':editorStart(false,'fields');break;
 case 'watchEdit':watchDialog();break;
 case 'watchSave':if(activeWatch?.length){panelPref().watch[asset]=activeWatch;close();persistPanels();render()}break;
 case 'rankN':panelPref().rank=i;persistPanels();render();break;
 case 'allRanks':rankDialog();break;
 case 'priceLine':{
   const p=panelPref();p.priceLine=p.priceLine===false;persistPanels();plot();break
  }
 case 'ma':{let p=panelPref();p.ma=p.ma.includes(i)?p.ma.filter(x=>x!==i):p.ma.concat(i);persistPanels();render();break}
 case 'pairAsset':{
  if(v===asset){moveTo(current,0,true);break}
  changeAsset(v);window.scrollTo(0,0);break}
 }
}
function rememberScroll(){
 const track=$('.layoutTabs');return track?.scrollLeft||0
}
function afterRender(scroll){
 const rail=$('.layoutTabs');if(rail){
  const active=$('.layoutTabs .selectedView');rail.scrollLeft=scroll;
  if(active.offsetLeft<rail.scrollLeft||active.offsetLeft+active.offsetWidth>rail.clientWidth+rail.scrollLeft)rail.scrollLeft=Math.max(0,active.offsetLeft-8)
 }
 mountMonth();mountCompare();fitValues();
}


// Browse calendar months without changing the selected daily report.
let pmFocusRecord=null,pmMonth='';
function pmDays(m){
 const first=m+'-01',count=dt(add(monthAt(first,1)+'-01',-1)).getUTCDate();
 return Array.from({length:count},(_,i)=>{
  const day=add(first,i),records=dateSet(day);
  return {day, records,net:sumProp(records,'delta')};
 });
}
function pmAmount(n){
 if(n==null)return '—';
 const a=Math.abs(n),p=n<0?'−':n>0?'+':'';
 if(a===0)return '0';
 if(a<1)return p+(a<.01?'≈0':+a.toFixed(2));
 return p+digits(Math.round(a));
}
function pmExact(n){
 return n==null?'—':(n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:8});
}
function pmLabel(d){
 return d.records.map(r=>(d.records.length>1?r.col+' 列 ':'')+
   (r.delta!=null?'净变化 '+pmExact(r.delta):'持仓 '+pmExact(r.total)+'，无日变')).join('，');
}
function pmOutput(date){
 const records=dateSet(date);
 if(!records.length)return '<span>本月没有持仓记录</span>';
 return '<span>'+nice(date)+'</span>'+records.map(r=>{
  const label=records.length>1?r.col+' 列':r.delta==null?'初始持仓':'日变';
  return '<span>'+esc(label)+' <strong class="'+cl(r.delta)+'">'+pmExact(r.delta??r.total)+'</strong>'+usdValue(r.delta)+'</span>';
 }).join('')+'<span>'+asset+'</span>';
}
function monthWidget(){
 if(pmFocusRecord!==current){pmFocusRecord=current;pmMonth=(current.date||S().end).slice(0,7)}
 const s=S(),m=pmMonth,days=pmDays(m),shown=days.filter(d=>d.records.length);
 const first=days[0].day,offset=(dt(first).getUTCDay()+6)%7;
 const maxAbs=Math.max(...days.map(d=>Math.abs(d.net||0)))||1;
 const raw=shown.flatMap(d=>d.records),net=sumProp(raw,'delta'),positive=days.filter(d=>d.net>0).length,negative=days.filter(d=>d.net<0).length;
 const last=shown.at(-1)?.day||'',active=current.date?.slice(0,7)===m?current.date:last;
 const onSelected=m===(current.date||s.end).slice(0,7);
 const prevNext=(id,icon,hint,disabled)=>'<button type="button" data-pmonth="'+id+'" title="'+hint+'" aria-label="'+hint+'" '+(disabled?'disabled':'')+'>'+ico(icon,16)+'</button>';
 const cells=days.map(({day,net:v,records},i)=>{
  if(!records.length)return '<span class="pmOff" aria-label="'+day+' 无持仓记录">'+(i+1)+'</span>';
  const intensity=v==null||v===0?0:Math.ceil(Math.sqrt(Math.abs(v)/maxAbs)*4);
  const kind=v==null?'base':v===0?'flat':(v>0?'pos':'neg')+intensity;
  const isCurrent=current.date===day,dup=records.length>1,info=esc(day+' '+pmLabel({records})+' '+asset);
  return '<button type="button" class="pmCell pm-'+kind+'" data-pmday="'+day+'" title="'+info+'" aria-label="'+info+'" '+(isCurrent?'aria-current="date"':'')+'><b>'+(i+1)+'</b><small>'+ (v==null?'初始':pmAmount(v)) +'</small>'+(dup?'<i></i>':'')+'</button>';
 }).join('');
 const dupDays=shown.filter(d=>d.records.length>1),initial=raw.some(r=>r.delta==null);
 const note=(dupDays.length?'橙点日期按同日各列相加。':'')+(initial?'初始持仓不计入日变。':'');
 return '<div class="phyMonth" data-pmdefault="'+active+'">'+
  '<div class="pmHead"><h2>增减持日历</h2><div class="pmNav">'+
  prevNext('-1','left','查看上月',m<=s.start.slice(0,7))+
  '<span>'+m.slice(0,4)+' 年 '+Number(m.slice(5))+' 月</span>'+
  prevNext('1','right','查看下月',m>=s.end.slice(0,7))+'</div></div>'+
  '<div class="pmSum"><div><span>日变合计'+(last?' · 截至 '+nice(last):'')+'</span><div><strong class="'+cl(net)+'" title="'+pmExact(net)+'">'+delta(net)+'</strong> '+asset+usdValue(net)+'</div></div>'+
  '<div class="pmCounts"><span>增持 <b>'+positive+'</b> 天</span><span>减持 <b>'+negative+'</b> 天</span></div></div>'+
  '<div class="pmGrid" role="group" aria-label="'+m+' 月每日净变化">'+
  [...'一二三四五六日'].map(w=>'<span class="pmW">'+w+'</span>').join('')+'<span></span>'.repeat(offset)+cells+'</div>'+
  '<div class="pmReadout" aria-live="polite" aria-atomic="true">'+pmOutput(active)+'</div>'+
  '<div class="pmNote"><span>仅加总带日期的变化列，灰色为未披露。'+note+'</span>'+
  (onSelected?'':'<button type="button" data-pmonth="0">'+(current.date?'回到所选月':'回到最新月')+'</button>')+'</div></div>';
}
function mountMonth(){
 const root=$('.phyMonth');if(!root)return;
 const output=root.querySelector('.pmReadout'),grid=root.querySelector('.pmGrid');
 const show=cell=>{output.innerHTML=pmOutput(cell?.dataset.pmday||root.dataset.pmdefault)};
 const browse=(n,key)=>{
  const next=n?monthAt(pmMonth+'-01',n):(current.date||S().end).slice(0,7);
  if(next<S().start.slice(0,7)||next>S().end.slice(0,7))return;
  pmMonth=next;root.outerHTML=monthWidget();mountMonth();
  if(key){const nav=$('.phyMonth .pmNav');(nav.querySelector('[data-pmonth="'+n+'"]:not(:disabled)')||nav.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}
 };
 root.onclick=e=>{
  const nav=e.target.closest('[data-pmonth]'),cell=e.target.closest('[data-pmday]');
  if(nav&&!nav.disabled)browse(+nav.dataset.pmonth,e.detail===0);
  else if(cell)chooseDate(cell.dataset.pmday);
 };
 grid.onpointerover=e=>show(e.target.closest('[data-pmday]'));
 grid.onpointerleave=()=>show(grid.querySelector('button:focus-visible'));
 grid.onfocusin=e=>show(e.target.closest('[data-pmday]'));
 grid.onfocusout=e=>{if(!grid.contains(e.relatedTarget))show(null)};
 grid.onkeydown=e=>{
  const cell=e.target.closest('[data-pmday]');if(!cell)return;
  if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();browse(e.key==='PageDown'?1:-1,true);return}
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(!step&&e.key!=='Home'&&e.key!=='End')return;
  e.preventDefault();const options=[...grid.querySelectorAll('button')];
  let target;
  if(!step)target=e.key==='Home'?options[0]:options.at(-1);
  else{
   const d=add(cell.dataset.pmday,step);
   target=step>0?options.find(c=>c.dataset.pmday>=d):options.findLast(c=>c.dataset.pmday<=d);
  }
  target?.focus();
 };
}


// 基金对比。时间范围及所选原列与总览一致，基金配置按币种分别保存。
function cmpSelection(){
 const saved=panelPref().compare?.[asset], valid=i=>Number.isInteger(i)&&i>=0&&i<S().funds.length;
 const picked=Array.isArray(saved?.ids)?[...new Set(saved.ids.filter(valid))].slice(0,5):[];
 return {ids:picked.length>=2?picked:[2,asset==='BTC'?3:4,0].filter(valid),mode:saved?.mode==='flow'?'flow':'hold'};
}
function cmpSave(ids,mode){
 const p=panelPref();p.compare??={};p.compare[asset]={ids:[...ids],mode};
 persistPanels();render()
}
function cmpChoose(ids,mode){
 let picked=ids.slice();
 const list=current.full.map(f=>`<label class="cmpChoice">
 <input type="checkbox" value="${f.id}" ${picked.includes(f.id)?'checked':''}>
 <span><b>${esc(f.code)}</b> <small>${esc(f.region)}</small><span>${esc(short(f))}</span></span>
 <span>${f.hold==null?'未披露':num(f.hold)}</span></label>`).join('');
 modal('选择对比基金',`<div class="cmpPicker">
 <div class="between"><span>勾选 2 至 5 只基金</span><span>当日持仓（${asset}）</span></div>
 <div class="cmpChoices">${list}</div>
 <div class="between"><b aria-live="polite"></b><div class="row"><button class="btn plain" data-do="close">取消</button><button class="btn primary" type="button">确认对比</button></div></div>
 </div>`);
 const boxes=$$('.cmpChoice input'),apply=$('.cmpPicker .primary');
 function sync(){
  for(const b of boxes)b.disabled=!b.checked&&picked.length>=5;
  apply.disabled=picked.length<2;
  $('.cmpPicker [aria-live]').textContent='已选 '+picked.length+' / 5'
 }
 for(const b of boxes)b.onchange=()=>{if(b.checked)picked.push(+b.value);else picked=picked.filter(id=>id!==+b.value);sync()};
 sync();apply.onclick=()=>{if(picked.length<2||picked.length>5)return;close();cmpSave(picked,mode)}
}
function cmpSeries(ids,mode){
 const from=period&&current.date?until(current.date,period):S().start;
 const records=current.date?series().slice(0,current.index+1).filter(d=>d.date>=from):[];
 const colors=['#6749E5','#098DAD','#E28A16','#D45582','#4679DC'];
 const lines=ids.map((id,j)=>{
  const fund=current.full[id];let cumulative=0,rounding=0;
  const values=records.map(r=>{
   const f=r.full[id];if(mode==='hold')return f.hold;
   if(f.chg==null)return null;
   const change=f.chg-rounding,next=cumulative+change;
   rounding=next-cumulative-change;cumulative=next;return cumulative
  });
  const code=fund.code.split('/')[0].trim(),collision=S().funds.some((f,k)=>k!==id&&f.code.split('/')[0].trim()===code);
  return {fund,label:code+(collision?' · '+fund.region:''),values,color:colors[j]}
 });
 return {records,lines}
}
function cmpReadout(lines,record,i,mode){
 return lines.map(({fund,label,values,color})=>{
  const day=record.full[fund.id],v=mode==='hold'?day.hold:values[i];
  return `<button type="button" class="cmpItem" data-do="fund" data-v="${fund.id}" title="${esc(fund.name)} · ${esc(fund.code)} · 查看基金历史">
  <span class="cmpName"><i style="background:${color}"></i>${esc(label)}</span>
  <strong>${mode==='flow'?delta(v):num(v)}</strong>
  <span class="cmpDay"><span>日变</span> ${flowValue(day.chg)}</span></button>`
 }).join('')
}
function compareWidget(){
 const {ids,mode}=cmpSelection(),{records,lines}=cmpSeries(ids,mode);
 const first=records[0],dups=records.some(r=>r.dup);
 return `<div class="cmpWidget">
 <div class="cmpHead"><h2>基金对比</h2>
 <div class="cmpControls">${[['hold','持仓量'],['flow','累计净变化']].map(([v,name])=>`<button type="button" data-cmp-mode="${v}" aria-pressed="${v===mode}">${name}</button>`).join('')}</div>
 <button class="btn micro cmpChoose" type="button">${ico('layers',15)}选择基金</button></div>
 <div class="cmpRange">${periodTabs()}</div><div class="cmpMeta"><span>${asset}${first?' · '+first.date+' 至 '+current.date:''}</span><b class="cmpDate">${current.date?current.date+(current.dup?' · '+current.col:''):'未标日期'}</b></div>
 <div class="cmpMiniHead"><span>基金</span><span>${mode==='flow'?'累计净变化':'持仓量'}</span><span>当日净变化</span></div>
 <div class="cmpLegend">${cmpReadout(lines,current,records.length-1,mode)}</div>
 <div class="cmpPlot" tabindex="0" aria-label="基金对比走势，可触摸或按左右方向键查看当日数据"></div>
 <p class="cmpNote">${mode==='flow'?'从区间首条记录起累加原表日变，缺值处断开。':'缺少持仓数据时留空。'}${dups?'同日多列按原列顺序计入。':''}</p></div>`
}
function cmpScale(values,flow){
 let low=Math.min(...values),high=Math.max(...values);
 if(flow){low=Math.min(0,low);high=Math.max(0,high)}
 const spread=high-low||Math.max(1,Math.abs(low)*.1);
 if(low===high){low-=spread/2;high+=spread/2;if(!flow)low=Math.max(low,0)}
 const raw=(high-low)/4,mag=10**Math.floor(Math.log10(raw));
 const step=mag*([1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>n>=raw/mag)??10);
 const l=Math.floor(low/step),h=Math.ceil(high/step),ticks=Array.from({length:h-l+1},(_,i)=>(h-i)*step);
 
 const fmt=n=>axisNumber(n,step);
 return {low:l*step,high:h*step,ticks,fmt}
}
function mountCompare(){
 for(const root of $$('.cmpWidget')){
  const {ids,mode}=cmpSelection(),{records,lines}=cmpSeries(ids,mode);
  const box=root.querySelector('.cmpPlot'),legend=root.querySelector('.cmpLegend'),dayLabel=root.querySelector('.cmpDate');
  root.querySelector('.cmpChoose').onclick=()=>cmpChoose(ids,mode);
  for(const b of root.querySelectorAll('[data-cmp-mode]'))b.onclick=()=>{if(mode!==b.dataset.cmpMode)cmpSave(ids,b.dataset.cmpMode)};
  const vals=lines.flatMap(s=>s.values).filter(Number.isFinite);
  const w=box.clientWidth,h=box.clientHeight,n=records.length;
  if(!vals.length){
   box.innerHTML=`<div class="cmpEmpty">${n?'这段时间没有可对比的'+(mode==='hold'?'持仓':'变化')+'数据。':'原表未标日期，无法绘制走势。'}</div>`;continue
  }
  if(w<100||h<90)continue;
  const {low,high,ticks,fmt}=cmpScale(vals,mode==='flow');
  const a=chartPadding(ticks.map(fmt),w),b=w-10,t=12,bt=h-Math.ceil(27*scale());
  const x=i=>n===1?(a+b)/2:a+i/(n-1)*(b-a), y=v=>t+(high-v)/(high-low)*(bt-t);
  const dot=(i,v,c,r)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${r}" fill="${c}" stroke="white" stroke-width="1.6"/>`;
  let svg=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><text x="${(a+b)/2}" y="${h*.51}" text-anchor="middle" style="font-size:${Math.min((b-a)*.123,84)}px;font-weight:700;opacity:.052;fill:#403481">@PhyrexNi</text>`;
  for(const v of ticks)svg+=`<path d="M${a} ${y(v)}H${b}" stroke="${v===0?'#c3c9dc':'#e5e8f2'}" stroke-dasharray="${v===0?'none':'4 4'}"/><text x="${a-8}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`;
  const years=records[0].date.slice(0,4)!==records.at(-1).date.slice(0,4);
  const slots=Math.min(n,Math.max(2,Math.floor((b-a)/((years?94:72)*scale()))));
  for(let j=0;j<slots;j++){
   const i=n===1?0:Math.round((n-1)*j/(slots-1)),s=records[i].date;
   svg+=`<text x="${x(i)}" y="${h-4}" text-anchor="${n===1?'middle':j===0?'start':j===slots-1?'end':'middle'}">${years?s.slice(2).replaceAll('-','/'):nice(s)}</text>`
  }
  for(const {values,color} of lines){
   let d='',single='';
   values.forEach((v,i)=>{
    if(v==null)return;
    const first=values[i-1]==null,end=values[i+1]==null;
    d+=(first?'M':'L')+x(i).toFixed(2)+' '+y(v).toFixed(2);
    if((first&&end)||i===n-1)single+=dot(i,v,color,3.7)
   });
   svg+=`<g class="cmpLine"><path d="${d}" fill="none" stroke="${color}" stroke-width="${n>225?1.6:2.2}" stroke-linecap="round" stroke-linejoin="round"/>${single}</g>`
  }
  box.innerHTML=svg+'<g class="cmpCursor"></g></svg>';
  const cursor=box.querySelector('.cmpCursor'),paths=[...box.querySelectorAll('.cmpLine')];
  const cards=[...legend.querySelectorAll('.cmpItem')];
  const highlight=i=>paths.forEach((p,j)=>p.style.opacity=i===-1||i===j?'1':'.16');
  cards.forEach((item,i)=>{
   item.onpointerenter=item.onfocus=()=>highlight(i);
   item.onpointerleave=item.onblur=()=>highlight(-1)
  });
  let index=n-1;
  function show(i,active=true){
   index=Math.max(0,Math.min(n-1,i));const rec=records[index];
   dayLabel.textContent=rec.date+(rec.dup?' · '+rec.col:'');
   cards.forEach((el,j)=>{
    const s=lines[j],v=s.values[index];
    el.querySelector('strong').textContent=mode==='flow'?delta(v):num(v);
    el.querySelector('.cmpDay').innerHTML='<span>日变</span> '+flowValue(rec.full[s.fund.id].chg)
   });
   cursor.innerHTML=active?`<path d="M${x(index)} ${t-4}V${bt}" stroke="#9389c2" stroke-dasharray="4 3"/>`+lines.map(s=>s.values[index]==null?'':dot(index,s.values[index],s.color,4.6)).join(''):''
  }
  show(n-1,false);
  box.onpointerdown=box.onpointermove=e=>show(Math.round((e.clientX-box.getBoundingClientRect().left-a)/(b-a)*(n-1)));
  box.onpointerleave=e=>{if(e.pointerType!=='touch')show(n-1,false)};
  box.onpointercancel=box.onblur=()=>show(n-1,false);
  box.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End','Escape'].includes(e.key))return;
   e.preventDefault();
   show(e.key==='Home'?0:e.key==='End'||e.key==='Escape'?n-1:index+(e.key==='ArrowLeft'?-1:1),e.key!=='Escape')
  }
 }
}


// The parser and the statistical engine are independent of UI, storage and network APIs.
function labParse(text){
 const fail=(line,msg)=>{throw new Error('第 '+line+' 行：'+msg)};
 const dateKey=s=>{
  s=s.trim().normalize('NFKC');
  let m=s.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:[ T]00:00(?::00)?)?$/)||s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if(!m)return null;
  const [y,mo,d]=m.slice(1).map(Number);
  if(y<1000||mo<1||mo>12||d<1||d>31)return null;
  const dt=new Date(Date.UTC(y,mo-1,d));
  return dt.getUTCMonth()===mo-1?dt.toISOString().slice(0,10):null
 };
 const header=s=>{
  const k=s.normalize('NFKC').trim().toLowerCase().replace(/\s*[（(\[]\s*(?:btc|eth|枚|纽约时间|et|ny)\s*[)）\]]$/i,'').replace(/[\s_.\-]/g,'');
  if(/^(?:日期|交易日|交易日期|纽约日期|纽约时间|时间|年月日|date|day|tradedate|tradingdate|nydate|newyorkdate|timestamp)$/.test(k))return 'date';
  if(/^(?:持仓|总持仓|持仓量|总持仓量|期末持仓|末笔有效持仓|余额|总量|hold|holdings?|totalholdings?|total|balance|h)$/.test(k))return 'h';
  if(/^(?:值|数值|数据|净值|(?:当日|日|每日)?(?:净)?(?:变化|变动|增减)(?:量)?|净增持|增减持|日变|净流入|净流量|value|amount|flow|netflow|netchange|dailychange|dailynetchange|dailyflow|dailynetflow|change|delta|chg|net|v)$/.test(k))return 'v';
  if(/^(?:编号|序号|原列|记录列|原表行|基金|币种|单位|代码|名称|基金代码|基金名称|地区|备注|说明|id|unit|symbol|asset|code|name|fund|ticker|region|notes?|comments?)$/.test(k))return 'meta';
  return ''
 };
 const missing=/^(?:|[-–—]|n\/?a|#n\/a|null|未披露|缺失)$/i;
 const numeric=s=>{
  let t=s.trim().normalize('NFKC').replace(/[−﹣]/g,'-');
  if(missing.test(t))return null;
  if(/^\([^()]+\)$/.test(t))t='-'+t.slice(1,-1).trim();
  t=t.replace(/^([+-])\s+/,'$1');
  if(!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+)(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/.test(t))return NaN;
  const n=Number(t.replace(/[ ,]/g,''));
  // Reject numeric overflow, underflow, and magnitudes hidden even at 20 decimal places.
  if(!Number.isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER)return NaN;
  if(Math.abs(n)<1e-20&&/[1-9]/.test(t.split(/[Ee]/,1)[0]))return NaN;
  return n||0
 };
 // Excel TSV, comma/semicolon CSV and compact whitespace-separated text.
 const split=(raw,sep,n)=>{
  if(!sep)return raw.trim().split(/\s+/);
  const fields=[];let value='',quoted=false,closed=false;
  for(let i=0;i<raw.length;i++){
   const c=raw[i];
   if(quoted){
    if(c!=='"')value+=c;
    else if(raw[i+1]==='"'){value+='"';i++}
    else {quoted=false;closed=true}
   }else if(c===sep){fields.push(value.trim());value='';closed=false}
   else if(c==='"'&&!value.trim()&&!closed){quoted=true;value=''}
   else if(c==='"'||(closed&&!/\s/.test(c)))fail(n,'请检查双引号和分隔符。');
   else value+=c
  }
  if(quoted)fail(n,'双引号没有闭合。');
  fields.push(value.trim());return fields
 };
 const lines=String(text??'').replace(/^\uFEFF/,'').split(/\r\n?|\n/);
 const seen=new Map(),data=[];let sep,keys,width,hasHeader=false;
 for(let i=0;i<lines.length;i++){
  const raw=lines[i],line=i+1;
  if(!raw.trim())continue;
  if(sep===undefined){
   const f=raw.trim().match(/^sep=([,;，])$/i);
   if(f){sep=f[1];continue}
   sep=raw.includes('\t')?'\t':raw.includes(';')?';':raw.includes('，')?'，':/^"?\d{4}(?:[-/.年]\d{1,2}[-/.月]\d{1,2}日?|\d{4})"?\s+[^,]/.test(raw.trim())?'':raw.includes(',')?',':''
  }
  let cells=split(raw,sep,line);
  if(cells.every(s=>!s))continue;
  if(!keys){
   const names=cells.map(header);
   if(names.includes('date')){
    if(!names.includes('v')&&!names.includes('h'))fail(line,'表头需要“数值”、“净变化”或“持仓”列。');
    for(const k of ['date','h','v'])if(names.indexOf(k)!==names.lastIndexOf(k))fail(line,'同一指标有多列，请只保留一列。');
    if((!names.includes('h')||!names.includes('v'))&&names.includes(''))fail(line,'第 '+(names.indexOf('')+1)+' 列表头无法识别，请注明“持仓”或“净变化”，或移除无关列。');
    keys=names;width=names.length;hasHeader=true;continue
   }
   if(cells.length<2||cells.length>3)fail(line,'请输入日期和数值，或日期、持仓、净变化三列。含千分位时请用制表符或双引号。');
   width=cells.length;keys=width===2?['date','v']:['date','h','v']
  }
  // Without a header, date,-1,234 could denote one value or two distinct columns.
  if(!hasHeader&&cells.length===3&&(sep===','||sep==='，')&&!raw.slice(raw.indexOf(sep)+1).includes('"')&&Number.isFinite(numeric(cells.slice(1).join(',')))){
   fail(line,'无法区分千分位和列分隔符。请添加表头，或给含千分位的数值加双引号。')
  }
  // A two-column file with an explicit header has only one numeric field.
  if(hasHeader&&cells.length>width&&width===2&&sep===','&&keys[0]==='date'&&!raw.includes('"')){
   const x=cells.slice(1).join(',');
   if(Number.isFinite(numeric(x)))cells=[cells[0],x]
  }
  if(cells.length!==width)fail(line,'列数与首行不同。请保留空列，含千分位的 CSV 数值请使用双引号。');
  const date=dateKey(cells[keys.indexOf('date')]);
  if(!date)fail(line,'日期无效，请使用 YYYY-MM-DD，如 2026-12-16。');
  if(seen.has(date))fail(line,'日期 '+date+' 与第 '+seen.get(date)+' 行重复。');
  const item={date,h:null,v:null};
  for(const k of ['h','v']){
   const idx=keys.indexOf(k);
   if(idx<0)continue;
   item[k]=numeric(cells[idx]);
   if(Number.isNaN(item[k]))fail(line,(k==='h'?'持仓':'数值')+'格式或范围无效，请检查千分位、小数点和正负号。')
  }
  seen.set(date,line);data.push(item)
 }
 if(!data.length)throw new Error('请粘贴至少一行日期和数值。');
 if(!data.some(r=>r.v!==null||r.h!==null))throw new Error('所有记录的数值均为空，请检查所选数据。');
 return data.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0)
}

function labRun(rows,opts={}){
 const {from,to,custom=null,metric='net',period='day'}=opts;
 const ids=[...new Set((opts.ids||[]).map(Number))];
 const width=Number.isInteger(+opts.window)&&+opts.window>0?+opts.window:7;
 // Public data uses eight-decimal units. Keep the original precision and
 // compensated sums for privately imported values.
 const published=custom===null;
 const edges=published?labEdges(opts):{};
 function total(xs){
  if(published)return sumUnits(xs);
  if(!xs.length)return null;
  let n=0,c=0;
  for(const x of xs){const t=n+x;c+=Math.abs(n)>=Math.abs(x)?n-t+x:x-t+n;n=t}
  return n+c
 }
 const safe=n=>Number.isFinite(n)?n:null;
 const joined=(r,k)=>{
  const vs=ids.map(id=>r.full?.[id]?.[k]);
  return vs.every(Number.isFinite)?total(vs):null
 };
 const daily=(custom??rows).filter(r=>r.date&&inRange(r,from,to,edges)).map(r=>({
  date:r.date,col:custom!==null?null:r.col??null,
  h:custom!==null?safe(r.h):ids.length?joined(r,'hold'):r.covered===false?null:safe(r.total),
  v:custom!==null?safe(r.v):ids.length?joined(r,'chg'):safe(r.delta)
 })).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
 const held=daily.filter(r=>r.h!==null),first=held[0]?.h??null,last=held.at(-1)?.h??null;
 const sorted=daily.filter(r=>r.v!==null).map(r=>r.v).sort((a,b)=>a-b);
 const pos=sorted.filter(x=>x>0),neg=sorted.filter(x=>x<0),valid=sorted.length,net=total(sorted);
 let min=null,max=null;
 for(const {v,date,col} of daily){
  if(v===null)continue;
  if(min===null||v<min.v)min={date,v,col};
  if(max===null||v>max.v)max={date,v,col}
 }
 const stats={
  net,positive:valid?total(pos)??0:null,negative:valid?total(neg)??0:null,
  up:pos.length,down:neg.length,flat:valid-pos.length-neg.length,
  mean:valid?net/valid:null,median:valid?(sorted[(valid-1)>>1]+sorted[valid>>1])/2:null,
  first,last,diff:held.length>1?(published?(toUnits(last)-toUnits(first))/1e8:last-first):null,valid,count:daily.length,max,min
 };
 // New York date labels are calendar dates. UTC arithmetic avoids host time zone and DST changes.
 function bucket(r,i){
  if(period==='month')return Number(r.date.slice(0,4))*12+Number(r.date.slice(5,7));
  if(period==='week')return Math.floor((Date.parse(r.date+'T00:00:00Z')/86400000+3)/7);
  return i
 }
 const grouped=[];
 daily.forEach((r,i)=>{
  const key=bucket(r,i);
  if(grouped.at(-1)?.key!==key)grouped.push({key,rows:[]});
  grouped.at(-1).rows.push(r)
 });
 let cumulative=0,correction=0,complete=0;
 const points=[];
 for(const [i,g] of grouped.entries()){
  const block=g.rows,tail=block.at(-1);
  const values=block.filter(r=>r.v!==null).map(r=>r.v),v=total(values);
  let h=null,hDate=null,hValid=0;
  for(const row of block)if(row.h!==null){h=row.h;hDate=row.date;hValid++}
  if(v!==null){
   const next=cumulative+(published?toUnits(v):v);
   if(!published)correction+=Math.abs(cumulative)>=Math.abs(v)?cumulative-next+v:v-next+cumulative;
   cumulative=next
  }
  if(i>0&&g.key!==grouped[i-1].key+1)complete=0;
  complete=values.length===block.length?complete+1:0;
  const p={from:block[0].date,date:tail.date,col:block.length===1?tail.col:null,h,hDate,hValid,v,y:v,count:block.length,valid:values.length};
  points.push(p);
  if(metric==='hold')p.y=h;
  else if(metric==='cumulative')p.y=v===null?null:published?cumulative/1e8:cumulative+correction;
  else if(metric==='avg'||metric==='sum'){
   p.y=complete<width?null:total(points.slice(-width).map(item=>item.v))/(metric==='avg'?width:1)
  }
 }
 return {stats,points,daily}
}

/* Each mount owns its cursor, keyboard handlers and SVG paint servers. */
function labPlot(container,points,opts={}){
 if(!container)return;
 const box=container,n=points.length,w=box.clientWidth,h=box.clientHeight;
 box.classList.add('labPlot');
 const label=String(opts.label||'统计值'),unit=String(opts.unit||'');
 const color=/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(opts.color)?opts.color:'#315f82';
 const bar=opts.kind==='bar',area=opts.kind==='area';
 const dp=Number.isInteger(opts.dp)?Math.max(0,Math.min(20,opts.dp)):2;
 const px=(w<450?11.5:12)*scale(),has=Number.isFinite;
 const set=(key,val)=>box.setAttribute('aria-'+key,String(val));
 let low=Infinity,high=-Infinity;
 for(const p of points)if(has(p.y)){low=Math.min(low,p.y);high=Math.max(high,p.y)}
 box.onpointerdown=box.onpointermove=box.onpointerleave=box.onpointercancel=box.onkeydown=box.onfocus=box.onblur=box.onclick=null;
 if(!has(low)||w<80||h<86){
  for(const key of ['tabindex','role','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','aria-orientation','aria-label'])box.removeAttribute(key);
  box.innerHTML=has(low)?'':'<div class="labPlotEmpty">所选时间内没有可绘制的数据</div>';
  return
 }
 const paintId='labPlot'+(labPlot.seq=(labPlot.seq||0)+1);
 const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
 const c=v=>+v.toFixed(3);
 const rectangle=(x,y,width,height,r,fill)=>'<rect x="'+c(x)+'" y="'+c(y)+'" width="'+c(width)+'" height="'+c(height)+'" rx="'+c(r)+'" fill="'+fill+'"/>';
 const dot=(x,y,r,fill,stroke='white',sw=1.7)=>'<circle cx="'+c(x)+'" cy="'+c(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const line=(x1,y1,x2,y2,style)=>'<path d="M'+c(x1)+' '+c(y1)+'L'+c(x2)+' '+c(y2)+'" class="labPlot'+style+'"/>';
 // Keep extreme custom series on a finite scale, and include zero on bar charts.
 const factor=Math.max(Math.abs(low),Math.abs(high))||1;
 low/=factor;high/=factor;
 if(bar){low=Math.min(low,0);high=Math.max(high,0)}
 if(high-low<1e-12){
  const pad=low===high?(low===0?1:.025):1e-12;
  low-=pad;high+=pad
 }
 const steps=limit(Math.round(h/(4.9*px)),3,6);
 const magnitude=Math.floor(Math.log10(factor));
 const power=10**Math.max(-323,magnitude);
 const target=(high-low)/steps*(factor/power);
 const exp=Math.floor(Math.log10(target)),base=10**exp;
 const stepMantissa=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(v=>v>=target/base-1e-10)||10;
 const step=stepMantissa*base*(power/factor);
 const first=Math.floor(low/step+1e-8),last=Math.ceil(high/step-1e-8);
 const min=first*step,max=last*step;
 const decimals=limit((stepMantissa===1.25?2:Number.isInteger(stepMantissa)?0:1)-exp-Math.max(-323,magnitude),0,20);
 function format(v,places,sign=false){
  if(!has(v))return '—';
  if(!v||Math.abs(v)>=10**(-places))return digits(v,places,places,sign);
  return digits(v,places,Math.min(20,Math.max(places,2-Math.floor(Math.log10(Math.abs(v))))),sign)
 }
 const ticks=[];
 for(let j=0;j<=Math.min(12,last-first);j++){
  const i=last-j,value=i*step*factor;
  if(has(value))ticks.push({v:i*step,s:digits(value,0,decimals)})
 }
 const widest=Math.max(1,...ticks.map(t=>t.s.length));
 const axisFont=Math.min(px,Math.max(9,(w*.48-12)/(.585*widest)));
 const left=Math.min(w*.52,Math.ceil(widest*axisFont*.59+14));
 const right=w-10,top=Math.ceil(px*.87+3),bottom=h-Math.ceil(px*1.75+7);
 const width=right-left,height=bottom-top;
 const stride=width/Math.max(1,bar?n:n-1),origin=left+(bar||n===1?stride/2:0);
 const x=i=>origin+stride*i,y=v=>top+(max-v)/(max-min)*height;
 const baseline=y(limit(0,min,max)),pos='#209678',neg='#d75a6a';
 const dateOf=i=>String(points[i].date||'');
 const stamp=i=>{
  const p=points[i],d=dateOf(i);
  let s=p.from&&p.from!==d?p.from+' 至 '+d:d;
  if(d&&(d===points[i-1]?.date||d===points[i+1]?.date))s+=' · '+(p.col||'第 '+digits(i+1)+' 条');
  return s
 };
 let svg='<svg class="labPlotCanvas" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">';
 const gradient=(key,fill,a,b,flip=false)=>'<linearGradient id="'+paintId+key+'" x1="0" x2="0" y1="'+(flip?'1':'0')+'" y2="'+(flip?'0':'1')+'"><stop offset="0" stop-color="'+fill+'" stop-opacity="'+a+'"/><stop offset="1" stop-color="'+fill+'" stop-opacity="'+b+'"/></linearGradient>';
 svg+='<defs>'+gradient('Area',color,.1,.012)+'</defs>';
 svg+='<text class="labPlotMark" x="'+c((left+right)/2)+'" y="'+c((top+bottom)/2)+'" text-anchor="middle" dominant-baseline="central" style="font-size:'+c(Math.min(width*.138,height*.46))+'px">@PhyrexNi</text>';
 for(const tick of ticks){
  const py=y(tick.v),size=tick.s.length*axisFont*.59>left-10?' textLength="'+c(left-10)+'" lengthAdjust="spacingAndGlyphs"':'';
  svg+=line(left,py,right,py,tick.v===0?'Zero':'Grid');
  svg+='<text class="labPlotAxis" x="'+c(left-10)+'" y="'+c(py+axisFont*.33)+'" text-anchor="end" style="font-size:'+c(axisFont)+'px"'+size+'>'+tick.s+'</text>'
 }
 const years=dateOf(0).slice(0,4)!==dateOf(n-1).slice(0,4);
 const shortDate=i=>(years?dateOf(i).slice(2):dateOf(i).slice(5)).replaceAll('-','/');
 const slots=Math.min(n,Math.max(1,Math.floor(width/((years?5.4:3.7)*px+6))));
 let prev='',edge=-Infinity;
 for(let j=0;j<slots;j++){
  const idx=slots===1?n-1:Math.round(j*(n-1)/(slots-1)),day=shortDate(idx);
  if(!day||prev===day)continue;
  const half=day.length*.295*px;
  const labelX=slots===1?(left+right)/2:limit(x(idx),left+half,right-half);
  if(j!==0&&j!==slots-1&&(labelX-half<edge+6||labelX+half>right-2*half-6))continue;
  edge=labelX+half;
  svg+='<text class="labPlotAxis" x="'+c(labelX)+'" y="'+c(h-4)+'" text-anchor="middle" style="font-size:'+c(px)+'px">'+esc(day)+'</text>';
  prev=day
 }
 if(bar){
  const bw=Math.min(42,Math.max(.18,stride*.68));
  points.forEach((p,i)=>{
   if(!has(p.y))return;
   const py=y(p.y/factor),bh=Math.max(1.25,Math.abs(py-baseline)),up=p.y>=0;
   const fill=p.y===0?'#a0a9bf':up?pos:neg;
   svg+=rectangle(x(i)-bw/2,up?baseline-bh:baseline,bw,bh,Math.min(3,bw/5,bh/3),fill)
  })
 }else{
  const dots=n<=18,stroke=n>280?1.6:n>120?2:2.45;
  let start=-1,path='',pins='';
  points.forEach((p,i)=>{
   if(!has(p.y))return;
   const py=y(p.y/factor),u=x(i);
   if(start<0)start=i;
   path+=(start===i?'M':'L')+c(u)+' '+c(py);
   const end=!has(points[i+1]?.y);
   if(end&&start<i){
    if(area)svg+='<path d="'+path+'V'+c(baseline)+'H'+c(x(start))+'Z" fill="url(#'+paintId+'Area)"/>';
    svg+='<path d="'+path+'" fill="none" stroke="'+color+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+stroke+'"/>'
   }
   if(i===n-1)pins+='<g opacity=".14">'+dot(u,py,8,color,'none',0)+'</g>';
   if(dots||i===n-1||start===i&&end)pins+=dot(u,py,i===n-1?4.8:3.35,color);
   if(end){path='';start=-1}
  });
  svg+=pins
 }
 box.innerHTML=svg+'<g class="labPlotCursor"></g></svg><div class="labPlotTip" hidden></div>';
 const cursor=box.querySelector('.labPlotCursor'),tip=box.querySelector('.labPlotTip');
 box.tabIndex=0;box.setAttribute('role','slider');
 set('orientation','horizontal');set('valuemin',1);set('valuemax',n);
 set('label',label+'，左右方向键切换日期，回车选择');
 let index=n-1;
 function focusAt(i,show=true){
  i=limit(i,0,n-1);index=i;
  const p=points[i],u=x(i),valid=has(p.y),date=stamp(i);
  const value=valid?format(p.y,dp):'—',caption=valid?value+(unit?' '+unit:''):'暂无数值';
  set('valuenow',i+1);set('valuetext',date+'，'+label+' '+caption);
  tip.hidden=!show;
  if(!show){cursor.innerHTML='';return}
  const accent=bar?(p.y===0?'#888fa0':p.y>0?pos:neg):color;
  cursor.innerHTML=line(u,top-4,u,bottom,'Hair')+(valid?dot(u,y(p.y/factor),4.7,accent,'white',2):'');
  tip.innerHTML='<div class="labPlotDate">'+esc(date)+'</div><div class="labPlotRow"><span><i style="background:'+accent+'"></i>'+esc(label)+'</span><strong>'+esc(caption)+'</strong></div>';
  tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,u+tip.offsetWidth+17>w?u-tip.offsetWidth-13:u+13))+'px';
  tip.style.top=valid&&y(p.y/factor)<h*.45&&tip.offsetWidth+30>width/2?Math.max(0,bottom-tip.offsetHeight-8)+'px':top+3+'px'
 }
 function fromPointer(e){
  const rect=box.getBoundingClientRect();
  const px=(e.clientX-rect.left)*w/Math.max(1,rect.width);
  return limit(Math.round((px-origin)/stride),0,n-1)
 }
 function pick(i){focusAt(i);if(typeof opts.onPick==='function')opts.onPick(points[i],i)}
 focusAt(index,false);
 box.onfocus=()=>focusAt(index);
 box.onpointerdown=e=>focusAt(fromPointer(e));
 box.onpointermove=e=>{const next=fromPointer(e);if(tip.hidden||next!==index)focusAt(next)};
 box.onpointerleave=e=>{if(e.pointerType!=='touch')focusAt(index,false)};
 box.onpointercancel=box.onblur=()=>focusAt(index,false);
 box.onclick=e=>pick(e.detail===0?index:fromPointer(e));
 box.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const delta={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};
  if(Object.hasOwn(delta,e.key))focusAt(index+delta[e.key]);
  else if(e.key==='Home'||e.key==='End')focusAt(e.key==='Home'?0:n-1);
  else if(e.key==='Escape')focusAt(index,false);
  else if(e.key==='Enter'||e.key===' ')pick(index);
  else return;
  e.preventDefault();e.stopPropagation()
 }
}


function renderToolbar(){
 const gh=$('#actions [data-do="share"]');
 if(gh&&!onPages()){gh.title="复制 GitHub 看板地址";gh.setAttribute("aria-label",gh.title);gh.innerHTML=ico('copy',17)+'<span class="desk">GitHub</span>'}
 
 if(page===3){
  const e=$('#actions [data-do="share"]');
  if(e){
   if(labCfg.custom)e.remove();
   else if(onPages()){e.title='复制分析链接';e.setAttribute('aria-label','复制分析链接')}
  }
 }
}
function viewMount(){
 renderToolbar();
 if(page===5){
  const b=$('#actions [data-do="share"]');b.title='复制资金分析链接';b.setAttribute('aria-label',b.title);b.innerHTML=ico('copy',17)+'<span class="desk">分享</span>';
  labOutput=null;return
 }
 if(page===4){labOutput=null;duoMount();return}
 if(page===3){labReport();return}
 labOutput=null;
}
function rankGlyph(f){
 const n=short(f);
 return `<span class="rankInfo"><b>${esc(f.code.split('/')[0].trim())}</b><small>${esc(n)}</small></span>`
}



Object.assign(paths,{
 explore:'M3 3v18h18M7 15l4-5 4 3 6-8M16 5h5v5',
 sliders:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h11m4 0h3M7 4h4v4H7ZM13 16h4v4h-4ZM14 10h4v4h-4Z',
 save:'M6 3h12v18l-6-4-6 4z',
 area:'M3 3v18h18M6 14l5-7 4 4 6-5v12H6Z',
 lab:'M8 3h8M10 3v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 14h10',
 arrow:'M5 12h14m-6-6 6 6-6 6'
});
const labMetrics={net:'净变化',hold:'期末持仓',cumulative:'累计净变化',avg:'移动平均',sum:'滚动合计'};
const labGrains={day:'日',week:'周',month:'月'},labShapes={bar:'柱状图',line:'折线图',area:'面积图'};
let labExpand=false,labCfg=null,labPersonal=null,labOutput=null,labPaging=0,labOrder='date',labDesc=true,labChosen=null;
const labKey='phyrex-etf-models-1';
function labDefaults(){
 const to=current.date||S().end;
 return {asset,ids:[],from:[S().start,until(to,3)].sort().at(-1),to,metric:'net',period:'day',kind:'bar',window:7,custom:false}
}
// Persist only column identifiers, never rows or imported values.
function labEdges(c){
 return c.custom?{}:readEdges(c.from,c.to,c.fromCol,c.toCol)
}
function labSetEdges(c,edges={}){
 delete c.fromCol;delete c.toCol;
 if(c.custom)return;
 if(edges.first)c.fromCol=edges.first.col;
 if(edges.last)c.toCol=edges.last.col
}
function labTail(c,n){
 if(c.custom||![7,30,90].includes(n))return;
 const stop=labEdges(c).last||lastOn(c.to);
 if(!stop)return;
 const first=series()[Math.max(0,stop.index-n+1)];
 c.from=first.date;c.to=stop.date;
 labSetEdges(c,rangeEdges(first,stop))
}
function labClean(o){
 const x=labDefaults();
 if(!o||o.asset!==asset)return x;
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>=S().start&&d<=S().end&&Number.isFinite(+dt(d))&&iso(dt(d))===d;
 if(date(o.from)&&date(o.to)&&o.from<=o.to){x.from=o.from;x.to=o.to;labSetEdges(x,labEdges(o))}
 for(const [key,list] of Object.entries({metric:labMetrics,period:labGrains,kind:labShapes}))if(typeof o[key]==='string'&&Object.hasOwn(list,o[key]))x[key]=o[key];
 x.ids=[...new Set((Array.isArray(o.ids)?o.ids:[]).filter(i=>Number.isInteger(i)&&!!S().funds[i]))];
 if(Number.isInteger(+o.window)&&+o.window>=2&&+o.window<=365)x.window=+o.window;
 return x
}
function labLinkParams(h){
 if(page!==3||!labCfg||labCfg.custom)return;
 for(const k of ['from','to','metric','period','kind','window'])h.set(k,labCfg[k]);
 for(const k of ['fromCol','toCol'])if(labCfg[k])h.set(k,labCfg[k]);
 if(labCfg.ids.length)h.set('funds',labCfg.ids.join(','));
 writeTable(h,labPaging,labDesc,labOrder)
}
function labFromParams(h){
 const o=Object.fromEntries(h);o.ids=(h.get('funds')||'').split(',').filter(v=>/^\d{1,3}$/.test(v)).map(Number);
 labCfg=labClean({...o,asset,custom:false});
 const derived=!['net','hold'].includes(labCfg.metric),by=h.get('by');
 labOrder=['h','v'].includes(by)||derived&&by==='y'?by:'date';
 labPaging=tableIndex(h);labDesc=h.get('order')!=='asc';
 current=labEdges(labCfg).last||lastOn(labCfg.to)||current
}
function labInit(){
 if(!labCfg||labCfg.asset!==asset||labCfg.custom&&!labPersonal){labCfg=labDefaults();labResetTable()}
}
function labResetTable(){
 labPaging=0;labOrder='date';labDesc=true;labChosen=null
}
function labLimits(){
 return labCfg.custom?[labPersonal.rows[0].date,labPersonal.rows.at(-1).date]:[S().start,S().end]
}
function labUnit(){return labCfg.custom?labPersonal.unit:asset}
function labCode(i){return S().funds[i].code.split('/')[0].trim()}
function labName(){
 return labCfg.custom?labPersonal.name:labCfg.ids.length?labCfg.ids.map(labCode).join(' + '):asset+' 全部基金'
}
function labLabel(){
 const c=labCfg,s=c.custom?'数值':'净变化',h=c.period==='day'?'条':labGrains[c.period];
 return ({net:c.period==='day'?s:'每'+h+s+'合计',hold:c.period==='day'?'持仓量':'期末持仓',cumulative:'累计'+s,avg:c.window+' '+h+s+'均值',sum:c.window+' '+h+s+'合计'})[c.metric]
}
const labBtn=(key,text,icon='',cls='',attrs='')=>`<button type="button" class="${cls}" data-lab="${key}" ${attrs}>${icon?ico(icon,16):''}${text}</button>`;
function labHeading(){
 labInit();const c=labCfg;
 return `<div class="between titleRow labTitle"><div class="row lead"><h1>自定义分析</h1><div class="seg">${['BTC','ETH'].map(k=>labBtn('asset',coin(k)+k,'',!c.custom&&k===asset?'on':'',`data-arg="${k}" aria-pressed="${!c.custom&&k===asset}"`)).join('')}</div></div>
 <div class="row labTitleRight">${labBtn('saved','我的方案','save','btn')+labBtn('paste',c.custom?'更换数据':'导入自定义数据','upload','btn soft')}</div></div>`
}
function labTabs(key,choices,val,icons=false){
 return `<div class="labTabs ${icons?'chartKinds':''}">${Object.entries(choices).map(([k,t])=>labBtn(key,icons?'':t,icons?({line:'explore',bar:'bars',area:'area'})[k]:'',val===k?'isOn':'',`aria-pressed="${val===k}" data-arg="${k}" title="${t}" aria-label="${t}"`)).join('')}</div>`
}
function labShortcuts(c){
 if(c.custom)return '';
 const end=labEdges(c).last||lastOn(c.to);
 const controls=[7,30,90].map(n=>{
  const target={...c};labTail(target,n);
  const enough=end&&end.index>=n-1;
  const on=enough&&['from','to','fromCol','toCol'].every(k=>c[k]===target[k]);
  return labBtn('tail','近 '+n+' 条','',on?'isOn':'',`data-arg="${n}" aria-pressed="${!!on}"`)
 });
 return '<div class="labPresets labCounts" role="group" aria-label="按记录条数选取">'+controls.join('')+'</div>'
}
function labSettings(){
 const c=labCfg,[start,end]=labLimits(),hasHold=!c.custom||labPersonal.rows.some(r=>r.h!=null),hasNet=!c.custom||labPersonal.rows.some(r=>r.v!=null);
 const items=Object.entries(labMetrics).filter(([k])=>k==='hold'?hasHold:hasNet).map(([k,v])=>[k,c.custom?v.replace('净变化','数值'):v]);
 const picks=c.ids.map(i=>labBtn('omit',esc(labCode(i))+ico('cross',12),'','tag',`data-arg="${i}" aria-label="移除 ${esc(labCode(i))}"`)).join('');
 const dtField=(id,name)=>`<label class="labDate"><span>${name}</span><input class="field" aria-label="${name}" type="date" id="lab-${id}" value="${c[id]}" min="${start}" max="${end}"></label>`;
 return `<button data-lab="filter" class="labMobileFilter" aria-expanded="${labExpand}"><span>${ico('sliders',17)} 分析条件</span><b>${labExpand?'收起':labGrains[c.period]+' · '+labLabel()} ${ico(labExpand?'up':'down',15)}</b></button><div class="between labSettingsTitle"><h2>${ico('sliders',17)} 分析条件</h2>${labBtn('reset','重置','','linky')}</div>
 <div class="labGroup"><div class="between labSourceLabel"><label>数据来源</label>${labBtn('reset','重置','','linky')}</div>${c.custom?`<div class="customStamp"><b>${esc(labPersonal.name)}</b><small>${digits(labPersonal.rows.length)} 条记录 · ${esc(labPersonal.unit)}</small><small>${ico('lock',13)} 本页临时数据</small></div>${labBtn('erase','清除导入数据','remove','linky erase')}`:`${labBtn('funds',(c.ids.length?'已选 '+c.ids.length+' 只基金':asset+' 全部基金')+ico('down',16),'','field labChoose')}${c.ids.length?`<div class="labTags">${picks}</div>`:`<small>可同时选择多只基金，合并统计。</small>`}`}</div>
 <div class="labGroup"><label>统计区间</label><div class="labPresets">${[[1,'1个月'],[3,'3个月'],[12,'1年'],[0,'全部']].map(([n,t])=>labBtn('span',t,'',c.from===(n?[start,until(c.to,n)].sort().at(-1):start)&&(n||c.to===end)?'isOn':'',`data-arg="${n}"`)).join('')}</div>
 ${labShortcuts(c)}
 ${dtField('from','开始日期')}${dtField('to','结束日期')}<span class="labError" role="alert" id="labDateError"></span></div>
 <div class="labGroup"><label for="labMetric">分析指标</label>${opt('labMetric',items,c.metric,'分析指标')}
 ${['sum','avg'].includes(c.metric)?`<label for="labWindow">滚动窗口 · ${c.period==='day'?'条记录':labGrains[c.period]}</label><input id="labWindow" class="field" type="number" min="2" max="365" step="1" value="${c.window}">`:''}
 <label>汇总周期</label>${labTabs('period',labGrains,c.period)}</div>
 <div class="labGroup labBottom">${c.custom?'':labBtn('save','保存当前方案','save','btn soft')}${labBtn('filter','查看统计结果','arrow','btn primary labSee')}</div>`
}
function labPage(){
 labInit();
 return `<section class="labShell"><aside class="panel ${labExpand?'labOpen':''}" id="labSettings">${labSettings()}</aside><div class="labMain"><div id="labReport"></div><div class="panel labTableBox" id="labTable"></div></div></section>`
}
function labValue(n,signed=true){
 const d=panelPref().dp;
 return n==null?'—':digits(n,d,Math.abs(n)>0&&Math.abs(n)<Math.pow(10,-d)?Math.max(20,d):d,signed)
}
function labV(v,signed=true){return `<span class="${signed?cl(v):''}" title="${digits(v,0,20,signed)}">${labValue(v,signed)}</span>`}
function labDraw(){
 const node=$('#labGraph');if(!node||!labOutput)return;
 const c=labCfg;
 labPlot(node,labOutput.points,{kind:c.kind,label:labLabel(),dp:panelPref().dp,unit:labUnit(),color:'#315f82',onPick:(p,i)=>{
  labChosen=i;labPaging=Math.max(0,Math.floor(labSorted().findIndex(r=>r.i===i)/12));labTable();stateURL();const el=$('#labTable');
  el.scrollIntoView({block:'nearest',behavior:'smooth'})
 }})
}
function labReport(){
 const c=labCfg;labOutput=labRun(series(),{...c,custom:c.custom?labPersonal.rows:null});
 const {stats:s,points,daily}=labOutput;
 const amount=c.custom?'数值':'净变化',held=daily.filter(d=>d.h!=null),onlyH=!s.valid&&held.length,onlyV=!held.length,unit=esc(labUnit());
 const format=(t,n,sub,signed=true)=>`<div class="labKpi"><span>${t}</span><strong>${labV(n,signed)}</strong>${c.custom||!signed?'':usdValue(n)}<small>${sub}</small></div>`;
 const showH=c.metric==='hold'||onlyH;
 const cards=showH?[format('首笔持仓',s.first,held[0]?.date||'未披露',false),format('末笔持仓',s.last,held.at(-1)?.date||'未披露',false),format('首末持仓差',s.diff,'仅比较有值记录'),format('平均持仓',held.length?sumProp(held,'h')/held.length:null,digits(held.length)+' 条持仓',false)]:
 [format('区间'+amount+'合计',s.net,digits(s.valid)+' 条有效记录'),format('平均值',s.mean,'中位数 '+labValue(s.median)),format('单条最大值',s.max?.v,s.max?.date||'未披露'),format('单条最小值',s.min?.v,s.min?.date||'未披露')];
 const tallies=[['正值',s.up,'#0ca786'],['负值',s.down,'#ed5675'],['持平',s.flat,'#98a4bc']];
 const group=c.period==='day'?'按记录统计，同日多条分别计算。':'周一为每周起点。周、月取期内末笔有效持仓，合计只统计有值记录。';
 const cut=edgeNote(labEdges(c));
 let notes=[group];
 if(c.ids.length>1&&!c.custom)notes.push('组合按列求和，所选基金的该项数据全部披露才计算。');
 const bounds=labEdges(c);
 if(!c.custom&&c.ids.length===0&&new Set(series().filter(r=>inRange(r,c.from,c.to,bounds)).map(r=>r.regions.join(','))).size>1)notes.push('期间披露地区有变化，首末持仓差可能与日变之和不同。');
 if(['avg','sum'].includes(c.metric))notes.push('只计算数据完整的 '+c.window+' 个连续周期。');
 if(c.metric==='cumulative')notes.push('累计从区间起点开始，空值保留断点。');
 if(!points.some(p=>p.y!=null)&&['avg','sum'].includes(c.metric))notes.unshift('本区间没有完整窗口，试试减少窗口期数或扩大日期范围。');
 if(c.custom)notes.push('导入内容仅在本页内使用，刷新后自动清除。');
 const hint=showH?digits(held.length)+' / '+digits(s.count)+' 条有效持仓':digits(s.valid)+' / '+digits(s.count)+' 条有效'+amount;
 $('#labReport').innerHTML=`<section class="panel labCanvas"><div class="between labCap"><div><div class="labOverline">${c.custom?'我的数据':asset+' 现货 ETF'} <i></i> ${hint}</div><h2>${esc(labName())}</h2></div><div class="row">${opt('labDP',[[2,'2 位小数'],[4,'4 位小数'],[6,'6 位小数']],panelPref().dp,'分析小数位')}${labTabs('kind',labShapes,c.kind,true)}</div></div>
 ${cut?`<div class="labBounds"><span>${esc(cut)}</span>${labBtn('wholeDates','纳入同日全部记录','','linky')}</div>`:''}
 <div class="labKpis">${cards.join('')}</div>
 <div class="between labLegend"><b><i></i>${labLabel()} <small>· ${unit}</small></b><span>${c.from} 至 ${c.to}</span></div><div id="labGraph"></div>
 <div class="labHint">${ico('info',15)}<span>${notes.join('')}</span></div></section>
 <div class="labSummary">
 ${onlyH?'':`<div class="panel labRatio"><h3>数值分布 <small>按原始记录</small></h3><div class="labRatioBar">${tallies.map(([t,n,k])=>`<i style="width:${s.valid?100*n/s.valid:0}%;background:${k}"></i>`).join('')}</div><div class="between">${tallies.map(([t,n,k])=>`<span><i style="background:${k}"></i>${t} <b>${digits(n)}</b></span>`).join('')}</div></div>`}
 <div class="panel labFacts"><h3>区间汇总 <small>${unit}</small></h3><div>${(onlyH?[['首笔持仓',s.first,false],['末笔持仓',s.last,false]]:[['正值合计',s.positive,true],['负值合计',s.negative,true]]).concat(onlyV?[]:[['首末持仓差',s.diff,true]]).map(([t,n,sg])=>`<div><small>${t}</small><strong>${labV(n,sg)}</strong>${c.custom||!sg?'':usdValue(n)}</div>`).join('')}</div></div></div>`;
 labTable();labDraw();fitValues();
}
function labSorted(){
 return labOutput.points.map((p,i)=>({...p,i})).sort((a,b)=>sortBy(a,b,labOrder,labDesc)||((labDesc?-1:1)*(a.i-b.i)))
}
function labTable(){
 const all=labSorted(),count=Math.max(1,Math.ceil(all.length/12)),c=labCfg;
 labPaging=Math.min(count-1,Math.max(0,labPaging));
 const list=all.slice(labPaging*12,labPaging*12+12);
 const th=(key,label)=>`<th aria-sort="${key===labOrder?labDesc?'descending':'ascending':'none'}">${labBtn('sort',label+ico(key===labOrder?(labDesc?'down':'up'):'sort',13),'',key===labOrder?'on':'',`data-arg="${key}"`)}</th>`;
 $('#labTable').innerHTML=`<div class="between labDetails"><h2>统计明细 <small>${digits(all.length)} 期</small></h2>${detailButton()}</div><div class="scroller"><table><thead><tr>${th('date','统计日期')}${th('h','期末持仓')}${th('v',c.custom?'数值':'净变化')}${c.metric==='net'||c.metric==='hold'?'':th('y',labLabel())}<th>有效记录 / 总数</th></tr></thead><tbody>${list.map(r=>`<tr class="${labChosen===r.i?'labPicked':''}"><td>${r.from!==r.date?r.from+' 至 ':''}${r.date}${!c.custom&&dateSet(r.date).length>1&&r.col?' · '+esc(r.col):''}</td><td>${labV(r.h,false)}${r.hDate&&r.hDate!==r.date?' <small>（'+r.hDate+'）</small>':''}</td><td>${labV(r.v)}${c.custom?'':usdValue(r.v)}</td>${c.metric==='net'||c.metric==='hold'?'':`<td>${labV(r.y)}${c.custom?'':usdValue(r.y)}</td>`}<td>${digits(c.metric==='hold'?r.hValid:r.valid)} / ${digits(r.count)}</td></tr>`).join('')||'<tr><td class="fallback" colspan="5">这段时间没有记录，请调整日期。</td></tr>'}</tbody></table></div><div class="between labPageFoot"><small>有效记录按${c.metric==='hold'?'持仓':c.custom?'数值':'净变化'}非空统计</small><div class="row">${labBtn('prev','','left','square',`aria-label="上一页" ${labPaging?'':'disabled'}`)}${digits(labPaging+1)} / ${digits(count)}${labBtn('next','','right','square',`aria-label="下一页" ${labPaging+1<count?'':'disabled'}`)}</div></div>`
}


function labRefresh(full=false){
 if(!labCfg.custom){
  current=labEdges(labCfg).last||lastOn(labCfg.to)||current;
  document.title=asset+' · '+current.date+' | Phyrex 现货 ETF 数据库'
 }
 labResetTable();if(full){render();return}
 $('#labSettings').innerHTML=labSettings();labReport();stateURL()
}
function labFunds(){
 const selected=new Set(labCfg.ids);
 modal('选择基金组合',`<div class="labHelp">同一币种的多只基金可以合并统计。不选基金时使用原表总计。</div>
 <div class="between"><input id="labFind" class="field" placeholder="搜索基金、代码或地区" aria-label="搜索基金、代码或地区">${labBtn('clear','清空选择','','linky')}</div>
 <div class="labFunds">${S().funds.map((f,i)=>`<label><input type="checkbox" value="${i}" ${selected.has(i)?'checked':''}>${nameCell(f)}<small>${esc(f.region)}</small></label>`).join('')}</div>
 <div class="between labModalFoot"><span id="labCount"></span>${labBtn('apply','应用组合','check','btn primary')}</div>`,'labFundModal');
 const count=()=>{$('#labCount').textContent=selected.size?'已选 '+selected.size+' 只基金':'全部基金汇总'};
 count();$$('.labFunds input').forEach(e=>e.onchange=()=>{if(e.checked)selected.add(+e.value);else selected.delete(+e.value);count()});
 $('#labFind').oninput=e=>{$$('.labFunds label').forEach((l,i)=>{const f=S().funds[i];l.hidden=![f.name,f.code,f.region,short(f)].join(' ').toLowerCase().includes(e.target.value.trim().toLowerCase())})};
 $('[data-lab="clear"]').onclick=()=>{selected.clear();$$('.labFunds input').forEach(e=>e.checked=false);count()};
 $('[data-lab="apply"]').onclick=()=>{labCfg.ids=[...selected];close();labRefresh()}
}
function labPaste(){
 modal('导入自定义数据',`<div class="labHelp">从 Excel 复制「日期、数值」两列，或「日期、持仓、净变化」三列。每行一个日期，第一行可写列名。两列数据的第二列可用自己的指标名，默认按数值统计。日期用年、月、日，空值保留。</div>
 <div class="labNames"><label>数据名称<input class="field" id="labFileName" maxlength="30" value="我的数据"></label><label>单位<input id="labInputUnit" maxlength="12" class="field" value="${asset}"></label></div>
 <div class="between labPasteHead">${labBtn('chooseFile','选择 CSV 或 TSV','upload','btn micro')}</div>
 <input type="file" accept=".csv,.tsv,.txt" id="labFile" hidden><textarea id="labText" class="field" aria-label="粘贴数据" spellcheck="false" placeholder="日期&#9;数值&#10;YYYY-MM-DD&#9;…"></textarea>
 <div id="labParseError" class="labError" role="alert"></div><div class="between labModalFoot"><small>${ico('lock',14)} 仅本页计算，刷新或切换数据源即清除</small>${labBtn('compute','开始分析','explore','btn primary')}</div>`,'labInput');
 const field=$('#labText'),err=$('#labParseError'),file=$('#labFile');
 $('[data-lab="chooseFile"]').onclick=()=>{file.value='';file.click()};
 file.onchange=async()=>{
  const item=file.files[0];if(!item)return;
  if(item.size>3*1024*1024){err.textContent='请选择不超过 3 MB 的文本文件。';return}
  try{field.value=await item.text();err.textContent='';$('#labFileName').value=item.name.replace(/\.[^.]+$/,'').slice(0,30)}
  catch{err.textContent='文件读取失败，可直接从 Excel 粘贴。'}
 };
 $('[data-lab="compute"]').onclick=()=>{
  try{
   if(field.value.length>3000000)throw new Error('内容过长，请限制在 3,000,000 个字符以内。');
   let sourceText=field.value;
   const header=sourceText.split(/\r?\n/).find(t=>t.trim())||'';
   if(/^\s*(日期|date|时间|交易日期|交易日|纽约日期)\s*([\t,，;])[^\t,，;]+$/i.test(header)){
    const sep=header.match(/[\t,，;]/)[0],title=header.split(sep)[1].trim();
    if(!/持仓|余额|hold|total|总量|^h$/i.test(title))sourceText=sourceText.replace(header,'日期'+sep+'数值')
   }
   const rows=labParse(sourceText);
   if(rows.length>20000)throw new Error('最多支持 20,000 行，请分段导入。');
   labPersonal={rows,name:$('#labFileName').value.trim().slice(0,30)||'我的数据',unit:$('#labInputUnit').value.trim().slice(0,12)||'单位'};
   const hOnly=!rows.some(d=>d.v!=null);
   labExpand=false;labCfg={...labDefaults(),from:rows[0].date,to:rows.at(-1).date,custom:true,metric:hOnly?'hold':'net',kind:hOnly?'area':'bar'};
   close();$('#modal').innerHTML='';labRefresh(true)
  }catch(e){err.textContent=e.message}
 }
}
function labSaved(){
 try{
  const rows=JSON.parse(localStorage.getItem(labKey));
  if(!Array.isArray(rows))return [];
  return rows.filter(p=>p&&typeof p.name==='string'&&['BTC','ETH'].includes(p.asset)&&!p.custom&&Array.isArray(p.ids)&&p.from&&p.to).slice(0,50)
 }catch{return []}
}
function labStore(arr){
 try{localStorage.setItem(labKey,JSON.stringify(arr));return true}catch{toast('浏览器未允许保存，请检查存储权限。');return false}
}
function labSave(){
 if(labCfg.custom)return;
 const suggested=labName()+' · '+labLabel();
 modal('保存分析方案',`<p class="labHelp">本浏览器将记住基金组合、日期、图表和统计方式。</p><input class="field" aria-label="方案名称" id="labSaveName" maxlength="40" value="${esc(suggested.slice(0,40))}"><div class="labError" id="labSaveError" role="alert"></div><div class="labModalFoot row">${labBtn('saveFinal','保存方案','check','btn primary')}</div>`);
 const input=$('#labSaveName');input.select();
 const go=()=>{
  const name=input.value.trim(),a=labSaved(),fail=t=>$('#labSaveError').textContent=t;
  if(!name)return fail('请填写名称。');if(a.some(p=>p.name===name))return fail('方案已存在，请换一个名称。');
  if(a.length>=50)return fail('已有 50 个方案，可先删除旧方案。');
  if(labStore([{...labClean(labCfg),name},...a])){close();toast('方案已保存，可在「我的方案」中打开。')}
 };
 $('[data-lab="saveFinal"]').onclick=go;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go()}
}
function labPickSaved(){
 const arr=labSaved();
 modal('我的分析方案',arr.map((p,i)=>`<div class="labSaveRow">${labBtn('restore',`<b>${esc(p.name)}</b><small>${p.asset} · ${esc(p.from)} 至 ${esc(p.to)}</small>`,'','',`data-arg="${i}"`)}${labBtn('delete','','remove','square',`data-arg="${i}" aria-label="删除方案 ${esc(p.name)}"`)}</div>`).join('')||`<p class="labHelp">暂无方案。选择基金和统计方式后，点击「保存当前方案」。</p>`);
 $$('[data-lab="restore"]').forEach(el=>el.onclick=()=>{const v=arr[+el.dataset.arg];labPersonal=null;asset=v.asset;current=lastOn(v.to)||latest();fundId=2;labCfg=labClean(v);labExpand=false;close();labRefresh(true)});
 $$('[data-lab="delete"]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.arg;modal('删除分析方案',`<div class="labHelp">确定删除「${esc(arr[i].name)}」？</div><div class="between labModalFoot">${labBtn('saved','取消','','btn')}${labBtn('sure','删除','','btn soft')}</div>`);
  $('[data-lab="sure"]').onclick=()=>{if(labStore(arr.filter((_,j)=>j!==i)))labPickSaved()}
 })
}
function labOpenRange(from,to,edges,id,stop){
 const opts={...labDefaults(),from,to,ids:id>=0?[id]:[]};
 labSetEdges(opts,edges);
 labCfg=labClean(opts);labPersonal=null;labExpand=false;
 if(id>=0)fundId=id;
 labResetTable();clearFilters();moveTo(stop||current,3,true)
}
function labOpenChart(){
 labOpenRange(openingDate(),current.date||S().end,rangeEdges(null,current),page===2?fundId:-1,current)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-lab]');if(!el||el.disabled)return;
 const k=el.dataset.lab,arg=el.dataset.arg,c=labCfg;
 if(k==='explore'){labOpenChart();return}
 if(page!==3||!c)return;
 switch(k){
  case 'filter':labExpand=!labExpand;if(!labExpand)$('#labSettings').scrollIntoView({block:'start'});$('#labSettings').classList.toggle('labOpen',labExpand);$('#labSettings').innerHTML=labSettings();return;
  case 'asset':if(asset===arg&&!c.custom)return;labPersonal=null;asset=arg;current=lastOn(current.date||S().end)||latest();fundId=2;labCfg=labDefaults();labRefresh(true);return;
  case 'paste':labPaste();return;
  case 'erase':labPersonal=null;labCfg=labDefaults();labRefresh(true);return;
  case 'saved':labPickSaved();return;
  case 'save':labSave();return;
  case 'funds':labFunds();return;
  case 'reset':if(c.custom){const [from,to]=labLimits(),h=labPersonal.rows.every(r=>r.v==null);labCfg={...labDefaults(),custom:true,from,to,metric:h?'hold':'net',kind:h?'area':'bar'}}else labCfg=labDefaults();break;
  case 'omit':c.ids=c.ids.filter(i=>i!==+arg);break;
  case 'period':case 'kind':c[k]=arg;break;
  case 'tail':if(c.custom)return;labTail(c,+arg);break;
  case 'wholeDates':labSetEdges(c);break;
  case 'span':{
   const [from,to]=labLimits(),last=labEdges(c).last;
   if(!+arg)c.to=to;
   c.from=+arg?[from,until(c.to,+arg)].sort().at(-1):from;
   labSetEdges(c,+arg?{last}:{});break
  }
  case 'sort':labDesc=arg===labOrder?!labDesc:true;labOrder=arg;labPaging=0;labChosen=null;labTable();stateURL();return;
  case 'prev':case 'next':labPaging+=k==='prev'?-1:1;labChosen=null;labTable();stateURL();$('#labTable').scrollIntoView({block:'nearest'});return;
  default:return
 }
 labRefresh()
});
document.addEventListener('change',e=>{
 if(page!==3)return;
 const t=e.target,c=labCfg;
 switch(t.id){
  case 'lab-from':case 'lab-to':{
   const a=$('#lab-from'),b=$('#lab-to');
   if(!a.value||!b.value||!a.validity.valid||!b.validity.valid||a.value>b.value){
    $('#labDateError').textContent='日期超出范围或顺序有误。结果暂保留原区间。';return
   }
   c.from=a.value;c.to=b.value;labSetEdges(c);break}
  case 'labMetric':c.metric=t.value;c.kind=c.metric==='net'?'bar':c.metric==='hold'||c.metric==='cumulative'?'area':'line';break;
  case 'labWindow':if(!t.validity.valid||!t.value){t.value=c.window;toast('请输入 2 到 365 之间的整数。');return}c.window=+t.value;break;
  case 'labDP':panelPref().dp=+t.value;persistPanels();break;
  default:return
 }
 labRefresh()
});


// Both series use percentage points on a common axis. A missing observation breaks only its own line.
function pairPlot(container,rows,opts={}){
 if(!container)return;
 const el=container,bar=!!opts.bar,n=rows.length,valid=Number.isFinite;
 el._pairDispose?.();
 el.classList.add('pairPlot');
 const colors={btc:'#bf791e',eth:'#426db4'},keys=['btc','eth'];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),p=x=>+x.toFixed(2);
 const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const set=(k,v)=>el.setAttribute('aria-'+k,v);
 let low=0,high=0,any=false;
 for(const r of rows)for(const k of keys)if(valid(r[k])){
  any=true;low=Math.min(low,r[k]);high=Math.max(high,r[k])
 }
 if(!any){
  for(const k of ['tabindex','role','aria-label','aria-orientation','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext'])el.removeAttribute(k);
  el.innerHTML='<div class="pairPlotEmpty">这段时间内暂无可比较的数据</div>';return
 }
 if(high===low){low=-.01;high=.01}
 const label=String(opts.label||'持仓变化率');
 el.tabIndex=0;el.setAttribute('role','slider');set('orientation','horizontal');
 set('label',label+'，方向键切换日期'+(opts.onPick?'，回车查看当日数据':''));
 set('valuemin',1);set('valuemax',n);
 const formats=new Map();
 function signed(x,min,max){
  if(Math.abs(x)<1e-12)x=0;
  const id=min+','+max;
  if(!formats.has(id))formats.set(id,new Intl.NumberFormat('en-US',{minimumFractionDigits:min,maximumFractionDigits:max,useGrouping:true}));
  return (x>0?'+':x<0?'−':'')+formats.get(id).format(Math.abs(x))
 }
 const rate=(v,unit='%')=>valid(v)?signed(v,2,v&&Math.abs(v)<1e-3?6:4)+unit:'—';
 const dot=(x,y,color,r)=>'<circle cx="'+p(x)+'" cy="'+p(y)+'" r="'+r+'" fill="'+color+'" stroke="#fff" stroke-width="1.4"/>';
 const line=(x,y,u,v,css)=>'<path class="'+css+'" d="M'+p(x)+' '+p(y)+'L'+p(u)+' '+p(v)+'"/>';
 const controller=new AbortController();
 let observer,active=n-1,shown=false,dims,view;
 function dispose(){
  controller.abort();observer?.disconnect();
  if(el._pairDispose===dispose)delete el._pairDispose
 }
 el._pairDispose=dispose;
 function draw(){
  const w=el.clientWidth,h=el.clientHeight;
  if(w<80||h<96){dims=null;view=null;el.replaceChildren();return}
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;
  const px=Math.max(10,rem*(w<460?.7:.75)),sig=[w,h,px].join(',');
  if(sig===dims)return;
  dims=sig;
  const target=(high-low)/clamp(Math.round(h/(4.7*px)),3,6),exp=Math.floor(Math.log10(target));
  const unit=10**exp,step=unit*([1,1.5,2,2.5,3,4,5,6,8,10].find(s=>s>=target/unit-1e-9)||10);
  const lo=Math.floor(low/step+1e-9),hi=Math.ceil(high/step-1e-9);
  const ticks=[];
  for(let i=hi;i>=lo;i--)ticks.push({value:i*step,label:signed(i*step,0,clamp(1-exp,0,12))+'%'});
  const widest=Math.max(...ticks.map(t=>t.label.length)),font=Math.min(px,Math.max(9,(w*.45-10)/(.61*widest)));
  const left=Math.min(w*.48,Math.ceil(widest*font*.61+12)),right=w-10;
  const top=Math.ceil(px*.75+6),bottom=h-Math.ceil(px*1.8+8),width=right-left,height=bottom-top;
  const stride=width/(bar||n===1?n:n-1),origin=left+(bar||n===1?stride/2:0);
  const x=i=>origin+i*stride,y=v=>top+(hi-v/step)/(hi-lo)*height,zero=y(0);
  const gap=Math.min(4,stride*.08),bw=Math.min(24,stride*.37);
  const cx=(i,k)=>x(i)+(bar?(k==='btc'?-1:1)*(bw+gap)/2:0);
  let svg='<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" style="font-size:'+px+'px">';
  svg+='<text class="pairPlotMark" x="'+p((left+right)/2)+'" y="'+p((top+bottom)/2)+'" text-anchor="middle" dominant-baseline="central" style="font-size:'+p(Math.min(width*.133,height*.46))+'px">@PhyrexNi</text>';
  for(const tick of ticks){
   const py=y(tick.value);
   svg+=line(left,py,right,py,tick.value?'pairPlotGrid':'pairPlotZero');
   svg+='<text x="'+p(left-9)+'" y="'+p(py+font*.34)+'" text-anchor="end" style="font-size:'+font+'px"'+(tick.label.length*font*.6>left-8?' textLength="'+p(left-9)+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+tick.label+'</text>'
  }
  const long=rows[0].date.slice(0,4)!==rows[n-1].date.slice(0,4);
  const dateText=i=>(long?rows[i].date.slice(2):rows[i].date.slice(5)).replaceAll('-','/');
  const labelWidth=(long?4.5:2.9)*px+11,slots=clamp(Math.floor(width/labelWidth),1,Math.min(n,9));
  let edge=-Infinity;
  for(let j=0;j<slots;j++){
   const i=slots===1?n-1:Math.round(j*(n-1)/(slots-1)),half=labelWidth/2;
   const tx=slots===1?(left+right)/2:clamp(x(i),left+half-5,right-half+5);
   if(j!==slots-1&&(tx<edge||tx>right-half*3+5))continue;
   svg+='<text x="'+p(tx)+'" y="'+p(h-5)+'" text-anchor="middle">'+safe(dateText(i))+'</text>';
   edge=tx+labelWidth-4
  }
  for(const k of keys){
   let path='',pins='';
   const color=colors[k];
   for(let i=0;i<n;i++){
    const val=rows[i][k];
    if(!valid(val))continue;
    const a=cx(i,k),b=y(val);
    if(bar){
     if(!val)continue;
     const tip=zero-Math.sign(val)*Math.max(.7,Math.abs(b-zero));
     path+='M'+p(a-bw/2)+' '+p(zero)+'V'+p(tip)+'H'+p(a+bw/2)+'V'+p(zero)+'Z'
    }else{
     const start=!valid(rows[i-1]?.[k]),end=!valid(rows[i+1]?.[k]);
     path+=(start?'M':'L')+p(a)+' '+p(b);
     if(n<=15||i===n-1||(start&&end))pins+=dot(a,b,color,i===n-1?4.3:3.25)
    }
   }
   if(path)svg+='<path d="'+path+'" '+(bar?'fill="'+color+'" fill-opacity=".9"':'fill="none" stroke="'+color+'" stroke-width="'+(n>240?1.65:2.2)+'" stroke-linecap="round" stroke-linejoin="round"')+'/>';
   svg+=pins
  }
  el.innerHTML=svg+'<g class="pairPlotCursor"></g></svg><div class="pairPlotTip" aria-hidden="true" hidden></div>';
  view={w,h,top,bottom,x,y,cx,origin,stride,tip:el.querySelector('.pairPlotTip'),cursor:el.querySelector('.pairPlotCursor')};
  focusAt(active,shown)
 }
 function focusAt(i,show=true){
  active=clamp(i,0,n-1);shown=show;
  const row=rows[active],values=keys.map(k=>rate(row[k])),diff=valid(row.btc)&&valid(row.eth)?rate(row.btc-row.eth,' 个百分点'):'—';
  set('valuenow',active+1);set('valuetext',row.date+'，BTC '+values[0]+'，ETH '+values[1]+'，BTC 减 ETH '+diff);
  if(!view)return;
  const {w,h,top,bottom,x,y,cx,tip,cursor}=view,at=x(active);
  tip.hidden=!show;
  if(!show){cursor.replaceChildren();return}
  let hair=line(at,top-4,at,bottom,'pairPlotHair');
  for(const k of keys)if(valid(row[k]))hair+=dot(cx(active,k),y(row[k]),colors[k],4.7);
  cursor.innerHTML=hair;
  tip.innerHTML='<div>'+safe(row.date)+'</div>'+keys.map((k,j)=>'<div><span><i style="background:'+colors[k]+'"></i>'+k.toUpperCase()+'</span><b>'+values[j]+'</b></div>').join('')+'<div><span>BTC − ETH</span><b>'+diff+'</b></div>';
  const tw=tip.offsetWidth,th=tip.offsetHeight;
  tip.style.left=clamp(at+tw+16>w?at-tw-13:at+13,0,w-tw)+'px';
  const cover=tw+28>w/2&&keys.some(k=>valid(row[k])&&y(row[k])<h*.45);
  tip.style.top=clamp(cover?bottom-th:top,0,h-th)+'px'
 }
 function fromPointer(e){
  if(!view)return active;
  const r=el.getBoundingClientRect();
  return clamp(Math.round(((e.clientX-r.left)*view.w/Math.max(1,r.width)-view.origin)/view.stride),0,n-1)
 }
 function pick(i){focusAt(i);opts.onPick?.(rows[active].date)}
 const listen=(name,fn)=>el.addEventListener(name,fn,{signal:controller.signal});
 listen('pointerdown',e=>focusAt(fromPointer(e)));
 listen('pointermove',e=>{const i=fromPointer(e);if(i!==active||!shown)focusAt(i)});
 listen('pointerleave',e=>{if(e.pointerType!=='touch')focusAt(active,false)});
 listen('pointercancel',()=>focusAt(active,false));
 listen('focus',()=>focusAt(active));listen('blur',()=>focusAt(active,false));
 listen('click',e=>pick(e.detail===0?active:fromPointer(e)));
 listen('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const delta={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};
  if(Object.hasOwn(delta,e.key))focusAt(active+delta[e.key]);
  else if(e.key==='Home'||e.key==='End')focusAt(e.key==='Home'?0:n-1);
  else if(e.key==='Escape')focusAt(active,false);
  else if(e.key==='Enter'||e.key===' ')pick(active);
  else return;
  e.preventDefault();e.stopPropagation()
 });
 draw();
 if(typeof ResizeObserver==='function'){
  observer=new ResizeObserver(()=>{if(el.isConnected)draw();else dispose()});observer.observe(el)
 }
 return dispose
}


// BTC / ETH synchronized view. The source workbook has two independent calendars.
const duoGroups={bothUp:'共同增持',bothDown:'共同减持',btcUp:'BTC 增 · ETH 减',ethUp:'BTC 减 · ETH 增',flat:'至少一方持平',missing:'未披露净变化'};
const pairedRanges=[7,30,90].map(n=>['paired'+n,n+' 个可比交易日']);
const calendarRanges=[7,30,90].map(n=>[String(n),n+' 自然日']);
const duoPresets=[...pairedRanges,...calendarRanges,['ytd','今年'],['all','全部']];
const duoAssets=['BTC','ETH'];
let duo=null,duoData=null,duoSource=null,duoCache=new Map();
function duoSeries(scope){
 if(duoSource!==db){duoCache.clear();duoSource=db}
 if(duoCache.has(scope))return duoCache.get(scope);
 const sides=duoAssets.map(a=>{
  const side=new Map();let prior=null;
  for(const [date,records] of db[a].lookup){
   const r=records.at(-1);
   const {h,d}=scopeAmounts(a,r,scope);
   side.set(date,{h,d,rate:ratio(d,prior),col:r.col,dup:records.length>1});
   prior=h
  }
  return side
 });
 const rows=[];
 for(const [date,b] of sides[0]){
  const e=sides[1].get(date);if(!e||b.h==null||e.h==null)continue;
  const group=b.d==null||e.d==null?'missing':!b.d||!e.d?'flat':b.d>0?e.d>0?'bothUp':'btcUp':e.d<0?'bothDown':'ethUp';
  rows.push({date,BTC:b,ETH:e,group});
 }
 rows.sort((a,b)=>a.date.localeCompare(b.date));
 duoCache.set(scope,rows);return rows
}
function duoStart(key,to,first,rows){
 if(/^paired(7|30|90)$/.test(key)&&rows){
  let need=Number(key.slice(6));
  for(let i=rows.length-1;i>=0;i--){
   const r=rows[i];if(r.date>to)continue;
   if(pairDay(r).valid&&!--need)return r.date
  }
  return first
 }
 const start=key==='all'?first:key==='ytd'?to.slice(0,4)+'-01-01':add(to,1-Number(key));
 return start<first?first:start
}
function duoRead(h=new URLSearchParams()){
 const scope=Object.hasOwn(duoScopes,h.get('scope'))?h.get('scope'):'us';
 const arr=duoSeries(scope),first=arr[0]?.date,end=arr.at(-1)?.date;
 const valid=x=>x&&/^\d{4}-\d\d-\d\d$/.test(x)&&x>=first&&x<=end&&Number.isFinite(+dt(x))&&iso(dt(x))===x;
 const to=valid(h.get('to'))?h.get('to'):valid(current.date)?current.date:current.date&&current.date<first?first:end;
 const preset=duoPresets.find(([id])=>h.get('span')===id)?.[0]||'paired7';
 const custom=valid(h.get('from'))&&h.get('from')<=to&&!h.has('span');
 duo={scope,valuation:flowModes.find(x=>x[0]===h.get('value'))?.[0]||'added',from:custom?h.get('from'):duoStart(preset,to,first,arr),to,preset:custom?'':preset,metric:h.get('metric')==='day'?'day':'range',
  audit:['all','missing'].includes(h.get('audit'))?h.get('audit'):'',auditIndex:tableIndex(h,'ap'),
  group:Object.hasOwn(duoGroups,h.get('group'))?h.get('group'):'all',index:tableIndex(h),ascending:h.get('order')==='asc'}
}
function duoParams(){
 const c=duo,h=new URLSearchParams({page:4,scope:c.scope,from:c.from,to:c.to,metric:c.metric});
 if(asset==='ETH')h.set('asset',asset);
 if(c.preset)h.set('span',c.preset);if(c.valuation&&c.valuation!=='added')h.set('value',c.valuation);
 if(c.group!=='all')h.set('group',c.group);
 writeTable(h,c.index,!c.ascending);
 if(c.audit){h.set('audit',c.audit);if(c.auditIndex)h.set('ap',c.auditIndex+1)}
 return h
}
function duoRun(c){
 const all=duoSeries(c.scope),rows=all.filter(p=>p.date>=c.from&&p.date<=c.to),first=rows[0],last=rows.at(-1);
 if(!rows.length)return {all,rows};
 const base=all.findLast(p=>p.date<c.from)||first;
 const summary={},counts=Object.fromEntries(Object.keys(duoGroups).map(k=>[k,0]));
 const move=(p,a)=>ratio(diff(p[a].h,base[a].h),base[a].h);
 for(const a of duoAssets){
  summary[a]={...last[a],change:diff(last[a].h,base[a].h),growth:move(last,a),
   pos:rows.filter(p=>p[a].d>0).length,neg:rows.filter(p=>p[a].d<0).length}
 }
 for(const r of rows)counts[r.group]++;
 const directional=counts.bothUp+counts.bothDown+counts.btcUp+counts.ethUp;
 const same=ratio(counts.bothUp+counts.bothDown,directional);
 const paired=rows.filter(r=>r.BTC.rate!=null&&r.ETH.rate!=null);
 let corr=null;
 if(paired.length>=3){
  const avg=a=>paired.reduce((v,p)=>v+p[a].rate,0)/paired.length;
  const m=avg('BTC'),n=avg('ETH');let xx=0,yy=0,xy=0;
  for(const p of paired){let x=p.BTC.rate-m,y=p.ETH.rate-n;xx+=x*x;yy+=y*y;xy+=x*y}
  if(xx&&yy)corr=Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy)))
 }
 const gap=diff(summary.BTC.growth,summary.ETH.growth);
 const trend=rows.map(p=>({date:p.date,btc:move(p,'BTC'),eth:move(p,'ETH')}));
 const daily=rows.map(p=>({date:p.date,btc:p.BTC.rate,eth:p.ETH.rate}));
 const union=new Set(duoAssets.flatMap(a=>db[a].days.filter(r=>r.date>=c.from&&r.date<=c.to).map(r=>r.date)));
 return {all,rows,base,first,last,summary,counts,directional,same,corr,sample:paired.length,gap,trend,daily,skipped:union.size-rows.length}
}
function duoDescription(){
 const [name,b,e]=duoScopes[duo.scope];
 return b?b.join(' + ')+' 与 '+e.join(' + '):duo.scope==='source'?'按两张原表各自的统计范围汇总，覆盖地区可能不同。':'仅统计美国基金，数量单位为各自的币种。'
}
function duoHint(){
 const book=duoData;
 if(!book.rows.length)return '';
 const notes=[];
 if(duo.scope==='source'&&book.last.date>='2025-09-22')notes.push('BTC 自 2025-09-22 起仅含美国。'+(book.base.date<'2025-09-22'?'区间持仓差包含范围变化。净增减请查看下方逐日估值。':''));
 if(book.base===book.first)notes.push('没有更早的共同记录，以首日持仓为基准。');
 if(book.skipped)notes.push('另有 '+digits(book.skipped)+' 天缺少一方持仓，未纳入对比。');
 if(book.rows.some(p=>p.BTC.dup||p.ETH.dup)||book.base.BTC.dup||book.base.ETH.dup)notes.push('2025-04-02 的 BTC 取末列 ACL。');
 return notes.join(' ')
}
function duoAmount(n,kind='hold'){
 const s=kind==='hold'?num(n):kind==='pct'?pct(n,true):delta(n);
 return `<span class="${kind==='hold'?'':cl(n)}" title="${digits(n,0,16,kind!=='hold')}${n!=null&&kind==='pct'?'%':''}">${s}</span>`
}
function duoControl(k,v,title,active=false,cls='',attr=''){
 return `<button type="button" data-duo="${k}" data-value="${v}" class="${cls}${active?' chosen':''}" ${['span','metric','group'].includes(k)?'aria-pressed="'+active+'"':''} ${attr}>${title}</button>`
}
function duoControls(){
 const c=duo,rows=duoData.all,from=rows[0]?.date,to=rows.at(-1)?.date;
 const date=(key,label)=>`<input class="field" aria-label="${label}" type="date" min="${from}" max="${to}" value="${c[key]}" id="duo-${key}">`;
 return `<div class="duoControls">
  <div class="duoIntro"><h1>BTC 与 ETH 对比</h1>${opt('duo-scope',Object.entries(duoScopes).map(([id,a])=>[id,a[0]]),c.scope,'对比范围')}${duoBriefButton()}</div>
  <div class="duoRight"><div class="duoTabs" role="group" aria-label="对比时段">${duoPresets.map(([id,l])=>duoControl('span',id,l,c.preset===id)).join('')}</div>
  <div class="duoDates">${date('from','对比开始日期')}<span>至</span>${date('to','对比结束日期')}${duoControl('latest','', '最新',false,'btn',c.to===to?'disabled':'')}</div></div>
 </div><div id="duoError" role="alert"></div>`
}
function duoSummary(){
 const {base,last,summary,rows,gap}=duoData;
 const tags=['币种','期末持仓','当日净变化','当日变化率','区间持仓变化',quoteHeading(),'区间变化率'];
 const line=a=>{
  const p=summary[a];
  return `<div class="duoAsset"><div class="duoToken">${coin(a)}<b>${a}</b></div>${[[p.h,'hold'],[p.d,'flow'],[p.rate,'pct'],[p.change,'flow'],[p.change,'usd'],[p.growth,'pct']].map(([v,k],i)=>`<div class="duoVal"><small>${tags[i+1]}</small>${k==='usd'?usdValue(v,a,'column'):duoAmount(v,k)}${i===1?usdValue(v,a):''}</div>`).join('')}</div>`
 };
 const lead=gap==null?'暂无可比基准':Math.abs(gap)<1e-10?'两边持仓变化率相同':`<b>${gap>0?'BTC':'ETH'}</b> 区间变化率高 <b>${digits(Math.abs(gap),2,Math.abs(gap)<0.01?6:2)}</b> 个百分点`;
 return `<section class="panel duoSummary" aria-label="持仓对比">
 <div class="duoLabels">${tags.map(t=>'<div>'+t+'</div>').join('')}</div>
 <div class="duoAssets">${duoAssets.map(line).join('')}</div>
 <div class="duoCaption"><span>${lead}</span><span>基准 ${base.date} · 截至 ${last.date} · ${digits(rows.length)} 天可比</span></div>
 </section>`
}
function duoFigures(){
 const {same,corr,sample,counts,directional}=duoData,c=duo;
 const lines=Object.entries(duoGroups).filter(([k])=>!['flat','missing'].includes(k)||counts[k]>0);
 const max=duoData.rows.length;
 return `<div class="duoColumns">
 <section class="panel duoGraph">
 <div class="duoCap"><h2>持仓走势</h2><div class="duoTabs">${duoControl('metric','range','区间变化率',c.metric==='range')}${duoControl('metric','day','每日净变化率',c.metric==='day')}</div></div>
 <div class="duoLegend"><i></i>BTC<i></i>ETH<span>${c.metric==='day'?'当日净变化 ÷ 前次持仓':'相对 '+duoData.base.date+' 的持仓变化'}</span></div>
 <div id="duoChart"></div>
 <div class="duoChartBottom">${duoControl('about','',ico('info',15)+'计算说明')}<span>点选图表查看当日数据</span></div></section>
 <section class="panel duoSignals">
 <div class="duoCap"><h2>增减持方向</h2><span>双方均有增减 · ${digits(directional)} 天</span></div>
 <div class="duoStats"><div><small>同向比例</small><strong>${pct(same)}</strong></div><div><small>日变相关系数</small><strong title="${sample} 个有效样本">${digits(corr,3,3,true)}</strong></div></div>
 <div class="duoDirs">${lines.map(([k,l])=>duoControl('group',k,`<span>${l}</span><i aria-hidden="true"><b style="width:${counts[k]/max*100}%"></b></i><strong>${digits(counts[k])} 天</strong>`,c.group===k,'',counts[k]?'':'disabled')).join('')}</div>
 <p>点选方向筛选下方逐日明细。</p></section></div>`
}

function duoFiltered(){
 const rows=duoData.rows.filter(p=>duo.group==='all'||p.group===duo.group);
 return duo.ascending?rows:rows.reverse()
}
function duoTable(){
 const c=duo,items=duoFiltered(),n=items.length,limit=15,total=Math.max(1,Math.ceil(n/limit));
 c.index=Math.min(total-1,Math.max(0,c.index));
 const sel=opt('duo-filter',[['all','全部方向'],...Object.entries(duoGroups).filter(([k])=>duoData.counts[k]||c.group===k)],c.group,'筛选增减持方向');
 const item=r=>`<tr><td>${duoControl('day',r.date,r.date,false,'duoDateLink',`aria-label="查看 ${r.date} 对比"`)}</td>${duoAssets.map(k=>`<td>${duoAmount(r[k].h)}</td><td>${duoAmount(r[k].d,'flow')}${usdValue(r[k].d,k)}</td><td>${flowColored(dayShown(r[k].d,priceAt(k,r.date)))}</td><td>${duoAmount(r[k].rate,'pct')}</td>`).join('')}<td>${duoGroups[r.group]}</td></tr>`;
 const prev=duoControl('step','-1',ico('left',16),false,'square','aria-label="对比上一页"'+(!c.index?' disabled':''));
 const next=duoControl('step','1',ico('right',16),false,'square','aria-label="对比下一页"'+(c.index===total-1?' disabled':''));
 return `<div class="duoCap duoTableHead"><div class="row"><h2>逐日明细</h2><span>${digits(n)} 天</span></div><div class="row">${sel}${detailButton()}</div></div>
 <div class="scroller duoScroll" tabindex="0" role="region" aria-label="每日 BTC 和 ETH 持仓对比"><table>
 <thead><tr><th aria-sort="${c.ascending?'ascending':'descending'}">${duoControl('sort','','纽约日期'+ico(c.ascending?'up':'down',14))}</th>${duoAssets.map(a=>`<th>${a} 持仓</th><th>${a} 净变化</th><th>当日估值 (USD)</th><th>变化率</th>`).join('')}<th>方向</th></tr></thead>
 <tbody>${items.slice(c.index*limit,c.index*limit+limit).map(item).join('')||'<tr><td colspan="10">没有符合这一方向的记录，请更换筛选条件。</td></tr>'}</tbody></table></div>
 <div class="duoPager"><span>数量以枚计，小字按最新报价折算。当日估值按当日价格计算。</span><div class="row">${prev}${digits(c.index+1)} / ${digits(total)}${next}</div></div>`
}
function duoPage(){
 if(!duo)duoRead();
 const c=duo;
 duoData=duoRun(c);
 duoData.cash=pairBook(c);
 if(!duoData.rows.length)c.index=0;
 const info=`${quoteStrip()}<div class="duoInfo"><span>${duoDescription()}</span><div class="row">${opt('duo-dp',[[2,'2 位小数'],[4,'4 位小数'],[6,'6 位小数']],panelPref().dp,'持仓及净变化精度')}${duoControl('about','','统计口径'+ico('info',15))}</div></div>`;
 if(!duoData.rows.length)return `<div class="duo">${duoControls()}${info}${flowPairCard()}<div class="panel duoEmpty"><h2>所选区间没有共同持仓记录</h2><p>请扩大日期范围，或选择其他机构。</p>${duoControl('span','all','查看全部日期',false,'btn')}</div></div>`;
 const note=duoHint();
 return `<div class="duo">${duoControls()}${info}${note?`<p class="duoNote">${note}</p>`:''}${duoSummary()}${flowPairCard()}${duoFigures()}<section class="panel duoTable" id="duoTable">${duoTable()}</section></div>`
}
function duoAbout(){
 modal('BTC 与 ETH 对比口径',`<div class="copy duoCopy"><h3>${duoScopes[duo.scope][0]}</h3><p>${duoDescription()} 美国基金及机构按已披露的产品明细加总，原表汇总沿用各表合计。持仓和变化量的单位为枚。区间估值按期末持仓减基准持仓，再乘以该币最新可用报价。</p>${rvMethod()}${flowMethod()}${marketExplanation()}
 <h3>共同日期与基准</h3><p>按纽约日期配对。可比交易日从结束日向前取最近 7、30 或 90 个双方都能估值的日期。自然日包含结束日、周末与休市日。仅保留双方均有持仓的日期，不填补缺失。无日期记录排除，同日多列取原表最后一列。2025-04-02 的 BTC 取 ACL 列。</p>
 <p>区间持仓变化为期末持仓减去区间开始前最后一个共同记录日的持仓。若没有更早的共同记录，则以区间第一条持仓为基准。区间变化率为该差值除以基准持仓，基准为零时留空。</p>
 <h3>每日净变化与方向</h3><p>每日净变化取表中披露值，与相邻持仓差可能有出入。每日净变化率为当日净变化除以该币种前一个记录日的持仓。未披露显示为「—」。</p>
 <p>同向比例为共同增持或共同减持的天数，除以双方净变化均有披露且均非零的天数。相关系数用两列每日净变化率计算，保留零值。有效配对少于 3 条或任一列无波动时不计算。</p></div>`)
}
function duoDay(date){
 const point=duoData.rows.find(r=>r.date===date);if(!point)return;
 const ix=duoData.rows.indexOf(point);
 modal(date+' · 逐日对比',`<div class="duoCopy"><p>${duoScopes[duo.scope][0]}　·　${duoGroups[point.group]}</p>
 <div class="duoBreak">${duoAssets.map((a,i)=>`<div><h3>${coin(a)} ${a}</h3>${[['持仓',point[a].h,'hold'],['当日净变化',point[a].d,'flow'],['当日变化率',point[a].rate,'pct'],['区间至当日',duoData.trend[ix][a.toLowerCase()],'pct']].map(([t,v,k])=>`<div class="between"><small>${t}</small><b>${duoAmount(v,k)}${k==='flow'?usdValue(v,a):''}</b></div>`).join('')}${cashOnDate(point[a].d,a,date)}${duoControl('original',a+'_'+date,'查看 '+a+' 原表汇总 '+ico('right',15))}</div>`).join('')}</div>
 <div class="between">${duoControl('day',duoData.rows[ix-1]?.date||'',ico('left',16)+'上一日',false,'btn micro',ix?'':'disabled')}${duoControl('day',duoData.rows[ix+1]?.date||'','下一日'+ico('right',16),false,'btn micro',ix===duoData.rows.length-1?'disabled':'')}</div></div>`)
}
function duoMount(){
 const share=$('#actions [data-do="share"]');
 if(share){share.title='复制对比链接';share.setAttribute('aria-label',share.title);share.innerHTML=ico('copy',17)+'<span class="desk">分享</span>'}
 if(!duoData.rows.length)return;
 const day=duo.metric==='day';
 pairPlot($('#duoChart'),day?duoData.daily:duoData.trend,{bar:day,label:day?'每日净变化率':'区间持仓变化率',onPick:duoDay});
}
function duoUpdate(reset=true){
 if(reset){duo.group='all';duo.index=0;duo.auditIndex=0;if(duo.audit)duo.audit='all'}
 const record=lastOn(duo.to);if(record)current=record;
 render()
}
function duoRefreshTable(scroll=false){
 const node=$('#duoTable');if(!node)return;
 node.innerHTML=duoTable();stateURL();
 for(const btn of $$('.duoDirs button')){const chosen=btn.dataset.value===duo.group;btn.classList.toggle('chosen',chosen);btn.setAttribute('aria-pressed',String(chosen))}
 if(scroll)node.scrollIntoView({block:'start'})
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-duo]');if(!btn||btn.disabled||page!==4)return;
 const c=duo,v=btn.dataset.value;
 switch(btn.dataset.duo){
 case 'about':duoAbout();return;
 case 'original':{
   const [a,date]=v.split('_'),d=db[a]?.lookup.get(date)?.at(-1);
   if(d){asset=a;fundId=2;clearFilters();moveTo(d,0,true)}return
 }
 case 'span':
  c.preset=v;c.from=duoStart(v,c.to,duoData.all[0].date,duoData.all);break;
 case 'latest':
  c.to=duoData.all.at(-1).date;
  if(c.preset)c.from=duoStart(c.preset,c.to,duoData.all[0].date,duoData.all);
  break;
 case 'metric':c.metric=v;duoUpdate(false);return;
 case 'day':duoDay(v);return;
 case 'group':c.group=c.group===v?'all':v;c.index=0;duoRefreshTable(true);return;
 case 'sort':c.ascending=!c.ascending;c.index=0;duoRefreshTable();return;
 case 'step':c.index+=+v;duoRefreshTable(true);return;
 default:return
 }
 duoUpdate()
});
document.addEventListener('change',event=>{
 const t=event.target,c=duo;if(!c||page!==4)return;
 switch(t.id){
 case 'duo-from':case 'duo-to':{
   const a=$('#duo-from'),b=$('#duo-to');
   if(!a.value||!b.value||!a.validity.valid||!b.validity.valid||a.value>b.value){
    $('#duoError').textContent='日期超出可选范围或开始日期晚于结束日期。下方仍显示上次有效区间。';return
   }
   c.from=a.value;c.to=b.value;c.preset='';break
 }
 case 'duo-scope':{
   c.scope=t.value;
   const series=duoSeries(c.scope),start=series[0].date,end=series.at(-1).date;
   c.to=[start,c.to,end].sort()[1];c.from=c.preset?duoStart(c.preset,c.to,start,series):[start,c.from,c.to].sort()[1];break
 }
 case 'duo-dp':panelPref().dp=+t.value;persistPanels();duoUpdate(false);return;
 case 'duo-filter':c.group=t.value;c.index=0;duoRefreshTable();return;
 default:return
 }
 duoUpdate()
});

// A history traversal can fire both events. Hydrate the target once, without
// creating another entry or discarding the browser's Forward stack.
function restoreRoute(event){
 if(location.hash===activeHash)return;
 close();layoutStop(false);pending=null;
 initState(); render();
 if(event.type==='hashchange')window.scrollTo(0,0);
 landOnTable()
}
window.addEventListener('popstate',restoreRoute);
window.addEventListener('hashchange',restoreRoute);




// Historical observations end at 16:00 America/New_York, including DST.
// They are independent of the latest price used for revaluation.

const priceAt=(a,d)=>d&&Object.hasOwn(marketHistory[a],d)?marketHistory[a][d]:null;
const usdText=n=>digits(n,2,2);

const marketPref='phyrex-paired-market-v1';
const marketSources=['Coinbase','Kraken','Binance'];
const quoteTime=(ms,full=true)=>{
 const s=new Date(ms+28800000).toISOString();
 return (full?s.slice(0,10)+' ':'')+s.slice(11,19)
};
const quoteValid=(q,now=Date.now())=>q&&marketSources.includes(q.vendor)&&q.unit===(q.vendor==='Binance'?'USDT':'USD')&&
 Number.isFinite(q.stamp)&&q.stamp<=now+60000&&q.stamp>0&&['BTC','ETH'].every(a=>Number.isFinite(q[a])&&q[a]>0&&q[a]<1e9);
let quotes=initialQuote,quoteMode='snapshot',inFlight=false,quoteRetry=0;
try{
 const copy=JSON.parse(localStorage.getItem(marketPref));
 if(quoteValid(copy)&&copy.stamp>quotes.stamp){quotes=copy;quoteMode='cached'}
}catch{}
const isRecent=()=>quoteMode==='market'&&Math.abs(Date.now()-quotes.stamp)<180000;
function money(n,a,signed=true){
 if(!Number.isFinite(n)||!Number.isFinite(quotes[a]))return '—';
 const amount=Math.abs(n*quotes[a]);
 return (n<0?'−':n>0&&signed?'+':'')+(amount>0&&amount<.01?'$'+digits(amount,2,Math.min(10,1-Math.floor(Math.log10(amount)))):'$'+usdText(amount))
}
function valueHint(n,a){
 return digits(n,0,16)+' '+a+' × '+usdText(quotes[a])+' '+quotes.unit+' · '+quotes.vendor+' '+quoteTime(quotes.stamp)+' UTC+8'+(quotes.unit==='USDT'?' · 1 USDT 约按 1 USD 计':'')+' · 估算价值'
}
function usdValue(n,a=asset,kind='sub',signed=true){
 if(!Number.isFinite(n))return kind==='column'?'<span class="cashColumn">—</span>':'';
 const column=kind==='column',hold=!signed;
 return `<em class="valuation ${column?'cashColumn '+cl(n):'cashSmall'}" data-currency="${a}" data-units="${n}" data-fixed="${hold?1:0}" title="${valueHint(n,a)}">≈ ${money(n,a,signed)}</em>`
}
const flowValue=(n,a=asset)=>`<span class="moneyPair">${sign(n)}${usdValue(n,a)}</span>`;
function quoteMarkup(){
 const recent=isRecent(),name=quotes.vendor,unit=quotes.unit;
 const label=recent?'现价':'参考价';
 const status=recent?name+' · '+quoteTime(quotes.stamp,false):name+' 快照 · '+quoteTime(quotes.stamp);
 const note=unit==='USDT'?'按 1 USDT ≈ 1 USD 估算':'金额按最新可用报价折算';
 return `<div class="quoteList"><span class="quoteLabel">${label}</span>${['BTC','ETH'].map(a=>`<span class="quoteItem"><span>${a}</span> <b>${unit==='USD'?'$':''}${usdText(quotes[a])}</b></span>`).join('')}<span class="quoteUnit">${unit}</span></div>
 <div class="quoteSource"><span title="${quoteTime(quotes.stamp)} UTC+8">${status} UTC+8</span><button type="button" data-market="explain" title="${note}，点击查看定价说明" aria-label="估值说明">${unit==='USDT'?'USDT ≈ USD':'估值说明'} ${ico('info',14)}</button>
 <button data-market="refresh" type="button" aria-label="刷新报价" title="刷新两种币的报价" ${inFlight?'disabled':''}>${ico('refreshQuote',15)}</button></div>`
}
function quoteStrip(){
 if(page===3&&labCfg?.custom)return '';
 return `<section class="quoteStrip" aria-label="现价折算" id="quoteStrip">${quoteMarkup()}</section>`
}
const quoteCaption=()=>isRecent()?'按现价折算 (USD)':'按快照折算 (USD)';
const quoteHeading=()=>`<span data-quote-caption>${quoteCaption()}</span>`;
function paintQuote(){
 for(const label of $$('[data-quote-caption]'))label.textContent=quoteCaption();
 const row=$('#quoteStrip');if(row)row.innerHTML=quoteMarkup();
 for(const node of $$('[data-currency][data-units]')){
  const a=node.dataset.currency,n=Number(node.dataset.units);
  node.textContent='≈ '+money(n,a,node.dataset.fixed!=='1');node.title=valueHint(n,a)
 }
 fitValues()
}
async function publicJson(url,ms=5200){
 const controller=new AbortController(),tick=setTimeout(()=>controller.abort(),ms);
 try{
  const res=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('quote unavailable');return await res.json()
 }finally{clearTimeout(tick)}
}
async function readSpot(a,vendor){
 if(vendor==='Coinbase'){
  const d=await publicJson('https://api.exchange.coinbase.com/products/'+a+'-USD/ticker');
  return [+d.price,Date.parse(d.time)]
 }
 if(vendor==='Kraken'){
  const d=await publicJson('https://api.kraken.com/0/public/Trades?pair='+(a==='BTC'?'XBT':a)+'USD&count=1');
  const r=Object.entries(d.result).find(([k,list])=>k!=='last'&&Array.isArray(list))[1].at(-1);
  return [+r[0],Math.floor(+r[2]*1000)]
 }
 const r=await publicJson('https://data-api.binance.vision/api/v3/trades?symbol='+a+'USDT&limit=1');
 return [+r[0].price,+r[0].time]
}
async function getQuotePair(vendor){
 const [[b,t],[e,u]]=await Promise.all(['BTC','ETH'].map(a=>readSpot(a,vendor)));
 const q={vendor,unit:vendor==='Binance'?'USDT':'USD',stamp:Math.min(t,u),BTC:b,ETH:e};
 if(!quoteValid(q)||Math.abs(t-u)>120000||Math.max(t,u)>Date.now()+60000||Date.now()-q.stamp>=180000)throw Error('invalid or stale');
 return q
}
async function tickQuote(manual=false){
 if(inFlight||(!manual&&document.hidden))return;
 if(manual&&Date.now()<quoteRetry){toast('刚刷新过报价，请稍后再试。');return}
 inFlight=true;quoteRetry=Date.now()+7000;
 if(manual)paintQuote();
 let ok=false;
 try{
  for(const vendor of marketSources){
   try{
    const q=await getQuotePair(vendor);
    if(q.stamp<quotes.stamp-60000)continue;
    quotes=q;quoteMode='market';ok=true;
    try{localStorage.setItem(marketPref,JSON.stringify(q))}catch{}
    break
   }catch{}
  }
 }finally{
  inFlight=false;
  if(!ok&&!isRecent())quoteMode='cached';
  paintQuote();
  if(manual)toast(ok?'两种币的报价已刷新。':'暂未取得新报价，保留上次价格及时间。')
 }
}
function startMarket(){
 if(typeof fetch!=='function'||typeof document==='undefined')return;
 tickQuote();
 setInterval(()=>{if(!document.hidden)tickQuote()},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){paintQuote();if(Date.now()>quoteRetry)tickQuote()}});
 window.addEventListener('online',()=>tickQuote())
}
function marketExplanation(){
 return `<h3>按最新报价估值</h3><p>持仓和增减量以公开数据精度乘以各自的报价，金额用美元显示。正负号表示增减方向。历史日期的金额也随报价变化，不代表成交时的美元金额或实际申赎资金。</p>
 <p>页面打开时和停留期间每分钟尝试更新。优先读取 Coinbase 或 Kraken 的美元现货价，备用为 Binance 现货价，按 1 USDT 约等于 1 美元折算。若无法获得新行情，则明确显示快照和时间。</p>
 <h3>持仓图的价格线</h3><p>价格线显示 Binance 的 BTC/USDT 或 ETH/USDT 现货价格，按各记录日纽约时间 16:00 对齐，使用右轴。持仓及净增减使用左轴，单位为枚。点击价格图例可以隐藏或显示价格线。</p>`
}
function marketInfo(){
 modal('报价与估值',`<div class="copy"><p>${quotes.vendor} · ${quoteTime(quotes.stamp)} UTC+8 · ${isRecent()?'最新报价':'报价快照'}</p><div class="marketPrices">${['BTC','ETH'].map(a=>`<b>${a}　${usdText(quotes[a])} ${quotes.unit}</b>`).join('')}</div>${marketExplanation()}</div>`)
}
// Visitors leave messages on GitHub. No OAuth token or user-supplied HTML is handled here.
const wallRepo='nisen0808-web/btc-dual-planner',wallId=1;
const discussionURL='https://github.com/'+wallRepo+'/issues/'+wallId;
Object.assign(paths,{comment:'M20 4H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3v4l5-4h8a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2ZM7 9h10M7 13h6',refreshQuote:'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5'});
function wallButton(){return `<button class="btn primary wallButton" type="button" data-market="notes" aria-label="留言板">${ico('comment',17)}<span>留言</span></button>`}
function wallLink(label,tail='',cls='wallText'){
 return `<a class="${cls}" target="_blank" rel="noopener noreferrer nofollow" href="${discussionURL}${tail}">${label}</a>`
}
function wallEntries(comments){
 const list=comments.filter(c=>typeof c?.body==='string'&&Number.isSafeInteger(c.id)&&c.id>0);
 return list.map(c=>{
  const nick=String(c.user?.login||'GitHub 用户').slice(0,48),body=c.body.trim(),d=Date.parse(c.created_at);
  return `<article><div><b>${esc(nick)}</b>${wallLink(Number.isFinite(d)?quoteTime(d).slice(0,16)+' ↗':'查看留言 ↗','#issuecomment-'+c.id)}</div><p dir="auto">${esc(body.slice(0,600))}${body.length>600?'…':''}</p></article>`
 }).join('')
}
async function loadWall(){
 const area=$('#wallItems'),refresh=$('#wallRefresh');if(!area||!refresh)return;
 refresh.disabled=true;
 try{
  const url='https://api.github.com/repos/'+wallRepo+'/issues/'+wallId;
  const fetchPage=n=>publicJson(url+'/comments?per_page=20&page='+n,6500);
  let data=await fetchPage(1);
  if(!Array.isArray(data))throw Error();
  if(data.length===20){
   const info=await publicJson(url,6500);
   const pages=Math.ceil(info.comments/20);
   if(pages>1){
    const last=await fetchPage(pages);
    const prev=pages===2?data:await fetchPage(pages-1);
    data=prev.concat(last).slice(-20)
   }
  }
  const html=wallEntries(data.reverse());
  area.innerHTML=html||'<div class="wallEmpty">暂时还没有留言。欢迎反馈数据问题或建议。</div>'
 }catch{area.innerHTML=`<div class="wallEmpty">暂时无法载入留言。${wallLink('直接在 GitHub 查看 ↗')}</div>`}
 finally{refresh.disabled=false}
}
function marketWall(){
 modal('看板留言',`<div class="wallIntro">欢迎反馈数据问题和功能建议。请在 GitHub 登录后发表评论，留言将公开展示。请勿填写个人联系方式或账户信息。</div>
 <div class="wallControls">${wallLink(ico('comment',17)+'去 GitHub 留言 ↗','#issuecomment-new','btn primary')}${wallLink('全部留言 ↗')}<button type="button" data-market="reloadWall" class="plain" id="wallRefresh">${ico('refreshQuote',15)}刷新</button></div>
 <div id="wallItems" aria-live="polite">正在读取公开留言…</div><small class="wallTime">最近 20 条公开留言 · 时间为 UTC+8</small>`,'marketWall');
 loadWall()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-market]');if(!button||button.disabled)return;
 switch(button.dataset.market){
 case 'refresh':tickQuote(true);break;
 case 'explain':marketInfo();break;
 case 'notes':marketWall();break;
 case 'reloadWall':loadWall();break
 }
});


// Estimate the value of reported changes using a historical spot close.
// These functions never consult the live quote. Reported changes and differences
// in aggregate holdings are deliberately kept separate.
// The public workbook stores coin quantities to eight decimals. Keep the
// product as an integer through aggregation. Round once for display only.
const usdCent=100000000000000n;
function dollarTicks(d,price){
 if(!Number.isFinite(d)||!Number.isFinite(price)||price<=0)return null;
 return BigInt(toUnits(d))*BigInt(toUnits(price))
}
function dollarsOf(ticks){
 return ticks==null?null:Number(String(ticks)+'e-16')
}
function shownDollars(ticks){
 if(ticks==null)return null;
 const v=ticks<0n?-ticks:ticks;
 if(v<usdCent)return dollarsOf(ticks);
 const cents=(v+usdCent/2n)/usdCent;
 return (ticks<0n?-1:1)*Number(cents)/100
}
function dayDollars(d,price){return dollarsOf(dollarTicks(d,price))}
function dayShown(d,price){return shownDollars(dollarTicks(d,price))}
function flowUSD(n,signed=true){
 if(!Number.isFinite(n))return '—';
 const v=Math.abs(n),precision=v>0&&v<.01?Math.min(12,1-Math.floor(Math.log10(v))):2;
 return (n<0?'−':n>0&&signed?'+':'')+'$'+digits(v,2,precision)
}
const flowHistorical=(n,date,a=asset)=>flowUSD(dayShown(n,priceAt(a,date)));
const flowColored=n=>`<span class="${cl(n)}">${flowUSD(n)}</span>`;
function flowTotals(rows){
 let net=0n,added=0n,sold=0n,units=0,plus=0,minus=0,n=0;
 for(const r of rows){
  const v=dollarTicks(r.d,r.price);
  if(v===null||('usd' in r&&!Number.isFinite(r.usd)))continue;
  n++;units+=toUnits(r.d);net+=v;
  if(r.d>0){added+=v;plus++}
  if(r.d<0){sold+=v;minus++}
 }
 const values=convert=>({net:n?convert(net):null,added:n?convert(added):null,sold:n?convert(sold):null});
 return {...values(dollarsOf),shown:values(shownDollars),netTicks:n?net:null,units:n?units/1e8:null,plus,minus,n}
}
const flowScopes=()=>Object.entries(duoScopes).map(([k,v])=>[k,v[0]]);
function flowFundName(scope,a){
 const spec=duoScopes[scope];
 return spec[1]?spec[a==='BTC'?1:2].join(' + '):spec[0]
}
const flowBucketCache=new Map();
function partialNames(funds){
 return funds.filter(f=>Number.isFinite(f.hold)&&!Number.isFinite(f.chg)).map(f=>f.code)
}
function flowSeries(a,scope){
 const id=a+'-'+scope;
 if(flowBucketCache.has(id))return flowBucketCache.get(id);
 const list=[],raw=scope==='source';
 let prev='';
 for(const [date,group] of db[a].lookup){
  const r=group.at(-1),{h,d,funds}=scopeAmounts(a,r,scope);
  const price=priceAt(a,date),universe=raw?r.regions.slice().sort().join('|'):funds.filter(x=>x.hold!=null).map(f=>f.code).join('|');
  list.push({date,h,d,price,partial:partialNames(funds),usd:dayDollars(d,price),boundary:!!prev&&universe!==prev,col:r.col,dup:group.length>1});
  prev=universe
 }
 flowBucketCache.set(id,list);
 return list
}
function flowSlice(a,scope,from,to){return flowSeries(a,scope).filter(x=>x.date>=from&&x.date<=to)}
const flowModes=[['added','增持日合计'],['sold','减持日合计'],['net','净变化']];
// Compare the union of recorded dates, including observations available
// on one side only. The card, its audit trail and peer totals share one gate.
function pairDay(row){
 const day={date:row.date,issues:[]};
 for(const a of duoAssets){
  const leg=row[a],price=priceAt(a,row.date);
  const issue=!leg?'无记录':!Number.isFinite(leg.h)?'缺持仓':!Number.isFinite(leg.d)?'缺净变化':!(price>0&&Number.isFinite(price))?'缺价格':'';
  if(issue)day.issues.push(a+' '+issue);
  day[a]={...leg,price,issue,usd:issue?null:dayDollars(leg.d,price)}
 }
 day.valid=!day.issues.length;
 return day
}
function flowPaired(rows){
 const days=rows.map(pairDay),valid=days.filter(r=>r.valid);
 return {BTC:flowTotals(valid.map(r=>r.BTC)),ETH:flowTotals(valid.map(r=>r.ETH)),n:valid.length,days}
}
function pairBook(c){
 const byDate=new Map();
 for(const a of duoAssets)for(const r of flowSlice(a,c.scope,c.from,c.to)){
  if(!byDate.has(r.date))byDate.set(r.date,{date:r.date});
  byDate.get(r.date)[a]=r
 }
 return flowPaired([...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date)))
}
function flowMultiple(b,e){
 if(![b,e].every(Number.isFinite))return '暂无可比金额';
 if(!b&&!e)return '双方均为零';
 if(!b||!e)return (b?'ETH':'BTC')+' 为零';
 if(Math.sign(b)!==Math.sign(e))return b>0?'BTC 增 · ETH 减':'BTC 减 · ETH 增';
 const large=Math.max(Math.abs(e),Math.abs(b)),small=Math.min(Math.abs(e),Math.abs(b)),factor=large/small;
 if(!Number.isFinite(factor))return '—';
 if(factor===1)return '金额相同';
 return (Math.abs(e)>Math.abs(b)?'ETH 是 BTC 的 ':'BTC 是 ETH 的 ')+(factor<1.005?'约 1':digits(factor,2,2))+' 倍'
}
function flowModeButtons(mode){
 return `<div class="duoTabs fxModes" role="group" aria-label="金额对比指标">${flowModes.map(([k,label])=>`<button type="button" data-fxmode="${k}" class="${k===mode?'chosen':''}" aria-pressed="${k===mode}">${label}</button>`).join('')}</div>`
}
function auditIncluded(day,a,mode){
 return day.valid&&(mode==='net'||(mode==='added'?day[a].d>0:day[a].d<0))
}
function auditLeg(day,a,c){
 const leg=day[a],record=db[a].lookup.get(day.date)?.at(-1);
 if(!record)return `<div><h4>${a}</h4><p>当天没有原表记录</p></div>`;
 const {funds}=scopeAmounts(a,record,c.scope);
 const rows=funds.filter(f=>c.scope!=='us'||f.hold!=null||f.unconfirmed);
 const qty=n=>digits(n,0,8,true);
 const products=rows.map(f=>{
  const usable=Number.isFinite(f.hold)&&Number.isFinite(f.chg);
  return `<li><span>${esc(f.code)}</span><b class="${usable?cl(f.chg):''}">${usable?qty(f.chg):f.hold==null?'缺持仓':'缺净变化'}</b></li>`
 }).join('');
 const formula=leg.issue?leg.issue:`${qty(leg.d)} ${a} × $${usdText(leg.price)} = ${flowUSD(dayShown(leg.d,leg.price))}`;
 const status=!day.valid?'未计入双币对比':auditIncluded(day,a,c.valuation)?'已计入':'不符合所选方向';
 return `<div><h4>${a}<small>原表 ${esc(leg.col)} 列${leg.dup?' · 同日取末列':''}</small></h4>
 ${products?'<ul>'+products+'</ul>':''}<p>${formula}</p><small>${status}</small></div>`
}
function auditDay(day,c,single){
 const side=a=>{
  const leg=day[a],included=auditIncluded(day,a,c.valuation);
  const label=leg.issue||(!day.valid?'未计入':included?'计入':leg.d===0?'持平':'方向不符');
  return `<span class="paValue"><small>${a} · ${label}</small><b class="${included?cl(leg.d):''}">${flowUSD(dayShown(leg.d,leg.price))}</b></span>`
 };
 const partial=duoAssets.flatMap(a=>day[a].partial||[]);
 const why=!day.valid?day.issues.join('、'):partial.length?esc(partial.join('、'))+' 缺日变':'查看计算';
 return `<details class="paDay" ${single?'open':''}>
 <summary><span class="paDate">${day.date}<small class="${day.valid&&!partial.length?'':'paMiss'}">${why}</small></span>${side('BTC')}${side('ETH')}${ico('down',15)}</summary>
 <div class="paBreak">${duoAssets.map(a=>auditLeg(day,a,c)).join('')}</div></details>`
}
function auditBlock(c,stats,skipped){
 if(!stats.days.length)return '<p class="paInfo">所选区间两张原表都没有记录。</p>';
 const target=Number(c.preset?.slice(6));
 const label=c.preset?.startsWith('paired')&&stats.n<target?'可比日不足 '+target+' 天，已列出全部现有记录。':'';
 const excluded=skipped?`<button type="button" data-audit="missing" aria-pressed="${c.audit==='missing'}" class="paSkip">未计入 ${skipped} 天</button>`:'';
 const head=`<div class="paHead"><button type="button" data-audit="toggle" aria-expanded="${!!c.audit}">${ico(c.audit?'up':'down',14)} ${c.audit?'收起金额明细':'核对每日金额'}</button>
 ${excluded}${c.audit?`<button type="button" data-audit="copy" class="detailLink">${ico('copy',15)} 复制核对链接</button>`:''}</div>`;
 const partial=stats.days.filter(day=>day.valid&&duoAssets.some(a=>day[a].partial?.length)).length;
 const note=label+(partial?partial+' 个可比日有基金缺少净变化，只合计已披露的产品。':'')+(skipped?'有单边或不完整记录。单币资金分析按各自的有效日期统计，金额可能不同。':'');
 const bar=head+(note?`<p class="paInfo">${note}</p>`:'');
 if(!c.audit)return bar;
 const items=stats.days.filter(r=>c.audit!=='missing'||!r.valid).reverse();
 const cap=7,pages=Math.max(1,Math.ceil(items.length/cap));
 c.auditIndex=Math.max(0,Math.min(pages-1,c.auditIndex));
 const i=c.auditIndex*cap,part=items.slice(i,i+cap);
 const chosen=flowModes.find(x=>x[0]===c.valuation)[1];
 return `${bar}<div class="paBook" id="pairAudit">
 <div class="paTitle"><b>${c.audit==='missing'?'未计入日期':'每日金额'} · ${chosen}</b><span>${c.from} 至 ${c.to}</span>
 ${c.audit==='missing'?'<button type="button" data-audit="all">显示全部日期</button>':''}</div>
 <p class="paInfo">展开日期查看原列和计算过程。灰色金额未计入本项合计。${c.scope==='source'?'使用原表汇总。':'先合并已披露产品当天的净变化，再区分增减持。'}</p>
 ${part.map(d=>auditDay(d,c,items.length===1)).join('')}
 ${pages>1?`<div class="paPages"><button type="button" data-audit="prev" ${i?'':'disabled'}>上一组</button><span aria-live="polite">${c.auditIndex+1} / ${pages}</span><button type="button" data-audit="next" ${c.auditIndex+1===pages?'disabled':''}>下一组</button></div>`:''}</div>`
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-audit]');if(!btn||btn.disabled||page!==4)return;
 const op=btn.dataset.audit,c=duo;
 if(op==='copy'){shareRecord();return}
 if(op==='prev'||op==='next')c.auditIndex+=op==='prev'?-1:1;
 else{
  c.auditIndex=0;
  if(op==='toggle')c.audit=c.audit?'':'all';
  else c.audit=op==='missing'&&c.audit!=='missing'?'missing':'all'
 }
 tableLanding=false;$('#fxPair').outerHTML=flowPairCard();stateURL();fitValues();
 const target=$('#fxPair [data-audit="'+op+'"]:not(:disabled)')||$('#fxPair [data-audit="toggle"]');
 target?.focus({preventScroll:true});
 if(op==='prev'||op==='next')$('#pairAudit')?.scrollIntoView({block:'start'})
});
function flowPairCard(){
 const c=duo,stats=duoData.cash,mode=c.valuation||'added',b=stats.BTC[mode],e=stats.ETH[mode];
 const max=Math.max(Math.abs(b),Math.abs(e));
 const skipped=stats.days.length-stats.n;
 if(!stats.days.length){c.audit='';c.auditIndex=0}
 if(!skipped&&c.audit==='missing'){c.audit='all';c.auditIndex=0}
 const calc=mode==='net'?'逐日相加，增减方向相反时不计算倍数。':mode==='added'?'各自只加总净增持日的金额。':'各自只加总净减持日的金额，倍数按绝对值计算。';
 const lead=mode==='net'&&b<0&&e<0?'净减持金额':mode==='net'&&b>0&&e>0?'净增持金额':mode==='net'?'净变化对比':mode==='sold'?'净减持日金额对比':'净增持日金额对比';
 const line=a=>{
  const z=stats[a],v=z[mode],n=mode==='net'?z.n:mode==='added'?z.plus:z.minus;
  const length=max?Math.abs(v)/max*100:0;
  return `<div class="fxLine"><button class="fxTicker" type="button" data-fx-open="${a}" title="查看 ${a} 资金分析" aria-label="查看 ${a} 资金分析">${coin(a)}<b>${a}</b>${ico("right",12)}</button><span class="fxName">${flowFundName(c.scope,a)}</span><span class="fxDays">${digits(n)} 天</span><span class="fxRail" aria-hidden="true"><i style="width:${length}%;background:var(--${a.toLowerCase()})"></i></span><strong class="fxVal ${cl(v)}">${flowUSD(z.shown[mode])}</strong></div>`
 };
 return `<section class="panel fxPair" id="fxPair" aria-label="BTC 与 ETH 按当日价累计"><div class="fxHead"><div class="fxTitle"><h2>资金流对比</h2><span>${duoScopes[c.scope][0]} · ${(duoPresets.find(([k])=>k===c.preset)?.[1]||'自定义')+' · '+c.from+' — '+c.to+' · '}按当日价累计 · USD</span></div>${flowModeButtons(mode)}</div>
 <div class="fxBody"><div class="fxLines">${line('BTC')}${line('ETH')}</div><div class="fxRatio" aria-live="polite"><span>${lead}</span><strong>${flowMultiple(b,e)}</strong><small>${digits(stats.n)} / ${digits(stats.days.length)} 个记录日可共同估值</small></div></div>
 <div class="fxBottom"><span>${calc}日净变化 × 纽约 16:00 价格，仅为估值。</span><div>${c.scope==='blackrock'?'':'<button data-fxscope="blackrock" type="button">贝莱德对比</button>'}<button type="button" data-fxpeers>查看全部机构 ${ico('right',14)}</button></div></div>
 ${auditBlock(c,stats,skipped)}
 </section>`
}
function flowPeers(){
 const c=duo,mode=c.valuation||'added',name=flowModes.find(r=>r[0]===mode)[1];
 const peers=Object.keys(duoScopes).filter(k=>duoScopes[k][1]).map(k=>{
  const rows=duoSeries(k).filter(x=>x.date>=c.from&&x.date<=c.to);
  const summary=flowPaired(rows);
  return {k,n:summary.n,b:summary.BTC[mode],e:summary.ETH[mode],bv:summary.BTC.shown[mode],ev:summary.ETH.shown[mode]}
 }).sort((x,y)=>(Math.abs(y.b)+Math.abs(y.e))-(Math.abs(x.b)+Math.abs(x.e)));
 modal('机构资金流对比',`<div class="fxPeers"><div class="fxHead"><span>${c.from} 至 ${c.to}</span>${flowModeButtons(mode)}</div>
 <p>${name}按当日价累计，单位为美元。各机构单独匹配 BTC 和 ETH 的有效日期。点击机构名查看持仓和每日明细。</p>
 <div class="scroller"><table><thead><tr><th>机构</th><th>有效天数</th><th>BTC</th><th>ETH</th><th>金额对比</th></tr></thead><tbody>${peers.map(({k,n,b,e,bv,ev})=>`<tr><td><button class="linky" data-fxscope="${k}">${duoScopes[k][0]} ${ico('right',13)}</button><small>${flowFundName(k,'BTC')} / ${flowFundName(k,'ETH')}</small></td><td>${digits(n)}</td><td>${flowColored(bv)}</td><td>${flowColored(ev)}</td><td>${flowMultiple(b,e)}</td></tr>`).join('')}</tbody></table></div>
 <p>同向时以较大的金额绝对值除以较小的金额。任一方为零、方向相反或缺少可比记录时不计算倍数。</p></div>`,'fxModal')
}
document.addEventListener('click',event=>{
 if(page!==4)return;
 const el=event.target.closest('[data-fxmode],[data-fxpeers],[data-fxscope]');if(!el)return;
 if(el.hasAttribute('data-fxpeers')){flowPeers();return}
 if(el.dataset.fxscope){
  close();const s=$('#duo-scope');s.value=el.dataset.fxscope;s.dispatchEvent(new Event('change',{bubbles:true}));window.scrollTo(0,0);return
 }
 if(el.dataset.fxmode){
  const inModal=!!el.closest('dialog');
  duo.valuation=el.dataset.fxmode;$('#fxPair').outerHTML=flowPairCard();stateURL();fitValues();
  if(inModal)flowPeers();
  $( (inModal?'#modal':'#fxPair')+' [data-fxmode="'+duo.valuation+'"]')?.focus({preventScroll:true})
 }
});
function flowMethod(){
 return `<h3>按当日价累计</h3><p>用每个记录日披露的净变化量乘当日纽约时间 16:00 的 Binance 现货价格，再把每天的估值相加。按 1 USDT 约等于 1 美元换算，币数保留至多 8 位小数。该值不能还原实际成交价、申购赎回金额或日内买卖总额。</p>
 <p>增持日合计只计入日净增持，减持日合计只计入日净减持。同一机构的各产品先按币种合计，再判断当天的方向。各日金额保留原始计算精度，合计后再显示到美分。两者相加为净变化。双币对比只纳入双方均披露持仓、净变化且均有价格的日期，缺少持仓或日变的产品不补零。两边同向且非零时比较金额绝对值。</p>
 <p>资金分析使用所选币种自己的记录日。按纽约日期去重，同日多列取末列，未标日期的记录排除。历史记录页及原有区间统计仍按原始列逐条展示。持仓差和净变化之和可能不同。</p>`
}
function cashOnDate(d,a,date){
 const px=priceAt(a,date),usd=dayShown(d,px);
 return `<div class="between"><small>当日价格 (USDT)</small><b>${usdText(px)}</b></div><div class="between"><small>按当日价折算</small><b>${flowColored(usd)}</b></div>`
}



// Dollar flows by observed date. Empty intervals stay empty, including exchange holidays.
function heatBuckets(rows,grain){
 if(!rows.length)return [];
 const start=rows[0].date,end=rows.at(-1).date,weekDay=d=>(dt(d).getUTCDay()+6)%7;
 const byDate=new Map(rows.map(r=>[r.date,r]));
 const bins=[];
 let from=start;
 while(from<=end){
  const monthEnd=()=>add(monthAt(from,1)+'-01',-1);
  let to=grain==='month'?monthEnd():grain==='week'?add(from,6-weekDay(from)):from;
  if(to>end)to=end;
  const b={from,to,count:0,valid:0,d:null,usd:null};
  let units=0,amount=0n;
  for(let t=from;t<=to;t=add(t,1)){
   const r=byDate.get(t);if(!r)continue;
   b.count++;
   if(!Number.isFinite(r.d)||!Number.isFinite(r.usd))continue;
   b.valid++;units+=toUnits(r.d);amount+=dollarTicks(r.d,r.price)
  }
  if(b.valid){b.d=units/1e8;b.usd=shownDollars(amount)}
  bins.push(b);
  from=add(to,1)
 }
 return bins
}
function heatFormat(n,small=false){
 if(n==null)return '—';
 if(n===0)return '0';
 const m=Math.abs(n),s=n<0?'−':'+';
 if(m<.01)return s+'<0.01';
 if(m>=1e8-(small?5000:500))return s+digits(m/1e8,0,small?1:2)+'亿';
 if(m>=1e4-(small ? .5 : .005))return s+digits(m/1e4,0,small?0:(m<1e6?2:1))+'万';
 return s+digits(m,0,small&&m>=1?0:2)
}
function heatUsd(n){
 if(n==null)return '—';
 const sign=n>0?'+':n<0?'−':'',m=Math.abs(n);
 return sign+'$'+digits(m,2,m>0&&m<.01?Math.min(12,1-Math.floor(Math.log10(m))):2)
}
const heatView=(()=>{
 const granularities={day:'日',week:'周',month:'月'};
 let active=null;
 function create(rows,a,grain,anchor){
  const bins=heatBuckets(rows,grain);
  const peak=Math.max(1,...bins.map(b=>Math.abs(b.usd??0)));
  const pages=[];
  bins.forEach((b,i)=>{
   const group=grain==='day'?b.from.slice(0,7):grain==='month'?b.from.slice(0,4):Math.floor((bins.length-i-1)/12);
   if(!pages.length||pages.at(-1).group!==group)pages.push({group,items:[]});
   pages.at(-1).items.push(b)
  });
  const p=pages.findIndex(x=>x.items[0].from<=anchor&&x.items.at(-1).to>=anchor);
  pages.forEach(x=>{
   const first=x.items[0],last=x.items.at(-1);
   x.label=grain==='day'?x.group.slice(0,4)+' 年 '+Number(x.group.slice(5))+' 月':grain==='month'?x.group+' 年':first.from+' – '+last.to.slice(first.from.slice(0,4)===last.to.slice(0,4)?5:0);
  });
  return {rows,a,grain,peak,pages,anchor,p:p<0?pages.length-1:p}
 }
 const selectedDate=(m,b)=>m.rows.findLast(r=>r.date>=b.from&&r.date<=b.to)?.date||b.to;
 const range=b=>b.from===b.to?b.from:b.from+' 至 '+b.to;
 const coverage=b=>b.count?'有效 '+digits(b.valid)+' / '+digits(b.count)+' 个记录日':'暂无记录';
 function readout(m,b){
  const date=range(b),explain=b.count?'未披露变化或缺少价格':'没有持仓记录';
  return `<span class="hm23Date">${date}</span>${b.valid?`<span>估值 <b class="${cl(b.usd)}">${esc(heatUsd(b.usd))}</b></span><span>净变化 <b class="${cl(b.d)}">${delta(b.d)} ${m.a}</b></span>`:`<span>${explain}</span>`}<small>${coverage(b)}</small>${rvHeat(m,b)}`
 }
 function draw(m){
  const {a,grain,p,pages,peak}=m,{items,label}=pages[p];
  const day=grain==='day',week=grain==='week';
  const withWeekends=day&&items.some(b=>b.count&&[0,6].includes(dt(b.from).getUTCDay()));
  const shown=day&&!withWeekends?items.filter(b=>![0,6].includes(dt(b.from).getUTCDay())):items;
  m.shown=shown;
  let index=shown.findIndex(b=>b.from<=m.anchor&&b.to>=m.anchor);
  if(index<0&&m.anchor)index=shown.findLastIndex(b=>b.valid&&b.to<=m.anchor);
  if(index<0)index=shown.findLastIndex(b=>b.valid);
  if(index<0)index=shown.length-1;
  m.picked=index;
  const columns=day?(withWeekends?7:5):4;
  const head=day?[...'一二三四五六日'].slice(0,columns).map(s=>'<span class="hm23Day">周'+s+'</span>').join(''):'';
  const pad=day&&shown.length?'<span aria-hidden="true"></span>'.repeat((dt(shown[0].from).getUTCDay()+6)%7):'';
  const matrix=shown.map((b,i)=>{
   const level=b.usd==null?'none':b.usd===0?'zero':(b.usd>0?'in':'out')+Math.ceil(4*Math.sqrt(Math.abs(b.usd)/peak));
   const text=day?Number(b.from.slice(8)):week?nice(b.from)+' – '+nice(b.to):Number(b.from.slice(5,7))+' 月';
   const hint=range(b)+' · '+(b.valid?'估值 '+heatUsd(b.usd)+' · 净变化 '+delta(b.d)+' '+a:'暂无估值')+' · '+coverage(b);
   return `<button type="button" class="hm23Cell hm23-${level}" data-hm-cell="${i}" title="${esc(hint)}" aria-label="${esc(hint)}" aria-pressed="${i===index}" tabindex="${i===index?0:-1}"><span>${text}</span><b>${esc(heatFormat(b.usd))}</b><b class="hm23Short">${esc(heatFormat(b.usd,true))}</b>${b.valid>0&&b.valid<b.count?'<i aria-hidden="true"></i>':''}</button>`
  }).join('');
  const prevNext=(n,id,t)=>`<button type="button" class="hm23Arrow" aria-label="${t}" data-hm-page="${n}" ${p+n<0||p+n>=pages.length?'disabled':''}>${ico(id,16)}</button>`;
  const period=`<div class="hm23Pages">${prevNext(-1,'left','热力图上一页')}<select class="hm23Select" aria-label="热力图显示时段" ${pages.length===1?'disabled':''}>${pages.map((x,j)=>`<option value="${j}"${j===p?' selected':''}>${x.label}</option>`).join('')}</select>${prevNext(1,'right','热力图下一页')}</div>`;
  return `<div class="hm23Head"><h2>资金流热力图</h2><div class="seg hm23Mode" role="group" aria-label="热力图统计周期">${Object.entries(granularities).map(([k,v])=>`<button type="button" class="${grain===k?'on':''}" data-hm-mode="${k}" aria-pressed="${grain===k}">按${v}</button>`).join('')}</div></div>
  <div class="hm23Tools">${period}<div class="hm23Scale" aria-label="颜色越深，绝对金额越大">净流出 ${['out4','out3','out2','out1','zero','in1','in2','in3','in4'].map(c=>'<i class="hm23-'+c+'"></i>').join('')} 净流入</div></div>
  <div class="hm23Grid hm23-${grain}" style="--hm23cols:${columns}" role="group" aria-label="${a} ${label}，美元估值，可用方向键切换">${head}${pad}${matrix}</div>
  <div class="hm23Info" aria-live="polite" aria-atomic="true">${shown.length?readout(m,shown[index]):'本页暂无交易日'}</div>
  <div class="hm23Note">按每日净变化与当日价格估算（美元）。${week?'每周一开始，':''}${day?'浅灰横线为缺少数据，0 为持平。':'仅加总区间内有效记录，圆点标出部分缺失。'}</div>`
 }
 function select(root,i,focus=false){
  const m=active;
  if(!m?.shown[i])return;
  const old=root.querySelector('[aria-pressed="true"][data-hm-cell]'),cell=root.querySelector('[data-hm-cell="'+i+'"]');
  if(!cell)return;
  if(old){old.setAttribute('aria-pressed','false');old.tabIndex=-1}
  m.picked=i;m.anchor=selectedDate(m,m.shown[i]);
  cell.setAttribute('aria-pressed','true');cell.tabIndex=0;
  root.querySelector('.hm23Info').innerHTML=readout(m,m.shown[i]);
  if(focus)cell.focus()
 }
 function navigate(root,n,selector){
  const m=active;
  if(!m?.pages[n])return;
  m.p=n;m.anchor='';
  root.innerHTML=draw(m);
  if(m.shown.length)m.anchor=selectedDate(m,m.shown[m.picked]);
  const control=root.querySelector(selector);
  (control&&!control.disabled?control:root.querySelector('.hm23Select'))?.focus({preventScroll:true})
 }
 document.addEventListener('change',e=>{
  const root=e.target.closest?.('.hm23');if(!active||!root||!e.target.matches('.hm23Select'))return;
  navigate(root,+e.target.value,'.hm23Select')
 });
 document.addEventListener('click',e=>{
  const root=e.target.closest?.('.hm23'),el=e.target.closest?.('button');if(!active||!root||!el||el.disabled)return;
  const {hmMode:grain,hmPage:page,hmCell:i}=el.dataset;
  if(grain&&Object.hasOwn(granularities,grain)){
   const m=active;active=create(m.rows,m.a,grain,m.anchor);saveResearch({grain});
   root.innerHTML=draw(active);
   root.querySelector('[data-hm-mode="'+grain+'"]')?.focus({preventScroll:true})
  }else if(page)navigate(root,active.p+Number(page),'[data-hm-page="'+page+'"]');
  else if(i!=null)select(root,+i)
 });
 document.addEventListener('keydown',e=>{
  const root=e.target.closest?.('.hm23'),el=e.target.closest?.('[data-hm-cell]');
  if(!active||!root||!el||e.altKey||e.ctrlKey||e.metaKey)return;
  const columns=getComputedStyle(root.querySelector('.hm23Grid')).gridTemplateColumns.split(' ').length;
  const i=+el.dataset.hmCell,last=active.shown.length-1;
  const target={ArrowRight:i+1,ArrowLeft:i-1,ArrowUp:i-columns,ArrowDown:i+columns,Home:0,End:last};
  if(!Object.hasOwn(target,e.key))return;
  e.preventDefault();select(root,Math.max(0,Math.min(last,target[e.key])),true)
 });
 for(const event of ['pointerover','pointerout'])document.addEventListener(event,e=>{
  if(!active||e.pointerType==='touch')return;
  const el=e.target.closest?.('[data-hm-cell]');if(!el||el.contains(e.relatedTarget))return;
  const root=el.closest('.hm23'),i=event==='pointerover'?+el.dataset.hmCell:active.picked;
  if(root&&active.shown[i])root.querySelector('.hm23Info').innerHTML=readout(active,active.shown[i])
 });
 return function heatView(rows,a){
  if(!rows.length){active=null;return '<div class="hm23"><h2>资金流热力图</h2><div class="hm23Info">所选区间没有记录。</div></div>'}
  const anchor=rvReturnDate|| (active?.a===a&&active.rows[0].date===rows[0].date&&active.rows.at(-1).date===rows.at(-1).date?active.anchor:rows.at(-1).date);rvReturnDate=null;
  active=create(rows,a,readResearch().grain,anchor);
  return '<div class="hm23">'+draw(active)+'</div>'
 }
})();



// Observations are already date-sorted and unique. A change in coverage invalidates
// the change into that day. Its closing holding can still anchor subsequent days.
function sigStats(rows){
 const usable=r=>r&&!r.boundary&&Number.isFinite(r.d);
 const valid=rows.filter(usable);
 let hi=null,lo=null,run=null,up=null,down=null;
 for(const r of rows){
  if(!usable(r)||r.d===0){run=null;continue}
  const direction=Math.sign(r.d);
  if(direction>0&&(!hi||r.d>=hi.d))hi=r;
  if(direction<0&&(!lo||r.d<=lo.d))lo=r;
  const prev=run?.dir===direction?run:null;
  run={dir:direction,from:prev?.from??r.date,to:r.date,n:(prev?.n??0)+1,net:(prev?.net??0)+r.d};
  if(direction>0&&run.n>=(up?.n??0))up=run;
  if(direction<0&&run.n>=(down?.n??0))down=run
 }
 const last=rows.at(-1),value=usable(last)?last.d:null;
 const le=value==null?null:valid.filter(r=>r.d<=value).length;
 return {hi,lo,up,down,run,value,n:valid.length,le,rank:le==null?null:100*le/valid.length}
}
const sigNum=n=>digits(n,0,0);
const sigRange=(from,to)=>from===to?from:from+' 至 '+to;
function extremesView(rows,a){
 const stats=sigStats(rows);
 const {hi,lo,up,down,run,value,n,le,rank}=stats;
 const card=(label,v,tint,line='',extra='')=>`<div class="sgCard"><div>${label}</div><b class="${tint}">${v}</b><div>${line}</div>${extra}</div>`;
 const peak=(label,r)=>r?card(label,delta(r.d),cl(r.d),r.date+(Number.isFinite(r.usd)?' · ≈ '+flowUSD(r.usd):'')):card(label,'—','',n?'无匹配记录':'暂无数据');
 const longest=(label,r)=>r?card(label,sigNum(r.n)+' 日',cl(r.dir),sigRange(r.from,r.to)+'<br>合计 '+delta(r.net)+' '+a):card(label,'—','',n?'无匹配记录':'暂无数据');
 const current=run?card('当前连续', (run.dir>0?'增持 ':'减持 ')+sigNum(run.n)+' 日',cl(run.dir),sigRange(run.from,run.to)+'<br>合计 '+delta(run.net)+' '+a):card('当前连续',value===0?'持平':'—','',value===0?'连续记录已中断':'末日无可比日变');
 const meter=rank==null?'':`<div class="sgMeter" aria-hidden="true"><i style="width:${rank.toFixed(3)}%"></i></div>`;
 const band=card('末日净变化百分位',pct(rank),'',rank==null?'末日无可比日变':delta(value)+' '+a+' · '+sigNum(le)+' / '+sigNum(n)+' 日',meter);
 return `<div class="sgBox"><div class="sgHead"><h2>历史极值与连续增减持</h2><span>${a} · ${sigNum(n)} 个有效日</span></div>
 <div class="sgGrid">${peak('单日最大增持',hi)}${peak('单日最大减持',lo)}${band}${longest('最长连续增持',up)}${longest('最长连续减持',down)}${current}</div>
 <div class="sgNote">${rows.length?sigRange(rows[0].date,rows.at(-1).date)+' · ':''}百分位为净变化小于或等于末日的有效日占比。按披露日计，持平、缺失或统计范围改变会中断连续记录。<details><summary>统计说明</summary>只统计所选区间。净变化按带正负号的枚数比较，缺失和统计范围变更日不计入样本。并列极值或相同长度的连续记录取最近一次。极值下的美元金额按当天价格估算。</details></div></div>`
}

// Each n-day window needs a preceding observation. Count overlapping windows
// explicitly and show how many individual disclosures confirm the net direction.
function sigWindows(rows,n){
 const out=[];
 for(let i=n;i<rows.length;i++){
  const start=rows[i-n],end=rows[i];
  if(!Number.isFinite(start.h)||start.h<=0||!Number.isFinite(start.price)||start.price<=0)continue;
  const days=rows.slice(i-n,i+1),dir=Math.sign(end.h-start.h);
  let valid=true,count=0;
  for(let j=1;j<=n;j++){
   const r=days[j];
   if(r.boundary||!Number.isFinite(r.h)||r.h<0||!Number.isFinite(r.price)||r.price<=0||!Number.isFinite(r.d)){valid=false;break}
   if(dir&&Math.sign(r.d)===dir&&Math.sign(r.h-days[j-1].h)===dir)count++
  }
  if(!valid)continue;
  const price=100*(end.price-start.price)/start.price,hold=100*(end.h-start.h)/start.h;
  const kind=dir!==0&&dir*price<0?(dir>0?'acc':'dist'):'same';
  out.push({i,start,end,days,dir,price,hold,kind,count,steady:count===n})
 }
 return out
}
const sgViews=['all','acc','dist'],sgNames={acc:'价跌 · 持仓增',dist:'价涨 · 持仓减',same:'无背离'};
const sgWidths=[3,5,10,20],sgLimit=5;
let sgConfig={n:5,filter:'all',only:false,p:0,index:null},sgInputs=null;
function sigGraph(r){
 const vals=k=>r.days.map(d=>100*(d[k]-r.start[k])/r.start[k]);
 const p=vals('price'),h=vals('h');
 const low=Math.min(0,...p,...h),high=Math.max(0,...p,...h),span=high-low;
 const y=v=>span?6+58*(high-v)/span:35;
 const line=(items,color)=>`<polyline fill="none" stroke="${color}" stroke-width="1.85" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${items.map((v,i)=>(4+292*i/(items.length-1)).toFixed(1)+','+y(v).toFixed(2)).join(' ')}"/><circle cx="296" cy="${y(items.at(-1))}" r="2.8" fill="${color}"/>`;
 return `<div class="sgPlot"><svg role="img" aria-label="相对起点，价格 ${pct(r.price,true)}，持仓 ${pct(r.hold,true)}" viewBox="0 0 300 70" preserveAspectRatio="none"><path d="M0 ${y(0)}H300" stroke="#b9c6d0" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>${line(p,'#b85b24')}${line(h,'#265b7d')}</svg><span>相对起点涨跌幅 · 虚线为 0%</span></div>`
}
function sigDetail(r,a,isLast,n){
 if(!r)return `<div class="sgNone">末日窗口不可比。需要连续 ${sigNum(n)} 个完整披露日及其前一笔持仓和价格。</div>`;
 const describe=(key,label,k,fmt)=>`<div class="sgMeasure"><span><i class="sgLine ${key}"></i>${label}</span><b class="${cl(k)}">${pct(k,true)}</b><small>${fmt(r.start[key])} → ${fmt(r.end[key])}</small></div>`;
 return `<div class="sgInspect"><div class="sgCap"><b>${sgNames[r.kind]}</b><span>${isLast?'最新窗口':'历史窗口'} · ${sigRange(r.start.date,r.end.date)}</span>${isLast?'':'<button type="button" data-sg="latest">回到最新</button>'}</div>
 <div class="sgData">${describe('price','价格 (USDT)',r.price,x=>digits(x,2,2))}${describe('h','持仓 ('+a+')',r.hold,x=>num(x))}${sigGraph(r)}</div></div>`
}
function divergenceView(rows,a){
 sgInputs={rows,a};Object.assign(sgConfig,readResearch());sgConfig.p=0;sgConfig.index=null;
 return `<div class="sgBox" data-sg-root>${sigBody(rows,a)}</div>`
}
function sigBody(rows,a){
 const c=sgConfig,{n,filter,only}=c;
 const windows=sigWindows(rows,n),latest=windows.at(-1)?.i===rows.length-1?windows.at(-1):null;
 const signals=windows.filter(r=>r.kind!=='same'&&(!only||r.steady));
 const matches=signals.filter(r=>filter==='all'||r.kind===filter).reverse();
 const pages=Math.max(1,Math.ceil(matches.length/sgLimit));
 c.p=Math.min(pages-1,Math.max(0,c.p));
 const list=matches.slice(c.p*sgLimit,(c.p+1)*sgLimit);
 const selected=list.find(r=>r.i===c.index)||latest;
 const windowsText=sgWidths.map(v=>`<button type="button" aria-pressed="${n===v}" data-sg="n" data-val="${v}">${v} 日</button>`).join('');
 const opts=sgViews.map(v=>`<option value="${v}" ${filter===v?'selected':''}>${v==='all'?'全部方向':sgNames[v]}</option>`).join('');
 const chooser=`<div class="sgChooser"><span aria-live="polite">${sigNum(windows.length)} 个有效窗口 · ${sigNum(matches.length)} 个匹配</span><div><select class="field" data-sg-choice="filter" aria-label="筛选背离方向">${opts}</select><label><input type="checkbox" data-sg-choice="only" ${only?'checked':''}>仅看连续增减持</label></div></div>`;
 const row=r=>`<button type="button" class="sgHist" data-sg="view" data-val="${r.i}" aria-pressed="${r===selected}" aria-label="查看 ${sigRange(r.start.date,r.end.date)} ${sgNames[r.kind]}，价格 ${pct(r.price,true)}，持仓 ${pct(r.hold,true)}，同向 ${r.count} 日"><span>${sigRange(r.start.date,r.end.date)}</span><span class="${cl(r.price)}">${pct(r.price,true)}</span><span class="${cl(r.hold)}">${pct(r.hold,true)}</span><span>${r.count} / ${n} 日</span></button>`;
 const records=matches.length?`<div class="sgHist sgLabels"><span>披露日期 · 点击查看</span><span>价格涨跌</span><span>持仓变化</span><span>同向天数</span></div>${list.map(row).join('')}`:'<div class="sgNone">当前筛选下没有匹配的背离窗口。</div>';
 const pager=pages>1?`<div class="sgNav"><button type="button" data-sg="prev" ${c.p===0?'disabled':''}>上一页</button><span aria-live="polite">${sigNum(c.p+1)} / ${sigNum(pages)}</span><button type="button" data-sg="next" ${c.p===pages-1?'disabled':''}>下一页</button></div>`:'';
 return `<div class="sgHead"><h2>价格与持仓背离 <small>${a}</small></h2><div class="sgPeriods" role="group" aria-label="披露日窗口">${windowsText}</div></div>
 ${sigDetail(selected,a,selected===latest,n)}${chooser}${records}${pager}
 <div class="sgNote">价格和持仓的区间涨跌方向相反即为背离。同向天数指日净变化与当天持仓增减均符合整个窗口持仓方向的天数。<details><summary>计算说明</summary>按 ${n} 个披露日滚动，起点取首个披露日的前一笔。窗口可能重叠。仅看连续增减持时，要求全部 ${n} 日同向。区间内缺少价格、持仓或日变、起始持仓为零，或统计范围改变时不计算。价格取纽约时间 16:00 的现货价。</details></div>`
}
function sigChange(box,state){
 if(!sgInputs)return;
 saveResearch({n:sgConfig.n,filter:sgConfig.filter,only:sgConfig.only});const sc=box.querySelector('details')?.open;
 const y=box.getBoundingClientRect().top;
 box.innerHTML=sigBody(sgInputs.rows,sgInputs.a);
 if(sc)box.querySelector('details').open=true;
 const el=box.querySelector(state);
 if(el&&!el.disabled)el.focus({preventScroll:true});
 if(y<0&&state.includes('data-sg="view"'))box.scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-sg]'),box=b?.closest('[data-sg-root]');
 if(!box||!sgInputs||b.disabled)return;
 const c=sgConfig,op=b.dataset.sg,v=Number(b.dataset.val);
 if(op==='n'&&sgWidths.includes(v)){c.n=v;c.p=0;c.index=null}
 else if(op==='view'){c.index=v}
 else if(op==='latest'){c.index=null;c.p=0}
 else if(op==='next'||op==='prev'){c.p+=op==='prev'?-1:1;c.index=null}
 else return;
 sigChange(box,op==='latest'?'[data-sg="n"][aria-pressed="true"]':`[data-sg="${op}"]${Number.isInteger(v)?'[data-val="'+v+'"]':''}`)
});
document.addEventListener('change',e=>{
 const elem=e.target,key=elem.dataset?.sgChoice;
 if(!key)return;
 const box=elem.closest('[data-sg-root]');if(!box)return;
 if(key==='filter'&&sgViews.includes(elem.value))sgConfig.filter=elem.value;
 else if(key==='only')sgConfig.only=elem.checked;
 else return;
 sgConfig.index=null;sgConfig.p=0;
 sigChange(box,`[data-sg-choice="${key}"]`)
});



let insight=null,fxPage=0,fxOrder='date',fxDesc=true,fxFilter='all';
function cleanResearch(input){
 const s=input||{};
 return {grain:['day','week','month'].includes(s.grain)?s.grain:'day',n:[3,5,10,20].includes(s.n)?s.n:5,filter:['acc','dist'].includes(s.filter)?s.filter:'all',only:s.only===true}
}
function readResearch(){return cleanResearch(page===5?insight?.research:panelPref().research)}
function saveResearch(changes){
 const set=cleanResearch({...readResearch(),...changes});
 if(page===5&&insight){insight.research=set;stateURL()}
 else if(page===0){panelPref().research=set;persistPanels()}
}
const insightRanges=[['1','当日'],['week','本周'],['month','本月'],...[7,30,90].map(n=>['s'+n,n+' 交易日']),...calendarRanges,['ytd','今年'],['all','全部']];
function insightRead(h=new URLSearchParams()){
 const s=S(),scope=Object.hasOwn(duoScopes,h.get('scope'))?h.get('scope'):'us';
 const valid=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(+dt(x))&&iso(dt(x))===x;
 const clamp=x=>[s.start,x,s.end].sort()[1];
 const to=valid(h.get('to'))?clamp(h.get('to')):current.date||s.end;
 const span=insightRanges.some(x=>x[0]===h.get('span'))?h.get('span'):'s7';
 const custom=valid(h.get('from'))&&h.get('from')<=to&&!h.has('span');
 insight={scope,to,from:custom?clamp(h.get('from')):rvSpan(span,to,s.start,scope),span:custom?'':span};
 insight.review=rvPrefs(h);
 insight.research=cleanResearch({grain:h.get('map'),n:Number(h.get('window')),filter:h.get('direction'),only:h.get('continuous')==='1'});
 current=lastOn(to)||latest();fxPage=tableIndex(h);
 fxFilter=['up','down','flat','missing'].includes(h.get('filter'))?h.get('filter'):'all';
 fxOrder=['h','d','price','usd'].includes(h.get('by'))?h.get('by'):'date';
 fxDesc=h.get('order')!=='asc'
}
function insightParams(withTable=true){
 const {scope,from,to,span}=insight;
 const h=new URLSearchParams({page:'5',asset,scope,from,to});
 if(span)h.set('span',span);
 rvParams(h,insight.review);
 if(withTable)writeTable(h,fxPage,fxDesc,fxOrder,fxFilter);
 const R=cleanResearch(insight.research);
 if(R.grain!=='day')h.set('map',R.grain);
 if(R.n!==5)h.set('window',R.n);
 if(R.filter!=='all')h.set('direction',R.filter);
 if(R.only)h.set('continuous','1');
 return h
}
function insightRecords(){return flowSlice(asset,insight.scope,insight.from,insight.to)}
function insightWidget(key){
 if(!current.date)return '<p class="fallback">这条记录没有日期，无法做区间分析。</p>';
 const rows=flowSlice(asset,'source',openingDate(),current.date);
 const body=key==='heat'?heatView: key==='extremes'?extremesView:divergenceView;
 return `${body(rows,asset)}<div class="fxWidgetFoot"><span>原表汇总 · ${openingDate()} 至 ${current.date}</span><button data-fx-open="${key}">资金分析 ${ico('arrow',14)}</button></div>`
}
function insightHeader(){
 const c=insight;
 const date=(k,name)=>`<input type="date" class="field" id="fx-${k}" aria-label="${name}" min="${S().start}" max="${S().end}" value="${c[k]}">`;
 const toggle=a=>`<button class="${a===asset?'on':''}" data-fxi="asset" data-item="${a}" aria-pressed="${a===asset}">${coin(a)} ${a}</button>`;
 return `<div class="fxHead fxTop"><div class="fxTitle"><h1>资金分析</h1><div class="seg">${toggle('BTC')}${toggle('ETH')}</div></div>
 <div class="fxActions">${insight.back?`<button class="rvBack" data-rv="restore">${ico('left',15)}返回原区间</button>`:''}${opt('fx-scope',flowScopes(),c.scope,'资金统计范围')}<button type="button" class="btn" data-fxi="duo">${ico('dual',16)}双币对比</button></div></div>
 <div class="fxHead fxRange"><div class="duoTabs" role="group" aria-label="资金分析时段">${insightRanges.map(([k,n])=>`<button class="${k===c.span?'chosen':''}" data-fxi="range" data-item="${k}" aria-pressed="${k===c.span}">${n}</button>`).join('')}</div>
 <div class="duoDates">${date('from','资金开始日期')}<span>至</span>${date('to','资金结束日期')}<button data-fxi="latest" class="btn" ${c.to===S().end?'disabled':''}>最新</button></div></div>
 <div id="fxError" role="alert"></div>${quoteStrip()}`
}
function insightMetrics(rows){
 const s=flowTotals(rows);
 const cell=(label,count,amount,hint)=>`<div class="fxCell"><span>${label}</span><strong class="fxVal ${cl(count)}">${amount}</strong><small>${hint}</small></div>`;
 const currency=(n,label,hint)=>cell(label,n,flowUSD(n),hint);
 const c=insight;
 const desc=c.scope==='source'?'原表汇总，按各日披露范围统计':c.scope==='us'?'仅统计美国现货 ETF':duoScopes[c.scope][0]+' · '+flowFundName(c.scope,asset);
 const note=[desc,c.from+' — '+c.to,digits(s.n)+' / '+digits(rows.length)+' 个记录日可估值'];
 if(c.span?.startsWith('s')&&s.n<Number(c.span.slice(1)))note.push('可估值交易日不足 '+c.span.slice(1)+' 天');
 if(s.n<rows.length)note.push('缺失日不参与累计');
 if(rows.some(x=>x.dup))note.push('同日取末列');
 const partial=rows.filter(x=>x.partial?.length&&Number.isFinite(x.usd));
 if(partial.length)note.push(digits(partial.length)+' 天仅合计已披露的净变化，缺项基金 '+esc([...new Set(partial.flatMap(x=>x.partial))].join('、')));
 return `<section class="panel fxKPIs"><div class="fxMetrics">
 ${cell('累计净变化 ('+asset+')',s.units,delta(s.units),'仅累计有价格和净变化的日期')}
 ${currency(s.shown.net,'按当日价累计','每日净变化 × 当日价格，再相加')}
 <div class="fxCell"><span>按最新报价折算</span>${usdValue(s.units,asset,'column')}<small>累计净变化 × 最新可用报价</small></div>
 ${currency(s.shown.added,'增持日合计',digits(s.plus)+' 个净增持日')}
 ${currency(s.shown.sold,'减持日合计',digits(s.minus)+' 个净减持日')}
 </div><div class="fxBottom"><span>${note.join(' · ')}。美元金额为估算值，不代表实际申赎。</span><button data-fxi="about">计算说明 ${ico('info',14)}</button></div></section>`
}
function insightTable(){
 const rows=insightRecords().filter(r=>fxFilter==='all'||(fxFilter==='up'?r.usd>0:fxFilter==='down'?r.usd<0:fxFilter==='flat'?r.usd===0:r.usd==null));
 rows.sort((a,b)=>sortBy(a,b,fxOrder,fxDesc)||b.date.localeCompare(a.date));
 const limit=15,last=Math.max(0,Math.ceil(rows.length/limit)-1);
 fxPage=Math.max(0,Math.min(last,fxPage));
 const header=(k,name)=>`<th aria-sort="${fxOrder===k?fxDesc?'descending':'ascending':'none'}"><button data-fxi="sort" data-item="${k}">${name}${fxOrder===k?ico(fxDesc?'down':'up',13):''}</button></th>`;
 const item=r=>`<tr><td><button class="linky" data-fxi="date" data-item="${r.date}" title="查看当日原表汇总">${r.date}${r.dup?' · '+r.col:''}</button></td><td>${num(r.h)}</td><td>${sign(r.d)}</td><td>${usdText(r.price)}</td><td>${flowColored(dayShown(r.d,r.price))}</td><td>${usdValue(r.d,asset,'column')}</td></tr>`;
 const step=(v,label,disabled)=>`<button data-fxi="step" data-item="${v}" class="square" aria-label="${label}" ${disabled?'disabled':''}>${ico(v>0?'right':'left',16)}</button>`;
 return `<div class="fxHead"><div class="fxTitle"><h2>逐日估值</h2><span>${digits(rows.length)} 天</span>${detailButton()}</div>${opt('fx-filter',[['all','全部记录'],['up','净增持'],['down','净减持'],['flat','持平'],['missing','无法估值']],fxFilter,'逐日估值筛选')}</div>
 <div class="scroller"><table><thead><tr>${header('date','纽约日期')}${header('h','持仓 ('+asset+')')}${header('d','净变化 ('+asset+')')}${header('price','当日价格 (USDT)')}${header('usd','当日估值 (USD)')}<th>最新报价估值 (USD)</th></tr></thead>
 <tbody>${rows.slice(fxPage*limit,(fxPage+1)*limit).map(item).join('')||'<tr><td colspan="6">没有匹配的记录</td></tr>'}</tbody></table></div>
 <div class="fxBottom"><span>点击日期查看当日原表汇总。筛选仅作用于本表。</span><div>${step(-1,'估值上一页',!fxPage)} ${digits(fxPage+1)} / ${digits(last+1)} ${step(1,'估值下一页',fxPage===last)}</div></div>`
}
function insightPage(){
 if(!insight)insightRead();
 const rows=insightRecords();
 if(!rows.length)fxPage=0;
 return `<div class="duo fxPage">${insightHeader()}${!rows.length?'<section class="panel fxEmpty"><h2>所选日期没有记录</h2><button class="btn" data-fxi="range" data-item="all">从最早记录开始</button></section>':
 `${insightMetrics(rows)}
 <section class="panel" id="fx-review" aria-label="基金贡献与上期对比">${rvBlock(rows)}</section>
 <div class="fxTwin"><section class="panel" id="fx-heat">${heatView(rows,asset)}</section>
 <section class="panel" id="fx-extremes">${extremesView(rows,asset)}</section></div>
 <section class="panel" id="fx-diverge">${divergenceView(rows,asset)}</section>
 <section class="panel fxTable" id="fxTable">${insightTable()}</section>`}</div>`
}
function insightUpdate(){
 delete insight.back;
 fxPage=0;fxFilter='all';current=lastOn(insight.to)||latest();render()
}
function insightMore(){
 modal('资金分析口径',`<div class="copy">${rvMethod()}${flowMethod()}${marketExplanation()}</div>`)
}
function insightRefreshTable(){
 const el=$('#fxTable');if(!el)return;
 el.innerHTML=insightTable();stateURL();el.scrollIntoView({block:'nearest'})
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-fxi],[data-fx-open]');if(!btn||btn.disabled)return;
 const op=btn.dataset.fxi,v=btn.dataset.item,jump=btn.dataset.fxOpen;
 if(jump){
  const c=page===4?{scope:duo.scope,from:duo.from,to:duo.to}:{scope:'source',from:openingDate(),to:current.date};
  if(jump==='BTC'||jump==='ETH'){asset=jump;fundId=2}
  const settings=page===0?readResearch():null;clearFilters();insightRead(new URLSearchParams(c));if(settings)insight.research=settings;moveTo(current,5,true);
  if(['heat','extremes','diverge'].includes(jump))$('#fx-'+jump)?.scrollIntoView({block:'start'});return
 }
 if(page!==5)return;
 const c=insight;
 switch(op){
 case 'about':insightMore();return;
 case 'range':c.span=v;c.from=rvSpan(v,c.to,S().start,c.scope);break;
 case 'latest':c.to=S().end;if(c.span)c.from=rvSpan(c.span,c.to,S().start,c.scope);break;
 case 'asset':{
  if(asset===v)return;
  const h=insightParams();
  asset=v;fundId=2;
  if(c.to<S().start){h.delete('from');h.set('to',S().end);toast(v+' 在原区间没有数据，已切到最新记录。')}
  insightRead(h);break
 }
 case 'duo':{
  const all=duoSeries(c.scope),first=all[0].date,last=all.at(-1).date;
  if(c.to<first||c.from>last){toast('这一段没有两种币的共同持仓记录。');return}
  const h=new URLSearchParams({scope:c.scope,to:c.to>last?last:c.to,from:c.from<first?first:c.from});
  duoRead(h);moveTo(lastOn(duo.to)||current,4,true);return
 }
 case 'date':clearFilters();moveTo(dateSet(v).at(-1),0,true);return;
 case 'sort':fxDesc=fxOrder===v?!fxDesc:true;fxOrder=v;fxPage=0;insightRefreshTable();return;
 case 'step':fxPage+=Number(v);insightRefreshTable();return;
 default:return
 }
 insightUpdate()
});
document.addEventListener('change',event=>{
 if(page!==5||!insight)return;
 const el=event.target;
 if(el.id==='fx-filter'){fxFilter=el.value;fxPage=0;insightRefreshTable();return}
 if(el.id==='fx-scope'){insight.scope=el.value;if(insight.span)insight.from=rvSpan(insight.span,insight.to,S().start,insight.scope);insightUpdate();return}
 if(el.id!=='fx-from'&&el.id!=='fx-to')return;
 const a=$('#fx-from'),b=$('#fx-to');
 if(!a.value||!b.value||!a.validity.valid||!b.validity.valid||a.value>b.value){
  $('#fxError').textContent='日期超出范围或开始日期晚于结束日期，仍按上次有效区间显示。';return
 }
 insight.from=a.value;insight.to=b.value;insight.span='';insightUpdate()
});


// Attribute disclosed changes at each date's own price, keeping any difference
// with the selected aggregate separate from individual fund contributions.
function reviewFunds(a,scope,rows){
 const byId=new Map(),omitted=[],codes=duoScopes[scope][a==='BTC'?1:2];
 let n=0,residualUnits=0,residualUSD=0n;
 for(const row of rows){
  if(!Number.isFinite(row.d)||!Number.isFinite(row.usd))continue;
  const record=db[a].lookup.get(row.date)?.at(-1);
  if(!record||!Number.isFinite(row.price)||row.price<=0)continue;
  n++;
  let attributed=0,skipped=false;
  for(const {id,code,name,region,hold,rawChange:d} of record.full){
   if(scope!=='source'&&(region!=='美国'||codes&&!codes.includes(code)))continue;
   // On a coverage change, a blank holding can carry a formula zero or a
   // write-off of the prior balance. Neither is a confirmed fund movement.
   if(!Number.isFinite(d))continue;
   if(!Number.isFinite(hold)){if(d!==0)skipped=true;continue}
   const ticks=dollarTicks(d,row.price),usd=dollarsOf(ticks);
   let f=byId.get(id);
   if(!f){
    f={id,code,name,region,units:0,ticks:0n,n:0,plus:0,minus:0,high:null,low:null};
    byId.set(id,f)
   }
   attributed+=toUnits(d);f.units+=toUnits(d);f.ticks+=ticks;f.n++;
   if(d>0){
    f.plus++;
    if(!f.high||usd>f.high.usd)f.high={date:row.date,usd,d}
   }else if(d<0){
    f.minus++;
    if(!f.low||usd<f.low.usd)f.low={date:row.date,usd,d}
   }
  }
  // Subtract quantities daily before conversion to avoid rounding artifacts
  // when summing large dollar amounts across hundreds of days.
  if(skipped)omitted.push(row.date);
  const gap=toUnits(row.d)-attributed;
  residualUnits+=gap;residualUSD+=dollarTicks(gap/1e8,row.price)
 }
 for(const f of byId.values()){f.units/=1e8;f.usd=dollarsOf(f.ticks);f.shown=shownDollars(f.ticks)}
 return {items:[...byId.values()],residualUSD:n?shownDollars(residualUSD):null,residualUnits:n?residualUnits/1e8:null,n,omitted}
}

// Compare disjoint windows on the recorded calendar. Do not skip an invalid
// day to manufacture an equal sample, or count a duplicated source column.
const rvOrders=[['size','变动绝对值'],['up','净增持优先'],['down','净减持优先'],['shift','与上期差额']];
const rvPrefs=h=>({unit:h.get('unit')==='coin'?'units':'usd',order:rvOrders.some(x=>x[0]===h.get('sort'))?h.get('sort'):'size',full:h.get('list')==='all'});
function rvParams(h,c){
 if(c?.unit==='units')h.set('unit','coin');
 if(c?.order&&c.order!=='size')h.set('sort',c.order);
 if(c?.full)h.set('list','all')
}
function rvDates(list){
 return list.length===0?'—':list.length===1?list[0].date:list[0].date+' 至 '+list.at(-1).date
}
function rvModel(a,scope,rows,options={}){
 const all=flowSeries(a,scope),n=rows.length,i=all.findIndex(r=>r.date===rows[0]?.date);
 const prev=n&&i>=n?all.slice(i-n,i):[];
 const now=flowTotals(rows),then=flowTotals(prev),before=reviewFunds(a,scope,prev),after=reviewFunds(a,scope,rows);
 const comparable=!!n&&now.n===n&&then.n===n;
 const key=options.unit==='units'?'units':'usd',money=key==='usd',unit=money?'USD':a;
 const currentValue=money?now.net:now.units,previousValue=money?then.net:then.units;
 const difference=(a,b)=>money?shownDollars(a-b):(toUnits(a)-toUnits(b))/1e8;
 const shift=comparable?difference(money?now.netTicks:currentValue,money?then.netTicks:previousValue):null;
 const last=new Map(before.items.map(f=>[f.id,f]));
 const items=after.items.map(f=>{
  const other=last.get(f.id),val=f[key],old=other?.[key]??null;
  const change=comparable&&f.n===n&&other?.n===n?difference(money?f.ticks:val,money?other.ticks:old):null;
  return {...f,val,old,other,change,display:money?f.shown:val,prior:money?other?.shown??null:old}
 });
 let positive=0,negative=0,peak=0;
 for(const {val} of items){
  if(val>0)positive+=val;
  if(val<0)negative+=val;
  peak=Math.max(peak,Math.abs(val))
 }
 for(const f of items)f.share=f.val?100*f.val/(f.val>0?positive:negative):null;
 const rank=f=>options.order==='up'?f.val:options.order==='down'?-f.val:options.order==='shift'?(f.change===null?-1:money?Math.abs(dollarsOf(f.ticks-f.other.ticks)):Math.abs(f.change)):Math.abs(f.val);
 items.sort((f,g)=>rank(g)-rank(f)||Math.abs(g.val)-Math.abs(f.val)||f.id-g.id);
 return {a,scope,n,rows,prev,now,then,after,before,items,comparable,options,key,unit,money,peak,positive,negative,currentValue,previousValue,shift}
}
const rvFormat=(m,v)=>m.money?flowUSD(v):delta(v);
const rvValue=(m,v)=>`<b class="${cl(v)}">${rvFormat(m,v)}</b>`;
const rvTicker=f=>esc(f.code.split('/')[0].trim());
function rvBar(f,m){
 const w=m.peak&&f.val?Math.max(.6,Math.abs(f.val)/m.peak*50):0;
 return `<span class="rvBar" aria-hidden="true"><i class="${cl(f.val)}" style="width:${w.toFixed(3)}%;${f.val<0?'right':'left'}:50%"></i></span>`
}
function rvTabs(type,entries,val,title){
 return `<div class="duoTabs" role="group" aria-label="${title}">${entries.map(([k,v])=>`<button type="button" class="${val===k?'chosen':''}" aria-pressed="${val===k}" data-rv="${type}" data-pick="${k}">${v}</button>`).join('')}</div>`
}
function rvStatus(m){
 const {now,then,n,prev,shift,previousValue}=m;
 if(!prev.length)return '此前记录不足 '+digits(n)+' 天，暂无可比区间。';
 const dates=`上期 ${rvDates(prev)}`;
 if(!m.comparable)return `${dates} · 本期可估值 ${digits(now.n)}/${digits(n)} 天，上期 ${digits(then.n)}/${digits(n)} 天，缺失日不计为零。`;
 return `<span>上期净变化 ${rvValue(m,m.money?then.shown.net:previousValue)}${m.money?'':' '+m.a}</span><span>较上期 ${rvValue(m,shift)}${m.money?'':' '+m.a}</span>`
}
function rvResidual(m){
 function note(pack,which){
  const negligible=Math.abs(pack.residualUnits||0)<.0000005&&Math.abs(pack.residualUSD||0)<.005;
  if(!pack.omitted.length&&negligible)return '';
  const dates=pack.omitted.length?' · '+pack.omitted.join('、')+' 部分基金缺少持仓，相关变化未计入单只基金。':'';
  if(negligible&&dates)return `<p>${which}${dates}</p>`;
  return `<p>${which}汇总与基金合计相差 ${delta(pack.residualUnits)} ${m.a}（${flowUSD(pack.residualUSD)}）${dates}</p>`
 }
 const details=note(m.after,'本期')+note(m.before,'上期');
 return details?'<div class="rvNote">'+details+'</div>':''
}
function rvRow(f,m,mini=false){
 const sub=f.n<m.n?'披露 '+digits(f.n)+'/'+digits(m.n)+' 天':short(f);
 const txt=f.val>0?'净增':f.val<0?'净减':'';
 const prevN=f.other?.n;
 const prior=prevN&&prevN<m.n?`<small>${digits(prevN)}/${digits(m.n)} 天</small>`:'';
 const label=mini?'查看基金贡献':'查看 '+esc(f.code)+' 区间走势';
 const alternate=m.money?delta(f.units)+' '+m.a:flowUSD(f.shown);
 return `<button type="button" class="rvRow" data-rv="${mini?'widget':'detail'}" data-pick="${f.id}" title="${esc(f.name)} · ${label}" aria-label="${label}，${rvTicker(f)}，本期 ${rvFormat(m,f.display)} ${m.unit}，${txt}占比 ${pct(f.share)}${mini?'':`，上期 ${rvFormat(m,f.prior)}，较上期 ${rvFormat(m,f.change)}`}">
  <span class="rvFund">${logo(f)}<span><b>${rvTicker(f)}</b><small>${esc(sub)}</small></span></span>
  ${rvBar(f,m)}
  <span class="rvShare"><span>${txt}</span> ${pct(f.share)}</span>
  <span class="rvNow">${rvValue(m,f.display)}<small>${alternate}</small></span>
  ${mini?'':`<span class="rvThen"><em>上期 </em>${rvValue(m,f.prior)}${prior}</span><span class="rvDiff"><em>较上期 </em>${rvValue(m,f.change)}</span>${ico('right',15)}`}
 </button>`
}
function rvScope(m){
 const dates=rvDates(m.rows),prior=rvDates(m.prev);
 return `<div class="rvCaption"><span>本期 ${dates}</span>${m.prev.length?`<span>上期 ${prior}</span>`:''}<span>${m.prev.length?'各 ':''}${digits(m.n)} 个记录日</span></div>`
}
function rvBlock(rows){
 const c=insight.review,m=rvModel(asset,insight.scope,rows,c);
 const all=m.items.length,shown=c.full?m.items:m.items.slice(0,5);
 const extra=all>5?`<button data-rv="expand" aria-expanded="${c.full}">${c.full?'收起列表':'查看全部 '+digits(all)+' 只'}${ico(c.full?'up':'down',14)}</button>`:'';
 return `<div class="fxHead rvHead"><div class="fxTitle"><h2>基金贡献</h2><span>${esc(duoScopes[m.scope][0])} · ${m.a}</span></div>
 <div class="rvTools">${rvTabs('unit',[['usd','美元'],['units',m.a]],c.unit,'基金贡献单位')}${opt('rv-order',rvOrders,c.order,'基金贡献排序')}</div></div>
 <div class="rvPeriod">${rvScope(m)}<div class="rvCompare">${rvStatus(m)}</div></div>
 ${rvResidual(m)}
 ${!all?'<p class="rvEmpty">所选日期没有同时披露持仓、变化量和价格的基金。</p>':`<div class="rvLabels" aria-hidden="true"><span>基金</span><span class="rvAxis"><span>净减</span><span>净增</span></span><span>同向占比</span><span>本期（${m.unit}）</span><span>上期</span><span>较上期</span><span></span></div>
 <div class="rvRows">${shown.map(f=>rvRow(f,m)).join('')}</div>`}
 <div class="fxBottom"><span>同向占比按基金净增、净减分别计算。点击基金查看逐日变化。</span><div>${extra}<button data-rv="method">计算口径 ${ico('info',14)}</button></div></div>`
}
function rvWidget(){
 if(!current.date)return '<h2>基金贡献</h2><p class="fallback">无日期记录无法做区间分析。</p>';
 const rows=flowSlice(asset,'source',openingDate(),current.date),m=rvModel(asset,'source',rows);
 return `<div class="rvMini"><div class="fxHead"><h2>基金贡献</h2><span class="muted">${asset} · 原表汇总</span></div>
 <div class="rvPeriod">${rvScope(m)}<div class="rvCompare">${rvStatus(m)}</div></div>
 <div class="rvRows">${m.items.slice(0,5).map(f=>rvRow(f,m,true)).join('')||'<div class="fallback">所选区间暂无可估值记录。</div>'}</div>
 ${rvResidual(m)}<div class="fxWidgetFoot"><span>按每日价格估算 · 美元</span><button data-rv="open" data-start="${openingDate()}" data-end="${current.date}">查看全部 ${ico('arrow',14)}</button></div></div>`
}

function rvMethod(){
 return `<h3>基金贡献与上期</h3>
 <p>上期取紧邻本期之前、数量相同的记录日。较上期等于本期净变化减上期净变化，正值也可能表示减持量缩小。记录日不足时不取更短的上期代替。</p>
 <p>只在汇总可估值、基金同时披露持仓与净变化时计入。缺失不补零，单只基金仅在两期每天均有数据时显示差额。汇总和基金合计的差额单列，不分摊给基金。</p>
 <p>按所选单位计算，同向占比是该基金净增额占全部净增基金合计的比例，净减基金单独计算。默认按本期净变化的绝对值排序，与上期差额按差额绝对值排序。金额使用每日价格，币数和美元的净变化方向可能不同。</p>`
}
function rvPoints(m,f,mode){
 let sum=m.money?0n:0;
 return m.rows.map(r=>{
  const item=db[m.a].lookup.get(r.date).at(-1).full[f.id];
  const d=Number.isFinite(r.usd)&&Number.isFinite(item.hold)&&Number.isFinite(item.chg)?item.chg:null;
  const v=m.money?dayShown(d,r.price):d;
  if(v!==null)sum+=m.money?dollarTicks(d,r.price):toUnits(v);
  const running=m.money?shownDollars(sum):sum/1e8;
  return {date:r.date,y:v===null?null:mode==='total'?running:v}
 })
}
let rvObserver,rvDetail,rvReturnDate=null;
function rvDraw(){
 const graph=$('#rvChart');if(!graph||!rvDetail)return;
 const {m,f,mode}=rvDetail,total=mode==='total';
 labPlot(graph,rvPoints(m,f,mode),{label:total?'累计净变化':'当日净变化',unit:m.unit,dp:m.money?2:panelPref().dp,kind:total?'line':'bar'})
}
function rvShow(id){
 const m=rvModel(asset,insight.scope,insightRecords(),insight.review),f=m.items.find(x=>x.id===id);
 if(!f)return;
 const stat=(k,v,hint)=>`<div><small>${k}</small>${rvValue(m,v)}<small>${hint}</small></div>`;
 const extreme=(k,o)=>`<div><span>${k}</span>${o?`<span>${o.date}</span>${rvValue(m,o.usd)}`:'<span>—</span>'}</div>`;
 const sub=m.money?delta(f.units)+' '+asset:flowUSD(f.shown);
 const old=f.other?(m.money?delta(f.other.units)+' '+asset:flowUSD(f.other.shown))+(f.other.n<m.n?' · '+digits(f.other.n)+'/'+digits(m.n)+' 天':''):'缺少可比记录';
 const detail=`<div class="rvDialog">
 <p>${esc(f.region)} · ${esc(f.name)} · ${m.unit}</p>${rvScope(m)}
 <div class="rvStats">${stat('本期净变化',f.display,sub)}${stat('上期净变化',f.prior,old)}${stat('较上期',f.change,f.change===null?'披露不足，未比较':f.change===0?'与上期持平':'本期减上期')}</div>
 <div class="rvChartHead"><span>${digits(f.n)}/${digits(m.n)} 天有数据 · 增持 ${digits(f.plus)} 天 · 减持 ${digits(f.minus)} 天</span>${m.n>1?rvTabs('plot',[['daily','每日'],['total','累计']],'daily','图表指标'):''}</div>
 ${m.n>1?'<div id="rvChart"></div>':''}
 <div class="rvExt">${extreme('单日增持估值最高',f.high)}${extreme('单日减持估值最大',f.low)}</div>
 <div class="fxBottom"><span>按最新报价折算 ${usdValue(f.units,asset)}</span><button data-rv="track" data-pick="${id}">基金追踪 ${ico('arrow',15)}</button></div>
 </div>`;
 modal(rvTicker(f)+' · 基金变化',detail,'rvModal');
 rvDetail={m,f,mode:'daily'};
 rvObserver?.disconnect();
 const graph=$('#rvChart');
 if(graph){
  rvDraw();
  if(typeof ResizeObserver!=='undefined'){
   rvObserver=new ResizeObserver(rvDraw);rvObserver.observe(graph)
  }
 }
 $('#modal').addEventListener('close',()=>{rvObserver?.disconnect();rvDetail=null},{once:true});
 fitValues()
}
function rvHeat(m,b){
 if(!b?.valid)return '';
 return `<button type="button" class="rvJump" data-rv="open" data-start="${b.from}" data-end="${b.to}">查看该${{day:'日',week:'周',month:'月'}[m.grain]}基金贡献 ${ico('arrow',14)}</button>`
}
function rvSpan(span,to,first,scope='us'){
 if(/^s(7|30|90)$/.test(span)){
  const n=Number(span.slice(1)),sessions=flowSeries(asset,scope).filter(d=>d.date<=to&&Number.isFinite(d.usd));
  return sessions.at(-n)?.date||sessions[0]?.date||first;
 }
 if(span==='week'||span==='month'){
  const x=span==='week'?add(to,-((dt(to).getUTCDay()+6)%7)):to.slice(0,7)+'-01';
  return x<first?first:x
 }
 return duoStart(span,to,first)
}
function rvGo(start,end){
 const h=page===5?insightParams(false):new URLSearchParams({scope:'source',map:readResearch().grain});
 h.delete('span');h.set('from',start);h.set('to',end);
 const origin=page===5&&insight?insightParams().toString():'';
 reviewJump=!!origin&&h.toString()!==origin;
 const config=page===0?readResearch():null;
 clearFilters();insightRead(h);
 if(config)insight.research=config;
 if(origin&&origin!==h.toString())insight.back={url:origin,anchor:end};
 moveTo(current,5,true)
}
function rvRefresh(key,pick){
 const panel=$('#fx-review');if(!panel)return;
 panel.innerHTML=rvBlock(insightRecords());stateURL();fitValues();
 const node=key==='order'?'#rv-order':'[data-rv="'+key+'"]'+(pick?'[data-pick="'+pick+'"]':'');
 panel.querySelector(node)?.focus({preventScroll:true});
 if(key==='expand'&&!insight.review.full)panel.scrollIntoView({block:'nearest'})
}
document.addEventListener('click',e=>{
 const btn=e.target.closest?.('[data-rv]');if(!btn||btn.disabled)return;
 const {rv:op,pick,start,end}=btn.dataset;
 if(op==='open'){rvGo(start,end);return}
 if(op==='rank'){
  const from=series()[Math.max(0,current.index-panelPref().rank+1)]?.date;
  if(current.date&&from)rvGo(from,current.date);return
 }
 if(op==='widget'){rvGo(openingDate(),current.date);rvShow(+pick);return}
 if(page!==5||!insight)return;
 const settings=insight.review;
 if(op==='restore'&&insight.back){
  if(typeof history.back==='function'&&history.state?.reviewBack&&history.length>1)history.back();
  else{rvReturnDate=insight.back.anchor;insightRead(new URLSearchParams(insight.back.url));render();$('#fx-heat')?.scrollIntoView({block:'start'})}
  return
 }
 if(op==='unit'){settings.unit=pick;rvRefresh(op,pick);return}
 if(op==='expand'){settings.full=!settings.full;rvRefresh(op);return}
 if(op==='method'){modal('基金贡献口径','<div class="copy">'+rvMethod()+flowMethod()+'</div>');return}
 if(op==='detail'){rvShow(+pick);return}
 if(op==='plot'&&rvDetail){
  rvDetail.mode=pick;
  for(const k of $$('#modal [data-rv="plot"]')){const active=k===btn;k.classList.toggle('chosen',active);k.setAttribute('aria-pressed',String(active))}
  rvDraw();return
 }
 if(op==='track'){
  fundId=+pick;clearFilters();moveTo(current,2,true)
 }
});
document.addEventListener('change',e=>{
 if(page===5&&insight&&e.target.id==='rv-order'){
  insight.review.order=e.target.value;rvRefresh('order')
 }
});

period=panelPref().period;
paintType();
initState();render();landOnTable();startMarket();watchRelease();
})();

