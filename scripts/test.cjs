const fs=require('fs'),noop=()=>{};
const html=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];new Function(js);
const f=eval(js.split('const icons=')[0]+';({cabinetRenderer,vRows,stoolRenderer,info,entry,indexAt,cabinetPics,pageIndex,stoolSteps})');
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:({data})=>{if(!data.some(v=>v>0))throw Error("empty")},createRadialGradient:()=>({addColorStop:noop})},{get:(a,b)=>a[b]||noop});
const canv={getContext:()=>ctx};
let cnt=0;const cab=f.cabinetRenderer(canv),chair=f.stoolRenderer(canv);
for(let longSide of [false,true]){
 for(let i=0;i<f.vRows.length;i++){
   let id=f.indexAt(i,longSide);
   if(!f.cabinetPics[id]||!f.pageIndex[id])throw Error(i);
   for(let item of f.entry(i,longSide)[4].split(' '))if(item&&!f.info[item.split(':')[0]])throw Error(item);
   for(let p of [0,.25,.5,.75,1]){cab(i,p,0,0,1,{width:280,height:221,quality:1,longSide});cnt++}
 }
 for(let i=0;i<f.stoolSteps.length;i++)chair(i,.46,0,0,1,{width:270,height:221,quality:1})
}
console.log({cabFrames:cnt,stoolSteps:f.stoolSteps.length-1,figures:f.cabinetPics.length})
const assert=require('node:assert/strict');
const kit=eval(js.slice(0,js.indexOf('const icons='))+js.slice(js.indexOf('const kits='),js.indexOf('let flat=false;'))+';({kits,kitNames,illustration,stoolPics})');
for(const [product,groups] of kit.kits.entries()){
 const items=groups.flatMap(([,list])=>list.split(' '));
 assert.equal(items.length,product===1?28:10);
 for(const item of items){
  const [key,count]=item.split(':');
  assert.ok(kit.kitNames[key],key);
  const svg=kit.illustration(key,Number(count));
  assert.ok(svg.includes('<svg')&&!/undefined|NaN/.test(svg),key);
 }
}
assert.equal(kit.stoolPics.length,f.stoolSteps.length);
for(const image of [...kit.stoolPics,...f.cabinetPics])assert.match(image,/^data:image\//);
console.log('Verified both inventories and the embedded reference images.');
