let flat=false;
function previousStep(){return flat?0:step===1?-1:step-1}
function nextStep(){return flat?1:step===0?-1:(step+1)%(end+1)}
let cabinet=true,longSide=false,steps=stoolSteps,pictures=stoolPics,durations=stoolTime,end=8;
const currentNo=i=>cabinet?guideNo(i,longSide):i;
const partsSvg={
  ends:'M5 13h52v16H5z',dsides:'M9 11h46v18H9zM9 24h46',bar:'M5 16h53v8H5z',rear:'M9 11h46v18H9z',divider:'M20 4h23v32H20z',white:'M3 12h58v16H3z',gable:'M16 36V17L32 3l16 14v19z',track:'M3 16h58v8H3zM3 20h58',ridge:'M2 15h60v10H2zM2 21h60',rod:'M2 18h60v4H2z',red:'M12 5h39v10h-5v10h5v10H12V25h5V15h-5z',bin:'M4 10h56v19H4zM10 30v4h6v-4m34 0v4h5v-4',pencil:'M6 27 49 8l6 7-45 18-7 1zM47 10l5 6',driver:'m5 31 19-9-2-5 28-13 6 11-29 13-3-4-18 10z',anchor:'M6 20h41v-5h5v12h-5v-4H6zM22 17v9m5-9v9m5-9v9',washer:'M48 20a16 12 0 1 1-32 0 16 12 0 1 1 32 0M38 20a6 4 0 1 1-12 0 6 4 0 1 1 12 0'
};
function itemImage(k){
 if(hardware[k])return '<img class="hardware" src="'+hardware[k]+'" alt="">';
 if(['floor','shelf'].includes(k))return drawing('top').replaceAll('#f6debb','#edf0f4').replace(/<path d="M26[^>]+>/,'');
 return '<svg aria-hidden="true" viewBox="0 0 64 40" stroke="#4f5e73" stroke-linejoin="round" stroke-width="1.55"><path fill="'+(['red','track','ridge'].includes(k)?'#b83338':'#e5eaf1')+'" fill-rule="evenodd" d="'+partsSvg[k]+'"/></svg>';
}
const remembered=[{step:-1,p:0},{step:-1,p:0}];
const navMini=document.createElement('canvas'),smallStool=stoolRenderer(navMini),smallCab=cabinetRenderer(navMini);
function miniPic(i,c){
 (c?smallCab:smallStool)(i,c?(i===0?0:[1,11,22,26,32,38,42].includes(i)?.52:.32):[0,.27,.28,.18,.43,.28,.68,.94,.89][i],0,0,1,{width:105,height:86,quality:2,thumb:true,longSide});
 return navMini.toDataURL()
}
function switchData(){
 end=cabinet?43:8;
 steps=cabinet?vRows.map((x,i)=>{
   let [label,title,desc,note,list]=entry(i,longSide);
   return [label,title,desc,note,list?list.split(' '):[],pageIndex[indexAt(i,longSide)]]
 }):stoolSteps;
 pictures=cabinet?steps.map((x,i)=>cabinetPics[indexAt(i,longSide)]):stoolPics;
 durations=cabinet?vDuration:stoolTime;
 $('#manual').href=cabinet?'https://resources.ikea.cn/cn/zh/assembly_instructions/vitbjoern-wei-te-bi-yue-ge-jia-dan-yuan-dai-chou-ti-bai-se-hong-se__AA-2584984-1-2.pdf':'https://resources.ikea.cn/cn/zh/assembly_instructions/bekvaem-bei-qia-mu-ta-jiao-deng-bai-yang__AA-323406-9-2.pdf';
 $('footer a').href=cabinet?'https://www.ikea.cn/cn/zh/p/vitbjoern-wei-te-bi-yue-ge-jia-dan-yuan-dai-chou-ti-bai-se-hong-se-80537182/':'https://www.ikea.cn/cn/zh/p/bekvaem-bei-qia-mu-ta-jiao-deng-bai-yang-50225592/';
 $('footer a').innerHTML='宜家商品页 · '+(cabinet?'805.371.82':'502.255.92')+icon('external');
 $('#cab').setAttribute('aria-pressed',cabinet);$('#stool').setAttribute('aria-pressed',!cabinet);
 $('#strip').classList.toggle('chapter',cabinet);
 $('#strip').replaceChildren();$('#jump').replaceChildren();
 steps.forEach(([label,title],i)=>{
    const prefix=i?(cabinet?chapter(i)[1]+' · ':'')+currentNo(i)+'　':'';
    $('#jump').add(new Option(i?prefix+title:'组装前准备',i));
 });
 const nav=cabinet?sections:stoolSteps.map(([name],i)=>[i,name]);
 nav.forEach(([i,label],n)=>{
   const b=document.createElement('button');
   b.innerHTML=(n?'<b>'+n+'</b>':'')+'<img src="'+miniPic(cabinet?({1:10,11:19,22:24,26:31,32:36,38:40,42:42}[i]||i):i,cabinet)+'" alt="">'+label;
   b.onclick=()=>select(i);
   b.setAttribute('aria-label',i?(cabinet?'章节 ':'第 '+i+' 步 ')+label:label);$('#strip').appendChild(b);
 });

 $('#jump').add(new Option('材料平铺',-1),1);
 const tile=document.createElement('button');
 tile.innerHTML="<svg class=\"kit-thumb\" viewBox=\"0 0 100 72\" aria-hidden=\"true\" stroke=\"#667788\" stroke-width=\"1.25\" stroke-linejoin=\"round\"><path d=\"M6 41V18L19 6L32 18V41ZM39 6H70V22H39ZM39 28H70V41H39Z\" fill=\"#fff\"/><path fill=\"#cb3e45\" d=\"M77 6H93V22H77ZM77 28H93V41H77Z\"/><path fill=\"#eec076\" d=\"M6 48H70V54H6ZM6 60H70V66H6Z\"/><g fill=\"#a6b5c5\"><circle cx=\"81\" cy=\"52\" r=\"4\"/><circle cx=\"91\" cy=\"52\" r=\"4\"/><circle cx=\"81\" cy=\"63\" r=\"4\"/><circle cx=\"91\" cy=\"63\" r=\"4\"/></g></svg>材料平铺";
 if(!cabinet)tile.innerHTML=tile.innerHTML.replace('#cb3e45','#efd4a0').replace('#fff','#f6dcb2');
 tile.onclick=()=>select(-1);
 $('#strip').insertBefore(tile,$('#strip').children[1]);
 $('#timelineTitle').textContent=cabinet?'组装章节':'组装步骤';
 $('.workspace').classList.toggle('cabinet',cabinet);
}
function product(which){
 if(cabinet===which)return;
 stop();remembered[+cabinet]= {step:flat?-1:step,p};cabinet=which;
 const old=remembered[+cabinet];
 step=0;switchData();select(old.step,false);p=old.p;requestPaint()
}
function route(l){
 if(l===longSide)return;
 const i=step;
 stop();longSide=l;switchData();select(i);
}

const cabDraw=cabinetRenderer($('#model')),draw=stoolRenderer($('#model')),stage=$('.visual'),paper=$('#paper'),slider=$('#scrub');
let step=0,p=0,yaw=0,pitch=0,zoom=1,dx=0,dy=0,mode=false,auto=false,running=false,dir=1,last=0,waiting=0,animation=0,paintId=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer: coarse)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function render(){
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 if(mode)paper.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
 else (cabinet?cabDraw:draw)(step,p,yaw,pitch,zoom,{longSide,width:w,height:h,panX:dx,panY:dy,quality:running||points.size?1.18:2.24});
 const tight=step===8;
 const gap=$('#gap-detail');
 gap.hidden=cabinet||mode||![1,2,5,8].includes(step)||zoom>1.09||Math.abs(yaw)>.45;
 if(!gap.hidden){
    let phase=step===8?(p<.5?p*2:(p-.5)*2):0;
    $('#screw-move').setAttribute('transform','translate('+(tight?27*clamp(phase*1.6,0,1):0)+' 0)');
    $('#distance').style.display=tight?'none':'';
    $('#gap-detail span').textContent=tight?'拧紧至贴合':'先留出间隙';
 }
 slider.value=Math.round(p*1000);
 $('#explode').setAttribute('aria-pressed',p>.5&&step===0);
 $('#explode').innerHTML=icon('layers')+(p>.5&&step===0?'合并查看':'拆分查看');
}
function requestPaint(){if(!paintId)paintId=requestAnimationFrame(()=>{paintId=0;render()})}
function sync(){
 $('.workspace').classList.toggle('flat',flat);
 $('#mat').hidden=!flat||mode;
 $('#counter').hidden=$('#kitRun').hidden=!flat||mode;
 $('#kitRun').innerHTML=icon('sequence')+(auto?'停止连播':'连续播放');
 $('#three').innerHTML=flat?icon('layers')+'材料平铺':icon('box')+'3D 模型';

 $('#play').innerHTML=icon(running?'pause':'play');
 $('#play').setAttribute('aria-label',running?'暂停':'播放本步');
 $('#auto').setAttribute('aria-pressed',auto);
 $('#auto').innerHTML=icon('sequence')+(auto?'停止连播':'连续播放');
 $('#explode').hidden=mode||step!==0;
 $('#hint').textContent=mode?'说明书第 '+(extra==null?steps[step][5]:pageIndex[extra])+' 页 · 拖动平移':zoom>1.01?(coarse?'双指平移或缩放':'按住 Shift 拖动平移'):(coarse?'拖动旋转 · 双指缩放':'拖动旋转 · 滚轮缩放');
 $('#label').textContent=!step?'拆分预览':'第 '+currentNo(step)+' 步';
 $('#model').hidden=mode;paper.hidden=!mode;
 $('.stage').classList.toggle('paper',mode);
 $('#three').setAttribute('aria-pressed',!mode);$('#drawing').setAttribute('aria-pressed',mode);
  $('#supplement').hidden=!cabinet||!mode;
 for(const b of $('#supplement').children)b.setAttribute('aria-pressed',extra==null?b.id==='currentPic':+b.dataset.page===extra);

 $('.player').hidden=mode;
}
function reset(){yaw=pitch=dx=dy=0;zoom=1;sync();requestPaint()}
function stop(){cancelAnimationFrame(animation);clearTimeout(waiting);running=false;auto=false;sync();requestPaint()}
function frame(now){
 if(!running)return;
 p=clamp(p+dir*Math.min(now-last,100)/durations[step],0,1);last=now;
 if(dir>0?p>=1:p<=0){
    if(auto&&step<end){render();waiting=setTimeout(()=>select(step+1,true,true),1650)}
    else stop();
 }else{render();animation=requestAnimationFrame(frame)}
}
function play(all=false,direction=1){
 stop();
 if(mode){mode=false;reset()}
 if(direction===1&&p>=.999)p=0;
 if(direction===-1&&p<=.001)p=1;
 dir=direction;auto=all;running=true;last=performance.now();sync();animation=requestAnimationFrame(frame);
}
function select(k,animate=true,all=false){
 if((flat||!all&&matchMedia('(max-width:800px)').matches)&&$('.workspace').getBoundingClientRect().top < -45)$('.workspace').scrollIntoView({block:'start'});
 stop();flat=k===-1;if(flat)mode=false;step=clamp(k,0,end);extra=null;p=step&&(!animate||mode||reduced&&!all)?1:0;
 const [name,title,desc,note,parts,page]=steps[step];
  $('#jump').value=step;
 $('#route').hidden=!cabinet||step!==0&&(step<37||step>41);
 $('#shortwall').setAttribute('aria-pressed',!longSide);$('#longwall').setAttribute('aria-pressed',longSide);
 $('.parts').hidden=!parts.length;
 $('.note').classList.toggle('alert',cabinet&&(!step||step>=37));

 $('#stepNum').textContent=cabinet?(!step?'组装前准备　·　805.371.82':chapter(step)[1]+'　/　原图第 '+page+' 页 · 第 '+currentNo(step)+' 步'):!step?'组装前准备':'步骤  '+String(step).padStart(2,'0')+'  /  08';
 $('#title').textContent=title;$('#desc').textContent=desc;
 $('#desc').className=step?'':'intro';
 $('#partsTitle').textContent=cabinet?(!step?'工具与防倾倒配件':'本步用到'):step===7?'调平动作':step?'本步用到':'配件清单';
 $('#list').innerHTML=parts.map(item=>{
    const [key,n]=item.split(':'),[label,code]=cabinet?info[key]:partTable[key];
    return '<div class="item">'+(cabinet?itemImage(key):drawing(key))+'<span>'+label+(code?'<small>'+code+'</small>':'')+'</span><strong>'+(key==='hands'?'':'× '+n)+'</strong></div>';
 }).join('');
 $('#tip').textContent=note;$('.note').hidden=!note;
 $('#prev').hidden=!step;
 $('#next').innerHTML=step===end?'返回概览'+icon('replay'):(step?'下一步':'开始组装')+icon('right');
 paper.src=pictures[step];paper.alt='宜家说明书第 '+page+' 页 · '+title;
 $('#model').setAttribute('aria-label',title+'三维示意');
 const strip=$('#strip');const here=flat?1:step===0?0:1+(cabinet?sections.indexOf(chapter(step)):step);
 if(flat){
   $('#jump').value=-1;$('#title').textContent='材料平铺';
   $('#desc').textContent='点击图示逐组清点，图中零件按不同尺度绘制。';
   $('#prev').hidden=false;
   showKit($('#mat'),cabinet,msg=>$('#counter').textContent=msg,()=>{if(auto)stop()});
   if(all){auto=true;waiting=setTimeout(()=>select(1,true,true),4800)}
 }else if(!step)$('#next').innerHTML='材料平铺'+icon('right');

 for(let i=0;i<strip.children.length;i++){
   const button=strip.children[i];if(i===here)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
 }
 if(strip.scrollWidth>strip.clientWidth){
   const b=strip.children[here];strip.scrollLeft+=b.getBoundingClientRect().left-strip.getBoundingClientRect().left+b.clientWidth/2-strip.clientWidth/2;
 }
 reset();
 if(step&&animate&&!mode&&(!reduced||all))play(all);
}
function toggle(){if(flat){if(auto)stop();else select(1,true,true);return}if(running)stop();else play()}
function setMode(v){if(mode===v)return;stop();mode=v;extra=null;paper.src=pictures[step];reset()}
function scaleView(f,x=0,y=0){
 const before=zoom;zoom=clamp(zoom*f,.62,3.8);dx=x+(dx-x)*zoom/before;dy=y+(dy-y)*zoom/before;
 if(zoom<=1)dx=dy=0;sync();requestPaint()
}
const points=new Map();
function pair(){
 const [a,b]=points.values();return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,0];
}
stage.onpointerdown=e=>{if(running)stop();stage.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])};
stage.onpointermove=e=>{
 if(!points.has(e.pointerId))return;
 const a=pair();points.set(e.pointerId,[e.clientX,e.clientY]);const b=pair(),x=b[0]-a[0],y=b[1]-a[1];
 if(a[2]>0)scaleView(b[2]/a[2]);
 if(mode||e.shiftKey||points.size>1){dx=clamp(dx+x,-stage.clientWidth*zoom*.55,stage.clientWidth*zoom*.55);dy=clamp(dy+y,-stage.clientHeight*zoom*.55,stage.clientHeight*zoom*.55)}
 else{yaw-=x*.012;pitch=clamp(pitch+y*.009,-1.85,1.14)}
 requestPaint();
};
stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=e=>{points.delete(e.pointerId);requestPaint()};
stage.ondblclick=reset;
stage.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();const r=stage.getBoundingClientRect();scaleView(Math.exp(-e.deltaY*.0018),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
},{passive:false});
$('#three').onclick=()=>setMode(false);$('#drawing').onclick=()=>setMode(true);
$('#prev').onclick=()=>select(previousStep());$('#next').onclick=()=>select(nextStep());
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}};
if(!document.fullscreenEnabled)$('#full').hidden=true;
document.onfullscreenchange=()=>{const f=!!document.fullscreenElement;$('#full').innerHTML=icon(f?'shrink':'expand')+'<span>'+(f?'退出全屏':'全屏展示')+'</span>';$('#full').setAttribute('aria-label',f?'退出全屏':'全屏展示')};
$('#reset').onclick=reset;$('#plus').onclick=()=>scaleView(1.32);$('#minus').onclick=()=>scaleView(1/1.23);
$('#play').onclick=toggle;$('#replay').onclick=()=>{p=0;play()};
$('#explode').onclick=()=>play(false,p>.5?-1:1);
$('#auto').onclick=()=>{if(auto)stop();else if(!step||step===end&&p===1)select(-1,false,true);else play(true)};
slider.oninput=()=>{stop();p=Number(slider.value)/1000;requestPaint()};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
 if(e.key==='ArrowRight'&&step<end)select(nextStep());
 else if(e.key==='ArrowLeft'&&(step>0||flat))select(previousStep());
 else if(e.key===' '&&!mode&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
});
let extra=null;
$('#cab img').src=miniPic(0,true);$('#stool img').src=miniPic(0,false);
$('#cab').onclick=()=>product(true);$('#stool').onclick=()=>product(false);
$('#shortwall').onclick=()=>route(false);$('#longwall').onclick=()=>route(true);
$('#jump').onchange=e=>select(Number(e.target.value));
for(const btn of $('#supplement').children)btn.onclick=()=>{
 extra=btn.id==='currentPic'?null:+btn.dataset.page;
 paper.src=extra==null?pictures[step]:cabinetPics[extra];paper.alt=extra==null?steps[step][1]:btn.textContent;reset()
};
switchData();new ResizeObserver(requestPaint).observe(stage);$('#kitRun').onclick=toggle;select(-1,false);

