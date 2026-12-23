// New York day notes. Only the two source sheets are inputs, never market prices.
(function(root, factory){
  const api = factory();
  if(typeof module === 'object' && module.exports) module.exports = api;
  else root.ETF_DAILY = api;
})(globalThis, function(){
  'use strict';
  const finite = Number.isFinite;
  const units = n => Math.round(n * 1e8);
  const value = u => u / 1e8;
  const total = rows => value(rows.reduce((n, r) => n + units(r.delta), 0));
  const side = n => n > 0 ? '增持' : '减持';
  const amount = new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const detail = new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:8});
  function num(x){
    const n = Math.abs(x);
    return (n > 0 && n < .01 ? detail : amount).format(n);
  }
  function stamp(d, year=false){
    return (year ? d.slice(0,4)+'年' : '') + Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日';
  }

  // Check coverage from the raw holdings, including in the build-time view.
  function profile(sheet, row){
    const regions = new Map(), moves = [];
    let missing = false, balances = 0;
    row.p.forEach(([held,change],i)=>{
      if(!finite(held)){
        if(finite(change) && change !== 0) missing = true;
        return;
      }
      balances += units(held);
      const {region,code} = sheet.funds[i];
      if(!regions.has(region)) regions.set(region,0);
      if(!finite(change)){missing = true;return}
      regions.set(region,regions.get(region)+units(change));
      if(change !== 0) moves.push({code,change});
    });
    // Tiny differences from 8-decimal rounding are tolerated only if they
    // don't change the shown amount. Below 0.01 the full precision matters.
    const movement = [...regions.values()].reduce((sum,v)=>sum+v,0);
    const gap = movement-units(row.delta);
    const matches = gap===0 || (Math.abs(gap)<100 && Math.abs(row.delta)>=.01 &&
      num(value(movement))===num(row.delta));
    const ok = !missing && finite(row.total) && finite(row.delta) && regions.size>0 &&
      matches && Math.abs(balances-units(row.total))<100;
    return {ok, moves, regions, scope:[...regions.keys()].sort().join('、')};
  }

  function drivers(p, delta){
    if(!p.ok || !delta) return null;
    const same = p.moves.filter(x=>Math.sign(x.change)===Math.sign(delta))
      .sort((a,b)=>Math.abs(b.change)-Math.abs(a.change));
    if(!same.length) return null;
    const gross = same.reduce((v,f)=>v+units(f.change),0);
    const top = same.slice(0,Math.abs(units(same[0].change)/gross)>=.8?1:2);
    const group = top.reduce((v,f)=>v+units(f.change),0);
    const others = p.moves.filter(f=>!top.includes(f)).reduce((v,f)=>v+units(f.change),0);
    return {top, count:same.length, gross:value(gross), group:value(group), rest:value(others),
      share:Math.abs(group/gross), regions:[...p.regions].map(([name,v])=>({name,delta:value(v)}))};
  }

  // Classify once per product, after summing each independent seven-day
  // period. A positive difference alone does not imply a positive net.
  const tests={
    all:['全部',()=>true],
    up:['净增持',p=>p.to>0],
    down:['净减持',p=>p.to<0],
    flat:['持平',p=>p.to===0],
    better:['差额为正',p=>p.shift>0],
    less:['减持量减少',p=>p.from<p.to && p.to<0],
    turnUp:['由减转增',p=>p.from<0 && p.to>0],
    turnDown:['由增转减',p=>p.from>0 && p.to<0]
  };
  function groupTotals(rows){
    const sum=key=>rows.reduce((n,p)=>n+units(p[key]),0);
    const from=sum('from'), to=sum('to');
    return {from:value(from),to:value(to),shift:value(to-from)};
  }
  function productGroups(products){
    const groups={};
    for(const [key,[name,match]] of Object.entries(tests)){
      const rows=products.filter(match);
      groups[key]={name,rows,...groupTotals(rows)};
    }
    const {up,down,flat}=groups;
    for(const [group,sign] of [[up,1],[down,-1],[flat,0]]){
      group.previous=products.filter(p=>Math.sign(p.from)===sign).length;
    }
    const gain=units(up.to), loss=-units(down.to);
    const max=up.rows.reduce((v,p)=>Math.max(v,units(p.to)),0);
    const leaders=up.rows.filter(p=>units(p.to)===max);
    // Show shares of net additions only. No division by a portfolio net.
    const lead=leaders.length===1?leaders[0]:null;
    const share=lead?max/gain:null;
    const offset=gain && loss ? Math.min(gain,loss)/Math.max(gain,loss) : null;
    return {groups,lead,share,offset};
  }

  function selectProducts(c,key='all'){
    if(!c?.breakdown) return null;
    const {products,breakdown:{groups}}=c;
    let picked=Object.hasOwn(groups,key)?groups[key]:null;
    if(!picked && /^one-(0|[1-9]\d*)$/.test(key)){
      const p=products[Number(key.slice(4))];
      if(p) picked={name:p.code,rows:[p],...groupTotals([p])};
    }
    if(!picked?.rows?.length) return null;
    const others=products.filter(p=>!picked.rows.includes(p));
    return {...picked,rest:others.length?{count:others.length,...groupTotals(others)}:null};
  }

  function productSummary(c){
    if(!c?.breakdown) return '';
    const {groups:{up,down,flat},lead,share,offset}=c.breakdown;
    const parts=[];
    const concentrated=up.rows.length>1 && share>=.8;
    for(const g of [up,down]){
      if(!g.rows.length) continue;
      parts.push(g.rows.length+' 只产品'+(g.rows.length>1?'合计':'')+g.name+' '+num(g.to)+' 枚');
      if(g===up && concentrated) parts.push('其中 '+fundCode(lead.code)+' 的占比'+(share*100>=99.995?'':'为 ')+percent(share));
    }
    if(flat.rows.length) parts.push(flat.rows.length+' 只持平');
    if(!concentrated && offset && offset<1) parts.push((up.to<-down.to?'增持量抵消了减持量的 ':'减持量抵消了增持量的 ')+percent(offset));
    else if(offset===1) parts.push('增减正好抵消');
    return '近七日，'+parts.join('，')+'。';
  }

  // Both periods use the sheet's daily changes. Never infer a missing value
  // from balances or substitute zero for a product that joins mid-period.
  function comparePeriods(sheet, earlier, recent){
    function period(days){
      const positive=days.filter(d=>d.delta>0).length, negative=days.filter(d=>d.delta<0).length;
      return {days,net:total(days),positive,negative,flat:days.length-positive-negative};
    }
    const before=period(earlier), after=period(recent);
    const difference=(a,b)=>value(units(b)-units(a));
    const shift=difference(before.net,after.net);
    const result={before,after,shift,products:[],reason:'',driver:null,breakdown:null};
    const rows=earlier.concat(recent), products=[];
    for(const [i,fund] of sheet.funds.entries()){
      const cells=rows.map(row=>row.p[i]);
      if(cells.every(c=>!finite(c?.[0]))) continue;
      if(!cells.every(c=>finite(c?.[0])&&finite(c?.[1]))){
        result.reason='两段的产品披露范围有变化，只比较合计，不把缺报当成零。';
        return result;
      }
      const changes=days=>value(days.reduce((n,d)=>n+units(d.p[i][1]),0));
      const from=changes(earlier), to=changes(recent);
      products.push({code:fund.code,from,to,shift:difference(from,to)});
    }
    // Daily tolerance for display cannot be compounded into a fund claim.
    const sum=key=>products.reduce((n,p)=>n+units(p[key]),0);
    if(!products.length){
      result.reason='产品明细与区间合计未完全核平，暂不拆分。';
      return result;
    }
    const gaps=[['前七个交易日',sum('from')-units(before.net)],
                ['近七个交易日',sum('to')-units(after.net)]].filter(([,gap])=>gap!==0);
    if(gaps.length){
      const detail=gaps.map(([label,gap])=>label+'相差 '+Math.abs(value(gap)).toFixed(8)+' 枚').join('，');
      result.reason='按八位小数加总后，产品明细与原表合计未完全核平。'+detail+'。两段只比较原表合计。';
      return result;
    }
    result.products=products.sort((a,b)=>Math.abs(b.shift)-Math.abs(a.shift));
    result.breakdown=productGroups(result.products);
    const top=products[0];
    if(products.length>1 && shift && Math.sign(top.shift)===Math.sign(shift) &&
       Math.abs(top.shift)>Math.abs(shift) && Math.abs(top.shift)>Math.abs(products[1].shift)){
      result.driver={top,from:difference(top.from,before.net),to:difference(top.to,after.net),
        shift:difference(top.shift,shift)};
    }
    return result;
  }

  // The two worksheets run in opposite directions. A dateless source
  // column between two dated ones interrupts continuity in either order.
  const columnNumber=col=>[...col].reduce((n,c)=>26*n+c.charCodeAt(0)-64,0);
  function undatedBetween(sheet,first,last){
    if(!sheet.loose?.length||!first?.col||!last?.col) return null;
    const a=columnNumber(first.col), b=columnNumber(last.col);
    return sheet.loose.find(r=>{
      const x=columnNumber(r.col);
      return x>Math.min(a,b) && x<Math.max(a,b);
    });
  }

  // Remove one original day at a time. A six-day subtotal is never a new
  // seven-day observation. Only the oldest row rolls off at the next step.
  function inspectDays(rows){
    const sum=rows.reduce((s,r)=>s+units(r.delta),0);
    const sign=Math.sign(sum);
    const cases=rows.map(row=>{
      const rest=sum-units(row.delta);
      return {row,remaining:value(rest),flip:sign*Math.sign(rest)<0};
    });
    const rising=cases.filter(x=>x.remaining>0).length;
    const falling=cases.filter(x=>x.remaining<0).length;
    const flips=cases.filter(x=>x.flip).length;
    const flat=cases.length-rising-falling;
    // Most adverse omission for the original direction. Keep ties explicit.
    const stress=sign>0?Math.min(...cases.map(x=>x.remaining)):
      sign<0?Math.max(...cases.map(x=>x.remaining)):null;
    const leaders=cases.filter(x=>x.remaining===stress);
    const base=cases[0].remaining;
    return {cases,rising,falling,flat,flips,stress,leaders,base,balance:base===0?0:-base};
  }

  // Parse the displayed decimal, including a pasted thousands separator.
  // Bound both the input and output so the eighth decimal stays exact.
  function trialNext(check,raw){
    if(!check||typeof raw!=='string')return null;
    const s=raw.trim().replace(/^−/,'-').replaceAll('，',',');
    if(!/^[+-]?(?:(?:\d{1,7}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{0,8})?|\.\d{1,8})$/.test(s))return null;
    const [whole,frac='']=s.replace(/^[+-]/,'').replaceAll(',','').split('.');
    if(whole.length>7)return null;
    const input=(s.startsWith('-')?-1:1)*Number(whole+frac.padEnd(8,'0'));
    const result=units(check.base)+input;
    if(!Number.isSafeInteger(result)||Math.abs(result)>2**52)return null;
    return {input:value(input||0),net:value(result)};
  }

  function facts(asset,sheet,index,lookback=0){
    const {days}=sheet, row=days[index];
    if(!row?.date) return null;
    const prof=profile(sheet,row), d=row.delta;
    const f={asset,row,scope:prof.scope,usable:false,run:0,prior:0,driver:null,window:[],roll:null,comparison:null,dayCheck:null,warning:''};
    if(!finite(d) || !index){
      f.warning=index?'当天没有独立净变化，未用持仓差代算。':'这是首笔持仓记录，未将初始持仓计作当日增持。';
      return f;
    }
    // Each historical report uses the selected column and no later values.
    const duplicate = i => days[i].date === days[i-1]?.date || days[i].date === days[i+1]?.date;
    if(duplicate(index)) f.warning='同日有多列记录，仅列所选原表列的数值。';
    else if(row.covered===false) f.warning='当天美国持仓缺失，仅列已披露地区的汇总。';
    else if(!prof.ok) f.warning='产品明细不完整或与汇总不一致，按原表汇总列示。';
    if(f.warning) return f;
    f.usable=true;
    f.driver=drivers(prof,d);

    // A longer comparison must not extend warnings or alter streaks.
    const trailing=[], depth=Math.max(14,lookback);
    let inStreak=!!d;
    for(let i=index;i>0 && (trailing.length<depth || inStreak);i--){
      const r=days[i];
      const p=i===index?prof:profile(sheet,r);
      const gap=i<index && undatedBetween(sheet,r,days[i+1]);
      if(gap||duplicate(i)||!r.date||(i<index && r.date>=days[i+1].date)||r.covered===false||!p.ok||p.scope!==prof.scope){
        if(gap && (trailing.length<14 || inStreak)) f.gap=gap.col;
        if(inStreak) f.boundary=trailing.at(-1)?.date;
        break;
      }
      trailing.push(r);
      // Read consecutive changes in the current direction, then the opposite.
      if(!inStreak) continue;
      if(!f.prior && Math.sign(r.delta)===Math.sign(d)) f.run++;
      else if(Math.sign(r.delta)===-Math.sign(d)) f.prior++;
      else inStreak=false;
    }
    if(d){
      f.runNet=total(trailing.slice(0,f.run));
      f.priorNet=total(trailing.slice(f.run,f.run+f.prior));
      if(f.prior) f.priorFrom=trailing[f.run+f.prior-1].date;
    }
    if(lookback) f.sample=trailing.slice(0,lookback);
    if(trailing.length>=7){
      f.window=trailing.slice(0,7).reverse();
      f.net=total(f.window);
      f.dayCheck=inspectDays(f.window);
      f.positive=f.window.filter(r=>r.delta>0).length;
      f.negative=f.window.filter(r=>r.delta<0).length;
      if(trailing.length>=8){
        const out=trailing[7];
        f.roll={out,previous:total(trailing.slice(1,8)),shift:value(units(d)-units(out.delta))};
      }
      if(trailing.length>=14) f.comparison=comparePeriods(sheet,trailing.slice(7,14).reverse(),f.window);
    }else if(index>=7) f.warning='近七条记录有重复日期、披露不全、明细差异或地区变化，暂停七日比较。';
    else f.warning='有效记录还不足七个交易日。';
    if(f.gap) f.warning='原表 '+f.gap+' 列未标日期，连续统计不跨过该列。'+
      (!f.window.length?'此后不足七个交易日。':!f.comparison?'此后不足十四个交易日，暂不比较前后两段。':'');
    if(f.boundary) f.warning+='连续变化只从 '+f.boundary+' 起计算，不跨越不可比的记录。';
    return f;
  }

  // Apply each past day to the SAME remaining six days. This is a
  // distribution of single-day changes, not a series of seven-day returns.
  function benchmark(sheet,index,limit=30){
    if(![30,90].includes(limit)) return null;
    const f=facts('',sheet,index,limit);
    if(!f?.dayCheck) return null;
    const target=units(f.dayCheck.balance);
    const rows=f.sample.map(r=>({
      date:r.date,col:r.col,delta:r.delta,net:value(units(r.delta)-target)
    }));
    const above=rows.filter(r=>r.net>0);
    const flat=rows.filter(r=>r.net===0).length;
    const highest=rows.reduce((a,b)=>a.net>=b.net?a:b);
    const lowest=rows.reduce((a,b)=>a.net<=b.net?a:b);
    return {limit,rows,target:f.dayCheck.balance,above:above.length,flat,
      below:rows.length-above.length-flat,latest:above[0]||null,highest,lowest};
  }

  const count = n => ['零','一','两','三','四','五','六','七','八','九','十'][n] || String(n);
  const net = n => n===0 ? '净变化为零' : '净'+side(n)+' '+num(n)+' 枚';
  function breadth(f){
    const flat=7-f.positive-f.negative;
    return '最近七个交易日，净增持 '+f.positive+' 天，净减持 '+f.negative+' 天'+(flat?'，净变化为零 '+flat+' 天':'')+'，合计'+net(f.net)+'。';
  }
  function percent(r){
    const x=Math.abs(r)*100;
    if(x>0 && x<.01) return '不足 0.01%';
    if(x<100 && x>=99.995) return '接近 100%';
    return num(x)+'%';
  }
  // BTC and ETH are also share tickers. Spell them out when used as funds.
  function fundCode(code){
    return code==='BTC'||code==='ETH'?'灰度迷你基金 '+code:code;
  }
  function shortName(g){
    return g.name?.match(/（(贝莱德|灰度|富达|摩根士丹利|富兰克林邓普顿)）/)?.[1]||g.name||'';
  }
  function issuerLabel(g){
    if(g.parts.length>1)return shortName(g)||g.parts.map(p=>p.code).join(' 和 ');
    const code=g.parts[0].code;
    return code==='BTC'||code==='ETH'?fundCode(code):[shortName(g),code].filter(Boolean).join('的 ');
  }
  function internalDivergence(f,sheet){
    const day=issuers(sheet,f,1);
    if(!day||!day.net)return '';
    const pair=day.groups.find(g=>g.parts.length===2&&g.net*day.net<0&&
      g.parts[0].net*g.parts[1].net<0&&Math.min(...g.parts.map(p=>Math.abs(p.net)))>=Math.max(.01,Math.abs(day.net)));
    if(!pair)return '';
    const counter=day.groups.find(g=>g.net*day.net>0&&Math.abs(g.net)>=.01);
    if(!counter)return '';
    const parts=pair.parts.slice().sort((a,b)=>Math.abs(b.net)-Math.abs(a.net));
    const pieces=parts.map(p=>(['BTC','ETH'].includes(p.code)?'迷你基金 ':' ')+p.code+' '+net(p.net));
    return (shortName(pair)?shortName(pair)+'的':'')+pieces.join('，旗下的')+'，两只合计'+net(pair.net)+'。'+issuerLabel(counter)+' '+(counter.parts.length>1?'合计':'')+net(counter.net)+'。';
  }
  function focus(f){
    const g=f.driver, d=f.row.delta;
    if(!g) return '';
    const verb=side(d);
    const names=g.top.map(t=>fundCode(t.code)).join(' 和 '), combined=g.top.length>1?'合计':'';
    if(Math.sign(g.rest)===-Math.sign(d) && Math.abs(g.rest)>=.01){
      return '其中 '+names+' '+combined+net(g.group)+'，其余产品合计'+net(g.rest)+'。';
    }
    if(g.count===1) return '当天只有 '+names+' '+verb+'，共 '+num(g.gross)+' 枚。';
    if(g.count===g.top.length) return names+' 分别'+verb+' '+num(g.top[0].change)+' 枚和 '+num(g.top[1].change)+' 枚。';
    if(g.share>=.8 && Math.abs(g.gross)>=.01){
      return names+' '+combined+net(g.group)+'，占当天总'+verb+'量的 '+percent(g.share)+'。';
    }
    return '当天有 '+g.count+' 只产品'+verb+'，其中 '+names+' '+combined+net(g.group)+'。';
  }

  // Name each product when a combined number would obscure opposite moves.
  // Calculate from the complete pair alone, independently of other listings.
  function splitPair(sheet,w,codes){
    const ids=codes.map(code=>sheet.funds.findIndex(p=>p.code===code));
    if(w.length!==7||ids.includes(-1)||!w.every(r=>ids.every(j=>r.p[j].every(finite))))return '';
    const [a,b]=ids.map(j=>w.reduce((n,r)=>n+units(r.p[j][1]),0));
    if(a*b>=0)return '';
    return codes[0]+' '+net(value(a))+'，'+codes[1]+' '+net(value(b))+'，两只合计'+net(value(a+b));
  }

  // Rank institutions by net movement over one common set of complete dates.
  function weeklyFocus(f,sheet,period='近七个交易日，'){
    if(!f.window.length)return '';
    const split=f.asset==='ETH'&&splitPair(sheet,f.window,['ETHA','ETHB']);
    if(split)return period+split+'。';
    const groups=issuers(sheet,f,7)?.groups;
    if(!groups?.length)return '';
    const up=groups.find(g=>g.net>0),down=groups.find(g=>g.net<0);
    if(!up||!down||Math.min(up.net,-down.net)<.01)return '';
    const label=g=>issuerLabel(g)+' '+(g.parts.length>1?'合计':'')+net(g.net);
    return period+label(up)+'，'+label(down)+'。';
  }

  function relativeDay(r,end){
    return stamp(r.date,r.date.slice(0,4)!==end.date.slice(0,4));
  }

  function contrast(c){
    if(!c) return '';
    const a=c.before.net, b=c.after.net, d=c.driver;
    let start='前七个交易日合计'+net(a)+'，最近七个交易日合计'+net(b)+'。';
    if(!c.shift) start='前后两段各七个交易日，均'+net(a)+'。';
    else if(a*b>0 && Math.abs(c.shift/a)<10 && Math.abs(a)>=.01){
      start='最近七个交易日的净'+side(b)+'量比此前七个交易日'+
        (Math.abs(a)>Math.abs(b)?'少了 ':'多了 ')+percent(c.shift/a)+'。';
    }
    if(!d || Math.abs(d.shift)<.01 || (d.from*d.to>0 && num(d.from)===num(d.to))) return start;
    const p=d.top;
    const turn=p.from*p.to<0;
    const single=turn?'从'+net(p.from)+'转为'+net(p.to):
      p.from*p.to>0?(Math.abs(p.from)>Math.abs(p.to)?'少':'多')+side(p.to)+'了 '+num(p.shift)+' 枚':
      '前七天'+net(p.from)+'，最近七天'+net(p.to);
    const others='其余 '+(c.products.length-1)+' 只产品合计';
    if(d.from*d.to>0){
      const verb=Math.abs(d.from)>Math.abs(d.to)?'降至':'增至';
      return start+'其中 '+fundCode(p.code)+' '+single+'，'+others+'净'+side(d.to)+'量反而从 '+num(d.from)+' 枚'+verb+' '+num(d.to)+' 枚。';
    }
    return start+'其中 '+fundCode(p.code)+' '+single+'，'+others+'在前七天'+net(d.from)+'，最近七天'+net(d.to)+'。';
  }

  function omissionSummary(f){
    const c=f.dayCheck;
    if(!c)return '';
    const counts=[[c.rising,'净增持'],[c.falling,'净减持'],[c.flat,'持平']]
      .filter(([n])=>n).map(([n,label])=>n+' 次'+label).join('、');
    if(!f.net)return '逐日剔除后，剩余六日合计有 '+counts+'。';
    const one=c.leaders[0], date=relativeDay(one.row,f.row);
    if(c.flat||c.leaders.length!==1)return '逐日剔除后，剩余六日合计有 '+counts+'。';
    if(c.flips===1)return '只有剔除'+date+'，剩余六日才会转为'+net(c.stress)+'。';
    if(c.flips>1)return '逐日剔除后，有 '+c.flips+' 次转为净'+side(-f.net)+'。剔除'+date+'后净'+side(-f.net)+'最多，合计 '+num(c.stress)+' 枚。';
    return date+'的净'+side(f.net)+'量最大，达到 '+num(one.row.delta)+' 枚。即使剔除这一天，其余六日仍'+net(c.stress)+'。';
  }

  // Newest first. Only rank within the same direction, never by a signed
  // sort that would treat the smallest outflow as the largest reduction.
  function dayRank(f,limit){
    if(![30,90].includes(limit)||!f?.dayCheck||!(f.sample?.length>=limit))return null;
    const recent=f.sample.slice(0,limit);
    const today=recent[0], sign=Math.sign(units(today.delta));
    if(!sign)return null;
    const size=r=>sign*units(r.delta);
    const same=recent.filter(r=>size(r)>0);
    const last=same.slice(1).find(r=>size(r)>=size(today))||null;
    const previous=same[1]||null;
    const sorted=same.slice().sort((a,b)=>size(b)-size(a));
    let place=0;
    const entries=sorted.map((row,i)=>{
      if(!i||size(row)!==size(sorted[i-1]))place=i+1;
      return {row,place};
    });
    const count=same.length, rank=entries.find(e=>e.row===today).place;
    const tied=entries.filter(e=>e.place===rank).length;
    return {limit,from:recent.at(-1),today,count,rank,tied,entries,last,previous};
  }

  function rankSummary(r){
    if(!r)return '';
    const {today,count,rank,tied,limit,previous}=r;
    const verb=side(today.delta), date=stamp(today.date);
    if(count===1)return '近 '+limit+' 个披露日里，只有'+date+'出现净'+verb+'。';
    const start='近 '+limit+' 个披露日里有 '+count+' 天净'+verb+'，';
    if(tied===count)return start+'每次的净'+verb+'量都一样。';
    const subject=date+'的净'+verb+'量';
    if(rank+tied-1===count){
      const share=Math.abs(units(today.delta)/units(previous.delta));
      const ratio=percent(share);
      const detail=tied===1&&share<.1&&ratio!=='10.00%'?
        '，'+(share<.0001?'还不到':'仅相当于')+'上一次净'+verb+'（'+relativeDay(previous,today)+'）的 '+(share<.0001?'0.01%':ratio):'';
      return start+subject+(tied>1?'并列':'')+'最少'+detail+'。';
    }
    if(rank===1)return start+subject+(tied>1?'并列':'')+'最多。';
    return start+subject+(tied>1?'并列':'')+'排第 '+rank+'。';
  }

  // Compare the two reference products with the rest on the same complete dates.
  // Keep ticker matching independent of source columns and fund ordering.
  function pairSummary(f,sheet){
    const w=f.window, d=f.row.delta;
    if(w.length!==7 || !d) return null;
    const codes=f.asset==='BTC'?['IBIT','FBTC']:['ETHA','ETHB'];
    const ids=codes.map(code=>sheet.funds.findIndex(p=>p.code===code));
    if(ids.includes(-1) || !w.every(r=>ids.every(j=>r.p[j].every(finite)))) return null;
    const pair=w.map(r=>units(r.p[ids[0]][1])+units(r.p[ids[1]][1]));
    const rest=w.map((r,i)=>units(r.delta)-pair[i]);
    const name=codes.join(' 和 ');
    const issuer=f.asset==='ETH'&&ids.every(j=>sheet.funds[j].name?.includes('贝莱德'))?'贝莱德的 ':' ';
    const sum=arr=>value(arr.reduce((a,b)=>a+b,0));
    const split=splitPair(sheet,w,codes);
    const current=stamp(f.row.date)+'，'+f.asset+' 现货 ETF '+net(d);
    if(f.run>=2 && f.run<=7 && Math.abs(d)<Math.abs(w[5].delta) &&
       pair[5]*d>0 && pair[6]*d>0 && rest[5]*d<0 && rest[6]*d>0){
      const change=percent(1-d/w[5].delta);
      const held=sum(pair.slice(-f.run));
      if(held*d<=0 || Math.abs(held)>Math.abs(f.runNet))return null;
      return {
        title:'连续'+count(f.run)+'个交易日'+side(d)+'，当日净'+side(d)+'量减少了 '+change,
        lead:current+'。从'+relativeDay(w[7-f.run],f.row)+'到'+stamp(f.row.date)+'，连续'+count(f.run)+'个交易日合计'+net(f.runNet)+'，其中 '+name+' 合计'+net(held)+'，占 '+percent(held/f.runNet)+'。',
        detail:relativeDay(w[5],f.row)+'，这两只产品合计'+net(value(pair[5]))+'，当天其余产品合计'+net(value(rest[5]))+'。到了'+stamp(f.row.date)+'，两只产品合计'+net(value(pair[6]))+'，其余产品转为'+net(value(rest[6]))+'。'+(split?'近七个交易日，'+split+'。':'')
      };
    }
    const n=pair.filter(x=>x*d>0).length, m=rest.filter(x=>x*d<0).length;
    if(n>=5 && m>=5 && pair[6]*d>0 && rest[6]*d<0 && sum(pair)*d>0 && sum(rest)*d<0){
      const both=split||name+' 合计'+net(sum(pair));
      return {
        title:'近七个交易日，'+name+' 合计后有'+count(n)+'天净'+side(d)+'，其余产品合计有'+count(m)+'天净'+side(-d),
        lead:current+'。其中'+issuer+name+' 合计'+net(value(pair[6]))+'，其余产品合计'+net(value(rest[6]))+'。',
        detail:'近七个交易日，'+both+'，其余产品合计'+net(sum(rest))+'。全部产品合计'+net(f.net)+'。'
      };
    }
    return null;
  }

  function report(asset,sheet,index){
    const f=facts(asset,sheet,index,90);
    if(!f) return null;
    const {row,scope,run,prior,runNet,priorNet,driver,window:w}=f;
    const d=row.delta, subject=asset+' 现货 ETF', n=finite(d)?net(d):'', date=stamp(row.date);
    const header=row.date+'（纽约时间） · '+subject+(scope?' · '+scope:'')+' · 原表 '+row.col+' 列';
    let title='', lead='', detailLine='';
    if(!f.usable){
      title=finite(d)?'所选列'+n:'当日没有可用的净变化数据';
      lead='原表总持仓为 '+num(row.total)+' 枚。';
    }else if(d===0){
      title='当天持仓净变化为零';
      lead=w.length?breadth(f):'原表总持仓为 '+num(row.total)+' 枚。';
      detailLine=weeklyFocus(f,sheet,'同期，');
    }else{
      const verb=side(d), opposite=d>0?'减持':'增持';
      const reversal=run===1 && prior>=2, split=run>=2 && run<7 && w.length && prior>=7-run;
      const current=date+'，'+subject+' '+n+'。';
      const focusLine=focus(f);
      const pair=pairSummary(f,sheet);
      if(pair){
        title=pair.title;
        lead=pair.lead;
        detailLine=pair.detail;
      }else if(reversal){
        const small=Math.abs(d)<Math.abs(priorNet), left=value(units(priorNet)+units(d));
        const what=d>0?'补回':'回吐';
        const pct=percent(d/priorNet);
        const modest=Math.abs(d/priorNet)<.1 && pct!=='10.00%';
        title=small?'转为'+verb+'，'+(modest?'只':'')+what+'了此前'+count(prior)+'天'+opposite+'量的 '+pct:
          '一天的'+verb+'量'+(left?'超过':'抵消')+'了此前'+count(prior)+'天的全部'+opposite+'量';
        const regions=driver?.regions;
        const pair=regions?.length===2&&regions.every(r=>r.delta*d>0 && Math.abs(r.delta/d-.5)<.05);
        lead=date+'，'+subject+' '+n+(pair?'，'+regions.map(r=>r.name).join('和')+'的产品各占约一半':'')+'。此前'+count(prior)+'个交易日合计'+net(priorNet)+'，'+
          (small?(prior===6?'最近七个交易日仍':'算上这一天，仍')+net(left)+'。':left?'一天就全部抵消，还多'+verb+'了 '+num(left)+' 枚。':'两者正好抵消。');
        const internal=internalDivergence(f,sheet);
        const splitClasses=f.asset==='ETH'&&splitPair(sheet,w,['ETHA','ETHB']);
        detailLine=(internal||weeklyFocus(f,sheet)||(pair?'':focusLine))+
          (internal&&splitClasses?'近七个交易日，'+splitClasses+'。':'')+
          (w.length&&prior!==6?'全部产品七日合计'+net(f.net)+'。':'');
      }else if(split){
        const front=total(w.slice(0,7-run)), start=run===6?'第一天':'前'+count(7-run)+'天', end=count(run);
        const full=Math.abs(runNet)>=Math.abs(front);
        title='连续'+end+'天'+verb+'，'+(full?(d>0?'补回':'抵消')+'了'+start+'的全部'+opposite:'七日合计仍是净'+opposite);
        lead='最近七个交易日，'+start+net(front)+'，后'+end+'天'+net(runNet)+'，七天合计'+net(f.net)+'。';
        detailLine=current+focusLine+weeklyFocus(f,sheet);
      }else{
        title=run>=2?'连续'+count(run)+'个交易日'+verb+'，合计'+net(runNet):
          (prior?'由'+opposite+'转为'+verb+'，当天'+n:'当天'+n);
        lead=current+focusLine;
        if(w.length && run>=7) detailLine='最近七个交易日每天都在'+verb+'，共'+net(f.net)+'。当日'+verb+'量占其中的 '+percent(d/f.net)+'。';
        else if(w.length) detailLine=breadth(f);
        if(w.length) detailLine+=weeklyFocus(f,sheet,'同期，');
      }
    }
    const ranking=dayRank(f,90)||dayRank(f,30);
    const rankLine=rankSummary(ranking);
    const paragraphs=[lead,rankLine,detailLine].filter(Boolean);
    const comparisonLine=contrast(f.comparison);
    const productLine=productSummary(f.comparison);
    const omissionLine=omissionSummary(f);
    const text=[header,title,...paragraphs,omissionLine,[comparisonLine,productLine].filter(Boolean).join('\n'),f.warning].filter(Boolean).join('\n\n');
    const brief=[f.usable&&d?'':title,lead,detailLine,f.warning].filter(Boolean).join('\n');
    return {f,header,title,paragraphs,ranking,rankLine,omissionLine,comparisonLine,productLine,text,brief};
  }

  // Use the same set of disclosed products on every date. An unavailable
  // balance paired with a zero in the source is not a reported holding.
  // Read backwards only through comparable rows with the same active products.
  function streak(sheet,f,name,region,parts){
    const ids=sheet.funds.flatMap((p,i)=>p.name===name&&p.region===region?[i]:[]);
    const active=new Set(parts.map(p=>p.id));
    const rows=f.sample?.length?f.sample:f.window?.length?[...f.window].reverse():[f.row];
    let length=0,sign=0,sum=0;
    for(const r of rows){
      if(ids.some(i=>active.has(i)!==finite(r.p[i][0]) || (active.has(i)&&!finite(r.p[i][1]))))break;
      const n=parts.reduce((t,p)=>t+units(r.p[p.id][1]),0);
      if(!n || (length && sign!==Math.sign(n)))break;
      sign=Math.sign(n);length++;sum+=n;
    }
    return {length,net:value(sum),limited:length>0 && length===rows.length};
  }

  // Compare opposing *net* positions after merging products, in the original units.
  function offset(groups){
    let up=0,down=0,inc=0,dec=0;
    for(const g of groups){
      const n=units(g.net);
      if(n>0){up+=n;inc++}
      if(n<0){down-=n;dec++}
    }
    return {up:value(up),down:value(down),inc,dec,
      percent:up&&down?100*Math.min(up,down)/Math.max(up,down):null};
  }

  // One pass for the overview and historical sort. Tests compare every flag to facts().
  function sevenCoverage(sheet){
    let run=0,scope=null;
    return sheet.days.map((r,i,days)=>{
      if(!i||r.covered===false||!r.date||days[i-1]?.date===r.date||days[i+1]?.date===r.date){
        run=0;scope=null;return false;
      }
      const p=profile(sheet,r);
      if(!p.ok){run=0;scope=null;return false}
      if(p.scope!==scope||r.date<=days[i-1].date||undatedBetween(sheet,days[i-1],r))run=0;
      scope=p.scope;
      return ++run>=7;
    });
  }

  function highlights(f){
    if(!f?.usable || !f.sample?.length)return [];
    const series=f.sample, today=f.row, d=today.delta, out=[];
    const before=series.slice(1), prior=Math.sign(before[0]?.delta);
    if(prior && prior!==Math.sign(d)){
      let n=0;
      for(const r of before){if(Math.sign(r.delta)!==prior)break;n++}
      if(n>=3)out.push('此前连续 '+n+' 日净'+side(prior)+'，今日'+(d?'转为净'+side(d):'净变化为零'));
    }
    const span=series.length>=90?90:series.length>=30?30:0;
    if(span){
      const sample=series.slice(0,span), old=sample.slice(1);
      const rank=1+old.filter(r=>Math.abs(r.delta)>Math.abs(d)).length;
      const tied=old.some(r=>Math.abs(r.delta)===Math.abs(d));
      if(d && rank<=3)out.push('单日净变化绝对值在近 '+span+' 日'+(tied?'并列':'')+'第 '+rank);
      const same=old.every(r=>r.p.every(([h],i)=>finite(h)===finite(today.p[i][0])));
      if(same && old.every(r=>today.total>r.total))out.push('总持仓创近 '+span+' 日新高');
      if(same && old.every(r=>today.total<r.total))out.push('总持仓创近 '+span+' 日新低');
    }
    return out;
  }

  function issuers(sheet,f,span=1){
    if(!f?.usable || !Number.isInteger(span)||span<1||span>90)return null;
    const rows=span===1?[f.row]:span===7?f.window:(f.sample||[]).slice(0,span).reverse();
    if(rows.length!==span)return null;
    const buckets=new Map();
    let counted=0;
    for(let i=0;i<sheet.funds.length;i++){
      const fund=sheet.funds[i], cells=rows.map(r=>r.p[i]);
      if(cells.every(([h,d])=>h==null && (d==null || d===0)))continue;
      if(cells.some(([h,d])=>!finite(h)||!finite(d)))return null;
      const key=JSON.stringify([fund.region,fund.name]);
      if(!buckets.has(key))buckets.set(key,{name:fund.name,region:fund.region,parts:[],daily:Array(span).fill(0)});
      const g=buckets.get(key);
      let change=0;
      cells.forEach(([,d],j)=>{change+=units(d);g.daily[j]+=units(d)});
      g.parts.push({id:i,code:fund.code,net:value(change)});
      counted++;
    }
    if(!buckets.size)return null;
    const groups=Array.from(buckets.values());
    for(let j=0;j<span;j++){
      const reported=rows[j].delta;
      const raw=groups.reduce((n,g)=>n+g.daily[j],0);
      if(!finite(reported)||Math.abs(raw-units(reported))>=100)return null;
    }
    const net=total(rows);
    const ranked=groups.map(({name,region,parts,daily})=>{
      const amount=daily.reduce((a,b)=>a+b,0);
      return {name,region,parts,streak:streak(sheet,f,name,region,parts),net:value(amount),rest:value(units(net)-amount),
        up:daily.filter(n=>n>0).length,down:daily.filter(n=>n<0).length};
    }).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net)||a.parts[0].id-b.parts[0].id);
    const residual=units(net)-ranked.reduce((n,g)=>n+units(g.net),0);
    if(residual && (Math.abs(net)<.01 || num(value(units(net)-residual))!==num(net)))return null;
    return {span,from:rows[0].date,to:f.row.date,net,counted,groups:ranked,offset:offset(ranked)};
  }

  return {issuers,highlights,offset,sevenCoverage,facts,report,selectProducts,trialNext,benchmark,dayRank};
});
