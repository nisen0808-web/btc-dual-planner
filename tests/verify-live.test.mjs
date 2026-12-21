import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyLive} from '../scripts/verify-live.mjs';

const date='2026-12-18';
const digest = s=>createHash('sha256').update(s).digest('hex').slice(0,12);
function fixture(change=()=>{}, serve=(_meta,body)=>body) {
  const row={date,col:'H',total:42,delta:5,p:[[42,5],[null,0]]};
  const data={BTC:{days:[row]},ETH:{days:[structuredClone(row)]}};
  const market={marketHistory:{BTC:{[date]:4},ETH:{[date]:2}},sipVolume:{
    IBIT:{[date]:[100,1.25]},ETHA:{[date]:[300,5]},ETHB:{[date]:[400,3]}
  }};
  const sheet={date,column:'H',count:1,total:42,delta:5,held:1,complete:1};
  const manifest={updated:date+'T22:00:00Z',sheets:{BTC:sheet,ETH:{...sheet}},
    volumeThrough:{IBIT:date,ETHA:date,ETHB:date}};
  change({data,market,manifest});
  const body='window.ETF_BASE='+JSON.stringify(data)+';\nwindow.ETF_MARKET='+JSON.stringify(market)+';\n';
  manifest.version=digest(body);
  const files={'style.css':'body{}','volume-study.css':'svg{}','data.js':body,
    'metrics.js':'metrics','daily.js':'daily','research.js':'research','research-view.js':'charts',
    'research-view.css':'body{}','volume-study.js':'study','app.js':'app'};
  const html=Object.entries(files).map(([name,content])=>{
    const ref=name+'?v='+(name==='data.js'?date+'-':'')+digest(content);
    return name.endsWith('.css') ? '<link rel="stylesheet" href="'+ref+'">' : '<script src="'+ref+'"></script>';
  }).join('\n');
  files['index.html']=html;
  files['release.json']=JSON.stringify(manifest);
  const calls=[];
  const fetchImpl=async (href,init)=>{
    const link=new URL(href);
    const file=link.pathname.slice('/etf/'.length)||'index.html';
    const mobile=/iPhone/.test(init.headers['User-Agent']||'');
    assert.equal(link.origin,'https://example.invalid');
    assert.equal(link.searchParams.has('check'),!mobile);
    calls.push({file,mobile,version:link.searchParams.get('v')});
    const out=serve({file,mobile},files[file]);
    return new Response(out,{status:out == null ? 404 : 200});
  };
  return {opts:{date,url:'https://example.invalid/etf',read:k=>files[k],fetchImpl},calls,files};
}

test('Public release check verifies desktop and mobile URL variants, including new assets', async ()=>{
  const {opts,calls}=fixture();
  const result=await verifyLive(opts);
  assert.equal(result.date,date);
  assert.equal(result.sip.ETHB.vwap,3);
  assert.equal(calls.length,24);
  for (const variant of [false,true]) {
    assert.ok(calls.some(c=>c.file==='volume-study.css' && c.mobile===variant));
    assert.ok(calls.some(c=>c.file==='data.js' && c.mobile===variant));
  }
});

test('A target date or SIP field mismatch fails before requesting the website',async ()=>{
  const f=fixture();
  await assert.rejects(verifyLive({...f.opts,date:'2026-12-17'}),/BTC local date/);
  assert.equal(f.calls.length,0);
  const bad=fixture(({market})=>market.sipVolume.ETHA[date][1]=null);
  await assert.rejects(verifyLive(bad.opts),/ETHA missing shares or VWAP/);
  const absent=fixture(({market})=>delete market.sipVolume.ETHB[date]);
  await assert.rejects(verifyLive(absent.opts),/ETHB SIP date/);
  const drift=fixture(({manifest})=>manifest.sheets.ETH.total++);
  await assert.rejects(verifyLive(drift.opts),/ETH holdings/);
  const stale=fixture(({manifest})=>manifest.sheets.ETH.date='2026-12-17');
  await assert.rejects(verifyLive(stale.opts),/ETH local date/);
  const missing=fixture(({market})=>delete market.marketHistory.BTC[date]);
  await assert.rejects(verifyLive(missing.opts),/BTC missing NY/);
});

test('An old mobile index, release, script, or stylesheet is a deployment failure even on same-day revisions',async ()=>{
  for (const file of ['index.html','release.json','volume-study.js','style.css','data.js']) {
    const {opts}=fixture(undefined,(info,body)=>{
      if (!info.mobile || info.file !== file) return body;
      if (file==='index.html') return body.replace('data.js?v='+date+'-','data.js?v='+date+'-old-');
      if (file==='release.json') return JSON.stringify({...JSON.parse(body),version:'old'});
      return body + ' ';
    });
    await assert.rejects(verifyLive(opts),/Mobile cached URL/);
  }
});

