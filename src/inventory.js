const kits=[
 [
  ['白杨木构件','side:2 low:2 high:2 step:1 top:1'],
  ['随附五金与工具','long:8 short:3 pin:2 key:1 grip:1']
 ],
 [
  ['柜体、屋顶与抽屉','gable:2 white:2 shelf:1 divider:1 red:4 track:2 ridge:1 rod:1 ends:2 dsides:2 floor:1 bar:2'],
  ['随附五金','studs:24 wood:26 mini:3 fat:8 big:12 cam:12 screw:2 cscrew:8 stopper:2 pad:4 castor:4 strap:1'],
  ['需自备 · 柜体必须固定上墙','driver:2 awl:1 pencil:1 anchor:1']
 ]
];
const kitNames={...info,...partTable,driver:['一字和十字螺丝刀','各 1 把'],awl:['尖锥',''],pencil:['铅笔',''],anchor:['墙面紧固件','按墙体选配'],mini:['短木榫','101373 · 备用 1 根'],big:['大偏心锁','119253'],cam:['小偏心锁','119030'],strap:['防倾倒套件','105867 · 含垫片和螺丝']};
const checkedParts=[new Set(),new Set()];
function illustration(key,count){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const move=(x,y,shape,extra='')=>'<g transform="translate('+x+' '+y+') '+extra+'">'+shape+'</g>';
 const path=(d,fill='none',sw=1)=>'<path d="'+d+'" fill="'+fill+'" fill-rule="evenodd" stroke-width="'+sw+'"/>';
 const rect=(x,y,w,h,color,r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>';
 const dot=(x,y,r=1.35,fill='var(--hole)')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 const hole=(x,y,r=1.4)=>dot(x,y,r);
 const steel='url(#kit-metal)',wood='url(#kit-wood)',white='url(#kit-face)',red='url(#kit-lacquer)',ink='var(--hole)',dark='var(--edge)';
 const board=(d,color,detail='')=>move(.9,1.8,path(d,dark))+path(d,color)+detail;
 const box=(w,h,color,detail='')=>board('M0 0H'+w+'V'+h+'H0Z',color,detail);
 const tiny=(d)=>path(d,'none',.7);
 const slots=(x,y,n,dx,dy)=>repeat(n,i=>hole(x+dx*i,y+dy*i));
 const grain=(w,h)=>'<g opacity=".38">'+repeat(4,i=>tiny('M3 '+(h*(i+1)/5)+'q'+w*.25+' -1 '+w*.46+' 0t'+w*.47+' 0'))+'</g>';
 let width=136,height=76;
 function pile(w,h,nx,dx,dy,fn){
   const ny=Math.ceil(count/nx),x0=(width-w-(nx-1)*dx)/2,y0=(height-h-(ny-1)*dy)/2;
   return repeat(count,i=>move(x0+(i%nx)*dx,y0+Math.floor(i/nx)*dy,fn(i)));
 }
 function screw(h,w,start,stud=false){
   const a=rect(-w/2,4,w,h-5,steel,1.6)+rect(-w,0,w*2,4,steel,1);
   return a+(stud?rect(-w*.9,9,w*1.8,start-9,steel,1)+tiny('M-.8 10V'+(start-1)):'')+
     repeat(Math.floor((h-start)/3),i=>path('M'+(-w*.68)+' '+(start+i*3+2)+'l'+(w*1.36)+' -2',ink,1.25));
 }
 function panel(w,h,holes,groove=false){
   return box(w,h,white,(groove?path('M1 '+(h-4)+'H'+(w-1),dark,1.6):'')+
   [4,w-4].map(x=>[5,h-8].map(y=>dot(x,y,holes,holes>2?steel:ink)).join('')).join(''));
 }
 function renderItem(){
 switch(key){
  case 'gable':return pile(48,68,2,59,0,()=>board('M0 68V24L24 0 48 24V68Z',white,hole(24,6,2)+hole(24,11)+slots(4,28,2,0,12)+slots(44,28,2,0,12)+slots(4,32,2,0,12)+slots(44,32,2,0,12)));
  case 'shelf':return move(21,5,panel(94,63,2.4));
  case 'white':return pile(119,25,1,0,34,()=>panel(119,25,2)+slots(57,5,2,0,12));
  case 'divider':return move(14,17,panel(108,41,3));
  case 'red':return pile(38,31,2,46,39,()=>board('M0 0H38V10Q32 10 32 14V17Q32 21 38 21V31H0V21Q6 21 6 17V14Q6 10 0 10Z',red));
  case 'track':case 'ridge':return pile(122,14,1,0,24,()=>box(122,14,red,path('M0 3H122M0 11H122'+(key==='ridge'?'M0 7H122':''),'none',1.5)));
  case 'rod':return rect(5,35,126,6,steel,2);
  case 'ends':return pile(119,27,1,0,35,()=>panel(119,27,1.4,true));
  case 'dsides':return pile(85,27,1,0,35,()=>panel(85,27,2.5,true));
  case 'floor':return move(18,5,box(100,65,white));
  case 'bar':return pile(96,14,1,0,24,()=>box(96,14,white,slots(5,7,2,16,0)+slots(75,7,2,16,0)));
  case 'side':return pile(55,67,2,65,0,i=>move(i?55:0,0,board('M0 67L8 0H34L38 31H51L55 67H49L46 38H10L6 67ZM11 31H32L29 6H14Z',wood,tiny('M8 6H34M4 31H38M4 38H47')+hole(11,3)+hole(31,3)+hole(7,34.5)+hole(48,34.5)),i?'scale(-1 1)':''));
  case 'low':case 'high':return pile(120,19,1,0,30,i=>box(120,19,wood,grain(120,19)+(key==='high'||!i?hole(60,9.5,1.8):'')+(key==='low'&&i?rect(35,3,50,13,white)+tiny('M38 13L42 5L46 13ZM49 7H81M49 10H81M49 13H72'):'')));
  case 'step':return move(7,17,board('M0 10H10V0H112V10H122V41H0Z',wood,move(11,0,grain(100,40))+hole(61,23)));
  case 'top':return move(10,6,board('M0 0H116V63H0ZM46 26H70A5 5 0 0 1 70 36H46A5 5 0 0 1 46 26Z',wood,grain(116,24)+move(0,39,grain(116,23))+hole(58,6)+hole(58,57)));
  case 'key':return path('M9 17H126V24H19Q16 24 16 27V59H9V24Q9 18 9 17Z',steel)+tiny('M12 58V24L15 21H125');
  case 'grip':return rect(7,28,122,20,white,5)+repeat(6,i=>rect(13+19*i,32,14,11,steel,2))+tiny('M7 44H129');
  case 'wood':case 'fat':case 'pin':case 'mini':{
   let w=key==='wood'?7:key==='mini'?10:12,h=key==='wood'?30:key==='mini'?34:49;
   return pile(w,h,key==='wood'?13:count,key==='wood'?10:key==='fat'?16:22,36,()=>rect(0,0,w,h,wood,3)+repeat(3,i=>tiny('M'+(i+1)*w/4+' 2v'+(h-4))));
  }
  case 'studs':return pile(0,32,12,11,37,()=>screw(32,4,22,true));
  case 'long':return pile(0,63,8,16,0,()=>screw(63,6,23));
  case 'short':return pile(0,46,3,24,0,()=>screw(46,7,6));
  case 'screw':return pile(0,40,2,28,0,()=>screw(40,8,6));
  case 'cscrew':return pile(0,26,4,25,34,()=>screw(26,7,6));
  case 'cam':case 'big':{
   const r=key==='big'?10:8;
   return pile(0,0,4,27,24,()=>dot(0,0,r,steel)+dot(0,0,r-1.7,white)+path('M-5 1V-1H2V-3L6 0L2 3V1Z',ink));
  }
  case 'stopper':return pile(0,0,2,41,0,()=>dot(0,0,15,steel)+dot(0,0,12,white)+dot(0,0,6,ink));
  case 'pad':return pile(47,14,2,56,24,()=>rect(0,0,47,14,white,6)+dot(7,7,4,steel)+dot(40,7,4,steel));
  case 'castor':return pile(32,32,2,43,38,()=>dot(16,20,12,dark)+dot(16,20,9,white)+repeat(4,i=>move(16,20,tiny('M0 -9V9'),'rotate('+i*45+')'))+path('M6 6H26L20 22Q16 28 12 22Z',steel)+dot(16,20,3,ink)+rect(0,0,32,7,steel)+hole(4,3.5)+hole(28,3.5));
  case 'strap':return rect(10,9,116,21,white)+repeat(50,i=>tiny('M'+(12+i*2.26)+' 10l2 19'))+hole(19,19,2.2)+hole(117,19,2.2)+[30,60].map(x=>dot(x,51,11,steel)+dot(x,51,4,ink)).join('')+move(82,51,screw(33,6,6),'rotate(-90)');
  case 'driver':case 'awl':return pile(111,15,1,0,27,i=>path('M50 5H99L111 7.5L99 10H50Z',steel)+rect(0,0,54,15,red,6)+tiny('M8 5H43M8 10H43')+(key==='awl'?'':i?path('M104 5L112 7.5L104 10Z',dark):rect(103,4,9,7,steel)));
  case 'pencil':return path('M8 32H109L126 38L109 44H8Z',wood)+path('M8 32H109V44H8Z','var(--yellow)')+path('M119 35.5L126 38L119 40.5Z',ink)+tiny('M8 36H109M8 40H109');
  case 'anchor':return move(19,38,screw(95,10,20),'rotate(-90)');
 }}
 return '<svg aria-hidden="true" viewBox="0 0 136 76" fill="none" stroke="var(--edge)" stroke-linejoin="round" stroke-width="1.15">'+renderItem()+'</svg>';
}
function showKit(host,cab,onChange,changed){
 const idx=+cab;
 if(host.dataset.kit===String(idx))return;
 host.dataset.kit=idx;
 const gradient=(name,a,b,c=a)=>'<linearGradient id="kit-'+name+'" x1="0%" y1="0%" x2="65%" y2="100%"><stop stop-color="'+a+'"/><stop offset=".48" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
 const defs='<svg width="0" height="0" style="width:0;height:0;position:absolute" aria-hidden="true"><defs>'+gradient('metal','var(--metal)','var(--face)','var(--metal)')+gradient('wood','var(--birch)','var(--grain)','var(--birch)')+gradient('face','var(--face)','var(--face)','var(--shade)')+gradient('lacquer','var(--red)','var(--paint)','var(--red)')+'</defs></svg>';
 host.innerHTML=defs+kits[idx].map(([title,items],n)=>{
 const a=items.split(' ');
 return '<section class="kit-block"><div class="kit-head"><h3>'+title+'</h3><span class="kit-rule"></span><span class="kit-stat tabular-nums"></span></div><div class="kit-row kit-'+a.length+'">'+a.map(item=>{
  const [k,num]=item.split(':'),[label,code]=kitNames[k];
  return '<label class="kit-item cursor-interaction">'+illustration(k,+num)+'<span class="kit-label"><input type="checkbox" class="form-check-input" value="'+k+'" '+(checkedParts[idx].has(k)?'checked':'')+'><span>'+label+(k==='driver'?'':' × '+num)+'</span></span>'+(code?'<span class="kit-code">'+code+'</span>':'')+'</label>';
 }).join('')+'</div></section>';
 }).join('');
 function update(){
  const groups=host.querySelectorAll('.kit-block');
  groups.forEach(g=>g.querySelector('.kit-stat').textContent=g.querySelectorAll('input:checked').length+' / '+g.querySelectorAll('input').length+' 组');
  const checked=host.querySelectorAll('input:checked').length,total=host.querySelectorAll('input').length;
  onChange(checked===total?'全部 '+total+' 组已清点':'已清点 '+checked+' / '+total+' 组');
 }
 host.onchange=e=>{
  const input=e.target;
  if(input.type!=='checkbox')return;
  checkedParts[idx][input.checked?'add':'delete'](input.value);
  update();changed();
 };
 update();
}

