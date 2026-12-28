const sheets=[{x:[0,314,627,940,1254],y:[0,298,593,889,1254]},{x:[0,314,627,940,1254],y:[0,298,594,881,1254]},{x:[0,314,628,940,1254],y:[0,299,609,903,1254]},{x:[0,314,627,940,1254],y:[0,281,574,881,1254]},{x:[0,313,627,940,1254],y:[0,313,627,940,1254]}];
const readIndex = value => typeof value === "number" || (typeof value === "string" && /^\d+$/.test(value))
 ? Number(value)
 : NaN;

export default function RecipePhoto({recipe}){
 if(Number.isInteger(recipe?.lactosePhoto)&&recipe.lactosePhoto>=0&&recipe.lactosePhoto<8){
  const col=recipe.lactosePhoto%4,row=Math.floor(recipe.lactosePhoto/4);
  return <span className="recipePhoto" role="img" aria-label={"Imagen ilustrativa generada de "+recipe.name}
   style={{aspectRatio:"1",backgroundImage:"url(/dietear-visuals/recipe-sheet-lactose.webp)",
    backgroundSize:"400% 200%",backgroundPosition:`${col/3*100}% ${row*100}%`}}/>;
 }
 if(Number.isInteger(recipe?.musclePhoto)&&recipe.musclePhoto>=0&&recipe.musclePhoto<8){
  const col=recipe.musclePhoto%4,row=Math.floor(recipe.musclePhoto/4);
  return <span className="recipePhoto" role="img" aria-label={"Imagen ilustrativa generada de "+recipe.name}
   style={{aspectRatio:"1",backgroundImage:"url(/dietear-visuals/recipe-sheet-muscle.webp)",
    backgroundSize:"400% 200%",backgroundPosition:`${col/3*100}% ${row*100}%`}}/>;
 }
 if(Number.isInteger(recipe?.proteinPhoto)&&recipe.proteinPhoto>=0&&recipe.proteinPhoto<8){
  const col=recipe.proteinPhoto%4,row=Math.floor(recipe.proteinPhoto/4);
  return <span className="recipePhoto" role="img" aria-label={"Imagen ilustrativa generada de "+recipe.name}
   style={{aspectRatio:"1",backgroundImage:"url(/dietear-visuals/recipe-sheet-protein.webp)",
    backgroundSize:"400% 200%",backgroundPosition:`${col/3*100}% ${row*100}%`}}/>;
 }
 if(Number.isInteger(recipe?.fiberPhoto)&&recipe.fiberPhoto>=0&&recipe.fiberPhoto<8){
  const col=recipe.fiberPhoto%4,row=Math.floor(recipe.fiberPhoto/4);
  return <span className="recipePhoto" role="img" aria-label={"Imagen ilustrativa generada de "+recipe.name}
   style={{aspectRatio:"1",backgroundImage:"url(/dietear-visuals/recipe-sheet-fiber.webp)",
    backgroundSize:"400% 200%",backgroundPosition:`${col/3*100}% ${row*100}%`}}/>;
 }
 if(Number.isInteger(recipe?.vegetarianPhoto)&&recipe.vegetarianPhoto>=0&&recipe.vegetarianPhoto<20){
  const col=recipe.vegetarianPhoto%4,row=Math.floor(recipe.vegetarianPhoto/4);
  return <span className="recipePhoto" role="img" aria-label={"Imagen ilustrativa de "+recipe.name}
   style={{aspectRatio:"1",backgroundImage:"url(/dietear-visuals/recipe-sheet-vegetarian.webp)",
    backgroundSize:"400% 500%",backgroundPosition:`${col/3*100}% ${row/4*100}%`}}/>;
 }
 if(Number.isInteger(recipe?.veganPhoto)&&recipe.veganPhoto>=0&&recipe.veganPhoto<20){
  const cols=[0,280,560,841,1122], rows=[0,279,558,840,1120,1402];
  const col=recipe.veganPhoto%4,row=Math.floor(recipe.veganPhoto/4);
  const x=cols[col]+2,y=rows[row]+2,w=cols[col+1]-x-2,h=rows[row+1]-y-2;
  return <span className="recipePhoto" role="img" aria-label={"Imagen ilustrativa de "+recipe.name}
   style={{aspectRatio:`${w}/${h}`,backgroundImage:"url(/dietear-visuals/recipe-sheet-vegan.webp)",
   backgroundSize:`${1122/w*100}% ${1402/h*100}%`,backgroundPosition:`${x/(1122-w)*100}% ${y/(1402-h)*100}%`}}/>;
 }
 const sheetIndex=readIndex(recipe?.imageSheet),cellIndex=readIndex(recipe?.imageCell);
 const valid=Number.isInteger(sheetIndex)&&sheetIndex>=0&&sheetIndex<sheets.length&&Number.isInteger(cellIndex)&&cellIndex>=0&&cellIndex<16;
 if(!valid)return <span className="recipePhoto recipePhotoFallback" role="img" aria-label={"Imagen pendiente de "+(recipe?.name||"la receta")} style={{display:"grid",placeItems:"center",background:"#e8f5e4",color:"#285b37",fontSize:"2.5rem"}}>{recipe?.emoji||"🥗"}</span>;
 const sheet=sheets[sheetIndex],col=cellIndex%4,row=Math.floor(cellIndex/4);
 const x=sheet.x[col]+2,y=sheet.y[row]+2,w=sheet.x[col+1]-x-2,h=sheet.y[row+1]-y-2;
 return <span className="recipePhoto" role="img" aria-label={"Fotografía ilustrativa de "+recipe.name} style={{aspectRatio:`${w}/${h}`,backgroundImage:`url(/dietear-visuals/recipe-sheet-${sheetIndex+1}.jpg)`,backgroundSize:`${1254/w*100}% ${1254/h*100}%`,backgroundPosition:`${x/(1254-w)*100}% ${y/(1254-h)*100}%`}}/>;
}
