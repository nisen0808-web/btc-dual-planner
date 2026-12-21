const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
const {execFileSync}=require('node:child_process');
const archive=require('../report-archive.js');
const root=join(__dirname,'..');
const html=fs.readFileSync(join(root,'index.html'),'utf8');
const idx=JSON.parse(html.match(/<script id="daily-archive" type="application\/json">([^<]+)<\/script>/)[1]);
test('归档按实际日期倒序，直接下载与版本一致，坏键不能拼入链接',()=>{
 const days=archive.dates(idx);
 assert.deepEqual(days,[...new Set(days)].sort().reverse());
 assert.ok(days.includes('2026-12-17')&&days.includes('2026-12-18'));
 for(const day of days){
  for(const a of ['BTC','ETH','ETF']){
   const f=archive.file(a,day,idx);
   if(!idx[a+'-'+day]){assert.equal(f,null);continue}
   const img=fs.readFileSync(join(root,'reports',day,f.name));
   const k=require('node:crypto').createHash('sha256').update(img).digest('hex').slice(0,12);
   assert.equal(f.url,'reports/'+day+'/'+f.name+'?v='+k);
  }
 }
 assert.equal(archive.file('BTC','../data.js',idx),null);
 assert.equal(archive.file('ETH','2026-12-18',{'ETH-2026-12-18':'bad"'}),null);
});
test('浏览器打包历史双图，ZIP 文件名和原始字节匹配',async()=>{
 const d='2026-12-17',folder=join(root,'reports',d);
 const files=['BTC','ETH'].map(a=>{const name=archive.file(a,d,idx).name;return [name,fs.readFileSync(join(folder,name))]});
 const blob=archive.zip(d,files);
 assert.equal(blob.type,'application/zip');
 execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['-I','-c',[
  'import io,sys,zipfile,pathlib',
  'z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()))',
  'assert z.namelist()==sys.argv[2:] and z.testzip() is None',
  'for name in z.namelist(): assert z.read(name)==(pathlib.Path(sys.argv[1])/name).read_bytes()'
 ].join('\n'),folder,...files.map(f=>f[0])],{input:Buffer.from(await blob.arrayBuffer())});
});
test('历史压缩包拒绝错误的图片和过期缓存',async()=>{
 const prior=global.fetch;
 try{
  global.fetch=async()=>new Response('old image');
  await assert.rejects(archive.collect('2026-12-17',idx),/stale image/);
  global.fetch=async url=>new Response(fs.readFileSync(join(root,url.split('?')[0])));
  const parts=await archive.collect('2026-12-17',idx);
  assert.deepEqual(parts.map(x=>x[0]),['BTC-ETF-2026-12-17.png','ETH-ETF-2026-12-17.png']);
 }finally{global.fetch=prior}
});
