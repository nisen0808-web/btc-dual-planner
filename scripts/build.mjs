// Run with Node 20+. The optional workbook adapter uses only Python's standard library.
import { readFileSync, writeFileSync, renameSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { renderDocs } from './docs.mjs';
import metrics from '../metrics.js';
import {buildArchive} from './report-check.mjs';

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const read=file=>readFileSync(join(root,file),'utf8');
const hash=text=>createHash('sha256').update(text).digest('hex').slice(0,12);
const {values:args}=parseArgs({options:{
  workbook:{type:'string'}, briefs:{type:'string'}, reports:{type:'boolean',default:false}, 'as-of':{type:'string'}, strict:{type:'boolean',default:false}, market:{type:'string'}, check:{type:'boolean',default:false}
}});
const old=existsSync(join(root,'data.js'))?read('data.js'):'';
const parseField=name=>{
  const line=old.split(/\r?\n/).find(s=>s.startsWith('window.'+name+'='));
  return line?JSON.parse(line.slice(line.indexOf('=')+1).replace(/;$/,'')):null;
};
const base=parseField('ETF_BASE');
const previous=parseField('ETF_MARKET');
const source=args.workbook?JSON.parse(execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),
  [join(root,'scripts/read-workbook.py'),resolve(args.workbook)],{encoding:'utf8',maxBuffer:16*1024*1024})):base;
const update=args.market?JSON.parse(readFileSync(resolve(args.market),'utf8')):{};
const assets=['BTC','ETH'];
const data={}, marketHistory={};
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
function quantity(value){
  if(value===null)return null;
  check(Number.isFinite(value),'Expected a finite number');
  // Round the shortest decimal representation at 8 places, including negative ties.
  const [mantissa,exp='0']=String(Math.abs(value)).split('e');
  const units=Math.round(Number(mantissa+'e'+(Number(exp)+8)));
  check(Number.isSafeInteger(units),'Quantity exceeds precision limit');
  return Math.sign(value)*units/1e8;
}
for(const asset of assets){
  const sheet=source?.[asset];
  check(sheet?.funds?.length&&sheet.days?.length,'Missing '+asset+' data');
  const prices={...previous?.marketHistory?.[asset],...update.marketHistory?.[asset]};
  const out=marketHistory[asset]={};
  let last='';
  const row=(r,dated)=>{
    const label=asset+' '+r.col;
    check(/^[A-Z]{1,3}$/.test(r.col)&&r.p.length===sheet.funds.length,'Invalid layout at '+label);
    if(dated){
      const day=new Date(r.date+'T00:00:00Z');
      check(/^\d{4}-\d\d-\d\d$/.test(r.date)&&day.toISOString().slice(0,10)===r.date&&
        r.date>=last&&![0,6].includes(day.getUTCDay()),'Check record date at '+label);
      check(r.date!==last||(asset==='BTC'&&r.date==='2025-04-02'),'Check duplicate date at '+label);
      check(Number.isFinite(prices[r.date])&&prices[r.date]>0,'Missing 16:00 New York price for '+asset+' '+r.date);
      out[r.date]=prices[r.date];last=r.date;
    }else check(r.date===null,'Expected undated record at '+label);
    check(Number.isFinite(r.total)&&r.total>0,'Invalid total at '+label);
    if(dated&&r!==sheet.days[0])check(Number.isFinite(r.delta),'Missing daily net change at '+label);
    const pairs=r.p.map(([hold,change])=>[quantity(hold),quantity(change)]);
    const total=quantity(r.total),delta=quantity(r.delta);
    const sum=i=>pairs.reduce((v,p)=>v+(p[i]??0),0);
    const tolerance=1e-6;
    const holdGap=asset==='BTC'&&r.date==='2024-06-07'?62284.21991483:0;
    const flowGap=asset==='BTC'&&r.date==='2025-09-22'?-62930.699154:0;
    check(Math.abs(sum(0)-total-holdGap)<tolerance,'Check fund holdings at '+label);
    check(delta===null||Math.abs(sum(1)-delta-flowGap)<tolerance,'Check fund changes at '+label);
    return {date:r.date,col:r.col,total,delta,p:pairs,extra:r.extra.map(quantity)};
  };
  data[asset]={funds:sheet.funds,days:sheet.days.map(r=>row(r,true)),loose:sheet.loose.map(r=>row(r,false))};
  if(base?.[asset]){
    // The ETH worksheet inserts the newest pair on the left, shifting all column letters.
    const counts=new Map();
    for(const {date} of data[asset].days)counts.set(date,(counts.get(date)||0)+1);
    for(const {date} of base[asset].days){
      check(counts.get(date)>0,asset+' history would lose a record on '+date);
      counts.set(date,counts.get(date)-1);
    }
    check(base[asset].loose.every(r=>data[asset].loose.some(s=>s.col===r.col)),asset+' missing undated column');
  }
}
const quote=update.initialQuote??previous?.initialQuote;
check(assets.every(a=>Number.isFinite(quote?.[a])&&quote[a]>0)&&
  Number.isSafeInteger(quote?.stamp)&&quote.stamp>0&&['USD','USDT'].includes(quote?.unit)&&
  ['Binance','Coinbase','Kraken'].includes(quote.vendor),'Invalid reference quote');
