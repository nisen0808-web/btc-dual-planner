// Run after deployment from the matching checkout. No published JavaScript is executed.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname, join, resolve} from 'node:path';
import {isDeepStrictEqual, parseArgs} from 'node:util';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const defaultSite = 'https://nisen0808-web.github.io/btc-dual-planner/';
const readLocal = file => readFileSync(join(root, file), 'utf8');
const hash = s => createHash('sha256').update(s).digest('hex').slice(0,12);
const check = (ok, message) => { if (!ok) throw new Error(message); };
const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const assets = ['BTC','ETH'], symbols = ['IBIT','ETHA','ETHB'];

function releaseAssets(html, stage) {
  const urls = new Map();
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    if (/^<link/i.test(tag) && !/\brel=["']stylesheet["']/i.test(tag)) continue;
    const ref = tag.match(/\b(?:src|href)=["']([^"']+)["']/i)?.[1];
    if (!ref) continue;
    // Resolve only the site's own top-level assets, never arbitrary page-supplied URLs.
    const file = ref.match(/^([a-zA-Z0-9_-]+\.(?:js|css))\?v=[\w-]+$/)?.[1];
    check(file && !urls.has(file), stage + ' invalid/duplicate asset or missing version: ' + ref);
    urls.set(file, ref);
  }
  for (const file of ['data.js','metrics.js','daily.js','app.js','style.css','research.js',
    'research-view.js','research-view.css','volume-study.js','volume-study.css']) {
    check(urls.has(file), stage + ' missing asset: ' + file);
  }
  return urls;
}

function inspectData(body, manifest, target) {
  function field(name) {
    const prefix='window.' + name + '=';
    const matches=body.split(/\r?\n/).filter(line=>line.startsWith(prefix));
    check(matches.length === 1,'data.js missing or duplicate ' + name);
    return JSON.parse(matches[0].slice(prefix.length).replace(/;$/,''));
  }
  const data = field('ETF_BASE'), market = field('ETF_MARKET');
  for (const key of assets) {
    const days = data[key]?.days, row = days?.at(-1), sheet = manifest.sheets[key];
    check(row?.date === target && sheet.date === target, key + ' disclosure date is not ' + target);
    check(days.filter(r=>r.date===target).length === 1 && sheet.held > 0 &&
      sheet.complete === sheet.held && Number.isFinite(row.total) && Number.isFinite(row.delta) &&
      row.col === sheet.column && days.length === sheet.count &&
      row.total === sheet.total && row.delta === sheet.delta &&
      row.p.filter(p=>Number.isFinite(p[0])).length === sheet.held &&
      row.p.filter(p=>p.every(Number.isFinite)).length === sheet.complete,
      key + ' holdings do not match release.json');
    const price = market.marketHistory?.[key]?.[target];
    check(Number.isFinite(price) && price > 0, key + ' missing NY 16:00 price');
  }
  const latest = {};
  for (const symbol of symbols) {
    const book = market.sipVolume?.[symbol];
    check(Object.keys(book || {}).sort().at(-1) === target &&
      manifest.volumeThrough?.[symbol] === target, symbol + ' SIP date is not ' + target);
    const [qty, vwap] = book[target] || [];
    check(Number.isSafeInteger(qty) && qty >= 0 &&
      Number.isFinite(vwap) && vwap > 0, symbol + ' missing shares or VWAP on ' + target);
    latest[symbol] = {shares:qty, vwap};
  }
  return latest;
}

export async function verifyLive({
  url=defaultSite, date, fetchImpl=globalThis.fetch, read=readLocal
}={}) {
  const base = new URL(url);
  check(base.protocol === 'https:' && !base.username && !base.password, 'Use an HTTPS site URL without credentials');
  base.hash = base.search = '';
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const local = JSON.parse(read('release.json'));
  const target = date ?? local.sheets?.BTC?.date;
  const day = new Date(target + 'T00:00:00Z');
  check(/^\d{4}-\d\d-\d\d$/.test(target) && Number.isFinite(+day) &&
    day.toISOString().slice(0,10) === target && ![0,6].includes(day.getUTCDay()),'Invalid NY session date');
  check(Number.isFinite(Date.parse(local.updated)), 'Invalid release timestamp');
  for (const k of assets) check(local.sheets?.[k]?.date === target, k + ' local date is not ' + target);
  const localHTML = read('index.html');
  const refs = releaseAssets(localHTML, 'Local');
  const files = new Map();
  for (const [file,ref] of refs) {
    const body = read(file);
    const expected = (file === 'data.js' ? target + '-' : '') + hash(body);
    check(ref === file+'?v='+expected, 'Local asset version stale: ' + file);
    files.set(file, body);
  }
  const data = files.get('data.js');
  check(hash(data) === local.version, 'Local data version disagrees with release.json');
  const sip = inspectData(data, local, target);
  const stamp = Date.now();
  async function get(path, mobile) {
    const link = new URL(path,base);
    const headers = mobile ? {'User-Agent':ua} : {'Cache-Control':'no-cache'};
    if (!mobile) link.searchParams.set('check',String(stamp));
    const response = await fetchImpl(link.href, {
      redirect:'error', signal:AbortSignal.timeout(20000), headers,
      cache:mobile ? 'default' : 'no-store'
    });
    check(response.ok, path + ' HTTP ' + response.status);
    return response.text();
  }
  // Check a new desktop load and the exact URLs a mobile browser receives.
  // This probes CDN responses, not the browser's own local cache or screen layout.
  for (const mobile of [false,true]) {
    const stage = mobile ? 'Mobile cached URL' : 'Fresh URL';
    const [html,release] = await Promise.all([get('',mobile),get('release.json',mobile)]);
    const published = JSON.parse(release);
    check(isDeepStrictEqual(published,local),stage + ' stale or mismatched release.json');
    const actual = releaseAssets(html,stage);
    check(isDeepStrictEqual([...actual],[...refs]),stage + ' stale index.html asset versions or order');
    check(html === localHTML,stage + ' index.html differs from local build');
    await Promise.all([...actual].map(async ([file,ref])=>{
      const served = await get(ref,mobile);
      check(served === files.get(file),stage + ' stale or corrupted asset: '+file);
    }));
  }
  return {url:base.href, date:target, version:local.version, sheets:local.sheets,
    sip, verifiedFiles:[...files.keys()], fresh:true, mobileURLs:true};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const {values} = parseArgs({options:{date:{type:'string'},url:{type:'string'}}});
    console.log(JSON.stringify(await verifyLive(values),null,2));
  } catch (error) {
    console.error('ETF verification failed: ' + error.message);
    process.exitCode=1;
  }
}
