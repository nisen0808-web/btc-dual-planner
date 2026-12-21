(function(root, factory){
  'use strict';
  if(typeof module==='object' && module.exports)module.exports=factory(require('./research.js'));
  else root.ETF_RESEARCH_VIEW=factory(root.ETF_RESEARCH);
})(globalThis, function(research){
  'use strict';
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fixed=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const fine=new Intl.NumberFormat('en-US',{maximumFractionDigits:8});
  const fmt=n=>Number.isFinite(n)?(n && Math.abs(n)<.01?fine:fixed).format(Math.abs(n)):'—';
  const sign=n=>n>0?'+':n<0?'−':'';
  const tone=n=>n>0?'rxUp':n<0?'rxDown':'';
  const signed=(n,suffix='')=>Number.isFinite(n)?'<b class="'+tone(n)+'">'+sign(n)+fmt(n)+suffix+'</b>':'—';
  const regionNames={'美国':'US','香港':'HK','加拿大':'CA','德国':'DE','全球':'Global'};
  const header=items=>'<thead><tr>'+items.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead>';
  const panel=html=>'<section class="panel readerPanel rxPanel">'+html+'</section>';

  function render({base,market,asset,index,span=7,english=false}){
    const tr=(zh,en)=>english?en:zh;
    const sheet=base[asset], r=research.analyze(sheet,market.marketHistory[asset],index,span);
    const dates=(a,b)=>esc(a)+' – '+esc(b);
    const region=s=>esc(english?regionNames[s]||s:s);
    const name=g=>{
      const label=g.name.match(/（(.+)）$/)?.[1], basic=g.name.split('（')[0];
      return esc(english||!label||label===g.region?basic:label);
    };
    const assetLabel=esc(asset);
    const tabs=[7,30,90].map(n=>'<button type="button" data-do="setSpan" data-v="'+n+'" aria-pressed="'+(n===span)+'">'+
      n+tr(' 个披露日',' sessions')+'</button>').join('');
    const title='<div class="rxHeading"><h2>'+assetLabel+tr(' 机构净变化排名',' issuer rankings')+'</h2>'+
      '<div role="group" class="readerTabs" aria-label="'+tr('排名区间','Ranking period')+'">'+tabs+'</div></div>';
    const warning=r.warning?'<p class="reportWarning">'+tr(esc(r.warning),r.rows.length?
      'Previous period incomplete. Only current ranks are available.':
      'Not enough comparable disclosures to rank issuers. Available sessions · '+r.available)+'</p>':'';
    let ranking=title;
    if(r.rows.length){
      const scope=[...new Set(r.rows.map(g=>g.region))].map(region).join(' / ');
      ranking+='<p>'+scope+' · '+tr('本期 ','Current ')+dates(r.from,r.to)+
        (r.previousFrom?' &nbsp; · &nbsp; '+tr('上期 ','Previous ')+dates(r.previousFrom,r.previousTo):'')+'</p>';
    }
    ranking+=warning;
    if(r.rows.length){
      const heads=[tr('名次 / 变化','Rank / move'),tr('机构 / 产品','Issuer / funds'),
        tr('本期净变化','Current net')+' · '+assetLabel,tr('上期净变化','Previous net')+' · '+assetLabel,
        tr('增持参考价','Addition price')+' · USD',tr('有报价 / 增持日','Priced / up days')];
      const max=Math.max(...r.rows.map(g=>Math.abs(g.net)));
      const table=r.rows.map(g=>{
        const move=g.rankChange;
        const change=move==null?'—':move===0?tr('持平','Flat'):(move>0?'↑ ':'↓ ')+Math.abs(move);
        const price=g.avgPrice!=null?'$'+fmt(g.avgPrice):g.buyDays?tr('缺价','No price'):'—';
        const cover=g.buyDays?g.pricedDays+' / '+g.buyDays:'—';
        const bar='<span aria-hidden="true" class="rxMeter"><i class="'+tone(g.net)+'" style="width:'+
          (max?50*Math.abs(g.net)/max:0).toFixed(3)+'%"></i></span>';
        const cell=(i,html)=>'<td data-label="'+esc(heads[i])+'">'+html+'</td>';
        return '<tr><td><strong>'+g.rank+'</strong><span class="rxMove" title="'+
          (g.previousRank?tr('上期第 ','Prior rank ')+g.previousRank:tr('无上期排名','Prior rank unavailable'))+'">'+change+'</span></td>'+
          '<td><strong>'+name(g)+'</strong><small>'+region(g.region)+' · '+esc(g.codes.join(' + '))+'</small></td>'+
          cell(2,signed(g.net)+bar)+cell(3,signed(g.previousNet))+cell(4,price)+cell(5,cover)+'</tr>';
      }).join('');
      ranking+='<table class="rxRanks" aria-label="'+tr('机构净变化与增持参考价','Issuer changes and reference prices')+'">'+
        header(heads)+'<tbody>'+table+'</tbody></table>'+
        '<p class="rxNote">'+tr('同一地区的同名机构合并计算。按本期净变化从高到低排名，箭头表示与前一期相比的名次变化。',
        'Funds are grouped by issuer and region, ranked by net change from highest to lowest. Arrows show rank moves versus the previous period.')+'</p>'+
        '<details class="rxExplain"><summary>'+tr('增持参考价怎么算','How the reference price is calculated')+'</summary><p>'+
        tr('仅取机构合计净增持的披露日，以每天的净增持枚数为权重，计算纽约时间 16:00 的币价加权平均值。1 USDT 约按 1 美元估算。任一增持日缺价则留空。该值无法还原实际成交价格或存量持仓成本。',
        'On days when the issuer added coins on balance, the 16:00 New York coin price is weighted by the net quantity added. One USDT is treated as approximately one USD. Missing a price on any such day suppresses the estimate. It does not measure execution prices or the cost of existing holdings.')+'</p></details>';
    }

    const s=r.streak;
    const historyTitle='<h2>'+tr('相似历史走势','Past runs of the same length')+'</h2>';
    if(!s)return panel(ranking)+panel(historyTitle+'<p>'+tr('当日净变化为零或披露不可比，暂无连续增减持样本。','No comparable streak for a flat or incomplete disclosure.')+'</p>');
    const direction=s.sign>0?tr('净增持','net additions'):tr('净减持','net reductions');
    const run=english?(s.limited?'At least ':'')+s.length+' consecutive sessions of '+direction:
      '连续'+(s.limited?'至少 ':' ')+s.length+' 个披露日'+direction;
    let history=historyTitle+'<p><strong class="'+tone(s.sign)+'">'+run+'</strong> · '+dates(s.from,s.to)+'</p>';
    if(s.limited)return panel(ranking)+panel(history+'<p>'+tr('起点与披露断点重合，无法确认完整连续天数，暂停比较。','The run starts at a data break, so its full length cannot be confirmed.')+'</p>');
    if(!s.events.length)return panel(ranking)+panel(history+'<p>'+tr('在相同地区范围内，尚无满足条件的更早记录。','No earlier runs matched this region scope and direction.')+'</p>');
    history+='<div class="rxStats">'+s.stats.map(item=>{
      const label=tr('后 '+item.horizon+' 个披露日','After '+item.horizon+' session'+(item.horizon===1?'':'s'));
      return '<div><div class="rxHeading"><strong>'+label+'</strong><small>'+tr('样本 ','n = ')+item.count+'</small></div>'+
        '<div class="rxFigure">'+signed(item.median,'%')+' <small>'+tr('币价涨跌幅中位数','median price return')+'</small></div>'+
        '<div class="rxRatio">'+tr('上涨占比','Positive returns')+' <b>'+(item.count?fixed.format(item.positivePct)+'%':'—')+'</b></div></div>';
    }).join('')+'</div>';
    const indexes=new Map(sheet.days.map((d,i)=>[d.date,i]));
    const rows=s.events.map(e=>{
      const link='<button type="button" data-do="record" data-v="'+indexes.get(e.date)+'" aria-label="'+
        tr('查看 ','Open ')+esc(e.date)+'">'+esc(e.date)+'</button>';
      return '<tr><td>'+link+'</td>'+s.stats.map(({horizon:h})=>'<td>'+signed(e.returns[h],'%')+
        (e.dates[h]?'<small>'+esc(e.dates[h])+'</small>':'')+'</td>').join('')+'</tr>';
    }).join('');
    history+='<p>'+tr('同一地区范围内，每轮同向变化只计首次达到该天数的日期。以当日纽约 16:00 币价为基准，各期限分别排除缺价、披露中断及截至所选日尚未到期的样本。历史表现不代表未来概率。',
      'Each earlier run in the same regional scope is counted once, when it first reached this length. Returns start at the 16:00 New York price. Each horizon excludes unavailable prices, disclosure breaks and dates beyond the selected day. Historical frequencies are not forecasts.')+'</p>'+
      '<details class="rxExplain"><summary>'+tr('逐次核对','Review events')+' · '+s.events.length+'</summary>'+
      '<p>'+tr('点击达标日回看当时的数据。涨跌幅下方为对应的截止日期。','Select an event date to see its data. Each return shows the ending date beneath it.')+'</p>'+
      '<table class="rxHistory">'+header([tr('达标日','Event'),...s.stats.map(x=>'+'+x.horizon+tr(' 日','d'))])+'<tbody>'+rows+'</tbody></table></details>';
    return panel(ranking)+panel(history);
  }
  return {render};
});
