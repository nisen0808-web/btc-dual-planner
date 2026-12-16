import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source = await readFile(new URL('../worker/bitget-public.js', import.meta.url), 'utf8');
const {createBitgetPublicReader} = await import('data:text/javascript;base64,' + Buffer.from(source+'\nexport {createBitgetPublicReader}').toString('base64'));
const expiry = Date.UTC(2027,0,6,8), now = expiry - 46.5 * 3_600_000;
const path = s => new Request('https://planner.test/api/bitget/'+s,{headers:{cookie:'private',authorization:'private'}});
function reader(side,{changeRow = x=>x,changeList = x=>x,pairCoin='USDT',age=0,pagesRead=[]} = {}) {
  const direction = side === 'CALL' ? 1 : 0, tradeTokenId = direction ? 1 : 2, coin = direction ? 'BTC' : 'USDT';
  return createBitgetPublicReader({clock:()=>now,fetchImpl: async(url,opts)=>{
    assert.equal(new URL(url).origin,'https://www.bitget.com');
    assert.equal(opts.method,'POST');assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'manual');
    assert.deepEqual(opts.headers,{accept:'application/json','content-type':'application/json'});
    const pair = {direction,tradeTokenId,productTokenId:1,productTokenName:'BTC',tradeTokenName:coin};
    let data;
    if (url.endsWith('/template/list/v2')) {
      assert.deepEqual(JSON.parse(opts.body),{});
      data=[{tokenId:1,tokenName:'BTC',marketType:1,directionList:[{...pair,marketType:1,preTokenName:pairCoin}]}];
    } else {
      assert.equal(new URL(url).pathname,'/v1/finance/dualInvest/product/list/v3');
      const {pageNum}=JSON.parse(opts.body);
      pagesRead.push(pageNum);
      assert.equal(pageNum,pagesRead.length);
      assert.deepEqual(JSON.parse(opts.body),{productTokenId:1,tradeTokenId,direction,pageNum,pageSize:1000,timeRange:null,expirationTime:null,vipProduct:0});
      const row = {...pair,productSubId:'1505619578880016418',targetPrice:'64500',settleDate:expiry,expirationTime:expiry,
        leaveEndTime:String(expiry-now),leaveEndHours:'46',apy:'204.61',status:2,stickType:0};
      const items = [changeRow(row),{...row,stickType:6},{...row,status:6},{...row,tradeTokenId:4}];
      data={pageProduct:changeList({hasNextPage:false,items,total:items.length,pages:1,page:pageNum})};
    }
    const elapsed=typeof age==='function'?age(data.pageProduct?.page):age;
    return Response.json({code:'200',data},{headers:{date:new Date(now-elapsed).toUTCString()}});
  }});
}
test('both Bitget ordinary BTC dual directions use the official APR and complete interest hours',async()=>{
  for (const [side,coin] of [['CALL','BTC'],['PUT','USDT']]) {
    const response=await reader(side)(path('dual?type='+side));
    assert.equal(response.status,200);
    const {products} = await response.json();
    assert.equal(products.length,1);
    const p=products[0];assert.equal(p.coin,coin);assert.equal(p.direction,side);
    assert.equal(p.strike,64500);assert.equal(p.apr,2.0461);assert.equal(p.days,46/24);
    assert.equal(p.term,2.0461*46/(365*24));assert.equal(p.purchaseEnd,null);
    assert.equal(p.min,null);assert.equal(p.availabilityUntil,now+30_000);
  }
});
function twoPages(list) {
  const first=list.page===1;
  const items=first ? [list.items[0], ...Array(999).fill(list.items[1])] :
    [{...list.items[0],productSubId:'1505619578880016419',targetPrice:'41000'}];
  return {...list,items,pageSize:1000,pages:2,total:1001,hasNextPage:first};
}
test('low-buy includes the last page, uses the oldest page time and shares requests',async()=>{
  const pagesRead=[];
  const handle=reader('PUT',{pagesRead,changeList:twoPages,age:p=>p===1?2000:0});
  const [a,b]=await Promise.all([handle(path('dual?type=PUT')),handle(path('dual?type=PUT'))]);
  assert.equal(a.status,200);
  const json=await a.json();
  assert.deepEqual(await b.json(),json);
  assert.deepEqual(pagesRead,[1,2]);
  assert.deepEqual(json.products.map(p=>p.strike),[64500,41000]);
  assert.equal(json.time,now-2000);
  assert.ok(json.products.every(p=>p.coin==='USDT' && p.time===json.time));
});
test('a missing, repeated, stale or contradictory page never becomes a complete quote',async()=>{
  for (const change of [x=>({...x,page:1}),x=>({...x,items:[]}),x=>({...x,pages:3}),
    x=>({...x,total:1002}),x=>({...x,items:[...x.items,{...x.items[0],productSubId:'1234'}]}),
    x=>({...x,hasNextPage:true}),x=>({...x,items:[{...x.items[0],productSubId:'1505619578880016418'}]}),
    ()=>{throw Error('second page offline');}]) {
    const pagesRead=[];
    const handle=reader('PUT',{pagesRead,changeList:l=>l.page===1?twoPages(l):change(twoPages(l))});
    const resp=await handle(path('dual?type=PUT'));
    assert.equal(resp.status,503);assert.equal((await resp.json()).products,undefined);
    assert.deepEqual(pagesRead,[1,2]);
  }
  const stale=reader('PUT',{changeList:twoPages,age:p=>p===2?31000:0});
  assert.equal((await stale(path('dual?type=PUT'))).status,503);
  const pagesRead=[];
  const huge=reader('PUT',{pagesRead,changeList:l=>({...twoPages(l),pages:9999})});
  assert.equal((await huge(path('dual?type=PUT'))).status,503);
  assert.deepEqual(pagesRead,[1]);
  const truncated=reader('PUT',{changeList:l=>({...twoPages(l),total:1002})});
  assert.equal((await truncated(path('dual?type=PUT'))).status,503);
});
test('Bitget refuses stale, inconsistent or incomplete ordinary product quotes',async()=>{
  for (const options of [{age:30_000},{pairCoin:'USDC'},{changeList:l=>({...l,hasNextPage:true})},
    {changeRow:r=>({...r,leaveEndTime:String(expiry-now+31_000)})},{changeRow:r=>({...r,apy:null})},
    {changeRow:r=>({...r,leaveEndHours:'47'})}]) {
    assert.equal((await reader('CALL',options)(path('dual?type=CALL'))).status,503);
  }
});
test('one expired or almost-expired product does not hide the remaining verified products',async()=>{
  const tweak=list=>({...list,total:list.items.length+17,items:[...list.items,
    {...list.items[0],settleDate:now-1000,leaveEndTime:'0'},
    {...list.items[0],settleDate:now+1800000,expirationTime:now+1800000,leaveEndHours:'0',leaveEndTime:'1800000'}]});
  const response=await reader('CALL',{changeList:tweak})(path('dual?type=CALL'));
  assert.equal(response.status,200);assert.equal((await response.json()).products.length,1);
});
test('Bitget retries one transient limit on the same page only, respecting longer backoff',async()=>{
  for (const wait of ['0','120']) {
    const calls=[];
    const handle=createBitgetPublicReader({clock:()=>now,fetchImpl:async(url,opts)=>{
      if (url.endsWith('/template/list/v2')) return Response.json({code:200,data:[]},{headers:{date:new Date(now).toUTCString()}});
      calls.push(JSON.parse(opts.body).pageNum);
      return new Response(null,{status:429,headers:{'retry-after':wait}});
    }});
    assert.equal((await handle(path('dual?type=PUT'))).status,503);
    assert.deepEqual(calls,wait==='0'?[1,1]:[1]);
  }
});
test('unsupported BTC vanilla options and input errors never query a substitute market',async()=>{
  const r=createBitgetPublicReader({fetchImpl:()=>assert.fail('unexpected upstream read')});
  for (const url of ['market?type=CALL','book?symbol=BTC-261117-64750-C']){
    const v=await r(path(url));assert.equal(v.status,404);
  }
  assert.equal((await r(path('dual?type=CALL&url=abc'))).status,400);
  assert.equal((await r(new Request(path('dual?type=PUT'),{method:'POST'}))).status,405);
});
