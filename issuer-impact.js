// Issuer impact uses the daily report's comparable rows and merged products.
(function(root, factory){
  if(typeof module==='object' && module.exports)module.exports=factory(require('./daily.js'));
  else root.ETF_IMPACT=factory(root.ETF_DAILY);
})(globalThis,function(daily){
  'use strict';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const fine=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:8});
  function signed(n){
    const v=Math.abs(n);
    return (n>0?'+':n<0?'−':'')+(v&&v<.01?fine:fmt).format(v);
  }
  const priority=[['IBIT','ETHA','ETHB'],['FBTC','FETH'],['GBTC','BTC','ETHE','ETH']];
  const key=g=>JSON.stringify([g.region,g.name]);
  function model(asset,sheet,row,span=1,facts,label){
    if(!daily||!row?.date||![1,7].includes(span))return null;
    const f=facts||daily.facts(asset,sheet,row.index??sheet.days.indexOf(row));
    if(!f||f.row!==row||f.asset!==asset)return null;
    const day=daily.issuers(sheet,f,1);
    if(!day||day.groups.length<2)return null;
    const week=daily.issuers(sheet,f,7);
    const data=span===7?week:day;
    if(!data)return null;
    const groups=data.groups.map(g=>{
      const rank=priority.findIndex(codes=>g.region==='美国'&&g.parts.some(p=>codes.includes(p.code)));
      return {...g,key:key(g),rank:rank<0?priority.length:rank,label:label?label(g):g.name};
    }).sort((a,b)=>a.rank-b.rank);
    return {asset,scope:f.scope,span,from:data.from,to:data.to,net:data.net,counted:data.counted,groups,hasWeek:!!week};
  }
  // Subtract signed changes at source precision, including when two funds offset.
  function summarize(m,keys){
    const wanted=new Set(keys);
    const selected=m.groups.filter(g=>wanted.has(g.key));
    if(!selected.length||selected.length!==wanted.size||selected.length===m.groups.length)return null;
    const parts=selected.flatMap(g=>g.parts);
    const units=selected.reduce((v,g)=>v+Math.round(g.net*1e8),0);
    const rest=(Math.round(m.net*1e8)-units)/1e8;
    const flip=rest*m.net<0;
    const names=selected.map(g=>g.label).join('、');
    const days=m.span===7?m.from+' 至 '+m.to+'（七个交易日）':m.to;
    const detail=selected.map(g=>g.label+'（'+g.parts.map(p=>p.code).join(' + ')+'） '+signed(g.net));
    const text=[days+' · '+m.scope+' '+m.asset+' 现货 ETF 持仓净变化（枚）',
      '全部 '+m.counted+' 只产品合计 '+signed(m.net),...detail,
      ...(selected.length>1?['所选 '+selected.length+' 家合计 '+signed(units/1e8)]:[]),
      '剔除'+names+'后，其余 '+(m.counted-parts.length)+' 只产品合计 '+signed(rest)].join('\n');
    return {selected,names,parts,own:units/1e8,rest,flip,days,text};
  }
  const settings=new Map();
  let active;
  function render(asset,sheet,row,span=1,facts,label){
    const m=model(asset,sheet,row,span,facts,label)||(span===7&&model(asset,sheet,row,1,facts,label));
    if(!m)return '';
    const s=settings.get(asset)||{multi:false,more:false,picked:new Set()};
    // Keep the same issuer when the period changes the ranking. A changed
    // product universe must not silently turn a prior selection into a subset.
    if(!summarize(m,s.picked))s.picked=new Set([m.groups[0].key]);
    if(m.groups.length===2)s.multi=false;
    settings.set(asset,s);
    active={m,s};
    return '<section class="panel issuerImpact" aria-label="机构贡献分析">'+contents(m,s)+'</section>';
  }
  function contents(m,s){
    const a=summarize(m,s.picked);
    const spanButton=(n,name)=>'<button type="button" data-do="issuerSpan" data-v="'+n+'" aria-pressed="'+(n===m.span)+'"'+
      (n===7&&!m.hasWeek?' disabled title="连续七个交易日的产品数据不完整或不可比"':'')+'>'+name+'</button>';
    const control=(id,label,attr='')=>'<button type="button" data-impact="'+id+'" '+attr+'>'+label+'</button>';
    const chips=m.groups.map((g,i)=>{
      const on=s.picked.has(g.key);
      const locked=s.multi&&((on&&s.picked.size===1)||(!on&&s.picked.size===m.groups.length-1));
      const title=locked?(on?'至少选择一家机构':'至少保留一家机构'):g.region+' · '+g.parts.map(p=>p.code).join(' + ');
      return control(i,esc(g.label),'aria-pressed="'+on+'" title="'+esc(title)+'"'+(locked?' aria-disabled="true"':''));
    });
    const count=a.parts.length, names=esc(a.names);
    const amount=n=>'<b class="'+(n>0?'up':n<0?'down':'')+'">'+signed(n)+'</b>';
    const metric=(name,n,hint)=>'<div><span>'+name+'</span>'+amount(n)+'<small>'+hint+'</small></div>';
    const headline=a.flip?'<em>转为净'+(a.rest>0?'增持':'减持')+'</em>':'';
    const period=m.span===7?m.from+' 至 '+m.to:m.to;
    const selected=a.selected.length===1?names:'所选 '+a.selected.length+' 家合计';
    const codes=a.parts.map(p=>esc(p.code)).join(' + ');
    const parts=a.parts.map(p=>'<span>'+esc(p.code)+' '+amount(p.net)+'</span>').join('');
    return '<div class="impactHead"><div><h2>机构贡献分析 · '+esc(m.asset)+'</h2><small>'+esc(m.scope)+' · '+esc(period)+'</small></div>'+
      '<div class="impactTools"><div role="group" aria-label="贡献分析周期">'+spanButton(1,'当日')+spanButton(7,'近七个交易日')+'</div>'+
      control('copy','复制结果')+'</div></div>'+
      '<div class="impactChoices" role="group" aria-label="选择剔除的机构"><span>剔除机构</span>'+chips.slice(0,3).join('')+
      (chips.length>3?control('more',s.more?'收起':'更多机构','aria-expanded="'+s.more+'"'):'')+
      (chips.length>2?control('multi',s.multi?'退出多选':'多选','aria-pressed="'+s.multi+'"'):'')+
      (s.more&&chips.length>3?'<div>'+chips.slice(3).join('')+'</div>':'')+'</div>'+
      '<div aria-live="polite" aria-atomic="true"><div class="impactValues">'+
      metric('全部净变化',m.net,m.counted+' 只产品')+metric(selected,a.own,codes)+
      metric('剔除后'+headline,a.rest,'其余 '+(m.counted-count)+' 只产品')+'</div>'+
      (count>1?'<div class="impactParts">'+(a.selected.length>1?'<strong>'+names+'</strong>':'')+parts+'</div>':'')+'</div>'+
      (!m.hasWeek?'<small>七日数据不完整或产品范围变化，仅列当日。</small>':'')+
      '<div class="impactStatus" role="status"></div>';
  }
  async function copy(box,text){
    const status=box.querySelector('.impactStatus');
    try{
      await navigator.clipboard.writeText(text);
      status.textContent='已复制机构贡献数据';
    }catch{
      const field=document.createElement('textarea');
      field.readOnly=true;
      field.setAttribute('aria-label','机构贡献数据');
      field.value=text;
      status.textContent='浏览器未能自动复制，可手动复制以下内容。';
      status.append(field);
      field.select();
    }
  }
  function change(m,s,id){
    if(id==='more')s.more=!s.more;
    else if(id==='multi'){
      s.multi=!s.multi;
      if(!s.multi)s.picked=new Set([s.picked.values().next().value]);
    }else{
      const g=m.groups[Number(id)];
      if(!g)return;
      const next=s.multi?new Set(s.picked):new Set();
      if(next.has(g.key))next.delete(g.key);else next.add(g.key);
      if(summarize(m,next))s.picked=next;
    }
  }
  if(typeof document!=='undefined')document.addEventListener('click',event=>{
    const el=event.target.closest('.issuerImpact button[data-impact]');
    if(!el||!active||el.getAttribute('aria-disabled')==='true')return;
    const box=el.closest('.issuerImpact'),id=el.dataset.impact,{m,s}=active;
    if(id==='copy')return copy(box,summarize(m,s.picked).text);
    change(m,s,id);
    box.innerHTML=contents(m,s);
    box.querySelector('[data-impact="'+id+'"]')?.focus({preventScroll:true});
  });
  // Resolve saved keys against this date's model. Never carry a previous row's values across dates.
  function selection(m){
    if(!m)return null;
    const keys=settings.get(m.asset)?.picked;
    return (keys&&summarize(m,keys))||summarize(m,[m.groups[0].key]);
  }
  return {render,model,summarize,change,selection};
});
