"use client";
import {useMemo} from "react";
import {foodKey,quantity,shoppingQuantityLabel} from "../lib/pantry.mjs";
import {shoppingBudget} from "../lib/shopping-budget.mjs";

const norm=value=>String(value||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const AISLES=[
  ["Fruta y verdura","🥦",["tomate","lechuga","calabacin","cebolla","ajo","patata","zanahoria","verdura","fruta","manzana","platano","aguacate","brocoli"]],
  ["Carnicería y huevos","🍗",["pollo","pavo","carne","ternera","cerdo","huevo"]],
  ["Pescadería","🐟",["pescado","merluza","salmon","atun","sardina"]],
  ["Lácteos y refrigerados","🥛",["leche","yogur","queso","lacteo"]],
  ["Pan, arroz y pasta","🥖",["pan","arroz","pasta","avena","cereal","harina"]],
  ["Legumbres y conservas","🫘",["lenteja","garbanzo","judia","legumbre","conserva"]],
  ["Despensa","🫒",["aceite","sal","especia","fruto seco","almendra","nuez"]]
];
const aisleFor=name=>{
  const text=norm(name);
  const match=AISLES.find(([, ,words])=>words.some(word=>text.includes(word)));
  return match?match.slice(0,2):["Otros","🛒"];
};
export default function SmartShopping({shopping,view,setShopping,fridge,profile,setProfile,flash}){
  const summary=shoppingBudget(view,profile.shoppingBudget);
  const pending=view.filter(item=>!item.done&&!item.covered);
  const covered=view.filter(item=>item.covered).length;
  const duplicates=useMemo(()=>{
    const counts={};
    shopping.forEach(item=>{const key=foodKey(item.name||item.text);counts[key]=(counts[key]||0)+1;});
    return Object.values(counts).filter(count=>count>1).length;
  },[shopping]);
  const money=value=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(value);
  function setPrice(index,value){
    const current=view[index];
    setShopping(list=>list.map((item,i)=>i===index?{...item,estimatedPrice:value,priceForQty:quantity(current.qty),priceForUnit:item.unit||''}:item));
  }
  function order(){
    const rank=name=>{
      const label=aisleFor(name)[0];
      const position=AISLES.findIndex(([aisle])=>aisle===label);
      return position<0?99:position;
    };
    setShopping(list=>[...list].sort((a,b)=>rank(a.name||a.text)-rank(b.name||b.text)||String(a.name||a.text).localeCompare(String(b.name||b.text),"es")));
    flash("🛒 Lista ordenada por pasillos");
  }
  if(!shopping.length)return null;
  return <section aria-label="Resumen inteligente de la compra" className="smartShopping">
    <div className="gentleResult" role="region" aria-label="Presupuesto de la compra">
      <b>💶 Presupuesto de la compra</b>
      <label>Presupuesto máximo (€)<input inputMode="decimal" value={profile.shoppingBudget??""} onChange={event=>setProfile(current=>({...current,shoppingBudget:event.target.value}))} placeholder="Ej.: 80"/></label>
      <span>{summary.complete?'Estimación completa: ':'Subtotal conocido: '}<b>{money(summary.total)}</b></span>
      {summary.missing>0&&<span role="status">{summary.missing} precio(s) pendientes o por revisar. El total final y el margen aún no están calculados.</span>}
      {summary.overBudget&&<span role="alert">La {summary.complete?'estimación':'parte conocida'} supera el presupuesto en {money(summary.total-summary.budget)}.</span>}
      {summary.remaining!==null&&summary.remaining>=0&&<span>Margen estimado: {money(summary.remaining)}.</span>}
      {profile.shoppingBudget!==''&&profile.shoppingBudget!=null&&summary.budget===null&&<span role="status">Revisa el presupuesto: escribe una cantidad válida en euros.</span>}
    </div>
    <div className="shoppingCounts">
      <article className="gentleResult"><b>🛒 {pending.length}</b><span>Pendientes de compra</span></article>
      <article className="gentleResult"><b>🧊 {covered}</b><span>Cubiertos en casa</span></article>
      <article className="gentleResult"><b>🔁 {duplicates}</b><span>Productos repetidos</span></article>
    </div>
    <div className="branchActions">
      <button type="button" onClick={order}>🧭 Ordenar por pasillos</button>
      <button type="button" aria-pressed={profile.shoppingUsePantry===true} onClick={()=>{setProfile(current=>({...current,shoppingUsePantry:!current.shoppingUsePantry}));flash(profile.shoppingUsePantry?'Se muestran las cantidades completas del plan':'Se descuentan solo cantidades disponibles y compatibles')}}>🧊 Descontar cantidades de Mi Nevera</button>
    </div>
    <small>{fridge.length?'Se conservan las cantidades del plan y los envases. El descuento se recalcula al cambiar existencias o fechas. No convierte gramos en mililitros ni sustituye productos distintos.':'Añade envases y cantidades en Mi Nevera para ajustar la compra.'}</small>
    <details><summary>Añadir precios estimados</summary><div className="shoppingPrices">
      {view.map((item,index)=>{
        const [aisle,icon]=aisleFor(item.name||item.text);
        return <label key={index} className="shoppingPriceRow"><span><b>{icon} {item.text||item.name}</b><small>{aisle} · {shoppingQuantityLabel(item)}</small>{item.priceNeedsReview&&<small>La cantidad ha cambiado: revisa el coste.</small>}</span><span>Coste total de compra (€)</span><input aria-label={"Precio estimado de "+(item.text||item.name)} inputMode="decimal" value={item.covered||item.priceNeedsReview?'':item.estimatedPrice??''} disabled={item.covered} onChange={event=>setPrice(index,event.target.value)} placeholder={item.covered?'Cubierto':'Pendiente'}/></label>;
      })}
    </div></details>
    <small>Introduce el importe de los envases que necesitas comprar, también si comprar un envase deja sobrante. Los precios son estimaciones tuyas y pueden variar según tienda, formato y localidad.</small>
  </section>;
}
