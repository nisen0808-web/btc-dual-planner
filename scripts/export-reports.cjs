#!/usr/bin/env node
'use strict';
// Offline export using the site's exact canvas renderer. Optional local dependency:
// @napi-rs/canvas and a Simplified Chinese font, e.g. Microsoft YaHei or Noto Sans CJK SC.
// node scripts/export-reports.cjs --date 2026-12-18 --out ../reports
const {readFileSync, writeFileSync, mkdirSync}=require('node:fs');
const {resolve, join, relative, isAbsolute, sep}=require('node:path');
const {parseArgs}=require('node:util');
const {runInNewContext}=require('node:vm');
const {createCanvas}=require('@napi-rs/canvas');

const {values:opts}=parseArgs({options:{
  date:{type:'string'},out:{type:'string',default:'../reports'},
  issuers:{type:'string',default:'1'},basis:{type:'string',default:'hold'}
}});
if(!['1','7'].includes(opts.issuers)||!['sum','hold'].includes(opts.basis))
  throw Error('Expected --issuers 1|7 and --basis sum|hold');
const root=join(__dirname,'..'), read=name=>readFileSync(join(root,name),'utf8');
const data=read('data.js').trim().split(/\r?\n/);
const field=name=>JSON.parse(data.find(line=>line.startsWith('window.'+name+'='))
  .slice(name.length+8).replace(/;\s*$/,''));
const base=field('ETF_BASE'),market=field('ETF_MARKET');
const date=opts.date??base.BTC.days.at(-1).date;
if(!/^\d{4}-\d\d-\d\d$/.test(date)||(!opts.date&&base.ETH.days.at(-1).date!==date))
  throw Error('Choose a common YYYY-MM-DD disclosure date');
const app=read('app.js'),start=app.lastIndexOf('initState();render();');
if(start<0)throw Error('Check the dashboard entry point before exporting');
const target=resolve(opts.out),dest=relative(root,target);
if(!isAbsolute(dest)&&dest!=='..'&&!dest.startsWith('..'+sep))
  throw Error('Choose an output directory outside the published website');

function render(asset){
  const matches=base[asset].days.filter(r=>r.date===date);
  if(matches.length!==1)throw Error(asset+' requires exactly one disclosure on '+date);
  const qs=new URLSearchParams({asset,date,issuers:opts.issuers,basis:opts.basis});
  const canvas=createCanvas(3200,2440),ctx=canvas.getContext('2d');
  // Some native canvas versions interpret an intermediate CSS weight (650)
  // as the text size. Map to the closest supported face on affected versions.
  ctx.font='650 20px sans-serif';
  if(ctx.measureText('ABC').width>100){
    const font=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx),'font');
    Object.defineProperty(ctx,'font',{get:font.get,set(value){
      font.set.call(this,value.replace(/^\d{3}(?= )/,w=>String(Math.round(+w/100)*100)));
    }});
  }
  ctx.scale(2,2);
  // Stop before DOM rendering, live prices and version polling. Only the
  // repository's local code runs here. The imported records above are JSON.
  const mount={addEventListener(){},querySelector(){return null}};
  const env={
    document:{querySelector:()=>mount,querySelectorAll:()=>[],addEventListener(){}},
    history:{state:null},localStorage:{getItem(){return null},setItem(){}},
    addEventListener(){},location:{hash:'#'+qs,hostname:'',pathname:'/'},
    URLSearchParams,URL,structuredClone,ctx,requestedDate:date,requestedAsset:asset,
    ETF_BASE:base,ETF_MARKET:market,ETF_METRICS:require('../metrics.js'),
    ETF_DAILY:require('../daily.js')
  };
  env.window=env;
  const result=runInNewContext(app.slice(0,start)+`
    initState();
    if(asset!==requestedAsset||current.date!==requestedDate)throw Error('Incorrect disclosure selected');
    const reportForExport=dailyNotes(asset,current).one;
    drawDailyImage(ctx,reportForExport);
    return {asset,date:current.date,col:current.col,total:current.total,
      daily:current.delta,seven:reportForExport.f.net,
      brief:[reportForExport.header,reportForExport.brief,'总持仓 '+digits(current.total,2,8)+' '+asset,volumeLines(asset,[requestedDate]).join('\\n')].filter(Boolean).join('\\n\\n')};
  })();`,env,{filename:'app.js',timeout:15000});
  return {result,png:canvas.toBuffer('image/png')};
}
const output=['BTC','ETH'].map(render);
mkdirSync(target,{recursive:true});
for(const {result,png} of output){
  const file=result.asset+'_现货ETF看板简图_'+date+'.png';
  writeFileSync(join(target,file),png);
  const {brief,...figures}=result;
  writeFileSync(join(target,result.asset+'_现货ETF看板摘要_'+date+'.txt'),brief+'\n','utf8');
  console.log(file,JSON.stringify(figures));
}
