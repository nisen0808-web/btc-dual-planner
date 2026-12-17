(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 hist:'M3 10a9 9 0 1 1 1.8 7.4M3 4v6h6M12 7v5l3 2',
 chart:'M3 3v18h18M7 15l4-5 3 3 6-8',
 book:'M12 6C10 4 6 3 2 4v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2Zm0 0v15',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5M12 7.5v.2',
 upload:'M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 download:'M12 3v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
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
const navs=['持仓总览','历史记录','基金追踪','自定义分析','<span class="duoLong">BTC / ETH 对比</span><span class="duoShort">双币对比</span>'],PURPLE='#265a84',POS='#209678',NEG='#d75a6a',palette=['#315c7c','#5f879d','#649e96','#a5bbc6','#a9aaa2','#d3dbe1'];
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
 const items=$$('.duoVal>span,.duoStats strong,.labKpi strong,.labFacts strong,.number > b,.rankLine strong,.watchRow>span:not(.watchFund),.cmpItem strong,.periodFigure,.pairRow .between>:last-child,.statExample strong,.pmSum strong,.ordered b,.intervalStat b,.dateLink>span');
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
const GROUPS={'summary':'每日汇总','detail':'逐只基金'};
function readRows(kind,rows,onlyFund=false){
 const head=['纽约日期','原列','单位'],init=r=>[r.date,r.col,asset];
 if(kind==='detail')return {name:GROUPS.detail,integerCols:[9],rows:[[...head,'代码','名称','地区','持仓量','净变化','持仓占比(%)','原表行'],...rows.flatMap(r=>(onlyFund?[r.full[fundId]]:r.full).map(f=>[...init(r),f.code,f.name,f.region,f.hold,f.chg,f.share,f.row]))]};
 return {name:GROUPS.summary,integerCols:[11,12,13],rows:[[...head,'总持仓','当日净变化','净变化(%)','近7条变化','本周','本月','本年','上市以来','增持数','减持数','不变数','持仓披露地区','说明'],...rows.map(r=>[...init(r),r.total,r.delta,r.dailyPct,r.seven,r.week,r.month,r.year,r.since,...(r.delta==null?[null,null,null]:distribution(r)),r.regions.join('、'),r.reasons.join(' ')])]}
}
function saveSheet(name,sheets){
 const key=asset,dp=panelPref().dp;
 try{
  const bytes=makeETFBook(sheets,dp);save(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name+'.xlsx',key)
 }catch{toast('生成 Excel 文件失败，可改用 CSV。')}
}
function excelBook(kind){
 close();
 if(kind==='filter'){
  const one=page===2,rows=historyItems(one);if(!rows.length){toast('当前没有可导出的记录。');return}
  return saveSheet('筛选记录',[readRows(one?'detail':'summary',rows,one)])
 }
 const rows=kind==='day'?[current]:S().all;
 saveSheet(kind==='day'?fileTag()+'_持仓':'现货ETF历史_'+S().end,[readRows('summary',rows),readRows('detail',rows)])
}
const githubHome='https://nisen0808-web.github.io/btc-dual-planner/';
function onPages(){return location.hostname==='nisen0808-web.github.io'&&location.pathname.startsWith('/btc-dual-planner/')}
function screenURL(){
 if(page===4)return githubHome+'#'+duoParams().toString();
 if(onPages())return location.origin+location.pathname+location.hash;
 return githubHome
}
async function shareRecord(){
 if(page===3&&labCfg.custom){toast('自定义数据仅供本页使用。');return}
 const url=screenURL();
 if(page===4){
  try{await navigator.clipboard.writeText(url);toast('已复制 BTC 与 ETH 对比链接。')}
  catch{modal('分享 BTC 与 ETH 对比',`<p class="explain">包含对比范围、日期、图表及方向筛选。</p><input class="field sharePath" aria-label="对比链接" readonly value="${esc(url)}">`);$('.sharePath').select()}
  return
 }
 try{await navigator.clipboard.writeText(url);toast(!onPages()?'已复制 GitHub 看板地址。':page===3?'已复制分析链接。':'已复制当前日期的链接。')}catch{
  modal(!onPages()?'分享 GitHub 看板':page===3?'分享当前分析':'分享当前日期',`<p class="explain">${onPages()?'链接包括币种、日期、区间和已选的分析条件。':'链接打开 GitHub 数据总览。'}不包含导入数据或个人布局。</p><input class="field sharePath" aria-label="当前日期链接" readonly value="${esc(url)}">`);$('.sharePath').select()
 }
}



function openingDate(){
 const end=current.date||S().end;
 return period?[S().start,until(end,period)].sort().at(-1):S().start
}
function analyseRange(){
 const end=current.date||S().end,one=page===2;
 const options=[[-1,asset+' 全部基金'],...S().funds.map((f,i)=>[i,f.code+' · '+short(f)+' · '+f.region])];
 modal('区间统计',`<div class="intervalTools">${opt('intervalFund',options,one?fundId:-1,'统计范围')}<div class="intervalDates"><label>开始日期<input type="date" class="field" id="intervalFrom" value="${openingDate()}" min="${S().start}" max="${S().end}"></label><label>结束日期<input type="date" class="field" id="intervalTo" value="${end}" min="${S().start}" max="${S().end}"></label></div>
 <div class="intervalShort">${[[0,'本月'],[7,'近 7 条'],[30,'近 30 条'],[90,'近 90 条'],[-1,'全部']].map(([n,k])=>`<button data-days="${n}">${k}</button>`).join('')}</div></div>
 <div id="intervalData" aria-live="polite"></div><div class="intervalFoot">${button('rangeDownload','导出 Excel','download','soft')}${button('rangeDetail','查看逐日明细','right','primary')}</div>`,'intervalDialog');
 const from=$('#intervalFrom'),to=$('#intervalTo'),which=$('#intervalFund'),dl=$('[data-do="rangeDownload"]'),detail=$('[data-do="rangeDetail"]');
 let dataset=[];
 const refresh=()=>{
  const a=from.value,b=to.value,id=+which.value;
  dataset=[];
  const fail=t=>{$('#intervalData').innerHTML=`<div class="emptyRange">${t}</div>`;dl.disabled=detail.disabled=true};
  if(!a||!b||!from.validity.valid||!to.validity.valid||a>b)return fail('请在已有历史内选择起止日期，结束日不能早于开始日。');
  const list=series().filter(r=>r.date>=a&&r.date<=b);
  if(!list.length)return fail('这个区间没有带日期的记录。');
  dataset=list.map(r=>({r,h:id<0?r.total:r.full[id].hold,v:id<0?r.delta:r.full[id].chg}));
  const hs=dataset.filter(x=>x.h!=null),vs=dataset.filter(x=>x.v!=null),pos=vs.filter(x=>x.v>0),neg=vs.filter(x=>x.v<0);
  if(!vs.length&&!hs.length)return fail('所选基金在这段时间没有披露数据。');
  dl.disabled=detail.disabled=false;
  const up=pos.sort((x,y)=>y.v-x.v)[0],down=neg.sort((x,y)=>x.v-y.v)[0];
  const amt=sign(sumProp(vs,'v')),deltaH=diff(hs.at(-1)?.h,hs[0]?.h);
  const extreme=(t,x)=>`<div class="intervalStat"><small>${t}</small>${x?`<button class="dateLink" data-when="${x.r.index}">${sign(x.v)}<small>${x.r.date} ${x.r.dup?'· '+x.r.col:''} ${ico('right',13)}</small></button>`:'<b>—</b>'}</div>`;
  const card=(t,v,sub)=>`<div class="intervalStat"><small>${t}</small><b>${v}</b><small>${sub}</small></div>`;
  const notes=['净变化只累计有值的日变，持仓差使用区间内首末两笔已披露持仓。'];
  if(list.some(r=>r.dup))notes.push('同日多条记录分别计入。');
  if(id<0&&asset==='BTC'&&new Set(list.map(r=>r.regions.join(','))).size>1)notes.push('期间披露地区有变化。');
  if(vs.length!==list.length)notes.push('有 '+digits(list.length-vs.length)+' 条没有日变值。');
  $('#intervalData').innerHTML=`<div class="rangeUnit"><span>${digits(list.length)} 条记录 · 日变有效 ${digits(vs.length)} 条</span><span>单位 ${asset}</span></div><div class="rangeGrid">
   ${card('区间净变化',amt,'逐日净变化累计')}${card('首末持仓差',hs.length>1?sign(deltaH):'—',hs.length?hs[0].r.date+' 至 '+hs.at(-1).r.date:'无持仓')}
   ${card('增持合计',vs.length?sign(sumProp(pos,'v')??0):'—',digits(pos.length)+' 条增持记录')}${card('减持合计',vs.length?sign(sumProp(neg,'v')??0):'—',digits(neg.length)+' 条减持记录')}
   ${extreme('最大单日增持',up)}${extreme('最大单日减持',down)}</div><p class="rangeNotes">${notes.join('')}</p>`;
  fitValues();$$('[data-when]').forEach(b=>b.onclick=()=>{if(id>=0)fundId=id;clearFilters();moveTo(series()[+b.dataset.when],id>=0?2:0,true)})
 };
 [from,to,which].forEach(el=>el.onchange=refresh);
 $$('[data-days]').forEach(el=>el.onclick=()=>{
  const n=+el.dataset.days;let stop=lastOn(to.value)||latest();to.value=stop.date;
  if(n===-1)from.value=S().start;
  else if(!n)from.value=[stop.date.slice(0,7)+'-01',S().start].sort().at(-1);
  else from.value=series()[Math.max(0,stop.index-n+1)].date;
  refresh()
 });
 dl.onclick=()=>{refresh();if(!dataset.length)return;const id=+which.value;
  saveSheet(from.value+'_'+to.value,[{name:'区间逐日数据',rows:[['日期','记录列','基金','单位','持仓量','净变化'],...dataset.map(({r,h,v})=>[r.date,r.col,id<0?'全部基金':S().funds[id].code,asset,h,v])]}])
 };
 detail.onclick=()=>{refresh();if(!dataset.length)return;const id=+which.value;clearFilters();hfrom=from.value;hto=to.value;if(id>=0)fundId=id;moveTo(dataset.at(-1).r,id>=0?2:1,true);$('#historybox')?.scrollIntoView({block:'start'})};refresh()
}
function chartSummary(){
 if(!current.date)return '';
 const rows=series().slice(0,current.index+1).filter(r=>r.date>=openingDate());
 const one=page===2;let values=rows.map(r=>one?r.full[fundId].chg:r.delta).filter(v=>v!=null);
 return `<div class="chartFoot"><span>${rows[0].date} – ${current.date} · 日变合计 ${sign(sum(values))}</span><div class="chartActions">${button('interval','区间统计','calendar','micro plain')}${labBtn('explore','自定义分析'+ico('arrow',14),'','chartGo')}</div></div>`
}


// Browser-native OOXML writer. Strings stay inline text, including ticker symbols and leading "=".
function makeETFBook(sheets, precision=2){
  if(!Array.isArray(sheets)||!sheets.length)throw Error('至少需要一个工作表。');
  const dp=[2,4,6].includes(+precision)?+precision:2, threshold=10**-dp;
  const charset=new TextEncoder(), parts=[], seen=new Set(), names=[];
  const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
  const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const clean=x=>String(x).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'');
  const text=x=>clean(x).replace(/_x(?=[\da-f]{4}_)/gi,'_x005F_x').replace(/[<>&"\r]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;','\r':'&#13;'}[c]));
  const put=(path,content)=>parts.push({path:charset.encode(path),body:charset.encode(xml+content)});
  const col=i=>{let name='';for(++i;i;i=Math.floor((i-1)/26))name=String.fromCharCode(65+(i-1)%26)+name;return name};
  const style=(numId,heading=false)=>`<xf numFmtId="${numId}" fontId="${+heading}" fillId="${heading?2:0}" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1" applyFont="1" applyFill="1"><alignment vertical="center"${heading?' horizontal="center"':''}/></xf>`;
  const decimal='#,##0.'+'0'.repeat(dp);
  const sheetRefs=[],sheetLinks=[],types=[];
  for(let i=0;i<sheets.length;i++){
    const {name,rows,integerCols=[]}=sheets[i], index=i+1;
    const isInteger=new Set(integerCols);
    let base=clean(name||'').replace(/[\\/:*?\[\]]/g,'_').trim().replace(/^'+|'+$/g,'').slice(0,31).replace(/'+$/g,'')||'Sheet'+index;
    let title=base;
    for(let j=2;seen.has(title.toLowerCase());j++){const tail=' ('+j+')';title=base.slice(0,31-tail.length)+tail}
    seen.add(title.toLowerCase());
    if(!Array.isArray(rows)||!rows.length||rows.length>1048576)throw Error('Excel 表行数超限或没有数据。');
    const n=rows.reduce((m,row)=>Math.max(m,row.length),0);
    if(!n||n>16384)throw Error('Excel 表列数超限或没有数据。');
    while(names.length<n)names.push(col(names.length));
    const width=Array(n).fill(12), data=[];
    const dimension='A1:'+names[n-1]+rows.length;
    for(let r=0;r<rows.length;r++){
      const arr=rows[r],cells=[];
      for(let c=0;c<arr.length;c++){
        const v=arr[c];if(v==null||typeof v==='number'&&!Number.isFinite(v))continue;
        const ref=names[c]+(r+1);
        if(typeof v==='number'){
          const tiny=v!==0&&Math.abs(v)<threshold;
          const fmt=isInteger.has(c)?2:tiny?4:3;
          width[c]=Math.max(width[c],fmt===2?14:tiny?27:16+dp);
          cells.push(`<c r="${ref}" s="${r?fmt:1}" t="n"><v>${v}</v></c>`);
        }else{
          const val=String(v).slice(0,32767);
          width[c]=Math.max(width[c],Math.min(c===0?28:54,val.replace(/[^\x00-\x7F]/g,'xx').length+(r===0?6:3)));
          cells.push(`<c r="${ref}" s="${r?0:1}" t="inlineStr"><is><t xml:space="preserve">${text(val)}</t></is></c>`);
        }
      }
      data.push(`<row r="${r+1}"${r?'':' ht="28" customHeight="1"'}>${cells.join('')}</row>`);
    }
    const sizes=width.map((w,c)=>`<col min="${c+1}" max="${c+1}" width="${w}" customWidth="1"/>`).join('');
    const path='worksheets/sheet'+index+'.xml';
    put('xl/'+path,`<worksheet xmlns="${main}"><dimension ref="${dimension}"/><sheetViews><sheetView workbookViewId="0" showGridLines="1"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>${sizes}</cols><sheetData>${data.join('')}</sheetData><autoFilter ref="${dimension}"/></worksheet>`);
    sheetRefs.push(`<sheet name="${text(title)}" sheetId="${index}" r:id="rId${index}"/>`);
    sheetLinks.push(`<Relationship Id="rId${index}" Type="${rel}/worksheet" Target="${path}"/>`);
    types.push(`<Override PartName="/xl/${path}" ContentType="${mime}worksheet+xml"/>`);
  }
  put('xl/styles.xml',`<styleSheet xmlns="${main}">
  <numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0"/><numFmt numFmtId="165" formatCode="${decimal}"/><numFmt numFmtId="166" formatCode="${decimal+'#'.repeat(24-dp)}"/></numFmts>
  <fonts count="2"><font><sz val="11"/><color rgb="FF19233D"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF41318B"/><name val="Calibri"/></font></fonts>
  <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEBE8FE"/><bgColor indexed="64"/></patternFill></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="5">${style(0)}${style(0,true)}${style(164)}${style(165)}${style(166)}</cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  put('xl/workbook.xml',`<workbook xmlns="${main}" xmlns:r="${rel}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheetRefs.join('')}</sheets></workbook>`);
  put('xl/_rels/workbook.xml.rels',`<Relationships xmlns="${pkg}">${sheetLinks.join('')}<Relationship Id="rStyles" Type="${rel}/styles" Target="styles.xml"/></Relationships>`);
  put('_rels/.rels',`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  put('[Content_Types].xml',`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}styles+xml"/>${types.join('')}</Types>`);
  // ZIP STORE, with ASCII paths and UTF-8 XML. Build the central directory in place.
  const table=new Uint32Array(256);
  for(let i=0;i<256;i++){let x=i;for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xEDB88320:0);table[i]=x}
  const length=parts.reduce((n,p)=>n+76+2*p.path.length+p.body.length,22);
  if(parts.length>=65535||length>=4294967295)throw Error('工作簿过大，请缩小导出范围。');
  const out=new Uint8Array(length), dv=new DataView(out.buffer);
  let at=0;
  const u16=n=>{dv.setUint16(at,n,true);at+=2}, u32=n=>{dv.setUint32(at,n,true);at+=4};
  const add=buf=>{out.set(buf,at);at+=buf.length};
  const header=p=>{u16(20);u16(0);u16(0);u16(0);u16(33);u32(p.crc);u32(p.body.length);u32(p.body.length);u16(p.path.length);u16(0)};
  for(const p of parts){
    let crc=0xffffffff;
    for(let i=0;i<p.body.length;i++)crc=(crc>>>8)^table[(crc^p.body[i])&255];
    p.crc=crc^0xffffffff;p.offset=at;
    u32(0x04034b50);header(p);add(p.path);add(p.body);
  }
  const start=at;
  for(const p of parts){u32(0x02014b50);u16(20);header(p);u16(0);u16(0);u16(0);u32(0);u32(p.offset);add(p.path)}
  const size=at-start;
  u32(0x06054b50);u16(0);u16(0);u16(parts.length);u16(parts.length);u32(size);u32(start);u16(0);
  return out;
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
const sumProp=(arr,prop)=>sum(arr.map(x=>x[prop]));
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
 if(r.dup)arr.push('原表同一天有两份数据，按原列顺序分别展示，未改写日期。');
 if(a=='BTC'&&r.date==='2025-09-22')arr.push('从这天起，BTC 持仓只覆盖美国。部分停止披露的产品出现负值，汇总沿用原表日变。');
 if(a=='BTC'&&!r.regions.includes('美国'))arr.push('当天美国持仓未披露，原表仅汇总了'+r.regions.join('、')+'的数据。');
 if(Math.abs(r.total-sumProp(r.funds,'hold'))>.005)arr.push('原表总持仓与产品明细相差 '+num(Math.abs(r.total-sumProp(r.funds,'hold')))+' 枚。总持仓采用原表汇总，分布按已披露明细之和计算。');
 if(r.delta!=null&&Math.abs(r.delta-sumProp(r.funds,'chg'))>.005&&r.date!=='2025-09-22')arr.push('产品日变与汇总不一致，采用原表汇总。');
 if(prev&&r.delta!=null&&Math.abs(r.total-prev.total-r.delta)>1&&!arr.length)arr.push('当日净变化与相邻两次总持仓之差相差 '+num(Math.abs(r.total-prev.total-r.delta))+' 枚，保留原表变化列。');
 return arr;
}
function compute(raw){
 const out={};
 for(const a of ['BTC','ETH']){
  const parts=raw[a],days=parts.days.map(d=>({...d})),loose=parts.loose.map(d=>({...d})),all=[...days,...loose], lookup=new Map();
  for(const d of days){if(!lookup.has(d.date))lookup.set(d.date,[]);lookup.get(d.date).push(d)}
  for(const [i,r] of all.entries()){
   r.index=i;r.dup=(lookup.get(r.date)?.length||0)>1;
   r.full=parts.funds.map((f,j)=>({...f,id:j,hold:r.p[j][0],chg:r.p[j][1]}));
   r.regions=[...new Set(r.full.filter(x=>x.hold!=null).map(x=>x.region))];
   r.funds=r.full.filter(x=>x.hold!=null||x.chg!=null&&(r.regions.includes(x.region)||x.chg!==0));
   r.denom=sumProp(r.funds,'hold');
   r.full.forEach(f=>f.share=ratio(f.hold,r.denom));
   r.reasons=notices(a,r,days[i-1]);
   if(!r.date)continue;
   const period=len=>{let n=i-1;while(n>0&&days[n].date.slice(0,len)===r.date.slice(0,len))n--;return n<0?null:days[n]};
   const last=days[i-1],seven=days.slice(Math.max(0,i-6),i+1),month=period(7),year=period(4);
   r.dailyPct=ratio(r.delta,last?.total);r.deltaPct=r.dailyPct;
   r.seven=(seven.length===7&&seven.every(d=>d.delta!=null))?sumProp(seven,'delta'):null;
   r.sevenPct=ratio(r.seven,days[i-7]?.total);r.sevenDup=seven.some(d=>d.dup);
   r.month=diff(r.total,month?.total);r.monthPct=ratio(r.month,month?.total);r.year=diff(r.total,year?.total);r.yearPct=ratio(r.year,year?.total);r.since=r.total-days[0].total;r.sincePct=ratio(r.since,days[0].total);
   r.week=sumProp(days.slice(Math.max(0,i-6),i+1).filter(x=>x.date>=add(r.date,-((dt(r.date).getUTCDay()+6)%7))),'delta');
  }
  out[a]={days,all,loose,funds:parts.funds,lookup,start:days[0].date,end:days.at(-1).date};
 }
 return out
}
let source=window.ETF_BASE,db=compute(source),asset='BTC',page=0,period=3,current=db.BTC.days.at(-1),fundId=2,query='',region='',sort='hold',desc=true,include=false,month='',pageNo=0,hfrom='',hto='',filter='all',fundView=0,historySort='date',historyDesc=true,pending=null;
const S=()=>db[asset],series=()=>S().days,latest=()=>series().at(-1),dateSet=(s)=>S().lookup.get(s)||[],lastOn=(date)=>series().findLast(r=>r.date<=date),size=20;
function initState(){
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.get('asset')==='ETH')asset='ETH';
 if(['0','1','2','3','4'].includes(h.get('page')))page=+h.get('page');
 const rec=S().all.find(r=>r.col===h.get('col')&&(r.date||'undated')===h.get('date'));
 current=rec??dateSet(h.get('date')).at(-1)??latest();
 let fund=+h.get('fund');fundId=h.has('fund')&&S().funds[fund]?fund:2;
 if(['0','1','3','6','12'].includes(h.get('range')))period=+h.get('range');if(page===3)labFromParams(h);if(page===4){duoRead(h);current=lastOn(duo.to)||current}
}
function stateURL(){
 if(page===4){try{history.replaceState(null,'','#'+duoParams().toString())}catch{}return}
 try{const h=new URLSearchParams({asset,date:current.date||'undated',col:current.col,page,range:period});if(page===2)h.set('fund',fundId);labLinkParams(h);history.replaceState(null,'','#'+h.toString())}catch{}
}
let timer;
function toast(t){clearTimeout(timer);const el=$('#toast');el.textContent=t;el.classList.add('on');timer=setTimeout(()=>el.classList.remove('on'),3300)}
function close(){if($('#modal').open)$('#modal').close()}
function modal(title,body,type=''){const m=$('#modal');m.className=type;m.innerHTML=`<div class="body"><div class="between"><h2>${title}</h2>${square('close','cross','关闭')}</div>${body}</div>`;if(!m.open)m.showModal();m.scrollTop=0}
function moveTo(rec,view=page,scroll=false){if(!rec)return;current=rec;page=view;query='';region='';pageNo=0;include=false;close();render();if(scroll)window.scrollTo(0,0)}
function changeAsset(k){if(k===asset)return;let date=current.date;asset=k;fundId=2;hfrom='';hto='';filter='all';let pick=dateSet(date).at(-1);if(!pick){pick=date?(lastOn(date)||series()[0]):latest();toast(`${k} 在该日没有记录，已显示 ${pick.date}。`)}moveTo(pick)}
function heading(){
 if(page===3)return labHeading();
 const r=current,i=r.index,coinTabs=`<div class="seg">${['BTC','ETH'].map(k=>tab('asset',k,coin(k)+k,k===asset)).join('')}</div>`;
 return `<div class="between titleRow"><div class="row lead"><h1>${['现货 ETF 看板','历史记录','基金追踪'][page]}</h1>${coinTabs}</div>
 <div class="row datebar"><span class="ny">纽约时间</span><div class="ctrl dateBox">${square('prev','left','上一条记录',i===0)}<button class="dateBtn" data-do="cal" aria-label="选择日期，${dateCN(r.date)}">${ico('calendar')}${dateCN(r.date)}${ico('down',15)}</button>${square('next','right','下一条记录',i>=series().length-1)}</div>${button('latest','最新','','soft',r===latest()?'disabled':'')}</div></div>`
}
function msg(){let r=current, notes=[...r.reasons];if(r.seven!=null&&r.sevenDup&&!r.dup)notes.push('近七条记录含原表的同日双列，按原列顺序计算。');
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
function plot(){
 const box=$('#graph');if(!box)return;
 const h=box.clientHeight,w=box.clientWidth;if(w<50)return;
 const mobile=w<455,right=w-13,bottom=h-Math.ceil(26*scale()),top=16,end=h*.575,barTop=end+20*scale(),zero=(bottom+barTop)/2;
 let all=series(),cut=current.date;if(!cut){box.innerHTML='<div class="fallback">没有日期，无法展示时间走势。</div>';return}
 let left=period?until(cut,period):S().start;
 let data=all.slice(0,current.index+1).filter(x=>x.date>=left).map(d=>{
 const f=page===2?d.full[fundId]:null;
 return {rec:d,y:f?f.hold:d.total,dy:f?f.chg:d.delta,skip:!f&&asset==='BTC'&&!d.regions.includes('美国')}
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
 const sp=chartPadding([...yLabels,compact(-cap)],w),dx=right-sp;
 const x=i=>sp+dx*(n===1?.5:i/(n-1)),y=v=>top+(max-v)/(max-min)*(end-top);
 const t=(u,v,txt,anchor='end')=>`<text x="${u}" y="${v}" text-anchor="${anchor}">${txt}</text>`;
 const line=(a,b,c,d,col='#e8eaf2',dashes='')=>`<line x1="${a}" x2="${c}" y1="${b}" y2="${d}" stroke="${col}" stroke-width="1" stroke-dasharray="${dashes}"/>`;
 let html=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${PURPLE}" stop-opacity=".095"/><stop offset="100%" stop-color="${PURPLE}" stop-opacity=".008"/></linearGradient></defs>`;
 const ticks=Math.round((max-min)/unit);
 for(let i=0;i<=ticks;i++){
  const v=max-unit*i,l=yLabels[i];
  html+=line(sp,y(v),right,y(v),'#e7e9f1','4 4')+t(sp-10,y(v)+4,l);
 }
 html+=`<text x="${(sp+right)/2}" y="${h*.385}" text-anchor="middle" style="font-weight:700;font-size:${Math.min(115,w*.144)}px;fill:#203b55;opacity:.034;letter-spacing:-2px">@PhyrexNi</text>`;
 let bw=Math.max(.5,Math.min(17,dx/n*.65)),chunks=[],chunk=[];
 data.forEach((a,i)=>{if(a.skip||a.y==null){if(chunk.length)chunks.push(chunk);chunk=[]}else chunk.push([x(i),y(a.y)])});if(chunk.length)chunks.push(chunk);
 for(const c of chunks){
  let path='M'+c.map(([u,v])=>u.toFixed(2)+' '+v.toFixed(2)).join(' L');
  html+=`<path d="${path} V${end} H${c[0][0]} Z" fill="url(#area)"/><path d="${path}" stroke="${PURPLE}" stroke-width="${n>230?1.65:2.25}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(c.length===1)html+=`<circle cx="${c[0][0]}" cy="${c[0][1]}" r="3.5" fill="${PURPLE}"/>`
 }
 html+=maLines(data,x,y);let last=data.at(-1);if(last.y!=null&&!last.skip)html+=line(sp,y(last.y),right,y(last.y),'#b5c9da','3 5')+`<circle cx="${x(n-1)}" cy="${y(last.y)}" r="7" fill="#dfe9ef"/><circle cx="${x(n-1)}" cy="${y(last.y)}" r="4.6" fill="${PURPLE}" stroke="white" stroke-width="1.6"/>`;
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
 const focus=i=>{at=i;const r=data[i],u=x(i);cross.innerHTML=line(u,top-4,u,bottom,'#ac9beb','4 3')+(r.skip||r.y==null?'':`<circle cx="${u}" cy="${y(r.y)}" r="4.5" stroke="white" stroke-width="2" fill="${PURPLE}"/>`);
 tip.innerHTML=`<b>${r.rec.date} ${r.rec.dup?' · '+r.rec.col:''}</b><div class="between"><span class="muted">持仓</span>${num(r.y)}</div><div class="between"><span class="muted">净变化</span>${sign(r.dy)}</div>${Object.entries(r.ma).map(([k,v])=>'<div class="between"><span class="muted">MA'+k+'</span>'+num(v)+'</div>').join('')}${r.skip?'<small style="color:#ffd489">当日仅有部分地区数据</small>':''}`;
 tip.hidden=false;tip.style.top='14px';tip.style.left=Math.max(1,Math.min(w-tip.offsetWidth,u>w*.52?u-tip.offsetWidth-12:u+12))+'px'};
 box.onpointermove=e=>focus(getIndex(e));box.onpointerleave=box.onblur=()=>{tip.hidden=true;cross.innerHTML=''};
 box.onclick=e=>moveTo(data[getIndex(e)].rec);box.onkeydown=e=>{if(e.key==='Enter')moveTo(data[at].rec);if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();focus(Math.min(n-1,Math.max(0,at+(e.key==='ArrowLeft'?-1:1))))}}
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
function distribution(r){let arr=[0,0,0];for(let x of r.funds){if(x.chg!=null)arr[x.chg>0?0:x.chg<0?1:2]++}return arr}
function countLine(r){const dist=distribution(r);return r.delta==null?'':`<div class="row counts">${dist.map((n,i)=>`<span class="key"><i class="dot" style="background:${[POS,NEG,'#a3a9bc'][i]}"></i>${['增持','减持','持平'][i]} ${n}</span>`).join('')}</div>`}
const sortTitle=(key,name,hist=false)=>{let active=key===(hist?historySort:sort);return `<button data-do="${hist?'hsort':'sort'}" data-v="${key}" class="${active?'on':''}">${name}${ico(active?((hist?historyDesc:desc)?'down':'up'):'sort',14)}</button>`}
function sortBy(a,b,key,reversed){
 let l=a[key],r=b[key];if(l==null||r==null)return (l==null)-(r==null);
 return (reversed?-1:1)*(l>r?1:l<r?-1:0);
}
function fundTable(){
 const r=current,regs=[...new Set((include?r.full:r.funds).map(f=>f.region))];
 return `<section class="panel cardTable" id="fundpanel"><div class="between tabletop"><div class="row mayWrap"><h2>基金持仓明细</h2>${countLine(r)}</div>
 <div class="filters">${regs.length>1?opt('region',[['','全部地区'],...regs.map(k=>[k,k])],region,'地区'):''}<label class="ctrl search">${ico('search',17)}<input type="search" placeholder="搜索基金或代码" aria-label="搜索基金或代码" id="search" value="${esc(query)}"></label>${button("fieldEditor","列设置","gridcols","micro")}</div></div><div class="scroller" id="fundrows">${tableContent()}</div><div class="between tablebottom"><span id="numFunds">共 ${fundList().length} 只基金 · 点击查看走势</span>${r.funds.length!==r.full.length?button('include',include?'仅看当日有数据的基金':'显示全部历史产品（'+r.full.length+'）','','plain micro'):''}</div></section>`
}
function lower(){
 const r=current,facts=[['本周净变化',r.week],['今年以来',r.year],['上市以来',r.since],['当日增持合计',sum(r.funds.filter(x=>x.chg>0).map(x=>x.chg))??(r.delta!=null?0:null)],['当日减持合计',sum(r.funds.filter(x=>x.chg<0).map(x=>x.chg))??(r.delta!=null?0:null)]];
 const names=asset==='BTC'?['灰度持仓变化','其他持仓变化']:['灰度持仓变化','美国持仓变化','美国持仓变化（除灰度）','其他持仓变化','美国除灰度外增比'];
 const item=(t,v,p=false)=>`<div class="detailRow"><span class="muted">${esc(t)}</span><b class="${cl(v)}">${p?pct(v==null?null:v*100,true):delta(v)}</b></div>`;
 return `<div class="lower"><section class="panel"><h2>持仓变化 <small>（${asset}）</small></h2>${facts.map(v=>item(...v)).join('')}</section>
 <section class="panel"><h2>地区与机构 <small>（${asset}）</small></h2>${r.regions.map(n=>{const f=r.funds.filter(x=>x.region===n);return `<div class="detailRow"><span class="muted">${esc(n)} · ${f.length} 只</span><span>${num(sumProp(f,'hold'))}　${sign(sumProp(f,'chg'))}</span></div>`}).join('')}${r.extra.map((v,j)=>v==null||names[j]==='美国持仓变化'?'':item(names[j],v,j===4)).join('')}</section></div>`
}
function fundPage(){
 const f=current.full[fundId],days=series().filter(x=>x.p[fundId][0]!=null),has=days.length>0;
 const detail=[['当日持仓',num(f.hold)+' '+asset],['当日净变化',sign(f.chg)],['持仓占比',pct(f.share)],['首笔非零持仓',days.find(x=>x.p[fundId][0]!==0)?.date??'—'],['最近披露',days.at(-1)?.date??'—'],['原表费率',f.fee==null?'—':pct(f.fee*100)]];
 return msg()+`<section class="panel single"><div class="between fundpicker"><div class="row">${nameCell(f)}<span class="muted small">${esc(f.region)}</span></div>${opt('picker',S().funds.map((x,i)=>[i,x.code+' · '+short(x)+' · '+x.region]),fundId,'选择基金')}</div></section>
 ${f.hold==null&&has?`<div class="notice">当天未披露这只基金的持仓量。${button('gotoFund','查看最近披露日 '+days.at(-1).date,'calendar','micro',`data-v="${days.at(-1).index}"`)}</div>`:''}
 <div class="grid">${chartBox('基金持仓走势')}<section class="panel"><h2>基金概况</h2><p class="muted small plainInfo">${esc(f.name)} · ${esc(f.code)}</p>${detail.map(([k,v])=>`<div class="detailRow"><span class="muted">${k}</span><b>${v}</b></div>`).join('')}<div class="plainInfo">${button('overview','返回当日总览','home','soft micro')}</div></section></div>${historyTable(true)}`
}


function historyItems(one){
 const value=(r,k)=>one?r.full[fundId][k==='total'?'hold':'chg']:r[k];
 const list=S().all.filter(r=>{
  let v=value(r,'delta'),h=value(r,'total');
  if(one&&h==null&&v==null)return false;
  if((hfrom||hto)&&(!r.date||hfrom&&hfrom>r.date||hto&&hto<r.date))return false;
  return filter==='all'||filter==='inc'&&v>0||filter==='dec'&&v<0||filter==='checks'&&r.reasons.length||filter==='flat'&&v===0||filter==='loose'&&!r.date
 });
 const key=one&&!['date','total','delta'].includes(historySort)?'date':historySort;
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
 return `<section class="panel cardTable" id="historybox"><div class="tabletop"><div class="between"><h2>${one?'基金历史':'每日持仓'} <small>· ${rows.length.toLocaleString('en-US')} 条</small></h2>${one?button('excelFilter','导出 Excel','download','micro'):''}</div>
 <div class="histFilters"><label for="hfrom">日期范围</label><input aria-label="开始日期" type="date" class="field" id="hfrom" min="${S().start}" max="${S().end}" value="${hfrom}"><span class="muted">至</span><input type="date" class="field" aria-label="结束日期" id="hto" min="${S().start}" max="${S().end}" value="${hto}">
 ${opt('filter',[['all','全部记录'],['inc','净增持'],['dec','净减持'],['flat','零变化'],['checks','需留意的记录'],...(S().loose.length?[['loose','未标日期']]:[])],filter,'记录类型')}${button('resetFilters','重置','','plain micro')}${!one?'<span style="flex:1"></span>'+button('csvFilter','CSV','','micro')+button('excelFilter','导出 Excel','download','micro'):''}</div>
 ${hfrom&&hto&&hfrom>hto?'<div class="invalid plainInfo small">开始日期不能晚于结束日期。</div>':''}
 </div><div class="scroller"><table><thead><tr><th>${h('date','纽约日期')}</th><th>${h('total','持仓量 ('+asset+')')}</th><th>${h('delta','净变化')}</th>${one?'<th>持仓占比</th>':`<th>${h('seven','近 7 个交易日')}</th><th>${h('month','月内变化')}</th><th>增 / 减 / 平</th>`}<th>原列</th><th>查看</th></tr></thead><tbody>
 ${a.map(r=>{const f=r.full[fundId],c=r===current;return `<tr class="${c?'picked':''}" data-do="${one?'gotoFund':'record'}" data-v="${r.index}" tabindex="0"><td class="histDates">${r.date||'未标日期'}${r.dup?'<span class="flag amber">'+r.col+'</span>':r.index===0?'<span class="flag">初始</span>':r.reasons.length?'<span class="flag amber">注</span>':''}</td><td>${num(one?f.hold:r.total)}</td><td>${sign(one?f.chg:r.delta)}</td>${one?' <td>'+pct(f.share)+'</td>':`<td>${sign(r.seven)}</td><td>${sign(r.month)}</td><td>${r.delta==null?'—':distribution(r).join(' / ')}</td>`}<td class="muted">${r.col}</td><td><button class="linky" data-do="record" data-v="${r.index}">当日明细</button></td></tr>`}).join('')||'<tr><td colspan="8"><div class="fallback">所选范围内没有记录。<br>未披露的日期不会自动补值。</div></td></tr>'}
 </tbody></table></div><div class="between tablebottom"><span>${S().start} 至 ${S().end} · ${one?'按基金原始列展示':'按原始记录逐条展示'}</span>${pager(rows.length,pageNo)}</div></section>`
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
function pickDate(r){if(!r)return;current=r;region='';query='';include=false;close();if(page===1)page=0;render()}
function jumps(i){if(0<=i&&i<series().length)pickDate(series()[i])}
function option(a,icon,title,desc,val=''){return `<button class="option" data-do="${a}" data-v="${val}"><span class="stamp">${ico(icon,21)}</span><span><b>${esc(title)}</b><small>${esc(desc)}</small></span></button>`}
function help(){
 const a=db.BTC,e=db.ETH;
 modal('数据说明',`<div class="copy"><p>数据由 @PhyrexNi 整理。公开版收录 BTC 和 ETH 现货 ETF 历史数据，不含个人工作簿。日期按纽约时间，单位是币的枚数。</p>
 <div class="box" style="margin:0 0 14px">${['BTC','ETH'].map(k=>`<div style="margin-bottom:7px"><b>${k} · ${digits(db[k].days.length)} 条</b>　<span class="muted small">${db[k].funds.length} 只历史产品</span><div class="small muted" style="margin-top:4px">${db[k].start} 至 ${db[k].end}，共 ${digits(db[k].lookup.size)} 个日期</div></div>`).join('')}</div>
 <h3>历史覆盖范围</h3><p>BTC 早期包括美国、全球、香港、加拿大及德国的产品，自 2025 年 9 月 22 日起只披露美国的持仓。ETH 包括美国和香港。不同日期的覆盖范围可能变化，不能把总持仓的每次变化都视作买卖。</p>
 <h3>自定义分析</h3><p>选择多只基金合并计算，或从 Excel 粘贴数据。移动平均与滚动合计使用连续完整的记录、周或月。图上点选某一期可定位到明细。基金方案保存到当前浏览器，导入的自定义序列不保存、不上传。</p><h3>字号与数据导出</h3><p>点顶部的 Aa 分别调节页面字号和数字字号，设置只在本浏览器生效。Excel 以数值保存并显示千分位，CSV 保留原始数字。日历格内的数量取整，悬停或选中可查看精确值。</p><h3>自定义面板</h3><p>使用「自定义面板」挑选组件和指标，拖动或用箭头排列，选择宽度后保存。点击「+」以当前面板为基础新建方案。在「更多设置」可导入或导出全部已保存布局。日期和币种在各布局间沿用，手动切换图表区间会保存至当前布局。</p><h3>统计方法</h3><p>总持仓和当日变化取原表汇总。近 7 个交易日对最近七条带日期记录中的变化求和，百分比以窗口前一条持仓为基数。本周从周一累加变化，月内、年内和上市以来用总持仓之差。首月、首年从初始持仓算起。数据不足时显示「—」。</p>
 <p>初始日只列持仓。增减持只数按原始精度统计，空白不当成零。部分基金的变化为零、持仓为空，因此变化统计的基金数可能多于持仓披露数。占比按当日已披露基金持仓之和计算。总览中小图为最近 25 条记录，主图可点选日期，图表区间截至所选日。美国未披露的几天仅保留局部持仓，趋势线留空。MA7、MA20 分别取最近 7、20 条完整持仓的平均值。日历累计当月原表日变，可与按持仓差计算的月内指标不同。排行按净变化绝对值排列，7 日与 30 日按最近 7 或 30 条完整日变累加。</p>
 <h3>原表核对</h3><p>同一日期有多条记录时，按原表列顺序显示。没有表头的记录单列，不推算日期、不纳入按日累计。</p>${a.lookup.get('2025-04-02')?.length>1?option('duplicate','calendar','BTC · 2025-04-02','查看同日两条不同记录'):''}${a.loose.map((r,i)=>option('loose','table','BTC · 未标日期的 '+r.col+' 列','持仓 '+num(r.total)+' BTC',i)).join('')}
 ${option('checks','info','查看需留意的记录','同日多列、统计范围变化及较大差异')}<p style="margin-top:12px">公开数据按已披露的统计日期展示。自选和布局只保存在当前浏览器，分享链接不会包含个人设置。</p></div>`)
}
function render(){
 const lastOffset=rememberScroll();
 $('#nav').innerHTML=[0,4,1,2,3].map(i=>`<button data-do="page" data-v="${i}" class="${page===i?'active':''}" ${page===i?'aria-current="page"':''}>${navs[i]}</button>`).join('');
 $('#actions').innerHTML=`<button data-do="font" class="plain fontTrigger" title="字体大小" aria-label="字体大小"><b>Aa</b><span class="desk">字号</span></button><button data-do="help" aria-label="数据说明" class="plain" title="数据说明">${ico('book',18)}<span class="desk">数据说明</span></button><button data-do="share" class="plain" title="复制当前日期链接" aria-label="复制当前日期链接">${ico('copy',18)}<span class="desk">分享</span></button>${button('export','<span>导出<span class="actsMobile">数据</span></span>','download','primary')}`;
 $('#duoChart')?._pairDispose?.();
 $('#main').innerHTML=page===4?duoPage():heading()+(page===3?labPage():page===0?overview():page===1?historyTable():fundPage());
 $('#foot').innerHTML=`<div>数据整理与维护 <a href="https://x.com/PhyrexNi" target="_blank" rel="noopener noreferrer">@PhyrexNi</a></div><div class="row"><span>数据截至 ${S().end} · 纽约时间</span><button class="sourceBtn" data-do="help">${ico('info',15)}数据说明</button></div>`;$('#foot').className='wrap between';
 document.title=page===4?`BTC 与 ETH 对比 · ${duo.to} | Phyrex 现货 ETF 数据库`:`${asset} · ${current.date||current.col} | Phyrex 现货 ETF 数据库`;stateURL();plot();bindRing();afterRender(lastOffset);viewMount()
}
function bindRing(){
 const groups=$$('.shares button'),arcs=$$('[data-arc]');if(!groups.length)return;
 const focus=i=>{const btn=groups[i];$('.ringC span').textContent=btn.querySelector('.sym').textContent;$('.ringC b').textContent=btn.querySelector('strong').textContent;arcs.forEach((n,j)=>n.style.opacity=j===i?'1':'.55')};
 [...groups,...arcs].forEach((el,i)=>{el.onpointerenter=el.onfocus=()=>focus(i%groups.length);el.onpointerleave=el.onblur=()=>{focus(0);arcs.forEach(n=>n.style.opacity='1')}})
}



function clearFilters(){hfrom=hto='';filter='all';pageNo=0;historySort='date';historyDesc=true}
function exportDialog(){
 modal('导出 '+asset+' 数据',`<div class="copy"><p>${dateCN(current.date)} · 原表 ${current.col} 列 · 单位为 ${asset}</p></div>`+
 option('excelDay','table','当日持仓与明细','Excel · 千分位显示，保留原始数值')+
 option('excelAll','layers','完整历史与逐只明细','Excel · '+digits(S().all.length)+' 条持仓记录，包含全部基金')+
 (page!==0?option('excelFilter','download','导出筛选结果','Excel · 沿用当前日期及增减持筛选'):'')+
 option('png','image','保存当日持仓图','PNG · 总持仓、净变化与各只基金明细')+
 option('csvDay','table','当日基金明细','CSV · 含所有历史产品，未披露值留空')+
 option('csvAll','hist','每日汇总','CSV · ' +digits(S().all.length)+' 条'+(S().loose.length?'，含未标日期的记录':''))+
 option('csvFunds','layers','全部基金历史','CSV · 按日期和基金分行'+(S().loose.length?'，含未标日期的记录':'')))
}
function save(blob,name,key=asset){
 if(!blob){toast('未能生成导出文件。');return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Phyrex_'+key+'_'+name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const fileTag=()=> (current.date||'未标日期')+'_'+current.col;
function csv(name,rows){
 const quote=v=>v==null?'':typeof v==='number'?String(v):'"'+(/^\s*[=+\-@]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"';
 save(new Blob(['\uFEFF',rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),name+'.csv')
}
function exportCSV(type){
 close();
 const data=S();
 const one=type==='csvFilter'&&page===2;
 const rows=type==='csvDay'?[current]:type==='csvFilter'?historyItems(one):data.all;
 if(!rows.length){toast('当前没有可导出的记录。');return}
 if(type==='csvFunds'||type==='csvDay'||one){
  return csv(type==='csvDay'?fileTag()+'_明细':one?'基金'+(fundId+1)+'_筛选记录':'所有基金历史',readRows('detail',rows,one).rows)
 }
 csv(type==='csvFilter'?'筛选结果':'每日汇总',readRows('summary',rows).rows)
}
function poster(){
 close();const r=current,list=r.funds.slice().sort((a,b)=>(b.hold??-1)-(a.hold??-1)),canvas=document.createElement('canvas'),start=318,H=start+list.length*52+110+r.reasons.length*30;
 canvas.width=2160;canvas.height=H*2;const c=canvas.getContext('2d');c.scale(2,2);
 const ink='#19213b',muted='#69748c',color=n=>n>0?'#008768':n<0?'#db3750':ink;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const txt=(s,x,y,size,col=ink,weight=500,align='left',cap=990)=>{c.fillStyle=col;c.font=weight+' '+size+'px Arial,"PingFang SC","Microsoft YaHei",sans-serif';c.textAlign=align;c.fillText(s,x,y,cap)};
 rect(0,0,1080,H,'#fff');rect(0,0,1080,9,PURPLE);
 txt('Phyrex',48,73,40,PURPLE,750);txt(asset+' 现货 ETF 日报',217,73,36,ink,700);txt(dateCN(r.date)+'  ·  纽约时间',1032,71,23,muted,500,'right');
 rect(42,106,996,118,'#f5f5fd');
 [['总持仓',r.total],['当日净变化',r.delta],['近 7 个交易日',r.seven]].forEach(([t,v],i)=>{let x=70+333*i;txt(t+' ('+asset+')',x,148,21,muted);txt(i?delta(v):num(v),x,196,37,i?color(v):ink,700,'left',290)});
 const pos=[52,420,677,885,1025];
 const row=(a,y,head=false,v=null)=>a.forEach((s,j)=>txt(s,pos[j],y,head?20:22,head?muted:j===3?color(v):ink,j===0||j===3?650:500,j?'right':'left',[273,92,242,182,118][j]));
 row(['基金 / 代码','地区','持仓量','净变化','占比'],280,true);
 list.forEach((f,i)=>{if(i%2===0)rect(42,start+i*52-20,996,52,'#f8f9fc');row([f.code.split('/')[0]+'  '+short(f),f.region,num(f.hold),delta(f.chg),pct(f.share)],start+i*52+14,false,f.chg)});
 let y=start+list.length*52+26;
 c.save();c.globalAlpha=.038;txt('@PhyrexNi',540,start+list.length*26+40,144,'#302765',700,'center',870);c.restore();
 r.reasons.forEach(n=>{txt(n,52,y,18,'#a36013');y+=30});
 txt('原表 '+r.col+' 列  ·  数量单位为 '+asset+'  ·  空白以「—」表示',52,y+34,19,muted);txt('@PhyrexNi',1026,y+34,24,PURPLE,650,'right');
 const name=fileTag()+'_日报.png',key=asset;
 canvas.toBlob(b=>save(b,name,key),'image/png')
}


function changePage(n){pageNo=n;render();$('#historybox')?.scrollIntoView({block:'start'})}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||el.disabled)return;
 const action=el.dataset.do,v=el.dataset.v,i=+v;
 switch(action){
  default:panelEvents(action,v,i);break;
  case 'home':e.preventDefault();moveTo(latest(),0,true);break;
  case 'page':if(i===4&&page!==4){
   if(!duo||duoData?.last?.date!==current.date&&duo.to!==current.date){
     const cfg=new URLSearchParams();if(duo)cfg.set('scope',duo.scope);
     duoRead(cfg)
   }
   current=lastOn(duo.to)||current
  }
  if(i===3&&page!==3&&!(labCfg?.custom&&labCfg.asset===asset)){labCfg=labDefaults();labCfg.ids=page===2?[fundId]:[];labResetTable()}clearFilters();moveTo(current,i,true);break;
  case 'font':sizePicker();break;
  case 'interval':analyseRange();break;
  case 'share':shareRecord();break;
  case 'excelDay':excelBook('day');break;
  case 'excelAll':excelBook('all');break;
  case 'excelFilter':excelBook('filter');break;
  case 'help':if(page===4)duoAbout();else help();break;
  case 'export':if(page===4)duoExcel();else if(page===3)labExcel();else exportDialog();break;
  case 'png':poster();break;
  case 'csvDay':case 'csvAll':case 'csvFilter':case 'csvFunds':exportCSV(action);break;
  case 'close':close();pending=null;break;
  case 'asset':changeAsset(v);break;
  case 'cal':calView(true);break;
  case 'prev':case 'next':jumps(current.index+(action==='prev'?-1:1));break;
  case 'first':case 'latest':pickDate(action==='first'?series()[0]:latest());break;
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

  case 'resetFilters':clearFilters();render();break;
  case 'checks':clearFilters();filter='checks';moveTo(current,1,true);break;
  case 'loose':asset='BTC';moveTo(S().loose[i],0,true);break;
  case 'duplicate':asset='BTC';moveTo(dateSet('2025-04-02')[0],0,true);chooseDate('2025-04-02');break;

 }
});
document.addEventListener('change',e=>{
 const el=e.target,v=el.value;
 switch(el.id){
  case 'decimals':panelEvents('decimals',v,+v);break;

  case 'yy':case 'mm':month=$('#yy').value+'-'+$('#mm').value.padStart(2,'0');month=[S().start.slice(0,7),month,S().end.slice(0,7)].sort()[1];calView();break;
  case 'exact':chooseDate(v);break;
  case 'region':region=v;render();break;
  case 'picker':fundId=+v;clearFilters();render();break;
  case 'filter':filter=v;pageNo=0;render();break;
  case 'hfrom':case 'hto':if(v&&!el.validity.valid){el.reportValidity();break}if(el.id==='hfrom')hfrom=v;else hto=v;pageNo=0;render();break;
  case 'pSelect':changePage(+v);break
 }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){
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
 table:['基金持仓明细','table',6],compare:['基金对比','daily',4],pair:['双币速览','dual',3],flows:['持仓变化','bars',3],regions:['地区与机构','world',3]
};
const METRICS={
 total:['总持仓量','wallet',PURPLE,'#f0edff','按原表汇总'],delta:['当日净变化','daily','#3882ed','#eaf2ff','相对前次'],
 seven:['近 7 个交易日','bars','#089a82','#e2f8f2','累计变化'],month:['本月以来','calendar','#df8010','#fff1db','月内变化'],
 week:['本周净变化','calendar','#3578d9','#eaf2ff','周一起累计'],year:['今年以来','chart','#8660e4','#f1ebff','年内变化'],
 since:['上市以来','hist','#03927d','#dcf9f3','相对初始日'],pos:['当日增持合计','up','#079970','#e5faf3','增持基金'],
 neg:['当日减持合计','down','#d54862','#fff0f2','减持基金'],share3:['前三大持仓占比','pie','#6755da','#eeeaff','按当日持仓']
};
const FIELDS={hold:'持仓量',chg:'当日净变化',share:'持仓占比',seven:'近 7 条净变化',mtd:'月内净变化',region:'地区',mini:'近 20 条走势'};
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
 const items=okKeys(v.items.map(x=>x.key),WIDGETS).map(key=>{const w=v.items.find(x=>x.key===key).w;return {key,w:[2,3,4,6].includes(w)?w:WIDGETS[key][2]}});
 const metrics=okKeys(v.metrics,METRICS).slice(0,8),fields=okKeys(v.fields,FIELDS);
 if(!items.length&&!metrics.length)throw Error();
 const valid=(ids,a)=>Array.isArray(ids)?[...new Set(ids.filter(x=>Number.isInteger(x)&&db[a].funds[x]))]:[];
 const out={...base,items,metrics,fields:fields.length?fields:base.fields,name:v.name.trim().slice(0,20),compact:v.compact===true};
 if([0,1,3,6,12].includes(v.period))out.period=v.period;
 if([2,4,6].includes(v.dp))out.dp=v.dp;
 if([1,7,30].includes(v.rank))out.rank=v.rank;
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
function persistPanels(){try{localStorage.setItem(layoutsKey,JSON.stringify(panels));return true}catch{toast('无法保存到浏览器，请导出布局文件。');return false}}
function selectLayout(i,txt=''){
 if(!panels.views[i])return;
 panels.active=i;period=panelPref().period;sort='hold';desc=true;include=false;region=query='';draft=null;
 close();render();if(persistPanels()&&txt)toast(txt);
 const active=$('.layoutTabs .selectedView'),rail=$('.layoutTabs');if(active&&rail)rail.scrollLeft=Math.max(0,active.offsetLeft-rail.offsetLeft-16);
}
function panelBar(){
 return `<div class="layoutBar"><div class="layoutTabs" aria-label="面板方案">${panels.views.map((p,j)=>`<button data-do="view" data-v="${j}" class="${j===panels.active?'selectedView':''}" aria-pressed="${j===panels.active}" title="${esc(p.name)}">${ico(['home','calendar','daily'][p.type],16)}<span>${esc(p.name)}</span></button>`).join('')}${square('newView','plus','新建面板')}</div>
 <div class="row viewTools">${button('interval','区间统计','calendar','plain quickRange')}${opt('decimals',[[2,'2 位小数'],[4,'4 位小数'],[6,'6 位小数']],panelPref().dp,'持仓及变化小数位')}${button('editView','自定义面板','settings','editView')}</div></div>`
}
function hintText(t){return `<span class="muted hintText">${esc(t)}</span>`}
function cardMetric(r,k){
 if(k==='share3'){const a=r.funds.filter(f=>f.hold>0).sort((x,y)=>y.hold-x.hold);return a.length?sumProp(a.slice(0,3),'share'):null}
 if(k==='pos'||k==='neg'){const x=r.funds.filter(f=>f.chg!=null);return x.length?(sumProp(x.filter(f=>k==='pos'?f.chg>0:f.chg<0),'chg')??0):null}
 return r[k]
}
function customStats(){
 const r=current,p=panelPref(),list=p.metrics,ncols=list.length<=4?list.length:list.length===6?3:4;
 if(!list.length)return '';
 return `<section class="stats customStats" style="--count:${ncols}">${list.map((k,j)=>{
  const [label,,,,note]=METRICS[k],n=cardMetric(r,k),signed=!['total','share3'].includes(k),ratio0=r[k+'Pct'];
  const text=k==='share3'?pct(n):signed?delta(n):num(n);
  const title=k==='month'&&r.date?Number(r.date.slice(5,7))+' 月以来':label;
  const sub=k==='total'?(r.regions.length>2?r.regions.length+' 个地区':esc(r.regions.join('、')))+'<span class="statCount"> · '+r.full.filter(f=>f.hold!=null).length+' 只</span>':
    k==='pos'||k==='neg'?distribution(r)[k==='pos'?0:1]+' 只'+(k==='pos'?'增持':'减持'):note;
  return `<div class="stat stat-${k}"><div class="label" title="${k==='month'?'与上月最后一条记录的持仓之差，首次记录所在月以初始持仓为基数':note}">${title}</div><div class="number ${signed?cl(n):''}" style="--digits:${text.length}" title="${n==null?'未披露':digits(n)+(k==='share3'?'%':' '+asset)}"><b>${text}</b>${k==='share3'?'':`<span class="unit">${asset}</span>`}</div><div class="statfoot">${ratio0!=null?`<span class="chip ${cl(ratio0)}">${pct(ratio0,true)}</span>`:''}<span class="${ratio0!=null?'desk':''}">${sub}</span></div></div>`
 }).join('')}</section>`
}
function fullChanges(r,id,n){
 if(!r.date||r.index+1<n)return null;
 const tail=series().slice(r.index-n+1,r.index+1).map(x=>x.full[id].chg);
 return tail.every(x=>x!=null)?sum(tail):null
}
function dailyRank(){
 const r=current,n=panelPref().rank;
 const arr=r.full.map(f=>({...f,net:n===1?f.chg:fullChanges(r,f.id,n)})).filter(f=>f.net!=null&&f.net!==0).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net));
 const max=Math.abs(arr[0]?.net||1),list=arr.slice(0,7),mask=n>1?'最近 '+n+' 条日变均有值的基金':'日变非零的基金';
 return `<div class="between panelHead"><h2>增减持排行</h2><div class="switch rankSwitch">${[[1,'当日'],[7,'7 日'],[30,'30 日']].map(([v,t])=>tab('rankN',v,t,n===v)).join('')}</div></div>
 <div class="rankMeta">按净变化绝对值排序 · ${asset}</div><div class="rankRows">${list.map(f=>`<button class="rankLine" data-do="fund" data-v="${f.id}" title="${esc(f.name)} · ${digits(f.net,0,20,true)} ${asset}"><span class="row rankName">${logo(f)}${rankGlyph(f)}</span><span class="rBar"><i class="${cl(f.net)}" style="width:${Math.max(1,Math.abs(f.net)/max*100)}%"></i></span><strong class="${cl(f.net)}">${delta(f.net)}</strong></button>`).join('')||'<div class="fallback">暂无完整的非零变化记录</div>'}</div>
 <div class="rankFoot between"><span>${n>1?'连续 '+n+' 条有数据':'非零变化'} · ${arr.length} 只</span><button class="linky" data-do="allRanks" title="${mask}">查看全部 ${ico('right',14)}</button></div>`
}
function rankDialog(){
 const n=panelPref().rank,rows=current.full.map(f=>({...f,net:n===1?f.chg:fullChanges(current,f.id,n)})).filter(f=>f.net!=null).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net));
 modal('基金净变化排行',`<p class="explain">${dateCN(current.date)} · ${n===1?'当日':'最近 '+n+' 条完整变化合计'} · ${asset}</p>${rows.map(f=>`<button class="watchLine" data-do="fund" data-v="${f.id}">${nameCell(f)}${sign(f.net)}</button>`).join('')||'<div class="fallback">该区间没有完整日变记录。</div>'}`)
}
function watchWidget(){
 const arr=panelPref().watch[asset].map(i=>current.full[i]).filter(Boolean);
 return `<div class="between panelHead"><h2>自选基金</h2>${button('watchEdit','管理','settings','micro plain')}</div>
 <div class="watchLegend"><span>基金</span><span>持仓量 (${asset})</span><span>当日变化</span></div><div class="watchRows">${arr.map(f=>`<button data-do="fund" data-v="${f.id}" class="watchRow"><span class="watchFund">${logo(f)}<span><b>${esc(f.code.split('/')[0])}</b><small>${esc(short(f))}</small></span></span><span>${num(f.hold)}</span>${sign(f.chg)}</button>`).join('')}</div>
 <div class="watchSum between"><span>所选基金净变化</span>${arr.some(f=>f.chg==null)?hintText('日变不全'):sign(sumProp(arr,'chg'))}</div>`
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
  return `<button data-do="pairAsset" data-v="${a}" ${!d&&!rows.length?'disabled':''} class="pairRow"><span class="pairAsset">${coin(a)}${a}${ico('right',15)}</span>${d?`<span class="between"><small>总持仓</small><b>${num(d.total)}</b></span><span class="between"><small>当日变化</small>${sign(d.delta)}</span><span class="between"><small>近 7 条</small>${sign(d.seven)}</span>`:hintText(rows.length?'有两份记录，点击选择':'当日无对应记录')}</button>`
 }).join('')}</div>`
}
function extraPanel(key){
 const h=lower().split('<section class="panel">')[key==='flows'?1:2].split('</section>')[0];return h
}
function widgetBody(key){
 return ({trend:()=>chartBox('持仓走势'),rank:dailyRank,shares:breakdown,calendar:monthWidget,watch:watchWidget,table:fundTable,compare:compareWidget,pair:pairWidget,flows:()=>extraPanel('flows'),regions:()=>extraPanel('regions')})[key]()
}
function overview(){
 const p=panelPref();return panelBar()+msg()+customStats()+`<div class="workGrid ${p.compact?'tight':''}">${p.items.map(({key,w})=>{
  let s=widgetBody(key);
  if(!['shares','table','trend'].includes(key))s=`<section class="panel">${s}</section>`;
  return `<div class="workTile tile-${key}" style="--span:${w}" data-widget="${key}">${s}</div>`
 }).join('')}</div>`
}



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
 const drawing=types[k]?`<svg viewBox="0 0 100 32" preserveAspectRatio="none">${types[k]}</svg>`:k==='calendar'?'<span class="calThumb">'+'<i></i>'.repeat(21)+'</span>':k==='shares'?'<span class="ringThumb"></span>':`<span class="linesThumb ${k}">${[94,76,58].map(w=>`<i style="width:${w}%"></i>`).join('')}</span>`;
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
 <p class="editorHint">${met?'指标随日期、币种同步更新，最多可选 8 个。月内变化按持仓差计算，周内变化累计当周日变。':'基金名称固定在首列。近 7 条指最近 7 条原表日变，月内净变化从当月首条日变累计，缺值显示「—」。'}</p>
 </div></div>`
}
function editorPrefs(){
 const p=draft;
 return `<div class="prefsPane">
 <h3>显示设置</h3>
 <div class="detailRow"><span>图表默认区间</span>${opt('prefPeriod',[[1,'1 个月'],[3,'3 个月'],[6,'6 个月'],[12,'1 年'],[0,'全部']],p.period,'图表默认区间')}</div>
 <div class="detailRow"><span>持仓及变化小数位</span>${opt('prefDigits',[[2,'2 位'],[4,'4 位'],[6,'6 位']],p.dp,'面板小数位')}</div>
 <label class="detailRow"><span>紧凑排列</span><input type="checkbox" id="prefCompact" ${p.compact?'checked':''}></label>
 <h3>布局备份</h3>
 <p class="editorHint">面板保存在当前浏览器。导出所有已保存的布局及自选基金设置，可在其他设备导入，不包含历史数据。</p>
 <div class="row">${pc('backup','导出布局','download','','','btn micro')}${pc('loadViews','导入布局','upload','','','btn micro')}<input id="layoutFile" type="file" accept=".json" hidden></div>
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
 }catch{designerError('请选择本站导出的布局 JSON 文件。')}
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
 case 'backup':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(panels,null,2)],{type:'application/json'}));a.download='Phyrex_ETF_Layouts.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);break}
 case 'loadViews':$('#layoutFile').value='';$('#layoutFile').click();break;
 case 'applyBackup':if(settingsRestore){const start=panels.views.length;for(const p of settingsRestore.views){p.name=uniqueName(p.name);panels.views.push(p)}selectLayout(start+settingsRestore.active,'布局导入成功');settingsRestore=null}break
 }
});


