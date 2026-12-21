import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildArchive} from '../scripts/report-check.mjs';

const date='2026-12-18', earlier='2026-12-17';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const png=(a,d=date)=>a+'-ETF-'+d+'.png';
const zip='ETF-'+date+'.zip';
const sample=name=>readFileSync(new URL('../reports/'+date+'/'+name,import.meta.url));
const original={BTC:sample(png('BTC')),ETH:sample(png('ETH')),zip:sample(zip)};

function fixture(t) {
  const root=mkdtempSync(join(tmpdir(),'etf-original-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const dir=join(root,'reports',date);
  mkdirSync(dir,{recursive:true});
  const data={}, info={date,template:'phyrex-six-v1',zipSha256:digest(original.zip)};
  const write=(name,content)=>writeFileSync(join(dir,name),content);
  for(const a of ['BTC','ETH']){
    const row=a==='BTC'?{total:1151965.9271,delta:186.683242,seven:-24986.6768}:
      {total:5012359.72786486,delta:22535.44314759,seven:33828.17917845};
    data[a]={days:[{date:earlier},{date,...row}]};
    info[a]={total:String(row.total),delta:String(row.delta),seven:String(row.seven),sha256:digest(original[a])};
    write(png(a),original[a]);
  }
  write(zip,original.zip);
  const save=()=>write('report.json',JSON.stringify(info));
  save();
  return {root,dir,data,info,write,save,
    check:()=>buildArchive(root,data,{requiredDate:date}),remove:name=>rmSync(join(dir,name))};
}

test('Original report release includes versioned images, validated ZIP and partial historical archive',t=>{
  const f=fixture(t),history=join(f.root,'reports',earlier);
  mkdirSync(history);
  const older=Buffer.from(original.ETH);
  older.writeUInt32BE(2400,16);
  older.writeUInt32BE(1830,20);
  writeFileSync(join(history,png('ETH',earlier)),older);
  f.info.BTC.total='1151965.92710010';f.save();
  assert.deepEqual(f.check(),{
    ['ETH-'+earlier]:digest(older).slice(0,12),
    ['BTC-'+date]:digest(original.BTC).slice(0,12),
    ['ETH-'+date]:digest(original.ETH).slice(0,12),
    ['ETF-'+date]:digest(original.zip).slice(0,12)
  });
});

test('Only historical pairs can omit report.json; latest date requires complete set',t=>{
  const f=fixture(t);
  f.remove('report.json');
  assert.throws(f.check,/Missing report.json/);
  assert.equal(Object.keys(buildArchive(f.root,f.data)).length,3);
  f.save();f.remove(zip);
  assert.throws(f.check,/ZIP/);
  f.remove('report.json');
  assert.deepEqual(Object.keys(buildArchive(f.root,f.data)),['BTC-'+date,'ETH-'+date]);
  f.save();
  f.remove(png('ETH'));
  assert.throws(f.check,/original PNG/);
  f.remove('report.json');
  assert.deepEqual(Object.keys(buildArchive(f.root,f.data)),['BTC-'+date]);
  assert.throws(()=>buildArchive(f.root,f.data,{requiredDate:earlier}),/latest record/);
  assert.throws(()=>buildArchive(f.root,f.data,{requiredDate:'2026-12-19'}),/Invalid report date/);
});

test('Reject stale, wrong-asset, incomplete and ambiguous source data or template',t=>{
  const f=fixture(t);
  for(const [key,value] of [['date',earlier],['template','simple'],['ETH',f.info.BTC],['zipSha256','old']]){
    const prev=f.info[key]; f.info[key]=value;f.save();
    assert.throws(f.check,/date or template|data mismatch|ZIP SHA-256/);
    f.info[key]=prev;
  }
  for(const [field,value] of [['total','1151965.92710011'],['delta',null],['seven','0'],['sha256',f.info.ETH.sha256]]){
    const prev=f.info.BTC[field]; f.info.BTC[field]=value;f.save();
    assert.throws(f.check,/data mismatch|PNG SHA-256/);
    f.info.BTC[field]=prev;
  }
  f.save();
  const day=f.data.ETH.days.at(-1);
  day.sevenDup=true;
  assert.throws(f.check,/ambiguous/);
  day.sevenDup=false;
  f.data.ETH.days.push({...day});
  assert.throws(f.check,/ambiguous/);
});

test('Reject swapped images, mismatched dates, wrong size and damaged downloads',t=>{
  const f=fixture(t);
  f.write(png('BTC',earlier),original.BTC);
  assert.throws(f.check,/Unexpected report file/);
  f.remove(png('BTC',earlier));
  f.write(png('BTC'),original.ETH);
  assert.throws(f.check,/PNG SHA-256/);
  const changed=Buffer.from(original.BTC);
  changed.writeUInt32BE(1600,16);
  f.write(png('BTC'),changed);
  assert.throws(f.check,/dimensions/);
  f.write(png('BTC'),changed.subarray(0,50));
  assert.throws(f.check,/Invalid report PNG/);
  f.write(png('BTC'),original.BTC);
  f.write(zip,Buffer.from('stale'));
  assert.throws(f.check,/ZIP SHA-256/);
  f.remove('report.json');
  assert.throws(()=>buildArchive(f.root,f.data),/Invalid ZIP/);
});

test('Hash-matched ZIP must still contain the exact two reviewed PNGs',t=>{
  const f=fixture(t);
  const altered=Buffer.from(original.BTC);
  altered[500]^=1;
  f.write(png('BTC'),altered);
  f.info.BTC.sha256=digest(altered);f.save();
  assert.throws(f.check,/ZIP image mismatch/);
});
