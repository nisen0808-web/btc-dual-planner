// A paired, date-aligned comparison. Source quantities, closing balances and
// estimates of daily changes are separate series, never substitutes for each other.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ETF_DUO_BRIEF=api;
})(globalThis,function(){
  'use strict';
  const assets=['BTC','ETH'],width=1600,height=1000,finite=Number.isFinite;
  const both=fn=>({BTC:fn('BTC'),ETH:fn('ETH')});
  const issuersEN={blackrock:'BlackRock',grayscale:'Grayscale',fidelity:'Fidelity',bitwise:'Bitwise',
    invesco:'Invesco Galaxy',franklin:'Franklin Templeton',vaneck:'VanEck'};

  function snapshot({scope='us',from,to,english=false,dates,scopes,read,flowTotals,sumUnits}){
    const all=dates.filter(d=>d<=to);
    const requested=from?all.filter(d=>d>=from):all.slice(-7);
    const broad=scope==='us'||scope==='source';
    const name=id=>english?(issuersEN[id]||({source:'Workbook totals',us:'US spot ETFs'})[id]):scopes[id][0];
    // A missing side must not silently be replaced with the previous session.
    const rows=requested.map(d=>read(d,scope)).filter(r=>r&&assets.every(a=>finite(r[a].d)));
    if(!rows.length||(!from&&rows.at(-1).date!==to))return null;
    const first=rows[0],last=rows.at(-1),n=rows.length;
    const before=all.findLast(d=>d<(from||requested[0]));
    const base=(before&&read(before,scope))||first;
    const series=base===first?rows:[base,...rows];
    const trend=series.map(r=>({date:r.date,...both(a=>base[a].h>0?(r[a].h-base[a].h)/base[a].h*100:null)}));
    const summarize=items=>{
      if(items.some(r=>!r||assets.some(a=>!finite(r[a].d))))return null;
      return both(a=>{
        const legs=items.map(r=>r[a]),totals=flowTotals(legs);
        return {units:sumUnits(legs.map(v=>v.d)),ticks:totals.n===n?totals.netTicks:null,net:totals.n===n?totals.net:null};
      });
    };
    const total=summarize(rows);
    const related=id=>summarize(rows.map(r=>read(r.date,id)));
    const excluded=(x,y)=>both(a=>{
      const ticks=x[a].ticks==null||y[a].ticks==null?null:x[a].ticks-y[a].ticks;
      return {units:sumUnits([x[a].units,-y[a].units]),ticks,net:ticks==null?null:Number(String(ticks)+'e-16')};
    });
    const flip=(x,g)=>{
      const rest=excluded(x,g);
      return assets.find(a=>rest[a].units*x[a].units<0);
    };
    const table=[];
    let focus=null;
    if(broad){
      const peers=Object.keys(scopes).filter(k=>scopes[k][1]).map(id=>({id,values:related(id)}))
        .filter(g=>g.values);
      for(const g of peers){
        g.reversal=flip(total,g.values);
        g.size=assets.reduce((s,a)=>s+Math.abs(g.values[a].net||0),0);
      }
      peers.sort((a,b)=>b.size-a.size);
      const driver=peers.find(g=>g.reversal);
      const top=peers.slice(0,4);
      if(driver&&!top.includes(driver))top[3]=driver;
      for(const g of top)table.push({label:name(g.id),values:g.values,highlight:g===driver});
      if(top.length){
        const other=top.reduce((acc,g)=>excluded(acc,g.values),total);
        table.push({label:english?'All other funds':'其余产品',values:other});
      }
      if(driver)focus={asset:driver.reversal,label:name(driver.id),own:driver.values[driver.reversal].units,
        rest:excluded(total,driver.values)[driver.reversal].units};
      table.push({label:english?'Total':'全部合计',values:total,total:true});
    }else{
      const us=related('us');
      table.push({label:name(scope),values:total,highlight:true});
      if(us){
        const other=excluded(us,total),a=flip(us,total);
        table.push({label:'其余美国机构',values:other},{label:'全美合计',values:us,total:true});
        if(a)focus={asset:a,label:name(scope),own:total[a].units,rest:other[a].units};
      }
    }
    const opposing=rows.filter(r=>r.BTC.d*r.ETH.d<0).length;
    const same=rows.filter(r=>r.BTC.d*r.ETH.d>0).length;
    const changed=assets.some(a=>series.some(r=>r[a].universe!==base[a].universe));
    const tag=scope==='us'?'US':scope==='source'?'source':scope;
    const filename=(english?'BTC_ETH_Spot_ETF_':'BTC_ETH_现货ETF双币简报_')+tag+'_'+first.date+'_'+last.date;
    return {english,scope,broad,name:name(scope),filename,first,last,base:base.date,rows,trend,total,
      table,opposing,same,focus,changed,skipped:requested.length-n,rangeEnd:to,
      funds:broad?null:scopes[scope].slice(1).map(c=>c.join(' + '))};
  }

  // Shared linear scale and exact, un-smoothed points, including the zero baseline.
  function axis(values){
    const a=Math.min(0,...values),b=Math.max(0,...values);
    const raw=(b-a)/4||.5,base=10**Math.floor(Math.log10(raw));
    const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v>=raw/base)||10)*base;
    const lo=b===a?-2:Math.floor(a/step),hi=b===a?2:Math.ceil(b/step);
    const ticks=Array.from({length:hi-lo+1},(_,i)=>(lo+i)*step);
    return {ticks,min:lo*step,max:hi*step,dp:Math.min(8,Math.max(0,-Math.floor(Math.log10(step))+(Number.isInteger(step/base)?0:1)))};
  }
  const formats=new Map();
  function fmt(n,signed=true,dp=2){
    if(!finite(n))return '—';
    const sign=n<0?'−':signed&&n>0?'+':'',v=Math.abs(n);
    if(v&&v<10**-dp)dp=Math.min(12,1-Math.floor(Math.log10(v)));
    if(!formats.has(dp))formats.set(dp,new Intl.NumberFormat('en-US',{minimumFractionDigits:dp,maximumFractionDigits:dp}));
    return sign+formats.get(dp).format(v);
  }
  function insight(m){
    const en=m.english,k=m.focus;
    const action=v=>en?v>0?'added':v<0?'cut':'held steady':v>0?'增持':v<0?'减持':'持平';
    if(k){
      const {label,asset,own,rest}=k;
      return en?label+' '+action(own)+' '+fmt(Math.abs(own),false)+' '+asset+'. Other funds '+action(rest)+' '+fmt(Math.abs(rest),false)+' '+asset+'.':
        label+action(own)+' '+fmt(Math.abs(own),false)+' 枚 '+asset+'，其余产品合计'+action(rest)+' '+fmt(Math.abs(rest),false)+' 枚。';
    }
    const n=m.rows.length,flat=n-m.same-m.opposing;
    if(n===1)return en?'Single-session changes in reported holdings.':'当日持仓净变化，按两种资产分别统计。';
    return en?'Holdings moved in the same direction on '+m.same+' of '+n+' sessions and in opposite directions on '+m.opposing+'.':
      n+' 个交易日中，两边同向增减持 '+m.same+' 天，反向增减持 '+m.opposing+' 天'+(flat?'，至少一方持平 '+flat+' 天':'')+'。';
  }
  function draw(c,m){
    const en=m.english,t=(cn,eng)=>en?eng:cn;
    const paper='#fcfbf7',ink='#182528',soft='#536467',hair='#d3d9d5',axisColor='#7f8d8b';
    const paint={BTC:'#d9610b',ETH:'#5546bf'},stroke={BTC:'#ed7a1b',ETH:'#6553d5'};
    const rise='#08735d',fall='#b63642',tone=n=>n>0?rise:n<0?fall:ink;
    const family='"Segoe UI","Helvetica Neue",Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    const setFont=(size,weight)=>{c.font=weight+' '+size+'px '+family};
    function text(s,x,y,w,size,color=ink,weight=500,align='left'){
      setFont(size,weight);
      const span=c.measureText(s).width;
      if(span>w)setFont(Math.max(size*.75,Math.floor(size*w/span)),weight);
      c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,w);
    }
    const right=(s,x,y,w,z,col,wt)=>text(s,x,y,w,z,col,wt,'right');
    const mid=(s,x,y,w,z,col,wt)=>text(s,x,y,w,z,col,wt,'center');
    function rule(x,y,u,v,col=hair,size=1,dash=[]){
      c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(u,v);
      c.lineWidth=size;c.strokeStyle=col;c.stroke();c.setLineDash([]);
    }
    function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function polygon(p,col){
      c.fillStyle=col;c.beginPath();c.moveTo(...p[0]);
      for(const xy of p.slice(1))c.lineTo(...xy);
      c.closePath();c.fill();
    }
    function dot(x,y,r,color){
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    function marker(a,x,y,r){
      if(a==='BTC')dot(x,y,r,stroke.BTC);
      else polygon([[x,y-r-1],[x+r+1,y],[x,y+r+1],[x-r-1,y]],stroke.ETH);
    }
    const n=m.rows.length,short=d=>d.slice(5).replace('-','/'),date=d=>d.replaceAll('-','.');
    const range=date(m.first.date)+(n===1?'':'  —  '+date(m.last.date));
    const title=m.scope==='us'?t('美国现货 ETF','US spot ETFs'):m.scope==='source'?t('现货 ETF · 原表汇总','Spot ETFs · Workbook totals'):m.name+' · 美国现货 ETF';
    box(0,0,width,height,paper);
    // Paired, fully vector masthead. All typography remains sharp in the exported PNG.
    box(0,0,800,8,stroke.BTC);box(800,0,800,8,stroke.ETH);
    dot(75,60,26,'#f59119');
    c.save();c.translate(75,60);c.rotate(.22);
    mid('B',.5,-1,37,36,'white',800);
    for(const x of [-6,1])for(const y of [-16,10])box(x,y,2.8,6,'white');
    c.restore();
    dot(117,60,29,paper);dot(117,60,26,stroke.ETH);
    polygon([[117,39],[104,60],[117,67],[130,60]],'white');
    polygon([[117,39],[130,60],[117,67]],'#bfc4ff');
    polygon([[104,63],[117,70],[130,63],[117,81]],'white');
    polygon([[117,70],[130,63],[117,81]],'#bfc4ff');
    text(title,162,59,486,32,ink,750);
    const sessions=t(n+' 个交易日',n+(n===1?' session':' sessions'));
    right(sessions+t('   /   纽约时间','   /   New York'),1093,61,382,22,soft,550);
    rule(1117,45,1117,76,axisColor);
    right(range,1548,59,409,28,ink,680);
    rule(52,104,1548,104,ink,2.5);

    // Lead with the paired moves themselves. Keep the quantities in their native units.
    function headline(a,x){
      const q=m.total[a].units,col=paint[a];
      const verb=q>0?t('净增持','added'):q<0?t('净减持','cut'):t('持平','flat');
      const label=a+' '+verb;
      text(label,x,167,252,47,ink,730);
      if(!q)return;
      setFont(47,730);
      const offset=Math.min(252,c.measureText(label).width)+18;
      const quantity=fmt(Math.abs(q),false);
      const max=687-offset-(en?0:53);
      text(quantity,x+offset,164,max,60,col,780);
      if(!en){
        const used=Math.min(max,c.measureText(quantity).width);
        text('枚',x+offset+used+11,172,47,38,ink,600);
      }
    }
    headline('BTC',51);headline('ETH',845);
    rule(798,134,780,191,'#adb6b0',2.5);
    const summary=insight(m);
    box(53,226,6,26,ink);
    text(summary,76,239,1465,29,ink,550);
    rule(52,282,1548,282,ink,1.5);

    // Left: relative holding levels, not token prices or estimated cash flow.
    const pts=m.trend;
    const canPlot=pts.length>1&&pts.every(p=>assets.every(a=>finite(p[a])));
    text(t('持仓量变化率','Change in holdings'),52,324,417,28,ink,720);
    right(t('基准  ','Base  ')+date(m.base)+'  =  0%',914,325,420,20,soft,560);
    rule(942,309,942,734,hair,1.5);
    if(canPlot){
      const left=142,end=765,top=382,bottom=674;
      const s=axis(pts.flatMap(p=>[p.BTC,p.ETH]));
      const x=i=>left+i*(end-left)/(pts.length-1);
      const y=v=>bottom-(v-s.min)/(s.max-s.min)*(bottom-top);
      const labels=Array.from({length:Math.min(8,pts.length)},(_,i)=>Math.round(i*(pts.length-1)/Math.min(7,pts.length-1)));
      for(const v of s.ticks){
        const py=y(v);
        rule(left,py,end,py,v?hair:axisColor,v?1:1.8,v?[4,5]:[]);
        right((v===0?'0':fmt(v,false,s.dp))+'%',left-13,py,84,18,v?soft:ink,v?500:650);
      }
      for(const i of labels){
        const d=pts[i].date;
        mid(pts.length>185?d.slice(2,7).replace('-','/'):short(d),x(i),713,86,19,
          i+1===pts.length?ink:soft,i+1===pts.length?700:500);
      }
      const line=a=>{
        c.strokeStyle=stroke[a];c.lineWidth=pts.length>80?3.3:5;c.lineJoin='round';c.lineCap='round';c.beginPath();
        pts.forEach((p,i)=>i?c.lineTo(x(i),y(p[a])):c.moveTo(x(0),y(p[a])));
        c.stroke();
        const where=pts.length<=16?pts.map((_,i)=>i):[0,pts.length-1];
        for(const i of where){
          const last=i===pts.length-1,r=last?8:5.5;
          if(!i)continue;
          dot(x(i),y(pts[i][a]),r+2.8,paper);marker(a,x(i),y(pts[i][a]),r);
        }
      };
      // Split at crossovers to avoid painting a filled bow-tie across the two curves.
      for(let i=1;i<pts.length;i++){
        const p=pts[i-1],q=pts[i],l=x(i-1),r=x(i);
        const gap=p.BTC-p.ETH,next=q.BTC-q.ETH;
        const b=[l,y(p.BTC)],e=[l,y(p.ETH)],u=[r,y(q.BTC)],v=[r,y(q.ETH)];
        const tint=g=>g>0?'#fae9d6':'#ece8fa';
        if(gap*next<0){
          const f=gap/(gap-next),cross=[l+f*(r-l),b[1]+f*(u[1]-b[1])];
          polygon([b,e,cross],tint(gap));polygon([u,v,cross],tint(next));
        }else polygon([b,u,v,e],tint(gap||next));
      }
      rule(left,y(0),end,y(0),axisColor,1.3,[5,5]);
      line('BTC');line('ETH');dot(left,y(0),5,ink);
      const latest=pts.at(-1);
      const ends=assets.map(a=>({a,py:y(latest[a])})).sort((u,v)=>u.py-v.py);
      const middle=Math.max(top+36,Math.min(bottom-36,(ends[0].py+ends[1].py)/2));
      ends.forEach(({a,py},i)=>{
        const ty=i?Math.max(py,middle+36):Math.min(py,middle-36);
        rule(end+11,py,800,ty,stroke[a],1.6);
        text(a,808,ty-15,100,20,paint[a],740);
        text(fmt(latest[a])+'%',807,ty+13,114,25,paint[a],760);
      });
    }else{
      mid(t('缺少可比的期初持仓','No comparable starting balance'),476,519,751,28,soft,620);
      mid(t('仍列出已披露的净变化','Reported changes are shown below'),476,566,746,22,soft);
    }
    // Right: use matched dates for each issuer and the aggregate. Other funds
    // reconcile to the market even if an issuer lacks a complete paired history.
    text(t('持仓净变化估值','Value of net changes'),971,324,387,28,ink,720);
    right(t('万 USDT','10k USDT'),1548,325,167,20,soft,560);
    const cols=[971,1352,1546];
    text(t('机构','Issuer'),cols[0],380,205,20,soft,550);
    right('BTC',cols[1],380,150,23,paint.BTC,730);
    right('ETH',cols[2],380,150,23,paint.ETH,730);
    rule(971,403,1548,403,ink,1.4);
    function compareRow(row,y){
      if(row.highlight)box(963,y-23,593,46,'#eeefe6');
      const bold=row.total||row.highlight;
      text(row.label,cols[0],y,188,22,ink,bold?730:540);
      assets.forEach((a,i)=>{
        const net=row.values[a].net;
        const val=finite(net)?fmt(net/10000):'—';
        right(val,cols[i+1],y,175,row.total?25:23,tone(net),bold?720:590);
      });
    }
    const items=m.table.filter(r=>!r.total);
    const space=items.length===5?51:57;
    items.forEach((row,i)=>{
      const cy=430+i*space;
      if(i)rule(971,cy-space/2,1548,cy-space/2);
      compareRow(row,cy);
    });
    if(!m.broad){
      for(const [i,a] of assets.entries()){
        text(a,971,562+i*42,77,20,paint[a],690);
        right(m.funds[i],1546,562+i*42,467,21,soft,590);
      }
    }else if(!items.length){
      mid(t('没有可完整配对的机构明细','No complete issuer pairs'),1260,521,555,22,soft);
    }
    const total=m.table.find(r=>r.total);
    if(total){rule(971,667,1548,667,ink,1.6);compareRow(total,704)}
    c.save();c.globalAlpha=.052;
    mid('@PhyrexNi',799,525,1420,231,'#344953',760);c.restore();

    // The last seven individual sessions stay legible for any selected time range.
    rule(52,757,1548,757,ink,2);
    const days=m.rows.slice(-7);
    const label=n>7?t('最近七日','Latest 7'):t('每日净变化','Daily change');
    text(label,52,792,156,21,ink,690);
    const start=218,stop=1322,step=(stop-start)/days.length;
    for(const [i,a] of assets.entries()){
      const y=842+i*51;
      marker(a,62,y,7.5);text(a,84,y,90,24,paint[a],730);
      right(fmt(m.last[a].h,false),1548,y,193,23,ink,690);
    }
    days.forEach((r,i)=>{
      const cx=start+(i+.5)*step;
      if(i===days.length-1)box(start+step*i,770,step,147,'#f0efe7');
      mid(short(r.date),cx,792,step-8,20,i===days.length-1?ink:soft,i===days.length-1?690:500);
      for(const [j,a] of assets.entries()){
        const val=r[a].d;
        mid(fmt(val),cx,842+j*51,step-9,22,tone(val),650);
      }
    });
    right(t('期末持仓 · 枚','Closing units'),1548,792,197,20,soft,610);
    rule(1337,778,1337,908,axisColor);
    rule(52,817,1548,817);rule(52,867,1548,867);
    rule(52,929,1548,929,ink,1.4);

    const notes=[];
    if(m.scope==='source')notes.push(t('两表覆盖地区可能不同','Market coverage may differ'));
    if(m.changed)notes.push(t('区间内披露范围有变','Coverage changed'));
    if(m.skipped)notes.push(t('略去 '+m.skipped+' 个未配对日',m.skipped+' unpaired dates omitted'));
    if(m.last.date!==m.rangeEnd)notes.push(t('截至最后共同披露日','Through last paired session'));
    if(assets.some(a=>!finite(m.total[a].net)))notes.push(t('缺价不估算','Incomplete prices'));
    const source=t('数量单位为枚。估值按每日净变化乘以币安纽约时间 16:00 报价后累加，不代表实际申赎额。',
      'Quantities in coins. Daily changes valued at Binance 16:00 NY prices, not reported fund flows.');
    text(source+(notes.length?'  '+notes.join(' · '):''),52,962,1273,18,soft,500);
    right('@PhyrexNi',1548,962,235,26,ink,740);
  }
  return {snapshot,draw,insight,axis,fmt,width,height};
});