const {BTC,ETH,stamp,vendor,unit}=quote;
// Secondary-market shares and per-share VWAP are independent of the workbook
// and the BTC/ETH reference prices. Never substitute a crypto price or a close.
const tickers=['IBIT','ETHA','ETHB'],sipVolume={};
const supplied=update.sipVolume??{};
check(supplied&&typeof supplied==='object'&&!Array.isArray(supplied)&&Object.keys(supplied).every(k=>tickers.includes(k)),'Unsupported SIP symbol');
for(const ticker of tickers){
  const batch=supplied[ticker]??{};
  check(typeof batch==='object'&&!Array.isArray(batch),'Expected date-keyed SIP data for '+ticker);
  const merged={...previous?.sipVolume?.[ticker],...batch};
  const out=sipVolume[ticker]={};
  const cutoff=data[ticker==='IBIT'?'BTC':'ETH'].days.at(-1).date;
  for(const d of Object.keys(merged).sort()){
    const v=merged[d],day=new Date(d+'T00:00:00Z');
    check(/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(+day)&&day.toISOString().slice(0,10)===d&&
     ![0,6].includes(day.getUTCDay())&&d<=cutoff,'Check SIP session '+ticker+' '+d);
    check(Array.isArray(v)&&v.length===2&&Number.isSafeInteger(v[0])&&v[0]>=0&&
     (v[1]===null||Number.isFinite(v[1])&&v[1]>0&&quantity(v[1])===v[1]),'Check shares / VWAP '+ticker+' '+d);
    out[d]=v;
  }
}
const market={marketHistory,initialQuote:{BTC,ETH,stamp,vendor,unit},sipVolume};
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
const body='window.ETF_BASE='+json(data)+';\nwindow.ETF_MARKET='+json(market)+';\n';
const outputs={'data.js':body};
// Preserve the generation timestamp on an unchanged rebuild, including --check.
let last={};
try{last=JSON.parse(read('release.json'))}catch{}
const version=hash(body);
const updated=last.version===version&&Number.isFinite(Date.parse(last.updated))?last.updated:new Date().toISOString();
const sheets=Object.fromEntries(assets.map(a=>{
 const {days}=data[a],r=days.at(-1);
 return [a,{date:r.date,column:r.col,count:days.length,total:r.total,delta:r.delta,
  held:r.p.filter(p=>p[0]!=null).length,complete:r.p.filter(p=>p[0]!=null&&p[1]!=null).length}];
}));
const volumeThrough=Object.fromEntries(tickers.map(k=>[k,Object.keys(sipVolume[k]).at(-1)??null]));
if(args.strict||args['as-of']){
  const day=args['as-of']??sheets.BTC.date;
  for(const a of assets){
    check(sheets[a].date===day&&data[a].days.filter(r=>r.date===day).length===1,a+' expected one latest record on '+day);
    check(sheets[a].complete>0&&sheets[a].complete===sheets[a].held,'Incomplete changes for held funds on '+day);
  }
  if(args.strict)for(const k of tickers){
    check(volumeThrough[k]===day&&sipVolume[k][day][1]>0,'Missing or misaligned SIP data for '+k+' on '+day);
  }
}
outputs['release.json']=JSON.stringify({version,updated,sheets,volumeThrough},null,2)+'\n';
for(const a of assets)metrics.enrich(a,data[a].days,data[a].funds);
const reportDay=args['as-of']??sheets.BTC.date;
const archived=buildArchive(root,data,{requiredDate:args.reports?reportDay:undefined});
const oldBriefs=read('editorials.js').trim().match(/^window\.ETF_EDITORIALS=([\s\S]+);$/);
check(oldBriefs,'Invalid editorials.js');
const editorials=JSON.parse(oldBriefs[1]);
if(args.briefs){
  // Only the two exact dated text files are eligible, never a whole directory.
  const entry={};
  for(const a of assets){
    const name=a+'_现货ETF简介_'+reportDay+'.txt';
    entry[a]=readFileSync(join(resolve(args.briefs),name),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trim();
  }
  editorials[reportDay]=entry;
}
if(args.reports)check(editorials[reportDay],'Missing official introductions for '+reportDay);
for(const [day,notes] of Object.entries(editorials)){
  check(/^\d{4}-\d\d-\d\d$/.test(day)&&notes&&Object.keys(notes).sort().join(',')==='BTC,ETH','Incomplete editorial pair '+day);
  for(const a of assets){
    const text=notes[a],rows=data[a].days.filter(d=>d.date===day);
    check(rows.length===1&&typeof text==='string'&&text.includes(a)&&!/[<>\u0000]/.test(text)&&
      text.includes(Number(day.slice(5,7))+'月'+Number(day.slice(8))+'日'),'Incorrect dated introduction '+a+' '+day);
  }
}
outputs['editorials.js']='window.ETF_EDITORIALS='+JSON.stringify(editorials,null,2).replaceAll('<','\\u003c')+';\n';
Object.assign(outputs,renderDocs(data,read('README.md'),market,editorials,archived));
let html=read('index.html');
const manifest=/<script id="daily-archive" type="application\/json">[^<]*<\/script>/;
check(manifest.test(html),'Missing daily archive in index.html');
html=html.replace(manifest,'<script id="daily-archive" type="application/json">'+json(archived)+'</script>');
for(const file of ['data.js','metrics.js','daily.js','app.js','style.css','volume-study.js','volume-study.css','research.js','research-view.js','research-view.css','editorials.js','report-archive.js','report-archive.css','issuer-impact.js','issuer-impact.css','brief-png.js','duo-brief.js']){
  const version=(file==='data.js'?assets.map(a=>data[a].days.at(-1).date).sort().at(-1)+'-':'')+hash(outputs[file]??read(file));
  const pattern=new RegExp('((?:href|src)="'+file.replace('.','\\.')+')(?:\\?v=[^"]*)?"','g');
  check(html.match(pattern)?.length===1,'Missing or duplicate asset in index.html: '+file);
  html=html.replace(pattern,'$1?v='+version+'"');
}
outputs['index.html']=html;
const changed=Object.entries(outputs).filter(([file,contents])=>!existsSync(join(root,file))||read(file)!==contents);
if(args.check){
  check(!changed.length,'Generated files are stale: '+changed.map(([file])=>file).join(', '));
}else{
  // Validate all products and stage the complete set before replacing the index last.
  const temp=new Map();
  try{
    for(const [file,contents] of changed){
      const tmp=join(root,file+'.'+process.pid+'.tmp');
      writeFileSync(tmp,contents,{flag:'wx'});temp.set(file,tmp);
    }
    for(const [file,tmp] of temp)renameSync(tmp,join(root,file));
  }finally{for(const tmp of temp.values())rmSync(tmp,{force:true})}
}
console.log(assets.map(a=>a+' '+data[a].days.at(-1).date).join(' · '),changed.length?'Updated '+changed.map(([f])=>f).join(', '):'Up to date');

