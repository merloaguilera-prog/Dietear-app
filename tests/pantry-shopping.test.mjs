import test from 'node:test';
import assert from 'node:assert/strict';
import {availablePantry, daysUntil, migratePantry, pantryStatus, pantryUseFirst, shoppingWithPantry, quantity} from '../lib/pantry.mjs';
import {price, shoppingBudget} from '../lib/shopping-budget.mjs';
const today='2026-11-30';
const lot=(fields={})=>({id:'a',name:'Arroz',qty:200,unit:'g',expiryDate:'2026-12-01',dateType:'useBy',...fields});
const need=(fields={})=>({text:'Arroz',qty:600,unit:'g',done:false,...fields});
const view=(rows,stock,enabled=true,day=today)=>shoppingWithPantry(rows,stock,enabled,day);

test('use-by dates exclude expired food even after a review; same-day remains available',()=>{
 assert.equal(pantryStatus(lot({expiryDate:'2026-11-29',bestBeforeChecked:true}),today).usable,false);
 assert.equal(pantryStatus(lot({expiryDate:today}),today).usable,true);
 assert.equal(availablePantry([lot({expiryDate:'2026-11-29'})],today).length,0);
});
test('best-before dates require explicit review after the date and retain the original date',()=>{
 const old=lot({dateType:'bestBefore',expiryDate:'2026-11-29'});
 assert.equal(pantryStatus(old,today).usable,false);
 assert.equal(pantryStatus({...old,bestBeforeChecked:true},today).usable,true);
 assert.equal(old.expiryDate,'2026-11-29');
 assert.equal(pantryStatus({...old,dateType:'unknown',bestBeforeChecked:true},today).usable,false);
});
test('invalid dates and unconfirmed dated records are excluded; DST does not change day counts',()=>{
 for(const expiryDate of ['2026-02-31','bad','2026-13-01'])assert.equal(pantryStatus(lot({expiryDate}),today).usable,false);
 assert.equal(pantryStatus(lot({dateType:'unknown'}),today).usable,false);
 assert.equal(daysUntil('2026-03-30','2026-03-28'),2);
 assert.equal(daysUntil('2026-10-26','2026-10-24'),2);
 assert.equal(pantryStatus(lot({qty:0}),today).usable,false);
});
test('migration preserves old dates for review, gives separate lots stable IDs, and never resurrects cleared dates',()=>{
 let n=0;const original=[{name:'Arroz'},{name:'Arroz'}];
 const migrated=migratePantry(original,{arroz:'2026-11-29'},()=>String(++n));
 assert.deepEqual(migrated.map(x=>x.id),['1','2']);
 assert.equal(migrated[0].expiryDate,'2026-11-29');
 assert.equal(pantryStatus(migrated[0],today).usable,false);
 assert.equal(migrated[0].qty,'');
 assert.deepEqual(original,[{name:'Arroz'},{name:'Arroz'}]);
 const cleared={...migrated[0],expiryDate:''};
 assert.equal(migratePantry([cleared],{arroz:'2026-11-29'})[0].expiryDate,'');
 assert.equal(migratePantry(migrated)[1].id,'2');
});
test('600g required minus 0.2kg usable stock leaves 400g, without mutating inventory or plan',()=>{
 const rows=[need()],stock=[lot({qty:'0,2',unit:'kg'})],before=JSON.stringify({rows,stock});
 assert.equal(view(rows,stock)[0].qty,400);
 assert.equal(view(rows,stock)[0].pantryUsed,200);
 assert.equal(JSON.stringify({rows,stock}),before);
 assert.equal(view(rows,stock)[0].qty,400,'recalculating cannot subtract twice');
 assert.equal(view(rows,stock,false)[0].qty,600);
});
test('expired food, uncertain dates, unknown quantities and incompatible units cannot reduce a purchase',()=>{
 for(const stock of [lot({expiryDate:'2026-11-29'}),lot({dateType:'unknown'}),lot({qty:''}),lot({qty:-5}),lot({unit:'ml'})]) {
  assert.equal(view([need()],[stock])[0].qty,600);
 }
 assert.equal(view([need({text:'Leche sin lactosa'})],[lot({name:'Leche'})])[0].qty,600);
 assert.equal(view([need({text:'Salsa'})],[lot({name:'Sal'})])[0].qty,600);
 assert.equal(view([need({text:'  ARROZ  '})],[lot()])[0].qty,400);
});
test('stock is allocated only once across duplicated shopping rows and compatible lots',()=>{
 const rows=view([need({qty:120}),need({qty:120})],[lot({qty:100}),lot({id:'b',qty:50})]);
 assert.deepEqual(rows.map(x=>x.qty),[0,90]);
 assert.equal(rows[0].covered,true);
 assert.equal(rows[1].covered,false);
 assert.equal(view([need({qty:1,unit:'l'})],[lot({qty:250,unit:'ml'})])[0].qty,.75);
});
test('purchase quantities are restored automatically after expiry or removal; stale flags are ignored',()=>{
 const rows=[need({inFridge:true})],stock=[lot({expiryDate:today})];
 assert.equal(view(rows,stock)[0].qty,400);
 assert.equal(view(rows,stock,true,'2026-12-01')[0].qty,600);
 assert.equal(view(rows,[])[0].qty,600);
});
test('quantity changes invalidate a price quote until entered for the quantity to buy',()=>{
 const rows=[need({estimatedPrice:'6'})];
 assert.equal(shoppingBudget(view(rows,[]),'10').total,6);
 assert.equal(shoppingBudget(view(rows,[lot()]),'10').missing,1);
 const quoted={...rows[0],estimatedPrice:'4',priceForQty:400,priceForUnit:'g'};
 assert.equal(shoppingBudget(view([quoted],[lot()]),'10').total,4);
 assert.equal(shoppingBudget(view([quoted],[]),'10').missing,1);
});
test('checking a purchase keeps its bought quantity, quote and stock reservation intact',()=>{
 const bought=need({done:true,purchaseQty:400,pantryReserved:200,estimatedPrice:'4',priceForQty:400,priceForUnit:'g'});
 const rows=view([bought,need({qty:100})],[lot()]);
 assert.equal(rows[0].qty,400);
 assert.equal(rows[0].priceNeedsReview,false);
 assert.equal(rows[1].qty,100);
 assert.equal(view([bought],[],true,'2026-12-05')[0].qty,400);
});
test('missing prices stay unknown, explicit zero is valid, and cents do not accumulate float errors',()=>{
 for(const invalid of ['',null,undefined,'bad',-1,Infinity,'-2','1.234'])assert.equal(price(invalid),null);
 assert.equal(price('0'),0);assert.equal(price('2,50'),2.5);
 const partial=shoppingBudget([{estimatedPrice:'18'},{estimatedPrice:''}],'40');
 assert.equal(partial.total,18);assert.equal(partial.missing,1);assert.equal(partial.remaining,null);
 assert.equal(shoppingBudget([{estimatedPrice:'41'},{}],'40').overBudget,true);
 assert.equal(shoppingBudget([{estimatedPrice:'0.1'},{estimatedPrice:'0.2'}],'1').remaining,.7);
 assert.equal(shoppingBudget([{estimatedPrice:'0'}],'0').complete,true);
 assert.equal(shoppingBudget([{covered:true}],'40').remaining,40);
 assert.equal(shoppingBudget([{estimatedPrice:2}],'').remaining,null);
});
test('unsafe and incomplete quantity text is never treated as a known amount',()=>{
 for(const value of ['',null,undefined,{},'bad','1e3',-1,Infinity])assert.equal(quantity(value),null);
 assert.equal(quantity('0'),0);assert.equal(quantity('0,125'),.125);
});
test('migration normalizes known units but never guesses the meaning of an unknown unit',()=>{
 const rows=migratePantry([lot({unit:' KG '}),lot({unit:'pack'})]);
 assert.equal(rows[0].unit,'kg');assert.equal(rows[1].unit,'');
 assert.equal(view([need()],[rows[1]])[0].qty,600);
});

test('use first orders upcoming eligible packages without resurfacing past dates or empty stock', () => {
 const items = [
   lot({id:'later',expiryDate:'2026-12-03'}),
   lot({id:'reviewed',expiryDate:'2026-11-29',dateType:'bestBefore',bestBeforeChecked:true}),
   lot({id:'preferente',expiryDate:today,dateType:'bestBefore'}),
   lot({id:'caducidad',expiryDate:today}),
   lot({id:'expired',expiryDate:'2026-11-29'}),
   lot({id:'empty',qty:0,expiryDate:today}),
   lot({id:'unknown',expiryDate:today,dateType:'unknown'}),
   lot({id:'beyond',expiryDate:'2026-12-04'}),
 ];
 assert.deepEqual(pantryUseFirst(items,today).map(({item,index})=>[item.id,index]),[['caducidad',3],['preferente',2],['later',0]]);
});
