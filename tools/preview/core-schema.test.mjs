import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Liquid} from 'liquidjs';
const source=readFileSync(new URL('../../shopify/snippets/hs-schema.liquid',import.meta.url),'utf8');
const engine=new Liquid();engine.registerFilter('json',v=>JSON.stringify(v));engine.registerFilter('asset_url',v=>'//cdn.example.test/'+v);engine.registerFilter('image_url',v=>'//cdn.example.test/'+v);
const handles=['your-dogs-illustrated-mug','your-dogs-personality-blanket','your-dogs-portrait'];
const catalog=Object.fromEntries(handles.map((handle,i)=>[handle,{title:['Illustrated mug','Word-free sherpa blanket','Portrait'][i],available:true,url:'/products/'+handle}]));
async function render(data){const html=await engine.parseAndRender(source,data);return JSON.parse(html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];}
test('home schema lists only the three available core products and describes artwork-only gifts',async()=>{
 const graph=await render({kind:'home',all_products:{...catalog,'the-tree-ornament':{title:'Old ornament',available:true,url:'/products/the-tree-ornament'}}});
 const list=graph.find(x=>x['@type']==='ItemList').itemListElement;
 assert.deepEqual(list.map(x=>x.url),handles.map(x=>'https://heartside.io/products/'+x));assert.deepEqual(list.map(x=>x.position),[1,2,3]);
 const description=graph.find(x=>x['@type']==='Organization').description;
 assert.match(description,/sherpa blanket/);assert.match(description,/no words printed/);assert.match(description,/note in the dog's voice comes in the box/);assert.doesNotMatch(description,/carry the owner's approved note/);assert.match(description,/unframed or framed/);assert.doesNotMatch(description,/ornament|Free US shipping/i);
});
test('unavailable or missing core entries do not create stale catalog links or invalid JSON',async()=>{
 const graph=await render({kind:'home',all_products:{[handles[0]]:{...catalog[handles[0]],available:false},[handles[2]]:catalog[handles[2]]}});
 assert.deepEqual(graph.find(x=>x['@type']==='ItemList').itemListElement.map(x=>[x.position,x.name]),[[1,'Portrait']]);
 assert.deepEqual((await render({kind:'home',all_products:{}})).find(x=>x['@type']==='ItemList').itemListElement,[]);
});
// 10 Nov 2026: shipping is free on every US order (live shipping policy), so a zero US rate is true now;
// it carries the policy's 2 to 5 business days to print and 3 to 7 to deliver.
test('product offers use actual variant prices, preserve the framed/unframed family, and carry the free US shipping terms',async()=>{
 for(const [index,prices] of [[0,[4500]],[1,[12900]],[2,[5900,11900]]]){
  const product={...catalog[handles[index]],description:index===1?'Word-free personalized artwork on a 50 x 60 in sherpa blanket.':'Approved personalized artwork.',images:[],variants:prices.map((price,i)=>({id:100+i,title:index===0?'11 oz':index===1?'50 x 60 in':i?'Framed':'Unframed',price,available:true,sku:'sku'+i}))};
  const graph=await render({kind:'product',product,cart:{currency:{iso_code:'USD'}}});
  const item=graph.find(x=>x['@type']==='Product');assert.deepEqual(item.offers.map(x=>x.price),prices.map(x=>x/100));
  assert.ok(item.offers.every(x=>x.shippingDetails.shippingRate.value===0&&x.shippingDetails.shippingRate.currency==='USD'&&x.shippingDetails.shippingDestination.addressCountry==='US'&&x.shippingDetails.deliveryTime.handlingTime.maxValue===5&&x.shippingDetails.deliveryTime.transitTime.maxValue===7));assert.ok(item.offers.every(x=>x.url.startsWith('https://heartside.io'+product.url+'?variant=')));
  product.variants[0].price+=100;const changed=(await render({kind:'product',product})).find(x=>x['@type']==='Product');assert.equal(changed.offers[0].price,prices[0]/100+1);
 }
});

test('the home graph answers the common questions from the live policies, and the Answers library lists every article',async()=>{
 // the Christmas answer, on the last second of its last order day in the East and one second later
 const at=async(when)=>{mock.timers.enable({apis:['Date'],now:Date.parse(when)});try{return (await render({kind:'home',all_products:catalog})).find(x=>x['@type']==='FAQPage');}finally{mock.timers.reset();}};
 const faq=await at('2026-12-05T04:59:59Z'),after=await at('2026-12-05T05:00:00Z');
 const text=JSON.stringify(faq);
 assert.equal(after.mainEntity.length,faq.mainEntity.length-1);assert.doesNotMatch(JSON.stringify(after),/December|Christmas/);
 for(const fact of ['$45','$129','$59','$119','December 4','30 days','free digital card']) assert.ok(text.includes(fact),fact);
 assert.doesNotMatch(text,/ornament/i);
 const html=await engine.parseAndRender(source,{kind:'answers',blog:{url:'/blogs/answers',articles:[{title:'A?',url:'/blogs/answers/a'},{title:'B?',url:'/blogs/answers/b'}]}});
 const page=JSON.parse(html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1]);
 assert.equal(page['@type'],'CollectionPage');
 assert.deepEqual(page.mainEntity.itemListElement.map(x=>x.url),['https://heartside.io/blogs/answers/a','https://heartside.io/blogs/answers/b']);
});
