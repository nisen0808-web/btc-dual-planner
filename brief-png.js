// A 1600 × 900 logical canvas, exported at 2× by the dashboard.
// No DOM capture, third-party assets or live quotes enter this renderer.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ETF_BRIEF=api;
})(globalThis,function(){
  'use strict';
  const width=1600,height=900,finite=Number.isFinite;
  const fixed=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const small=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:8});
  const integer=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
  const number=(n,signed=true)=>{
    if(!finite(n))return '—';
    const v=Math.abs(n);
    return (n<0?'−':signed&&n>0?'+':'')+(v&&v<.01?small:fixed).format(v);
  };
  const cash=n=>finite(n)?'$'+number(n,false):'—';
  const code=g=>g.parts.map(p=>p.code.split('/')[0].trim()).join(' + ');
  const nameEN=g=>/^華夏/.test(g.name)?'ChinaAMC':/^博時/.test(g.name)?'Bosera HashKey':
    /^嘉实/.test(g.name)?'Harvest':g.name.split('（')[0];
  function snapshot({f,issuers,selection,holdBasis,english,issuerName,scope,stock,price}){
    const {asset,row:r}=f;
    const days=f.window.length===7?f.window:[];
    const span=issuers?.span||1;
    const rows=(issuers?.groups||[]).map(g=>({
      name:english?nameEN(g):issuerName(g),code:code(g),net:g.net
    }));
    const excluded=selection?.selected.map(g=>english?code(g):g.label)||[];
    // When most issuers are excluded, label the smaller remaining set on the image.
    const left=selection?issuers.groups.filter(g=>!selection.parts.some(p=>p.id===g.parts[0].id)):[];
    const showRemaining=excluded.length>2&&left.length<excluded.length;
    const summary=selection?{names:showRemaining?left.map(g=>english?code(g):issuerName(g)):excluded,
      showRemaining,rest:selection.rest,own:selection.own,otherCount:issuers.counted-selection.parts.length}:null;
    const isBase=r.index===0;
    const safe=r.covered!==false&&!r.dup&&!isBase;
    const basis=k=>safe?r[k+(holdBasis?'Hold':'')]:null;
    const shares=stock.filter(v=>asset==='BTC'?v.symbol==='IBIT':v.symbol!=='IBIT');
    const dates=r.date+(r.dup?'_'+r.col:'');
    const filename=asset+(english?'_Spot_ETF_Brief_':'_现货ETF简报_')+dates+
      (span===7?(english?'_7sessions':'_机构七日'):'')+(holdBasis?'':english?'_sum':'_累计日变');
    return {filename,asset,date:r.date,scope:scope||'—',english,holdBasis,span,price,
      total:r.total,daily:isBase?null:r.delta,week:days.length?f.net:null,
      month:basis('month'),year:basis('year'),since:basis('since'),before:f.comparison?.before.net,
      dailyPct:f.usable?r.dailyPct:null,
      covered:r.covered!==false,dup:r.dup,col:r.col,held:r.p.filter(([h])=>finite(h)).length,
      up:f.positive,down:f.negative,warning:f.warning,run:f.run,boundary:f.boundary,
      days:days.map(d=>({date:d.date,delta:d.delta})),rows,summary,stock:shares.map(v=>({...v}))};
  }

  // Leave room for a signed value above and below the zero baseline,
  // including seven gains, seven losses, all-flat and very skewed periods.
  function bars(values,top,bottom){
    const pos=Math.max(0,...values),neg=Math.max(0,...values.map(v=>-v));
    const scale=(bottom-top)/(pos+neg||1);
    const zero=pos+neg?top+pos*scale:(top+bottom)/2;
    return {zero,ends:values.map(v=>zero-v*scale)};
  }
  function draw(c,m){
    const btc=m.asset==='BTC',en=m.english,t=(cn,eng)=>en?eng:cn;
    const ink='#122942',muted='#536b80',rule='#dce5ec',up='#008068',down='#cc3c54';
    const accent=btc?'#eb9319':'#686be0',strong=btc?'#ad5800':'#514eb5';
    const pale=btc?'#fff4e2':'#efefff';
    const tone=n=>n>0?up:n<0?down:ink;
    const font='"Segoe UI","Helvetica Neue",Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    function text(str,x,y,w,size,color=ink,weight=500,align='left'){
      c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
      c.font=weight+' '+size+'px '+font;
      const val=String(str),used=c.measureText(val).width;
      if(used>w)c.font=weight+' '+Math.max(size*.78,Math.floor(size*w/used))+'px '+font;
      c.fillText(val,x,y,w);
    }
    const right=(s,x,y,w,size,fill,weight)=>text(s,x,y,w,size,fill,weight,'right');
    const mid=(s,x,y,w,size,fill,weight)=>text(s,x,y,w,size,fill,weight,'center');
    function box(x,y,w,h,fill,r=0){
      c.fillStyle=fill;
      if(!r||!c.roundRect){c.fillRect(x,y,w,h);return}
      c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill();
    }
    function logo(){
      c.save();c.translate(82,60);c.scale(2.15,2.15);
      c.fillStyle=btc?'#f6971b':'#6376e4';c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.fill();
      if(btc){
        c.rotate(.22);
        for(const x of [-4,1])box(x,-11.5,2.3,23,'white');
        box(-7,-8.7,8,2.6,'white');box(-7,6.1,8,2.6,'white');box(-5,-8.7,4.1,17.4,'white');
        function bowl(y,w,h){
          c.beginPath();c.moveTo(-2,y);c.lineTo(.4,y);
          c.bezierCurveTo(w,y,w,y+h,.4,y+h);c.lineTo(-2,y+h);c.closePath();c.fillStyle='white';c.fill();
          c.beginPath();c.moveTo(-.9,y+2.6);
          c.bezierCurveTo(w*.55,y+2.6,w*.55,y+h-2.6,-.9,y+h-2.6);c.closePath();c.fillStyle='#f6971b';c.fill();
        }
        bowl(-8.7,9.2,9.7);bowl(-1.5,10.6,10.2);
      }else{
        for(const [x,a,b] of [[-8,'#fff','#c9d2ff'],[8,'#cad2ff','#929fee']]){
          function tri(y,z,h,fill){
            c.fillStyle=fill;c.beginPath();c.moveTo(0,y);c.lineTo(x,h);c.lineTo(0,z);c.closePath();c.fill();
          }
          tri(-13,-4,0,a);tri(-4,4.6,0,b);tri(6.3,13,1.7,a);
        }
      }
      c.restore();
    }

    box(0,0,width,height,'#fff');
    logo();
    const title=m.asset+t(' 现货 ETF 简报',' Spot ETF Brief');
    text(title,136,60,356,44,ink,750);
    box(514,41,2,39,rule);
    text(m.scope+t('   ·   单位 ','   ·   Unit ')+m.asset,540,62,530,24,muted,550);
    right(t('纽约交易日','New York'),1310,63,195,22,muted,550);
    right(m.date.replaceAll('-','.'),1552,60,228,38,ink,700);

    // The balance, flows and selected accounting basis are intentionally distinct.
    const grad=c.createLinearGradient(44,0,1556,0);
    grad.addColorStop(0,'#0f263d');grad.addColorStop(1,btc?'#193b52':'#292e60');
    box(44,116,1512,160,grad,20);
    const daysLabel=t('近七个交易日','Last 7 sessions');
    const basis=m.holdBasis?t('持仓差','Balance change'):t('累计日变','Sum of daily changes');
    const mon=Number(m.date.slice(5,7)),yr=m.date.slice(0,4);
    const ratio=v=>finite(v)?number(v)+'%':'';
    const counts=m.days.length?t(m.up+' 天增持   '+m.down+' 天减持',m.up+' up   '+m.down+' down'):'';
    const streak=m.run>1?t((m.boundary?'至少':'')+'连续 '+m.run+' 日'+(m.daily>0?'增持':'减持'),
      m.run+(m.boundary?'+':'')+(m.daily>0?' days up':' days down')):'';
    const metrics=[
      [m.covered?t('总持仓','Holdings'):t('已披露持仓','Reported holdings'),m.total,
        t(m.held+' 只产品披露持仓',m.held+' funds reporting')],
      [t('当日净变化','Daily change'),m.daily,streak||ratio(m.dailyPct)],
      [daysLabel,m.week,counts],
      [t(mon+'月以来','Month to date'),m.month,basis],
      [t(yr+'年以来','Year to date'),m.year,basis]
    ];
    const edges=[44,381,665,951,1240,1556];
    metrics.forEach(([name,n,hint],i)=>{
      const x=edges[i]+26,w=edges[i+1]-x-22;
      if(i)box(edges[i],144,1,105,'#ffffff36');
      text(name,x,150,w,22,'#d1e2f1',550);
      text(number(n,i>0),x,198,w,40,!i||!n?'#fff':n>0?'#68e8c1':'#ff98a6',720);
      text(finite(n)?hint:t('暂无可比数据','Unavailable'),x,244,w,19,'#bfd2e1');
    });
    const subtitle=(x,label,w)=>{
      box(x,305,6,26,accent,3);
      text(label,x+17,319,w-17,27,ink,700);
    };
    const day=d=>d.slice(5).replace('-','/');
    const week=m.days;
    box(882,304,1,383,rule);
    subtitle(46,t('近七个交易日持仓变化','Daily change in holdings'),444);
    if(week.length){
      right(day(week[0].date)+'  –  '+day(week[6].date),850,320,250,21,muted,550);
      const {zero,ends}=bars(week.map(r=>r.delta),390,540);
      const labels=ends.map((y,i)=>y+(week[i].delta<0?21:-20));
      const step=800/7;
      box(50+6*step+2,351,step-4,262,btc?'#fff8ee':'#f4f5ff',12);
      for(const y of [390,440,490,540]){
        if(Math.abs(zero-y)<15||labels.some(v=>Math.abs(v-y)<13))continue;
        box(50,y,800,1,'#e4ebf1');
      }
      box(50,zero-1,800,2,'#9eb3c3');
      week.forEach(({date,delta:n},i)=>{
        const x=50+(i+.5)*step,y=ends[i];
        if(n){
          const h=Math.max(Math.abs(zero-y),1);
          box(x-26,n>0?zero-h:zero,52,h,n>0?'#10a181':'#df5367',5);
        }
        mid(number(n),x,labels[i],step-6,20,tone(n),650);
        mid(day(date),x,593,step-12,21,i===6?strong:muted,i===6?700:500);
      });
    }else{
      mid(t('暂无连续七个可比交易日','Seven comparable sessions unavailable'),450,454,742,29,ink,650);
      mid(en?'Missing or non-comparable records are not filled in.':m.warning||'未用其他日期的数值代替。',450,510,757,21,muted);
    }
    const before=finite(m.before);
    box(45,632,806,61,'#f0f5f9',11);
    if(before){
      text(t('前七日','Prior 7'),64,663,118,21,muted);
      right(number(m.before),390,663,205,25,tone(m.before),700);
      box(421,647,1,31,'#ccdae5');
      text(t('近七日','Latest 7'),451,663,132,21,muted);
      right(number(m.week),831,663,226,25,tone(m.week),700);
    }else{
      text(t('上市以来 · ','Since inception · ')+basis,65,663,444,21,muted);
      right(number(m.since),830,663,296,25,tone(m.since),650);
    }

    const firms=m.rows.slice(0,5);
    subtitle(914,t('机构净变化','Issuer changes'),319);
    right((m.span===7?t('七日','7 days'):t('当日','Daily'))+t('   ·   按绝对值排序','   ·   By magnitude'),1550,320,299,20,muted,550);
    if(firms.length){
      const max=Math.max(...firms.map(g=>Math.abs(g.net)))||1;
      firms.forEach(({name,code,net},i)=>{
        const y=375+i*52,w=Math.abs(net)/max*86;
        text(name,914,y,170,22,ink,650);
        text(code,1092,y,120,18,muted);
        box(1225,y-4,174,8,'#eaf0f4',4);
        box(1311,y-12,2,24,'#a8bccb');
        // A small tick beside the rule keeps subpixel changes distinct from true zero.
        if(w>0){
          const len=Math.max(2,w);
          box(net>0?1313:1311-len,y-6,len,12,tone(net),5);
        }
        right(number(net),1550,y,143,22,tone(net),680);
        if(i<firms.length-1)box(914,y+26,636,1,rule);
      });
    }else{
      mid(t('当前披露范围无法比较机构变化','No comparable issuer breakdown'),1235,480,590,24,muted);
    }
    const selected=m.summary;
    box(910,632,646,61,pale,11);
    if(selected){
      const who=selected.names.join(en?' + ':'、');
      const label=selected.showRemaining?t('仅计入'+who,'Only '+who):t('剔除'+who+'后','Excluding '+who);
      if(label.length>(en?31:19)&&selected.names.length>1){
        const half=Math.ceil(selected.names.length/2);
        const prefix=selected.showRemaining?t('仅计入 ','Only '):t('剔除 ','Excl. ');
        text(prefix+selected.names.slice(0,half).join(en?', ':'、')+t('、',','),926,650,418,17,ink,600);
        text(selected.names.slice(half).join(en?', ':'、'),926,675,418,17,ink,600);
      }else text(label,929,663,396,21,ink,600);
      right(number(selected.rest),1536,663,188,25,tone(selected.rest),720);
    }else if(before){
      text(t('上市以来 · ','Since inception · ')+basis,929,663,349,20,muted);
      right(number(m.since),1536,663,225,24,tone(m.since),650);
    }else{
      text(t('原表列号','Source column'),929,663,345,21,muted);
      right(m.col,1536,663,225,24,ink,650);
    }

    // Stock turnover is not an estimate of creations or redemptions.
    const qty=v=>Number.isSafeInteger(v.shares)?integer.format(v.shares)+t(' 股',' shares'):'—';
    const [s]=m.stock;
    const market=btc?[
      ['IBIT  '+t('成交量','Volume'),qty(s)],
      [t('成交均价','Average price')+' · VWAP',finite(s.vwap)?'$'+small.format(s.vwap):'—'],
      ['IBIT  '+t('估算成交额','Est. turnover'),cash(s.usd)]
    ]:m.stock.map((v,i)=>[(i===2?t('合计','Total'):v.symbol)+'   '+qty(v),cash(v.usd)]);
    box(44,717,1512,105,'#f1f5f9',15);
    text(t('当日美股成交','US trading'),68,754,186,22,ink,680);
    text(t('股数 × VWAP','Shares × VWAP'),68,788,185,18,muted);
    market.push([m.asset+t(' 纽约16时参考价',' at 16:00 NY'),finite(m.price)?number(m.price,false)+' USDT':'—']);
    const cols=[263,577,891,1215,1556];
    market.forEach(([label,value],i)=>{
      const x=cols[i]+23,w=cols[i+1]-x-14;
      box(cols[i],739,1,60,'#cfdae4');
      text(label,x,750,w,20,muted,550);
      text(value,x,789,w,26,ink,680);
    });
    c.save();c.globalAlpha=.055;
    mid('@PhyrexNi',800,457,1380,228,'#254560',750);
    c.restore();
    const note=m.dup?t('同日多列，仅显示原表 '+m.col+' 列。','Duplicate date. Source column '+m.col+' only.'):
      !m.covered?t('仅汇总已披露地区。','Reported markets only.'):
      t('同一地区的同一机构合并统计。','Issuers grouped by market.');
    text(note+t('  美股成交额按美元估算，非净申赎额。','  USD turnover is not net flow.')+'   Alpaca SIP  /  Binance',
      48,860,1248,19,muted);
    right('@PhyrexNi',1552,860,236,26,ink,720);
  }
  return {draw,snapshot,bars,width,height,number};
});
