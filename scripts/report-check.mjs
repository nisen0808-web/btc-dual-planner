// Verify the reviewed originals before their versioned links enter index.html.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

const assets=['BTC','ETH'];
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const check=(ok,message)=>{if(!ok)throw new Error(message)};
const datePattern=/^\d{4}-\d\d-\d\d$/;
function session(date) {
  const day=new Date(date+'T00:00:00Z');
  check(datePattern.test(date)&&Number.isFinite(+day)&&day.toISOString().slice(0,10)===date&&
    ![0,6].includes(day.getUTCDay()),'Invalid report date: '+date);
}

function checkFigures(totals,row,label) {
  check(row.covered!==false&&!row.sevenDup,'Incomplete or ambiguous report data: '+label);
  for(const field of ['total','delta','seven']){
    const raw=totals?.[field], expected=row[field];
    // Account for binary rounding at the 1e-7 boundary for million-unit balances.
    const tolerance=1e-7+Math.abs(expected)*Number.EPSILON;
    check(typeof raw==='string'&&/^[+-]?\d+(?:\.\d+)?$/.test(raw)&&Number.isFinite(expected)&&
      Math.abs(Number(raw)-expected)<=tolerance,'Report data mismatch: '+label+' '+field);
  }
}

// Use one stdlib Python process for the entire archive. Inspect in memory only,
// without extracting filenames or trusting a ZIP's advertised uncompressed size.
const verifyPairs=String.raw`
import json, sys, zipfile
from pathlib import Path
for date in json.load(sys.stdin):
    folder = Path(sys.argv[1]) / date
    names = [f"{symbol}-ETF-{date}.png" for symbol in ("BTC", "ETH")]
    try:
        with zipfile.ZipFile(folder / f"ETF-{date}.zip") as z:
            if sorted(z.namelist()) != names:
                sys.exit("Unexpected ZIP contents: " + date)
            for name in names:
                png = (folder / name).read_bytes()
                if z.getinfo(name).file_size != len(png):
                    sys.exit("ZIP image size mismatch: " + name)
                with z.open(name) as member:
                    if member.read(len(png)+1) != png:
                        sys.exit("ZIP image mismatch: " + name)
    except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as err:
        sys.exit(f"Invalid ZIP {date}: {err}")
`;

export function buildArchive(root,data,{requiredDate}={}) {
  const dir=join(root,'reports'), archive={}, pairs=[];
  const entries=existsSync(dir)?readdirSync(dir,{withFileTypes:true}):[];
  if(requiredDate!=null){
    session(requiredDate);
    for(const a of assets)check(data[a]?.days.at(-1)?.date===requiredDate,
      a+' latest record is not the required report date '+requiredDate);
    check(entries.some(e=>e.name===requiredDate),'Missing original reports for '+requiredDate);
  }
  for(const entry of entries.sort((x,y)=>x.name.localeCompare(y.name))){
    const date=entry.name;
    if(!datePattern.test(date))continue;
    session(date);
    check(entry.isDirectory(),'Invalid report directory: '+date);
    const folder=join(dir,date), zip='ETF-'+date+'.zip';
    const pngName=a=>a+'-ETF-'+date+'.png';
    const names=new Set();
    for(const file of readdirSync(folder,{withFileTypes:true})){
      check(file.isFile()&&(!/\.(png|zip|xls[xmb]?)$/i.test(file.name)||
        [zip,...assets.map(pngName)].includes(file.name)),'Unexpected report file: '+date+'/'+file.name);
      names.add(file.name);
    }
    const present=assets.filter(a=>names.has(pngName(a)));
    const official=names.has('report.json');
    check(date!==requiredDate||official,'Missing report.json for '+date);
    check(present.length&&(!official||present.length===2),'Missing original PNG for '+date);
    // Historical PNGs without a stored ZIP are paired in the browser on demand.
    check(!official||names.has(zip),'Missing official ZIP: '+date);
    check(!names.has(zip)||present.length===2,'ZIP without both original images: '+date);
    const info=official?JSON.parse(readFileSync(join(folder,'report.json'),'utf8')):null;
    if(official)check(info?.date===date&&info.template==='phyrex-six-v1','Invalid report date or template: '+date);
    const hashes=new Set();
    for(const a of present){
      const key=a+'-'+date, rows=data[a]?.days.filter(d=>d.date===date);
      check(rows?.length===1,'Missing or ambiguous report date: '+key);
      const bytes=readFileSync(join(folder,pngName(a)));
      check(bytes.length>44&&bytes.subarray(0,16).toString('hex')==='89504e470d0a1a0a0000000d49484452'&&
        bytes.subarray(-12).toString('hex')==='0000000049454e44ae426082','Invalid report PNG: '+key);
      const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
      check(official?w===3200&&h===2440:w>0&&h>0,'Incorrect report dimensions: '+key);
      const hash=sha256(bytes);
      check(!hashes.has(hash),'Duplicate BTC and ETH image: '+date);
      hashes.add(hash);
      if(official){
        checkFigures(info[a],rows[0],key);
        check(info[a].sha256===hash,'Report PNG SHA-256 mismatch: '+key);
      }
      archive[key]=hash.slice(0,12);
    }
    if(names.has(zip)){
      const hash=sha256(readFileSync(join(folder,zip)));
      if(official)check(info.zipSha256===hash,'Report ZIP SHA-256 mismatch: '+date);
      pairs.push(date);
      archive['ETF-'+date]=hash.slice(0,12);
    }
  }
  if(pairs.length){
    const python=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
    const result=spawnSync(python,['-I','-X','utf8','-c',verifyPairs,dir],{input:JSON.stringify(pairs),encoding:'utf8'});
    if(result.error)throw result.error;
    check(result.status===0,result.stderr.trim()||'Report ZIP validation failed');
  }
  return archive;
}
