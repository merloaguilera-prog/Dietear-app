import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source=fs.readFileSync(new URL("../lib/recipes.js",import.meta.url),"utf8");
const photoSource=fs.readFileSync(new URL("../components/RecipePhoto.js",import.meta.url),"utf8");
const expanded=JSON.parse(fs.readFileSync(new URL("../lib/recipes-expanded.json",import.meta.url),"utf8"));
const baseIds=[...source.matchAll(/\{id:"([^"]+)",mealTypes:/g)].map(match=>match[1]);
const allIds=[...baseIds,...expanded.map(r=>r.id)];
const allNames=[...source.matchAll(/\{id:"[^"]+",mealTypes:\[[^\]]+\],name:"([^"]+)"/g)].map(match=>match[1]).concat(expanded.map(r=>r.name));

test("cada receta tiene un identificador único",()=>{
 assert.ok(baseIds.length>0,"Deben existir recetas base");
 assert.equal(new Set(allIds).size,allIds.length,"Hay recetas con identificadores repetidos");
});

test("cada receta tiene un nombre único",()=>{
 assert.equal(allNames.length,allIds.length,"No se han podido revisar todos los nombres");
 assert.equal(new Set(allNames.map(name=>name.trim().toLocaleLowerCase("es"))).size,allNames.length,"Hay platos repetidos en el recetario");
});

test("cada receta dispone de una celda fotográfica exclusiva",()=>{
 const ownPhotos=expanded.filter(r=>Number.isInteger(r.veganPhoto));
 const vegetarianPhotos=expanded.filter(r=>Number.isInteger(r.vegetarianPhoto));
 assert.deepEqual(vegetarianPhotos.map(r=>r.vegetarianPhoto),Array.from({length:20},(_,i)=>i));
 assert.ok(fs.statSync(new URL("../public/dietear-visuals/recipe-sheet-vegetarian.webp",import.meta.url)).size>0);
 const fiberPhotos=expanded.filter(r=>Number.isInteger(r.fiberPhoto));
 assert.deepEqual(fiberPhotos.map(r=>r.id),Array.from({length:8},(_,i)=>'fibra-'+String(i+1).padStart(2,'0')));
 assert.deepEqual(fiberPhotos.map(r=>r.fiberPhoto),Array.from({length:8},(_,i)=>i));
 assert.ok(fiberPhotos.every(r=>r.editorialCollection==='fiber'&&!Number.isInteger(r.veganPhoto)&&!Number.isInteger(r.vegetarianPhoto)));
 const fiberAsset=fs.readFileSync(new URL("../public/dietear-visuals/recipe-sheet-fiber.webp",import.meta.url));
 assert.ok(fiberAsset.length>10000);
 assert.equal(fiberAsset.toString("ascii",0,4),"RIFF");
 assert.equal(fiberAsset.toString("ascii",8,12),"WEBP");
 assert.match(photoSource,/recipe-sheet-fiber\.webp/);
 assert.match(photoSource,/recipe\.fiberPhoto%4/);
 const proteinPhotos=expanded.filter(r=>Number.isInteger(r.proteinPhoto));
 assert.deepEqual(proteinPhotos.map(r=>r.id),Array.from({length:8},(_,i)=>'proteina-'+String(i+1).padStart(2,'0')));
 assert.deepEqual(proteinPhotos.map(r=>r.proteinPhoto),Array.from({length:8},(_,i)=>i));
 assert.ok(proteinPhotos.every(r=>r.editorialCollection==='protein'&&!Number.isInteger(r.fiberPhoto)&&!Number.isInteger(r.veganPhoto)&&!Number.isInteger(r.vegetarianPhoto)));
 const proteinAsset=fs.readFileSync(new URL("../public/dietear-visuals/recipe-sheet-protein.webp",import.meta.url));
 assert.ok(proteinAsset.length>10000);
 assert.equal(proteinAsset.toString("ascii",0,4),"RIFF");
 assert.equal(proteinAsset.toString("ascii",8,12),"WEBP");
 assert.notDeepEqual(proteinAsset,fiberAsset);
 assert.match(photoSource,/recipe-sheet-protein\.webp/);
 assert.match(photoSource,/recipe\.proteinPhoto%4/);
 const musclePhotos=expanded.filter(r=>Number.isInteger(r.musclePhoto));
 assert.deepEqual(musclePhotos.map(r=>r.id),Array.from({length:8},(_,i)=>'musculo-'+String(i+1).padStart(2,'0')));
 assert.deepEqual(musclePhotos.map(r=>r.musclePhoto),Array.from({length:8},(_,i)=>i));
 assert.ok(musclePhotos.every(r=>r.editorialCollection==='muscle'&&!Number.isInteger(r.proteinPhoto)&&!Number.isInteger(r.fiberPhoto)&&!Number.isInteger(r.veganPhoto)&&!Number.isInteger(r.vegetarianPhoto)));
 const muscleAsset=fs.readFileSync(new URL("../public/dietear-visuals/recipe-sheet-muscle.webp",import.meta.url));
 assert.ok(muscleAsset.length>10000);
 assert.equal(muscleAsset.toString("ascii",0,4),"RIFF");
 assert.equal(muscleAsset.toString("ascii",8,12),"WEBP");
 assert.notDeepEqual(muscleAsset,proteinAsset);
 assert.notDeepEqual(muscleAsset,fiberAsset);
 assert.match(photoSource,/recipe-sheet-muscle\.webp/);
 assert.match(photoSource,/recipe\.musclePhoto%4/);
 const lactosePhotos=expanded.filter(r=>Number.isInteger(r.lactosePhoto));
 assert.deepEqual(lactosePhotos.map(r=>r.id),Array.from({length:8},(_,i)=>'lactosa-'+String(i+1).padStart(2,'0')));
 assert.deepEqual(lactosePhotos.map(r=>r.lactosePhoto),Array.from({length:8},(_,i)=>i));
 assert.ok(lactosePhotos.every(r=>r.editorialCollection==='lactose'&&!Number.isInteger(r.musclePhoto)&&!Number.isInteger(r.proteinPhoto)&&!Number.isInteger(r.fiberPhoto)&&!Number.isInteger(r.veganPhoto)&&!Number.isInteger(r.vegetarianPhoto)));
 const lactoseAsset=fs.readFileSync(new URL("../public/dietear-visuals/recipe-sheet-lactose.webp",import.meta.url));
 assert.ok(lactoseAsset.length>10000);
 assert.equal(lactoseAsset.toString("ascii",0,4),"RIFF");
 assert.equal(lactoseAsset.toString("ascii",8,12),"WEBP");
 for(const otherAsset of [muscleAsset,proteinAsset,fiberAsset])assert.notDeepEqual(lactoseAsset,otherAsset);
 assert.match(photoSource,/recipe-sheet-lactose\.webp/);
 assert.match(photoSource,/recipe\.lactosePhoto%4/);
 const count=allIds.length-ownPhotos.length-vegetarianPhotos.length-fiberPhotos.length-proteinPhotos.length-musclePhotos.length-lactosePhotos.length;
 assert.deepEqual(ownPhotos.map(r=>r.veganPhoto),Array.from({length:20},(_,i)=>i));
 assert.ok(fs.statSync(new URL("../public/dietear-visuals/recipe-sheet-vegan.webp",import.meta.url)).size>0);
 const sheets=[...photoSource.matchAll(/\{x:\[[\d,]+\],y:\[[\d,]+\]\}/g)];
 const available=sheets.length*16;
 assert.ok(count<=available,`Hay ${count} recetas para ${available} celdas; ampliar imágenes antes de añadir recetas`);
 for (const [index] of sheets.entries()) {
  const file=new URL(`../public/dietear-visuals/recipe-sheet-${index+1}.jpg`,import.meta.url);
  assert.ok(fs.statSync(file).size>0,`Falta la hoja de imágenes ${index+1}`);
 }
 assert.match(source,/imageSheet:Math\.floor\(index\/16\),imageCell:index%16/,"La asignación de imágenes debe seguir siendo exclusiva por receta");
 assert.match(photoSource,/recipe(?:\?\.|\.)imageSheet/);
 assert.match(photoSource,/recipe(?:\?\.|\.)imageCell/);
 const cells=allIds.slice(0,count).map((_,index)=>Math.floor(index/16)+":"+index%16);
 assert.equal(new Set(cells).size,count);
});
