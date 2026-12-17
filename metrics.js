// Shared by the browser, history tables and regression tests.
// Calculate net quantities at the same 8-decimal precision as the public data.
(function(root,factory){
  'use strict';
  const metrics=factory();
  if(typeof module==='object'&&module.exports)module.exports=metrics;
  else root.ETF_METRICS=metrics;
})(globalThis,function(){
  'use strict';
  const scale=1e8;
  const pct=(x,base)=>Number.isFinite(x)&&base>0?100*x/base:null;
  const direction=(x,threshold=0.01)=>Number.isFinite(x)?(Math.abs(x)<threshold?0:Math.sign(x)):null;
  function enrich(asset,days,funds){
    const us=funds.flatMap((f,i)=>f.region==='美国'?[i]:[]);
    // Previous comparable row at or before each index. A partial report can
    // supply an observed daily change but cannot anchor a holdings ratio.
    const comparable=[];
    let prev=null,initial=null;
    const periods=['month','year','since','week'];
    const windows={};
    for(let i=0;i<days.length;i++){
      const r=days[i];
      const ok=Number.isFinite(r.total)&&(asset!=='BTC'||us.some(j=>Number.isFinite(r.p[j][0])));
      r.covered=ok;
      if(!initial&&ok)initial=r;
      const week=new Date(r.date+'T00:00:00Z');
      week.setUTCDate(week.getUTCDate()-(week.getUTCDay()+6)%7);
      const weekKey=week.toISOString().slice(0,10);
      const keys={month:r.date.slice(0,7),year:r.date.slice(0,4),since:'all',week:weekKey};
      const change=Number.isFinite(r.delta)?Math.round(r.delta*scale):null;
      for(const k of periods){
        if(windows[k]?.key!==keys[k])windows[k]={key:keys[k],base:prev||initial,sum:0,n:0,missing:false};
        const window=windows[k];
        // The initial holdings are a balance, not a purchase.
        if(i>0){
          if(change==null)window.missing=true;
          else {window.sum+=change;window.n++}
        }
        const base=window.base;
        r[k]=ok&&window.n&&!window.missing?window.sum/scale:null;
        if(k==='week')continue;
        r[k+'Pct']=pct(r[k],base?.total);
        r[k+'Hold']=ok&&base&&base!==r?Math.round((r.total-base.total)*scale)/scale:null;
        r[k+'Base']=base?.date??null;
      }
      r.dailyBase=prev?.date??null;
      r.dailyPct=r.deltaPct=ok?pct(r.delta,prev?.total):null;
      const seven=days.slice(Math.max(0,i-6),i+1);
      r.seven=seven.length===7&&seven.every(d=>Number.isFinite(d.delta))
        ?seven.reduce((v,d)=>v+Math.round(d.delta*scale),0)/scale:null;
      r.sevenBase=comparable[i-7]?.date??null;
      r.sevenPct=ok?pct(r.seven,comparable[i-7]?.total):null;
      r.sevenDup=seven.some((d,j)=>d.dup||(j>0&&d.date===seven[j-1].date));
      if(ok)prev=r;
      comparable.push(prev);
    }
    return days;
  }
  return {enrich,direction};
});

