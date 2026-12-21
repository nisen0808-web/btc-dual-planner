// Independent of the UI and the live quote. Only as-of historical prices are used.
(function(root, factory){
  'use strict';
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.ETF_RESEARCH=factory();
})(globalThis,function(){
  'use strict';
  const finite=Number.isFinite;
  const units=n=>Math.round(n*1e8);
  const value=n=>n/1e8;
  const quote=(prices,date)=>finite(prices?.[date]) && prices[date]>0 ? prices[date] : null;
  const horizons=[1,7,30];
  const column=col=>typeof col==='string' && /^[A-Z]+$/.test(col)
    ? [...col].reduce((x,c)=>26*x+c.charCodeAt(0)-64,0) : null;
  const validDay=date=>/^\d{4}-\d\d-\d\d$/.test(date) && finite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0,10)===date;

  // A zero change beside an absent holding is not an observed product.
  // Round-trip the visible source totals, allowing only sub-micro-unit rounding.
  function coverage(funds,r,needsUS){
    if(!Array.isArray(r.p) || r.p.length!==funds.length || !finite(r.delta) ||
       !finite(r.total) || r.total<0 || r.covered===false || r.dup) return null;
    const active=[], regions=new Set();
    let change=0, balance=0;
    for(let i=0;i<funds.length;i++){
      if(!Array.isArray(r.p[i]))return null;
      const [held,d]=r.p[i];
      if(held==null && (d==null || d===0)) continue;
      if(!finite(held) || held<0 || !finite(d)) return null;
      active.push(i);
      regions.add(funds[i].region);
      change+=units(d);
      balance+=units(held);
    }
    if(!active.length || (needsUS && !regions.has('美国')))return null;
    const gap=change-units(r.delta);
    if(Math.abs(balance-units(r.total))>=100 || Math.abs(gap)>=100 ||
       (gap && (Math.abs(r.delta)<.01 || Math.round(value(change)*100)!==Math.round(r.delta*100))))return null;
    return {active,signature:active.join(','),scope:[...regions].sort().join('、')};
  }

  function observations(sheet,end){
    const {days,funds}=sheet;
    const needsUS=funds.some(f=>f.region==='美国');
    const undated=(sheet.loose||[]).map(r=>column(r.col)).filter(finite);
    const records=[null]; // Initial balances must never be treated as purchases.
    for(let i=1;i<=end;i++){
      const r=days[i], before=days[i-1], prev=records[i-1];
      if(!validDay(r.date) || r.date<=before.date || r.date===days[i+1]?.date){
        records.push(null);
        continue;
      }
      const info=coverage(funds,r,needsUS);
      if(!info){records.push(null);continue}
      const a=column(before.col), b=column(r.col);
      const gap=a!=null && b!=null && undated.some(x=>x>Math.min(a,b) && x<Math.max(a,b));
      const linked=prev && !gap && prev.signature===info.signature;
      const block=linked?prev.block:i;
      const sign=Math.sign(units(r.delta));
      const start=linked && sign===prev.sign ? prev.start : i;
      records.push({...info,day:r,block,sign,start});
    }
    return records;
  }

  // Competition ranks: a tied pair in first place is followed by third.
  function assignRanks(groups,field,target){
    groups.sort((a,b)=>b[field]-a[field]);
    groups.forEach((g,i)=>{g[target]=i && groups[i-1][field]===g[field] ? groups[i-1][target] : i+1});
  }

  function leaders(funds,records,prices,span,prior){
    const latest=records.at(-1), map=new Map();
    const first=records.length-span;
    for(const id of latest.active){
      const {name,region,code}=funds[id];
      const key=JSON.stringify([region,name]);
      if(!map.has(key)) map.set(key,{name,region,ids:[],codes:[]});
      map.get(key).ids.push(id);
      map.get(key).codes.push(code);
    }
    const rows=[];
    for(const {name,region,ids,codes} of map.values()){
      let net=0, previous=0, buy=0, priced=0, weighted=0, buyDays=0, pricedDays=0;
      for(let i=prior?first-span:first;i<records.length;i++){
        const d=records[i].day;
        // Net products within an issuer BEFORE selecting positive sessions.
        const n=ids.reduce((s,j)=>s+units(d.p[j][1]),0);
        if(i<first){previous+=n;continue}
        net+=n;
        if(n<=0)continue;
        buy+=n;
        buyDays++;
        const price=quote(prices,d.date);
        if(price!=null){weighted+=n*price;priced+=n;pricedDays++}
      }
      rows.push({name,region,codes,net:value(net),previousNet:prior?value(previous):null,
        previousRank:null,rankChange:null,buyDays,pricedDays,buyQty:value(buy),pricedQty:value(priced),
        avgPrice:buy>0 && buyDays===pricedDays?weighted/buy:null});
    }
    if(prior)assignRanks(rows,'previousNet','previousRank');
    assignRanks(rows,'net','rank');
    if(prior)for(const row of rows)row.rankChange=row.previousRank-row.rank;
    return rows;
  }

  function stats(events,horizon){
    const values=events.map(e=>e.returns[horizon]).filter(finite).sort((a,b)=>a-b);
    const count=values.length, mid=Math.floor(count/2);
    return {horizon,count,
      median:!count?null:count%2?values[mid]:(values[mid-1]+values[mid])/2,
      positivePct:count?100*values.filter(v=>v>0).length/count:null};
  }

  // A run contributes one event, on first reaching the selected length. A
  // later reversal is never required, so results do not depend on hindsight.
  function similar(records,prices){
    const end=records.length-1, last=records[end];
    if(!last?.sign)return null;
    const {sign,start}=last, length=end-start+1;
    const limited=start===last.block && start>1;
    const events=[];
    if(!limited)for(let i=length;i<start;i++){
      const r=records[i];
      if(!r || r.scope!==last.scope || r.sign!==sign || i-r.start+1!==length ||
         (r.start===r.block && r.start>1)) continue;
      const date=r.day.date, entry=quote(prices,date);
      const event={date,start:records[r.start].day.date,returns:{},dates:{}};
      for(const h of horizons){
        const future=records[i+h];
        const target=future?.block===r.block?future.day.date:null;
        const exit=target && quote(prices,target);
        event.dates[h]=target;
        event.returns[h]=entry!=null && exit!=null ? 100*(exit-entry)/entry : null;
      }
      events.push(event);
    }
    events.reverse();
    return {sign,length,limited,from:records[start].day.date,to:last.day.date,
      events,stats:horizons.map(h=>stats(events,h))};
  }

  function analyze(sheet,prices,at=sheet.days.length-1,span=7){
    if(!Number.isInteger(span) || span<1 || span>90)throw new RangeError('披露日数须介于 1 和 90 之间');
    const index=typeof at==='string'?sheet.days.findIndex(r=>r.date===at):at;
    const out={span,available:0,from:null,to:null,previousFrom:null,previousTo:null,
      rows:[],streak:null,warning:''};
    const records=Number.isInteger(index) && index>0 && index<sheet.days.length
      ? observations(sheet,index) : [];
    const latest=records.at(-1);
    if(!latest){
      out.warning='缺少唯一、完整且可核对的独立日变，暂停机构排名。';
      return out;
    }
    out.to=latest.day.date;
    out.available=index-latest.block+1;
    out.streak=similar(records,prices);
    if(out.available<span){
      out.warning='产品范围一致且连续可比的披露日只有 '+out.available+' 天，暂不排名。';
      return out;
    }
    const prior=out.available>=2*span;
    out.from=records[index-span+1].day.date;
    if(prior){
      out.previousFrom=records[index-2*span+1].day.date;
      out.previousTo=records[index-span].day.date;
    }else out.warning='上期可比披露不足 '+span+' 天，仅列本期排名。';
    out.rows=leaders(sheet.funds,records,prices,span,prior);
    return out;
  }
  return {analyze};
});
