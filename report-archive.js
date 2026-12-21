// The index contains just asset/date/hash triples. Only fetch the selected report.
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.ETF_ARCHIVE=factory(document);
})(globalThis,function(doc){
 'use strict';
 function readIndex(){
  try{return JSON.parse(doc?.querySelector('#daily-archive')?.textContent||'{}')||{}}catch{return {}}
 }
 function file(a,d,index=readIndex()){
  if(!['BTC','ETH','ETF'].includes(a)||!/^\d{4}-\d\d-\d\d$/.test(d)||!/^[a-f0-9]{12}$/.test(index[a+'-'+d]))return null;
  const name=a==='ETF'?'ETF-'+d+'.zip':a+'-ETF-'+d+'.png';
  return {name,url:'reports/'+d+'/'+name+'?v='+index[a+'-'+d],download:a==='ETF'?name:a+'_现货ETF日报_'+d+'.png'};
 }
 function dates(index){
  return [...new Set(Object.keys(index).filter(k=>/^(BTC|ETH)-\d{4}-\d\d-\d\d$/.test(k)&&file(k.slice(0,3),k.slice(4),index)).map(k=>k.slice(4)))].sort().reverse();
 }
 function link(f,label,style=''){
  return '<a class="btn micro '+style+'" href="'+f.url+'" download="'+f.download+'" target="_blank" rel="noopener">'+label+'</a>';
 }
 function pack(d,idx){
  if(!file('BTC',d,idx)||!file('ETH',d,idx))return '';
  const z=file('ETF',d,idx);
  return z?link(z,'双图打包'):'<button type="button" class="btn micro" data-zip-day="'+d+'">双图打包</button>';
 }
 function bar(a,r){
  const idx=readIndex(),list=dates(idx);
  if(!list.length)return '';
  const f=!r.dup&&file(a,r.date,idx);
  return '<div class="archiveStrip"><div>'+(f?'<b>原版日报</b><small>月内、年内及上市以来按持仓差</small>':'<small>当天暂无原版归档</small>')+'</div><div>'+
   (f?'<button class="btn micro" data-do="previewReport">高清预览</button>'+pack(r.date,idx):'')+
   '<button class="btn micro" data-do="viewArchive">历史日报</button></div></div>';
 }
 function open(a,d,modal,preview){
  const idx=readIndex(),all=dates(idx);
  if(!all.length)return;
  let day=all.includes(d)?d:all[0],asset=file(a,day,idx)?a:file('BTC',day,idx)?'BTC':'ETH';
  modal(preview?'高清预览':'历史日报','<div class="archiveView"></div>','reportGallery');
  const box=doc.querySelector('#modal .archiveView');
  function display(focus){
   const i=all.indexOf(day),f=file(asset,day,idx);
   const step=(k,t,n)=>'<button type="button" class="btn micro" data-arc="'+k+'" '+(all[i+n]?'':'disabled')+'>'+t+'</button>';
   const tabs=['BTC','ETH'].map(a=>'<button type="button" class="btn micro" aria-pressed="'+(a===asset)+'" data-arc="'+a+'" '+(file(a,day,idx)?'':'disabled')+'>'+a+'</button>').join('');
   box.innerHTML='<div class="archiveNav"><div role="group" aria-label="选择币种">'+tabs+'</div><div>'+step('older','上一期',1)+
    '<select aria-label="选择归档日期">'+all.map(x=>'<option '+(day===x?'selected':'')+'>'+x+'</option>').join('')+'</select>'+step('newer','下一期',-1)+'</div></div>'+
    '<div class="archivePreview"><img alt="'+day+' '+asset+' 现货 ETF 日报" src="'+f.url+'"></div>'+
    '<div class="archiveNav"><small role="status">共 '+all.length+' 期 · 手机上可长按图片保存</small><div>'+
    '<a class="btn micro" target="_blank" rel="noopener" href="'+f.url+'">打开原图</a>'+link(f,'下载 '+asset,'primary')+pack(day,idx)+'</div></div>';
   box.querySelector('img').onerror=()=>{box.querySelector('[role="status"]').textContent='图片未载入，请尝试打开原图。'};
   if(focus)(box.querySelector(focus+':not(:disabled)')||box.querySelector('select')).focus({preventScroll:true});
  }
  function change(date,selector){
   if(!all.includes(date))return;
   day=date;
   if(!file(asset,day,idx))asset=asset==='BTC'?'ETH':'BTC';
   display(selector);
  }
  box.onchange=e=>{if(e.target.tagName==='SELECT')change(e.target.value,'select')};
  box.onclick=e=>{
   const k=e.target.closest('[data-arc]')?.dataset.arc;
   if(!k)return;
   if(k==='BTC'||k==='ETH')asset=k;
   change(all[all.indexOf(day)+(k==='older'?1:k==='newer'?-1:0)],'[data-arc="'+k+'"]');
  };
  display();
 }
 // Original PNGs are already compressed. Use ZIP STORE for historical pairs,
 // avoiding a second copy of the complete archive in the repository.
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let k=0;k<8;k++)n=(n>>>1)^((n&1)?0xedb88320:0);
  return n>>>0;
 });
 function zip(d,files){
  const [yr,mo,da]=d.split('-').map(Number),date=((yr-1980)<<9)|(mo<<5)|da;
  const body=[],dir=[];let pos=0,size=0;
  for(const [name,data] of files){
   const key=new TextEncoder().encode(name);
   let crc=-1;
   for(const b of data)crc=crcTable[(crc^b)&255]^(crc>>>8);
   const header=new Uint8Array(30+key.length),h=new DataView(header.buffer);
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,date,true);
   h.setUint32(14,~crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
   h.setUint16(26,key.length,true);header.set(key,30);
   const central=new Uint8Array(46+key.length),c=new DataView(central.buffer);
   c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);central.set(header.subarray(4,30),6);
   c.setUint32(42,pos,true);central.set(key,46);
   body.push(header,data);dir.push(central);pos+=header.length+data.length;size+=central.length;
  }
  const end=new Uint8Array(22),e=new DataView(end.buffer);
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);
  e.setUint32(12,size,true);e.setUint32(16,pos,true);
  return new Blob([...body,...dir,end],{type:'application/zip'});
 }
 async function collect(d,idx){
  return Promise.all(['BTC','ETH'].map(async a=>{
   const f=file(a,d,idx);
   if(!f)throw Error('missing original');
   const r=await fetch(f.url,{redirect:'error'});
   if(!r.ok)throw Error('download');
   const data=new Uint8Array(await r.arrayBuffer());
   const digest=await crypto.subtle.digest('SHA-256',data);
   const hash=Array.from(new Uint8Array(digest).slice(0,6),x=>x.toString(16).padStart(2,'0')).join('');
   if(hash!==idx[a+'-'+d])throw Error('stale image');
   return [f.name,data];
  }));
 }
 doc?.addEventListener('click',async e=>{
  const b=e.target.closest('[data-zip-day]');
  if(!b||b.disabled)return;
  const day=b.dataset.zipDay;b.disabled=true;b.textContent='正在打包…';
  try{
   const data=zip(day,await collect(day,readIndex())),anchor=doc.createElement('a');
   anchor.href=URL.createObjectURL(data);anchor.download='ETF-'+day+'.zip';
   b.after(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(anchor.href),60000);
   b.textContent='双图打包';
  }catch{b.textContent='打包失败，重试'}finally{b.disabled=false}
 });
 return {bar,open,dates,file,zip,collect};
});
