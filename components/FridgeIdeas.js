"use client";
import {recipes} from "../lib/recipes";
import {availablePantry, foodKey, localDay, pantryStatus, pantryUseFirst, PANTRY_UNITS, quantity} from "../lib/pantry.mjs";

export default function FridgeIdeas({fridge, onChoose, onUpdate, onRemove, today = localDay(), isRestricted = () => false}) {
  if (!fridge.length) return null;
  const usable = availablePantry(fridge, today);
  const useFirst = pantryUseFirst(fridge, today);
  const priorityFoods = new Set(useFirst.map(({item}) => foodKey(item.name)));
  const blocked = fridge.filter(item => !pantryStatus(item, today).usable && quantity(item.qty) !== 0);
  const ranked = recipes.filter(recipe => !isRestricted(recipe.name) && !recipe.ingredients.some(([name]) => isRestricted(name))).map(recipe => {
    const present = recipe.ingredients.map(([name]) => name).filter(name => usable.some(item => foodKey(name) === foodKey(item.name)));
    const missing = recipe.ingredients.map(([name]) => name).filter(name => !present.includes(name));
    const rescueHits = present.filter(name => priorityFoods.has(foodKey(name))).length;
    return {...recipe, hits: present.length, missing, rescueHits};
  }).filter(recipe => recipe.hits > 0).sort((a, b) => b.rescueHits - a.rescueHits || b.hits - a.hits || a.missing.length - b.missing.length);

  return <div className="fridgeIdeas">
    <small>🧊 NEVERA · ENVASES Y CANTIDADES</small>
    <h3>{useFirst.length ? "Usar primero" : ranked.length ? "Recetas que aprovechan tu nevera" : "Aún no hay recetas con los alimentos disponibles"}</h3>
    <p>Guarda cada envase por separado. La cantidad es lo que queda disponible; no cambia al añadir una receta al plan.</p>
    {blocked.length > 0 && <p role="alert">Hay {blocked.length} envase(s) excluidos de sugerencias y descuentos de compra. Revisa las fechas y sus indicaciones.</p>}
    {useFirst.length > 0 && <ul aria-label="Envases con fecha próxima">
      {useFirst.map(({item, index, status}) => <li key={item.id}><strong>{item.name} · envase {index + 1}</strong> — {status.label}</li>)}
    </ul>}
    <div className="pantryGrid">
      {fridge.map((item, index) => {
        const status = pantryStatus(item, today), title = item.name + ' · envase ' + (index + 1);
        const update = patch => onUpdate?.(item.id, patch);
        return <fieldset className="pantryItem" key={item.id}>
          <legend>{title}</legend>
          <p className={status.usable ? 'pantryStatus' : 'pantryStatus pantryBlocked'}>{status.label}</p>
          <div className="pantryFields">
            <label>Cantidad disponible<input aria-label={'Cantidad de ' + title} inputMode="decimal" value={item.qty ?? ''} placeholder="Por confirmar" onChange={event => update({qty: event.target.value})}/></label>
            <label>Unidad<select aria-label={'Unidad de ' + title} value={item.unit} onChange={event => update({unit: event.target.value})}><option value="">Por confirmar</option>{PANTRY_UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}</select></label>
            <label>Tipo de fecha<select aria-label={'Tipo de fecha de ' + title} value={item.dateType} onChange={event => update({dateType: event.target.value, bestBeforeChecked: false})}><option value="unknown">Por confirmar</option><option value="useBy">Caducidad</option><option value="bestBefore">Consumo preferente</option></select></label>
            <label>Fecha del envase<input aria-label={'Fecha de ' + title} type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(item.expiryDate) ? item.expiryDate : ''} onChange={event => update({expiryDate: event.target.value, bestBeforeChecked: false})}/></label>
          </div>
          {item.dateType === 'bestBefore' && status.days !== null && status.days < 0 && <label className="pantryReview"><input type="checkbox" checked={item.bestBeforeChecked === true} onChange={event => update({bestBeforeChecked: event.target.checked})}/>He revisado la conservación indicada, el envase y el alimento antes de decidir utilizarlo.</label>}
          {quantity(item.qty) === null && <small>Cantidad pendiente: no se descontará de la compra.</small>}
          <button type="button" className="pantryRemove" aria-label={'Retirar ' + title} onClick={() => onRemove?.(item.id)}>Retirar envase</button>
        </fieldset>;
      })}
    </div>
    <p>La caducidad superada excluye el alimento: no lo consumas. El consumo preferente se refiere a calidad; respeta la conservación y revisa el envase. Confirmar una revisión no modifica la fecha ni certifica seguridad. <a href="https://www.aesan.gob.es/para-la-ciudadania/preguntas-y-respuestas-frecuentes" target="_blank" rel="noreferrer">Consultar AESAN</a>.</p>
    <div className="fridgeIdeaGrid" aria-label="Sugerencias con alimentos disponibles">
      {ranked.slice(0, 3).map(recipe => <article key={recipe.id}><span>{recipe.emoji}</span><div><b>{recipe.name}</b>{recipe.rescueHits > 0 && <small>Incluye alimentos con fecha próxima</small>}<small>{recipe.hits} de {recipe.ingredients.length} ingredientes identificados: revisa las cantidades</small>{recipe.missing.length > 0 && <small>Faltan o requieren revisión: {recipe.missing.join(', ')}</small>}</div><button type="button" onClick={() => onChoose(recipe.name)}>Añadir al plan →</button></article>)}
    </div>
    <p>Los envases se guardan en este dispositivo. Revisa etiquetas, conservación y restricciones antes de cocinar.</p>
  </div>;
}