function periodTabs(){
 return `<div class="periods">${[[1,'1个月'],[3,'3个月'],[6,'6个月'],[12,'1年'],[0,'全部']].map(([k,t])=>tab('period',k,t,period===k)).join('')}</div>`
}
function chartBox(title){
 const p=panelPref();
 return `<section class="panel chartbox"><div class="between panelHead"><div class="graph-title"><h2>${title}</h2></div>${periodTabs()}</div>
 <div class="row legend"><span class="key"><i class="dash"></i>${page===2?'基金持仓':'总持仓'} (${asset})</span><span class="key"><i style="background:${POS}"></i>净增持</span><span class="key"><i style="background:${NEG}"></i>净减持</span>
 <div class="maSet">${[7,20].map(n=>`<button type="button" data-do="ma" data-v="${n}" aria-pressed="${p.ma.includes(n)}" title="最近 ${n} 条完整持仓均值" style="--line:${n===7?'#b08245':'#528e8b'}"><span></span>MA${n}</button>`).join('')}</div></div>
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
  if(k==='share')return `<td><div class="sharebar"><i style="width:${Math.max(0,f.share||0)}%"></i></div><span class="sharetext">${pct(f.share)}</span></td>`;
  return `<td class="${k==='hold'?'':cl(f[k])}" title="${f[k]==null?'未披露或数据不足':digits(f[k],0,20,k!=='hold')}">${k==='hold'?num(f[k]):delta(f[k])}</td>`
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
   const v=rows.map(r=>page===2?r.full[fundId].hold:asset==='BTC'&&!r.regions.includes('美国')?null:r.total);
   if(v.every(n=>n!=null))d.ma[k]=sum(v)/k
  }
 }
}
function maLines(data,x,y){
 return panelPref().ma.map(k=>{
  let path='',connect=false;
  data.forEach((d,i)=>{let v=d.ma[k];if(v==null)connect=false;else{path+=(connect?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2);connect=true}});
  return path?`<path d="${path}" stroke="${k===7?'#b08245':'#528e8b'}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".88"/>`:''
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
 case 'ma':{let p=panelPref();p.ma=p.ma.includes(i)?p.ma.filter(x=>x!==i):p.ma.concat(i);persistPanels();render();break}
 case 'pairAsset':{
  if(v===asset){moveTo(current,0,true);break}
  const d=current.date;changeAsset(v);if(dateSet(d).length>1)chooseDate(d);window.scrollTo(0,0);break}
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
  return '<span>'+esc(label)+' <strong class="'+cl(r.delta)+'">'+pmExact(r.delta??r.total)+'</strong></span>';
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
  '<div class="pmSum"><div><span>日变合计'+(last?' · 截至 '+nice(last):'')+'</span><div><strong class="'+cl(net)+'" title="'+pmExact(net)+'">'+delta(net)+'</strong> '+asset+'</div></div>'+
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
  <span class="cmpDay"><span>日变</span> ${sign(day.chg)}</span></button>`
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
    el.querySelector('.cmpDay').innerHTML='<span>日变</span> '+sign(rec.full[s.fund.id].chg)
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
 // Neumaier summation also handles large offsets with small signed adjustments.
 function total(xs){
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
 const daily=(custom??rows).filter(r=>r.date&&(!from||r.date>=from)&&(!to||r.date<=to)).map(r=>({
  date:r.date,col:custom!==null?null:r.col??null,
  h:custom!==null?safe(r.h):ids.length?joined(r,'hold'):safe(r.total),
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
  first,last,diff:held.length>1?last-first:null,valid,count:daily.length,max,min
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
   const next=cumulative+v;
   correction+=Math.abs(cumulative)>=Math.abs(v)?cumulative-next+v:v-next+cumulative;
   cumulative=next
  }
  if(i>0&&g.key!==grouped[i-1].key+1)complete=0;
  complete=values.length===block.length?complete+1:0;
  const p={from:block[0].date,date:tail.date,col:block.length===1?tail.col:null,h,hDate,hValid,v,y:v,count:block.length,valid:values.length};
  points.push(p);
  if(metric==='hold')p.y=h;
  else if(metric==='cumulative')p.y=v===null?null:cumulative+correction;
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
  const dl=$('#actions [data-do="export"]');
  if(dl){dl.title='导出分析结果';dl.setAttribute('aria-label','导出分析结果');dl.innerHTML=ico('download',17)+'<span>导出<span class="actsMobile">分析</span></span>'}
 }
}
function viewMount(){
 renderToolbar();if(page===4){labOutput=null;duoMount();return}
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
function labClean(o){
 const x=labDefaults();
 if(!o||o.asset!==asset)return x;
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>=S().start&&d<=S().end&&Number.isFinite(+dt(d))&&iso(dt(d))===d;
 if(date(o.from)&&date(o.to)&&o.from<=o.to){x.from=o.from;x.to=o.to}
 for(const [key,list] of Object.entries({metric:labMetrics,period:labGrains,kind:labShapes}))if(typeof o[key]==='string'&&Object.hasOwn(list,o[key]))x[key]=o[key];
 x.ids=[...new Set((Array.isArray(o.ids)?o.ids:[]).filter(i=>Number.isInteger(i)&&!!S().funds[i]))];
 if(Number.isInteger(+o.window)&&+o.window>=2&&+o.window<=365)x.window=+o.window;
 return x
}
function labLinkParams(h){
 if(page!==3||!labCfg||labCfg.custom)return;
 for(const k of ['from','to','metric','period','kind','window'])h.set(k,labCfg[k]);
 if(labCfg.ids.length)h.set('funds',labCfg.ids.join(','))
}
function labFromParams(h){
 const o=Object.fromEntries(h);o.ids=(h.get('funds')||'').split(',').filter(v=>/^\d{1,3}$/.test(v)).map(Number);
 labCfg=labClean({...o,asset})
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
function labSettings(){
 const c=labCfg,[start,end]=labLimits(),hasHold=!c.custom||labPersonal.rows.some(r=>r.h!=null),hasNet=!c.custom||labPersonal.rows.some(r=>r.v!=null);
 const items=Object.entries(labMetrics).filter(([k])=>k==='hold'?hasHold:hasNet).map(([k,v])=>[k,c.custom?v.replace('净变化','数值'):v]);
 const picks=c.ids.map(i=>labBtn('omit',esc(labCode(i))+ico('cross',12),'','tag',`data-arg="${i}" aria-label="移除 ${esc(labCode(i))}"`)).join('');
 const dtField=(id,name)=>`<label class="labDate"><span>${name}</span><input class="field" aria-label="${name}" type="date" id="lab-${id}" value="${c[id]}" min="${start}" max="${end}"></label>`;
 return `<button data-lab="filter" class="labMobileFilter" aria-expanded="${labExpand}"><span>${ico('sliders',17)} 分析条件</span><b>${labExpand?'收起':labGrains[c.period]+' · '+labLabel()} ${ico(labExpand?'up':'down',15)}</b></button><div class="between labSettingsTitle"><h2>${ico('sliders',17)} 分析条件</h2>${labBtn('reset','重置','','linky')}</div>
 <div class="labGroup"><div class="between labSourceLabel"><label>数据来源</label>${labBtn('reset','重置','','linky')}</div>${c.custom?`<div class="customStamp"><b>${esc(labPersonal.name)}</b><small>${digits(labPersonal.rows.length)} 条记录 · ${esc(labPersonal.unit)}</small><small>${ico('lock',13)} 本页临时数据</small></div>${labBtn('erase','清除导入数据','remove','linky erase')}`:`${labBtn('funds',(c.ids.length?'已选 '+c.ids.length+' 只基金':asset+' 全部基金')+ico('down',16),'','field labChoose')}${c.ids.length?`<div class="labTags">${picks}</div>`:`<small>可同时选择多只基金，合并统计。</small>`}`}</div>
 <div class="labGroup"><label>统计区间</label><div class="labPresets">${[[1,'1个月'],[3,'3个月'],[12,'1年'],[0,'全部']].map(([n,t])=>labBtn('span',t,'',c.from===(n?[start,until(c.to,n)].sort().at(-1):start)&&(n||c.to===end)?'isOn':'',`data-arg="${n}"`)).join('')}</div>
 ${dtField('from','开始日期')}${dtField('to','结束日期')}<span class="labError" role="alert" id="labDateError"></span></div>
 <div class="labGroup"><label for="labMetric">分析指标</label>${opt('labMetric',items,c.metric,'分析指标')}
 ${['sum','avg'].includes(c.metric)?`<label for="labWindow">滚动窗口 · ${c.period==='day'?'条记录':labGrains[c.period]}</label><input id="labWindow" class="field" type="number" min="2" max="365" step="1" value="${c.window}">`:''}
 <label>汇总周期</label>${labTabs('period',labGrains,c.period)}</div>
 <div class="labGroup labBottom">${c.custom?'':labBtn('save','保存当前方案','save','btn soft')}${labBtn('excel','导出分析结果','download','btn primary')}${labBtn('filter','查看统计结果','arrow','btn primary labSee')}</div>`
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
  labChosen=i;labPaging=Math.max(0,Math.floor(labSorted().findIndex(r=>r.i===i)/12));labTable();const el=$('#labTable');
  el.scrollIntoView({block:'nearest',behavior:'smooth'})
 }})
}
function labReport(){
 const c=labCfg;labOutput=labRun(series(),{...c,custom:c.custom?labPersonal.rows:null});
 const {stats:s,points,daily}=labOutput;
 const amount=c.custom?'数值':'净变化',held=daily.filter(d=>d.h!=null),onlyH=!s.valid&&held.length,onlyV=!held.length,unit=esc(labUnit());
 const format=(t,n,sub,signed=true)=>`<div class="labKpi"><span>${t}</span><strong>${labV(n,signed)}</strong><small>${sub}</small></div>`;
 const showH=c.metric==='hold'||onlyH;
 const cards=showH?[format('首笔持仓',s.first,held[0]?.date||'未披露',false),format('末笔持仓',s.last,held.at(-1)?.date||'未披露',false),format('首末持仓差',s.diff,'仅比较有值记录'),format('平均持仓',held.length?sumProp(held,'h')/held.length:null,digits(held.length)+' 条持仓',false)]:
 [format('区间'+amount+'合计',s.net,digits(s.valid)+' 条有效记录'),format('平均值',s.mean,'中位数 '+labValue(s.median)),format('单条最大值',s.max?.v,s.max?.date||'未披露'),format('单条最小值',s.min?.v,s.min?.date||'未披露')];
 const tallies=[['正值',s.up,'#0ca786'],['负值',s.down,'#ed5675'],['持平',s.flat,'#98a4bc']];
 const group=c.period==='day'?'按记录统计，同日多条分别计算。':'周一为每周起点。周、月取期内末笔有效持仓，合计只统计有值记录。';
 let notes=[group];
 if(c.ids.length>1&&!c.custom)notes.push('组合按列求和，所选基金的该项数据全部披露才计算。');
 if(!c.custom&&c.ids.length===0&&new Set(series().filter(r=>r.date>=c.from&&r.date<=c.to).map(r=>r.regions.join(','))).size>1)notes.push('期间披露地区有变化，首末持仓差可能与日变之和不同。');
 if(['avg','sum'].includes(c.metric))notes.push('只计算数据完整的 '+c.window+' 个连续周期。');
 if(c.metric==='cumulative')notes.push('累计从区间起点开始，空值保留断点。');
 if(!points.some(p=>p.y!=null)&&['avg','sum'].includes(c.metric))notes.unshift('本区间没有完整窗口，试试减少窗口期数或扩大日期范围。');
 if(c.custom)notes.push('导入内容仅在本页内使用，刷新后自动清除。');
 const hint=showH?digits(held.length)+' / '+digits(s.count)+' 条有效持仓':digits(s.valid)+' / '+digits(s.count)+' 条有效'+amount;
 $('#labReport').innerHTML=`<section class="panel labCanvas"><div class="between labCap"><div><div class="labOverline">${c.custom?'我的数据':asset+' 现货 ETF'} <i></i> ${hint}</div><h2>${esc(labName())}</h2></div><div class="row">${opt('labDP',[[2,'2 位小数'],[4,'4 位小数'],[6,'6 位小数']],panelPref().dp,'分析小数位')}${labTabs('kind',labShapes,c.kind,true)}</div></div>
 <div class="labKpis">${cards.join('')}</div>
 <div class="between labLegend"><b><i></i>${labLabel()} <small>· ${unit}</small></b><span>${c.from} 至 ${c.to}</span></div><div id="labGraph"></div>
 <div class="labHint">${ico('info',15)}<span>${notes.join('')}</span></div></section>
 <div class="labSummary">
 ${onlyH?'':`<div class="panel labRatio"><h3>数值分布 <small>按原始记录</small></h3><div class="labRatioBar">${tallies.map(([t,n,k])=>`<i style="width:${s.valid?100*n/s.valid:0}%;background:${k}"></i>`).join('')}</div><div class="between">${tallies.map(([t,n,k])=>`<span><i style="background:${k}"></i>${t} <b>${digits(n)}</b></span>`).join('')}</div></div>`}
 <div class="panel labFacts"><h3>区间汇总 <small>${unit}</small></h3><div>${(onlyH?[['首笔持仓',s.first,false],['末笔持仓',s.last,false]]:[['正值合计',s.positive,true],['负值合计',s.negative,true]]).concat(onlyV?[]:[['首末持仓差',s.diff,true]]).map(([t,n,sg])=>`<div><small>${t}</small><strong>${labV(n,sg)}</strong></div>`).join('')}</div></div></div>`;
 labTable();labDraw();fitValues();
 for(const el of $$('[data-lab="excel"]'))el.disabled=!points.length
}
function labSorted(){
 return labOutput.points.map((p,i)=>({...p,i})).sort((a,b)=>sortBy(a,b,labOrder,labDesc)||((labDesc?-1:1)*(a.i-b.i)))
}
function labTable(){
 const all=labSorted(),list=all.slice(labPaging*12,labPaging*12+12),count=Math.max(1,Math.ceil(all.length/12)),c=labCfg;
 const th=(key,label)=>`<th>${labBtn('sort',label+ico(key===labOrder?(labDesc?'down':'up'):'sort',13),'',key===labOrder?'on':'',`data-arg="${key}"`)}</th>`;
 $('#labTable').innerHTML=`<div class="between labDetails"><h2>统计明细 <small>${digits(all.length)} 期</small></h2>${labBtn('excel','导出 Excel','download','btn micro')}</div><div class="scroller"><table><thead><tr>${th('date','统计日期')}${th('h','期末持仓')}${th('v',c.custom?'数值':'净变化')}${c.metric==='net'||c.metric==='hold'?'':th('y',labLabel())}<th>有效记录 / 总数</th></tr></thead><tbody>${list.map(r=>`<tr class="${labChosen===r.i?'labPicked':''}"><td>${r.from!==r.date?r.from+' 至 ':''}${r.date}${!c.custom&&dateSet(r.date).length>1&&r.col?' · '+esc(r.col):''}</td><td>${labV(r.h,false)}${r.hDate&&r.hDate!==r.date?' <small>（'+r.hDate+'）</small>':''}</td><td>${labV(r.v)}</td>${c.metric==='net'||c.metric==='hold'?'':`<td>${labV(r.y)}</td>`}<td>${digits(c.metric==='hold'?r.hValid:r.valid)} / ${digits(r.count)}</td></tr>`).join('')||'<tr><td class="fallback" colspan="5">这段时间没有记录，请调整日期。</td></tr>'}</tbody></table></div><div class="between labPageFoot"><small>有效记录按${c.metric==='hold'?'持仓':c.custom?'数值':'净变化'}非空统计</small><div class="row">${labBtn('prev','','left','square',`aria-label="上一页" ${labPaging?'':'disabled'}`)}${digits(labPaging+1)} / ${digits(count)}${labBtn('next','','right','square',`aria-label="下一页" ${labPaging+1<count?'':'disabled'}`)}</div></div>`
}


function labExcel(){
 const c=labCfg,{stats:s,daily,points}=labOutput;
 if(!points.length){toast('当前区间没有数据。');return}
 const held=daily.filter(r=>r.h!=null),unit=labUnit(),values=c.custom?'数值':'净变化';
 const sheets=[{name:'分析概览',rows:[['项目','统计值'],['数据来源',labName()],['单位',unit],['开始',c.from],['结束',c.to],['统计周期',labGrains[c.period]],['图表指标',labLabel()],[values+'有效记录',s.valid],['持仓有效记录',held.length],['平均持仓',held.length?sumProp(held,'h')/held.length:null],['总记录',s.count],[values+'合计',s.net],['正值合计',s.positive],['负值合计',s.negative],['正值记录',s.up],['负值记录',s.down],['持平记录',s.flat],[values+'平均值',s.mean],['中位数',s.median],['单条最大值',s.max?.v??null],['最大值日期',s.max?.date??null],['单条最小值',s.min?.v??null],['最小值日期',s.min?.date??null],['首笔持仓',s.first],['末笔持仓',s.last],['首末持仓差',s.diff]]},
 {name:'分期明细',integerCols:[6,7,8],rows:[['起始记录','末笔日期','单位','末笔有效持仓',values+'合计',labLabel()+'（图表）',values+'有效记录','记录数','持仓有效记录','持仓披露日'],...points.map(p=>[p.from,p.date,unit,p.h,p.v,p.y,p.valid,p.count,p.hValid,p.hDate])]},
 {name:'逐条数据',rows:[['日期','记录列','单位','持仓',values],...daily.map(p=>[p.date,p.col,unit,p.h,p.v])]}];
 if(!c.custom&&c.ids.length)sheets.push({name:'组合成分',rows:[['日期','原列','基金','单位','持仓','净变化'],...series().filter(x=>x.date>=c.from&&x.date<=c.to).flatMap(x=>c.ids.map(i=>[x.date,x.col,x.full[i].code,asset,x.full[i].hold,x.full[i].chg]))]});
 try{save(new Blob([makeETFBook(sheets,panelPref().dp)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'分析_'+c.from+'_'+c.to+'.xlsx',c.custom?'自定义':asset)}catch{toast('无法生成文件，请缩小日期范围。')}
}
function labRefresh(full=false){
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
 <div class="between labPasteHead">${labBtn('chooseFile','选择 CSV 或 TSV','upload','btn micro')}${labBtn('sample','填入当前基金数据','','linky')}</div>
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
 $('[data-lab="sample"]').onclick=()=>{
  const id=labCfg.ids[0]??fundId,rows=series().filter(r=>r.date<=(current.date||S().end)&&!r.dup&&(r.full[id].hold!=null||r.full[id].chg!=null)).slice(-30);
  if(!rows.length){err.textContent='该基金在当前日期之前暂无数据。';return}
  $('#labFileName').value=labCode(id)+' · 最近 '+rows.length+' 条';field.value=[['日期','持仓','净变化'],...rows.map(r=>[r.date,r.full[id].hold,r.full[id].chg])].map(row=>row.join('\t')).join('\n');err.textContent=''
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
function labOpenChart(){
 labPersonal=null;const opts=labDefaults();opts.from=openingDate();opts.ids=page===2?[fundId]:[];labCfg=opts;labResetTable();moveTo(current,3,true)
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
  case 'excel':labExcel();return;
  case 'funds':labFunds();return;
  case 'reset':if(c.custom){const [from,to]=labLimits(),h=labPersonal.rows.every(r=>r.v==null);labCfg={...labDefaults(),custom:true,from,to,metric:h?'hold':'net',kind:h?'area':'bar'}}else labCfg=labDefaults();break;
  case 'omit':c.ids=c.ids.filter(i=>i!==+arg);break;
  case 'period':case 'kind':c[k]=arg;break;
  case 'span':{const [from,to]=labLimits();if(!+arg)c.to=to;c.from=+arg?[from,until(c.to,+arg)].sort().at(-1):from;break}
  case 'sort':labDesc=arg===labOrder?!labDesc:true;labOrder=arg;labPaging=0;labTable();return;
  case 'prev':case 'next':labPaging+=k==='prev'?-1:1;labTable();$('#labTable').scrollIntoView({block:'nearest'});return;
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
   c.from=a.value;c.to=b.value;break}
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
const duoGroups={bothUp:'共同增持',bothDown:'共同减持',btcUp:'BTC 增 · ETH 减',ethUp:'BTC 减 · ETH 增',flat:'至少一方持平',missing:'未披露净变化'};
const duoPresets=[['7','7 日'],['30','30 日'],['90','90 日'],['ytd','今年'],['all','全部']];
const duoAssets=['BTC','ETH'];
let duo=null,duoData=null,duoSource=null,duoCache=new Map();
function duoSeries(scope){
 if(duoSource!==db){duoCache.clear();duoSource=db}
 if(duoCache.has(scope))return duoCache.get(scope);
 const raw=scope==='source',spec=duoScopes[scope];
 const sides=duoAssets.map((a,i)=>{
  const side=new Map();let prior=null;
  for(const [date,records] of db[a].lookup){
   const r=records.at(-1);
   const list=raw?[]:r.full.filter(f=>f.region==='美国'&&(scope==='us'||spec[i+1].includes(f.code)));
   const h=raw?r.total:sumProp(list,'hold');
   const d=raw?r.delta:h==null?null:sumProp(list,'chg');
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
function duoStart(key,to,first){
 const start=key==='all'?first:key==='ytd'?to.slice(0,4)+'-01-01':add(to,1-Number(key));
 return start<first?first:start
}
function duoRead(h=new URLSearchParams()){
 const scope=Object.hasOwn(duoScopes,h.get('scope'))?h.get('scope'):'us';
 const arr=duoSeries(scope),first=arr[0]?.date,end=arr.at(-1)?.date;
 const valid=x=>x&&/^\d{4}-\d\d-\d\d$/.test(x)&&x>=first&&x<=end&&Number.isFinite(+dt(x))&&iso(dt(x))===x;
 const to=valid(h.get('to'))?h.get('to'):valid(current.date)?current.date:current.date&&current.date<first?first:end;
 const preset=duoPresets.find(([id])=>h.get('span')===id)?.[0]||'30';
 const custom=valid(h.get('from'))&&h.get('from')<=to&&!h.has('span');
 duo={scope,from:custom?h.get('from'):duoStart(preset,to,first),to,preset:custom?'':preset,metric:h.get('metric')==='day'?'day':'range',
  group:Object.hasOwn(duoGroups,h.get('group'))?h.get('group'):'all',index:0,ascending:false}
}
function duoParams(){
 const c=duo,h=new URLSearchParams({page:4,scope:c.scope,from:c.from,to:c.to,metric:c.metric});
 if(c.preset)h.set('span',c.preset);
 if(c.group!=='all')h.set('group',c.group);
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
 if(duo.scope==='source'&&book.last.date>='2025-09-22')notes.push('BTC 自 2025-09-22 起仅含美国。');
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
  <div class="duoIntro"><h1>BTC 与 ETH 对比</h1>${opt('duo-scope',Object.entries(duoScopes).map(([id,a])=>[id,a[0]]),c.scope,'对比范围')}</div>
  <div class="duoRight"><div class="duoTabs" role="group" aria-label="对比时段">${duoPresets.map(([id,l])=>duoControl('span',id,l,c.preset===id)).join('')}</div>
  <div class="duoDates">${date('from','对比开始日期')}<span>至</span>${date('to','对比结束日期')}${duoControl('latest','', '最新',false,'btn',c.to===to?'disabled':'')}</div></div>
 </div><div id="duoError" role="alert"></div>`
}
function duoSummary(){
 const {base,last,summary,rows,gap}=duoData;
 const tags=['币种','期末持仓','当日净变化','当日变化率','区间持仓变化','区间变化率'];
 const line=a=>{
  const p=summary[a];
  return `<div class="duoAsset"><div class="duoToken">${coin(a)}<b>${a}</b></div>${[[p.h,'hold'],[p.d,'flow'],[p.rate,'pct'],[p.change,'flow'],[p.growth,'pct']].map(([v,k],i)=>`<div class="duoVal"><small>${tags[i+1]}</small>${duoAmount(v,k)}</div>`).join('')}</div>`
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
 const item=r=>`<tr><td>${duoControl('day',r.date,r.date,false,'duoDateLink',`aria-label="查看 ${r.date} 对比"`)}</td>${duoAssets.map(k=>`<td>${duoAmount(r[k].h)}</td><td>${duoAmount(r[k].d,'flow')}</td><td>${duoAmount(r[k].rate,'pct')}</td>`).join('')}<td>${duoGroups[r.group]}</td></tr>`;
 const prev=duoControl('step','-1',ico('left',16),false,'square','aria-label="对比上一页"'+(!c.index?' disabled':''));
 const next=duoControl('step','1',ico('right',16),false,'square','aria-label="对比下一页"'+(c.index===total-1?' disabled':''));
 return `<div class="duoCap duoTableHead"><div class="row"><h2>逐日明细</h2><span>${digits(n)} 天</span></div><div class="row">${sel}${duoControl('xls','',ico('download',16)+'导出 Excel',false,'btn micro','aria-label="导出对比明细"')}</div></div>
 <div class="scroller duoScroll" tabindex="0" role="region" aria-label="每日 BTC 和 ETH 持仓对比"><table>
 <thead><tr><th aria-sort="${c.ascending?'ascending':'descending'}">${duoControl('sort','','纽约日期'+ico(c.ascending?'up':'down',14))}</th>${duoAssets.map(a=>`<th>${a} 持仓</th><th>${a} 净变化</th><th>变化率</th>`).join('')}<th>方向</th></tr></thead>
 <tbody>${items.slice(c.index*limit,c.index*limit+limit).map(item).join('')||'<tr><td colspan="8">没有符合这一方向的记录，请更换筛选条件。</td></tr>'}</tbody></table></div>
 <div class="duoPager"><span>持仓及变化单位为各币种的枚数</span><div class="row">${prev}${digits(c.index+1)} / ${digits(total)}${next}</div></div>`
}
function duoPage(){
 if(!duo)duoRead();
 const c=duo;
 duoData=duoRun(c);
 const info=`<div class="duoInfo"><span>${duoDescription()}</span><div class="row">${opt('duo-dp',[[2,'2 位小数'],[4,'4 位小数'],[6,'6 位小数']],panelPref().dp,'持仓及净变化精度')}${duoControl('about','','统计口径'+ico('info',15))}</div></div>`;
 if(!duoData.rows.length)return `<div class="duo">${duoControls()}${info}<div class="panel duoEmpty"><h2>所选区间没有共同持仓记录</h2><p>请扩大日期范围，或选择其他机构。</p>${duoControl('span','all','查看全部日期',false,'btn')}</div></div>`;
 const note=duoHint();
 return `<div class="duo">${duoControls()}${info}${note?`<p class="duoNote">${note}</p>`:''}${duoSummary()}${duoFigures()}<section class="panel duoTable" id="duoTable">${duoTable()}</section></div>`
}
function duoAbout(){
 modal('BTC 与 ETH 对比口径',`<div class="copy duoCopy"><h3>${duoScopes[duo.scope][0]}</h3><p>${duoDescription()} 美国基金及机构按已披露的产品明细加总，原表汇总沿用各表合计。所有数量均为对应币种的枚数，未折算为美元。</p>
 <h3>共同日期与基准</h3><p>按纽约日期配对。快捷区间按自然日计算，包含结束日。仅保留双方均有持仓的日期，不填补缺失。无日期记录排除，同日多列取原表最后一列。2025-04-02 的 BTC 取 ACL 列。</p>
 <p>区间持仓变化为期末持仓减去区间开始前最后一个共同记录日的持仓。若没有更早的共同记录，则以区间第一条持仓为基准。区间变化率为该差值除以基准持仓，基准为零时留空。</p>
 <h3>每日净变化与方向</h3><p>每日净变化取表中披露值，与相邻持仓差可能有出入。每日净变化率为当日净变化除以该币种前一个记录日的持仓。未披露显示为「—」。</p>
 <p>同向比例为共同增持或共同减持的天数，除以双方净变化均有披露且均非零的天数。相关系数用两列每日净变化率计算，保留零值。有效配对少于 3 条或任一列无波动时不计算。</p></div>`)
}
function duoDay(date){
 const point=duoData.rows.find(r=>r.date===date);if(!point)return;
 const ix=duoData.rows.indexOf(point);
 modal(date+' · 逐日对比',`<div class="duoCopy"><p>${duoScopes[duo.scope][0]}　·　${duoGroups[point.group]}</p>
 <div class="duoBreak">${duoAssets.map((a,i)=>`<div><h3>${coin(a)} ${a}</h3>${[['持仓',point[a].h,'hold'],['当日净变化',point[a].d,'flow'],['当日变化率',point[a].rate,'pct'],['区间至当日',duoData.trend[ix][a.toLowerCase()],'pct']].map(([t,v,k])=>`<div class="between"><small>${t}</small><b>${duoAmount(v,k)}</b></div>`).join('')}${duoControl('original',a+'_'+date,'查看 '+a+' 原表汇总 '+ico('right',15))}</div>`).join('')}</div>
 <div class="between">${duoControl('day',duoData.rows[ix-1]?.date||'',ico('left',16)+'上一日',false,'btn micro',ix?'':'disabled')}${duoControl('day',duoData.rows[ix+1]?.date||'','下一日'+ico('right',16),false,'btn micro',ix===duoData.rows.length-1?'disabled':'')}</div></div>`)
}
function duoExcel(){
 const {rows,base,summary,counts,corr,sample,same,trend,gap,last}=duoData;
 if(!rows.length){toast('当前区间没有可导出的共同记录。');return}
 const c=duo,info=[['场景','项目','数值或说明'],['范围','统计范围',duoScopes[c.scope][0]],['说明','产品',duoDescription()],['日期','起始',c.from],['日期','结束',c.to],['日期','共同基准日',base.date],['日期','末次共同持仓',last.date],['币种','变化率差（BTC − ETH，百分点）',gap],['方向','同向比例 (%)',same],['统计','每日净变化率相关系数',corr],['统计','相关系数配对数',String(sample)],['单位','计量','持仓及净变化为各币种枚数，百分比以百分数数值列示。'],['算法','区间持仓变化','期末持仓减去基准持仓。每日净变化取披露值。'],['说明','日期配对','仅取共同日期，同日多列取末列。'+duoHint()]];
 const head=['纽约日期','BTC 持仓','BTC 净变化','ETH 持仓','ETH 净变化','BTC 日变 (%)','ETH 日变 (%)','BTC 区间 (%)','ETH 区间 (%)','区间差（百分点）','方向','BTC 原列','ETH 原列'];
 const daily=rows.map((r,i)=>[r.date,r.BTC.h,r.BTC.d,r.ETH.h,r.ETH.d,r.BTC.rate,r.ETH.rate,trend[i].btc,trend[i].eth,diff(trend[i].btc,trend[i].eth),duoGroups[r.group],r.BTC.col,r.ETH.col]);
 const sheets=[{name:'持仓对比',integerCols:[7,8],rows:[['币种','基准持仓','期末持仓','当日净变化','当日变化率 (%)','区间变化','区间变化率 (%)','增持天数','减持天数'],...duoAssets.map(a=>{const p=summary[a];return [a,base[a].h,p.h,p.d,p.rate,p.change,p.growth,p.pos,p.neg]})]},
 {name:'逐日对比',rows:[head,...daily]},
 {name:'方向分布',integerCols:[1],rows:[['方向','天数'],...Object.entries(duoGroups).map(([k,v])=>[v,counts[k]])]},
 {name:'范围与口径',rows:info}];
 if(c.group!=='all')sheets.splice(1,0,{name:'当前筛选',rows:[head,...daily.filter((v,i)=>rows[i].group===c.group)]});
 try{save(new Blob([makeETFBook(sheets,Math.max(4,panelPref().dp))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),duoScopes[c.scope][0]+'_'+c.from+'_'+c.to+'.xlsx','BTC_ETH')}
 catch{toast('无法生成对比文件，请缩小日期范围。')}
}
function duoMount(){
 const share=$('#actions [data-do="share"]'),dl=$('#actions [data-do="export"]');
 if(share){share.title='复制对比链接';share.setAttribute('aria-label',share.title);share.innerHTML=ico('copy',17)+'<span class="desk">分享</span>'}
 dl.title='导出对比结果';dl.setAttribute('aria-label',dl.title);dl.disabled=!duoData.rows.length;
 dl.innerHTML=ico('download',17)+'<span>导出<span class="actsMobile">对比</span></span>';
 if(!duoData.rows.length)return;
 const day=duo.metric==='day';
 pairPlot($('#duoChart'),day?duoData.daily:duoData.trend,{bar:day,label:day?'每日净变化率':'区间持仓变化率',onPick:duoDay});
}
function duoUpdate(reset=true){
 if(reset){duo.group='all';duo.index=0}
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
  c.preset=v;c.from=duoStart(v,c.to,duoData.all[0].date);break;
 case 'latest':
  c.to=duoData.all.at(-1).date;
  if(c.preset)c.from=duoStart(c.preset,c.to,duoData.all[0].date);
  break;
 case 'metric':c.metric=v;duoUpdate(false);return;
 case 'xls':duoExcel();return;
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
   c.to=[start,c.to,end].sort()[1];c.from=c.preset?duoStart(c.preset,c.to,start):[start,c.from,c.to].sort()[1];break
 }
 case 'duo-dp':panelPref().dp=+t.value;persistPanels();duoUpdate(false);return;
 case 'duo-filter':c.group=t.value;c.index=0;duoRefreshTable();return;
 default:return
 }
 duoUpdate()
});

// A shared comparison link can also be opened in an already running tab.
window.addEventListener('hashchange',()=>{
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.get('page')!=='4'&&page!==4)return;
 if(!['0','1','2','3','4'].includes(h.get('page')))return;
 close();clearFilters();
 asset=h.get('asset')==='ETH'?'ETH':'BTC';current=latest();fundId=2;
 initState(); render();window.scrollTo(0,0)
});

period=panelPref().period;
paintType();
initState();render();
})();