test('A 404, a modified local asset and an injected asset are rejected',async ()=>{
  const missing=fixture(undefined,({file},body)=>file==='app.js'?null:body);
  await assert.rejects(verifyLive(missing.opts),/HTTP 404/);
  const stale=fixture(); stale.files['style.css']+='\n';
  await assert.rejects(verifyLive(stale.opts),/Local asset version stale/);
  const extra=fixture(undefined,({file},body)=>file==='index.html'?body+'<script src="https://example.invalid/x.js"></script>':body);
  await assert.rejects(verifyLive(extra.opts),/invalid\/duplicate asset/);
  assert.equal(extra.calls.length,2);
});

test('Optional report modules and editorial text are checked like every other deployed asset',async ()=>{
  const modules=['issuer-impact.js','issuer-impact.css','report-archive.js','report-archive.css','editorials.js'];
  const {files,opts}=fixture();
  for (const name of modules) {
    files[name]='custom '+name;
    const ref=name+'?v='+digest(files[name]);
    files['index.html']+=name.endsWith('.css') ? '<link rel="stylesheet" href="'+ref+'">' : '<script src="'+ref+'"></script>';
  }
  const result=await verifyLive(opts);
  for (const name of modules) assert.ok(result.verifiedFiles.includes(name));
  files['editorials.js']+=' revised';
  await assert.rejects(verifyLive(opts),/Local asset version stale: editorials.js/);
});

function dailyFixture(serve,mutate=()=>{}) {
  const f=fixture(undefined,serve);
  const archive={};
  const add=(symbol,day)=>{
    const filename=symbol==='ETF'?'ETF-'+day+'.zip':symbol+'-ETF-'+day+'.png';
    const file='reports/'+day+'/'+filename;
    const bytes=Buffer.concat([Buffer.from([0,255,128]),Buffer.from(filename)]);
    f.files[file]=bytes;
    archive[symbol+'-'+day]=digest(bytes);
    return file;
  };
  const files=[add('BTC',date),add('ETH',date),add('ETF',date),add('BTC','2026-12-17')];
  mutate(archive);
  f.files['index.html']+='<script id="daily-archive" type="application/json">'+JSON.stringify(archive)+'</script>';
  f.opts.reports=true;
  return {...f,downloads:files};
}

test('--reports verifies versioned BTC, ETH and ZIP bytes plus every available historical download',async ()=>{
  const {opts,files,calls,downloads}=dailyFixture();
  const result=await verifyLive(opts);
  assert.deepEqual(result.verifiedReports,downloads);
  for (const file of downloads) {
    const requests=calls.filter(c=>c.file===file);
    assert.deepEqual(requests.map(c=>c.mobile),[false,true]);
    assert.ok(requests.every(c=>c.version===digest(files[file])));
  }
});

test('--reports rejects missing current entries or malformed URLs before requesting any files',async ()=>{
  const bare=fixture();
  await assert.rejects(verifyLive({...bare.opts,reports:true}),/Missing or duplicate daily-archive/);
  for (const mutate of [
    ...['BTC','ETH','ETF'].map(symbol=>a=>delete a[symbol+'-'+date]),
    a=>a['../other-2026-12-01']='feed1234abcd',
    a=>a['BTC-2026-11-31']='feed1234abcd',
    a=>a['ETH-2026-12-22']='feed1234abcd',
    a=>a['ETF-'+date]='old&check=1'
  ]) {
    const {opts,calls}=dailyFixture(undefined,mutate);
    await assert.rejects(verifyLive(opts),/Missing required report|Invalid daily-archive entry/);
    assert.equal(calls.length,0);
  }
});

test('--reports catches stale local files, missing downloads and corrupted mobile or desktop binaries',async ()=>{
  const stale=dailyFixture();
  stale.files[stale.downloads[1]]=Buffer.from('obsolete');
  await assert.rejects(verifyLive(stale.opts),/Local report missing or version stale/);
  const absent=dailyFixture(({file},bytes)=>file.endsWith('.zip')?null:bytes);
  await assert.rejects(verifyLive(absent.opts),/zip\?v=.* HTTP 404/);
  for (const mobile of [false,true]) {
    for (const path of dailyFixture().downloads) {
      const f=dailyFixture((request,bytes)=>{
        if (request.file!==path || request.mobile!==mobile) return bytes;
        // This changes the bytes but gives the same string under lossy UTF-8 decoding.
        const corrupt=Buffer.from(bytes);
        corrupt[1]=254;
        return corrupt;
      });
      await assert.rejects(verifyLive(f.opts),err=>err.message.includes(mobile?'Mobile cached URL':'Fresh URL') &&
        err.message.includes('stale or corrupted report: '+path));
    }
  }
});
