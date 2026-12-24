function stoolRenderer(canvas) {
 const ctx=canvas.getContext("2d"), tau=2*Math.PI, {sin,cos,abs,min,max,round,sqrt,floor}=Math;
 const clamp=(x,l=0,h=1)=>max(l,min(h,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)), mix=(a,b,t)=>a+(b-a)*t;
 const grain=new Float32Array(1024*512);
 let seed=13;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const r=Array.from({length:16384},()=>random()-.5);
 for(let x=0;x<1024;x++){
   const wave=sin(x*.006)*3+sin(x*.024)*.9, knot=15*Math.exp(-((x-575)**2)/5000);
   for(let y=0;y<512;y++){
     let q=y+wave+sin(y*.15+x*.008)*1.7+knot*Math.tanh((y-260)*.084)*Math.exp(-((y-260)**2)/2300);
     const row=floor(q), k=row&511, a=x>>5,t=(x%32)/32;
     grain[x+y*1024]=.986+r[k]*.036+.044*mix(r[k*32+a],r[k*32+((a+1)%32)],t)+.018*sin(q*.31)+.009*sin(q*1.81)+.035*(random()-.5)+r[2000+(y>>6)]*.051-.36*Math.exp(-((x-575)**2)/460-((y-260)**2)/18);
   }
 }
 let W,H,buf,zbuf,ids,data,scale,ox,oy,proj,material,lit,part,wood,offset,ratio;
 function tri(a,b,c){
   const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,cx=c[0]-ax,cy=c[1]-ay,det=bx*cy-by*cx;
   if(abs(det)<.0001)return;
   const x0=max(0,Math.ceil(min(ax,b[0],c[0]))),x1=min(W-1,floor(max(ax,b[0],c[0]))),y0=max(0,Math.ceil(min(ay,b[1],c[1]))),y1=min(H-1,floor(max(ay,b[1],c[1])));
   const dx=cy/det,dy=-cx/det,ex=-by/det,ey=bx/det;
   const bz=b[2]-a[2],cz=c[2]-a[2],bu=b[3]-a[3],cu=c[3]-a[3],bv=b[4]-a[4],cv=c[4]-a[4];
   const red=lit*material[0],green=lit*material[1],blue=lit*material[2];
   for(let y=y0;y<=y1;y++){
     let f=(x0-ax)*dx+(y-ay)*dy,g=(x0-ax)*ex+(y-ay)*ey;
     for(let x=x0,i=x0+y*W;x<=x1;x++,i++,f+=dx,g+=ex){
       if(f<-.00001||g<-.00001||f+g>1.00001)continue;
       const z=a[2]+f*bz+g*cz;
       if(z<zbuf[i])continue;
       let v=1;
       if(wood){
        const u=(floor((a[3]+bu*f+cu*g)*1.7)+offset)&1023,w=(floor((a[4]+bv*f+cv*g)*2)+offset)&511;
        v=grain[u+w*1024];
       }
       zbuf[i]=z;ids[i]=part;const j=i*4;
       data[j]=v*red;data[j+1]=v*green;data[j+2]=v*blue;data[j+3]=255;
     }
   }
 }
 function shade(){
   const ring=[];
   for(let i=0;i<15;i++){
    const radius=(2.5+(i%3)*7)*scale,angle=i*2.4;
    ring.push(round(radius*cos(angle))+W*round(radius*sin(angle)));
   }
   const edge=max(1,round(ratio*.62));
   for(let i=0;i<W*H;i++){
     if(!ids[i])continue;
     let ao=0,z=zbuf[i];
     for(let k=0;k<ring.length;k++){
       let j=i+ring[k],d=zbuf[j]-z;
       if(d>1.6&&d<90&&ids[j]!==ids[i])ao+=1-d/90;
     }
     const left=zbuf[i-edge],top=zbuf[i-edge*W],right=zbuf[i+edge],bottom=zbuf[i+edge*W];
     let v=1-min(.36,ao*.044);
     if(z-left>17||z-top>17)v*=1.083;
     else if(z-right>17||z-bottom>17)v*=.83;
     else if(ids[i]!=ids[i-1]||ids[i]!=ids[i-W])v*=.78;
     if(v!=1){let j=i*4;data[j]*=v;data[j+1]*=v;data[j+2]*=v;}
   }
 }
 const baseAngles=[[-.63,.35],[-.72,.38],[-.75,.43],[-.53,.59],[-.77,.47],[.66,.4],[.97,.26],[-.46,.22],[-.83,.36]];
 return function paint(step,p,yaw=0,pitch=0,zoom=1,options={}){
   const {width,height,quality=1.8,accent='#105dc9',thumb=false,night=false}=options;
   ratio=min(quality,Math.sqrt(2300000/(width*height)));
   const w=max(1,round(width*ratio)),h=max(1,round(height*ratio));
   if(W!==w||H!==h||canvas.width!==w||canvas.height!==h){
     W=canvas.width=w;H=canvas.height=h;buf=ctx.createImageData(W,H);data=buf.data;ids=new Uint16Array(W*H);zbuf=new Float32Array(W*H);
   }
   zbuf.fill(-1e6);ids.fill(0);data.fill(0);
   const at=(a,b)=>ease((p-a)/(b-a)),s=step,spread=s===0?ease(p):0;
   const flip=s===6?Math.PI*at(.03,.32):s===7?Math.PI*(1-at(.02,.46)):0;
   const tilting=s===7?.042*(1-at(.57,.86))*at(.27,.43):0;
   let az=baseAngles[s][0]+yaw+(s===8?1.66*at(.38,.63):0),el=clamp(baseAngles[s][1]+pitch,-1.45,1.47);
   let ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el),cr=cos(flip+tilting),sr=sin(flip+tilting);
   const last=step===0||step>=6,close=s===3;
   
   const horizontal=[635+270*spread,815,805,618,817,913,863,766,715][s],vertical=[718+125*spread,724,752,401,747,750,814,799,717][s];
   scale=min(W/horizontal,H/vertical)*zoom;
   ox=W*.5;oy=H*(s===6?.54-.088*at(.03,.32):s===7?.54:.5);
   const centerX=s===1||s===2?-26:s===4?52*(1-at(.1,.83)):s===5?74*(1-at(.07,.49)):0;
   const centerY=close?240:s===0?244+44*spread:244,centerZ=close?117:0;
   const press=tilting*217;
   function project(x,y,z,u=0,v=0){
     x-=centerX;y-=centerY;z-=centerZ;
     const X=x*cr-y*sr,Y=x*sr+y*cr+press,Z=X*sa+z*ca;
     return [ox+(X*ca-z*sa)*scale,oy+(-Y*ce+Z*se)*scale,Z*ce+Y*se,u,v];
   }
   const faces=[],guides=[],marks=[],arrows=[],feet=[];
   const timber=night?[240,208,164]:[237,202,155],lightBoard=night?[241,214,178]:[241,210,167],steel=[115,130,144],socket=[44,49,54],hole=[76,52,32],peg=[185,132,75],ink=[73,69,60],ivory=[246,240,220],tint=night?[69,160,251]:[26,108,214];
   part=0;
   const unit=(a)=>{let k=Math.hypot(...a)||1;return a.map(x=>x/k)};
   const sub=(a,b)=>a.map((k,i)=>k-b[i]);
   const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
   function face(points,color=timber,axis=0,transform=null){
     const world=transform?points.map(transform):points;
     const n=unit(cross(sub(world[1],world[0]),sub(world[2],world[0])));
     let X=n[0]*cr-n[1]*sr,Y=n[0]*sr+n[1]*cr,Z=X*sa+n[2]*ca,eye=Z*ce+Y*se;
     let nx=(X*ca-n[2]*sa),ny=Y*ce-Z*se;
     if(eye<0){nx=-nx;ny=-ny;eye=-eye}
     let shine=clamp(.79+ny*.19-nx*.146+eye*.119,.56,1.065);
     if(color===steel)shine=.72+eye*.37+sin(6*nx-4*ny)*.24+ny*.18;
     if(color===tint)shine=.99;
     const uv=abs(n[(axis+1)%3])>.65?(axis+2)%3:(axis+1)%3;
     faces.push([part,world.map((a,i)=>project(...a,points[i][axis],points[i][uv])),color,shine]);
   }
   const boxFaces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
   function box(x,y,z,a,b,c,axis=0,transform=null,col=timber){
     part++;
     const pts=[[x,y,z],[a,y,z],[a,b,z],[x,b,z],[x,y,c],[a,y,c],[a,b,c],[x,b,c]];
     for(const q of boxFaces)face(q.map(i=>pts[i]),col,axis,transform);
   }
   function extrude(outline,y,b,transform,col,skip=[]){
     part++;
     const plane=h=>outline.map(([x,z])=>[x,h,z]);
     let bot=plane(y),top=plane(b);
     face(bot,col,0,transform);face(top,col,0,transform);
     for(let i=0;i<outline.length;i++)if(!skip.includes(i)){
       let j=(i+1)%outline.length;
       face([bot[i],bot[j],top[j],top[i]],col,0,transform);
     }
   }
   function cyl(start,end,r,col,num=16,angle=0){
     part++;
     const d=unit(sub(end,start)),u=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);
     const ring=c=>Array.from({length:num},(_,j)=>c.map((x,k)=>x+r*(u[k]*cos(j*tau/num+angle)+v[k]*sin(j*tau/num+angle))));
     const a=ring(start),b=ring(end);
     face(a,col);face(b,col);
     for(let i=0;i<num;i++){let j=(i+1)%num;face([a[i],a[j],b[j],b[i]],col)}
   }
   const dot=(pos,axis,r=4,col=hole)=>cyl(pos,pos.map((v,k)=>v+axis[k]*.64),r,col,14);
   const sideX=y=>203-.084*y,rear=y=>-173+.094*y,front=y=>173-.094*y,post=y=>80-.094*y;
   const joints=[[210,rear],[210,front],[460,rear],[460,post]];
   const sideshift=sign=>sign<0?-spread*113:s===5?158*(1-at(.11,.49)):spread*113;
   function side(sign){
     const shift=sideshift(sign),X=y=>shift+sign*sideX(y);
     for(const [from,to,Z] of [[0,480,rear],[0,230,front],[230,480,post]]){
       box(-11,from,-20,11,to,20,1,([x,y,z])=>[x+X(y),y,z+Z(y)]);
       if(!from)feet.push([X(0),0,Z(0)]);
     }
     for(let y of [190,440]){
       const f=y===190?front:post;
       box(-10,y,0,10,y+40,1,2,([x,h,z])=>[X(h)+x,h,mix(rear(h)+20,f(h)-20,z)]);
       if(y===190)box(-7,230,-11,7,238,11,2,([x,h,z])=>[X(230)+x,h,front(230)+z],peg);
     }
     for(const [y,Z] of joints)for(let k of [-1,1])dot([X(y)+k*11,y,Z(y)],[k,0,0]);
     dot([X(240)-sign*11,240,post(240)],[-sign,0,0],4.7);
   }
   function screw(point,direction,dist,active,spin=0,short=false){
     const V=a=>point.map((x,i)=>x+direction[i]*(dist+a)),length=short?51:71,hi=active?tint:steel;
     cyl(V(-length),V(-1),3.65,steel,10);
     if(dist>12)for(let l=length-1;l>(short?4:19);l-=short?4:5)cyl(V(-l),V(-l+1.9),4.55,hi,9);
     cyl(V(-1),V(3.3),8.9,hi,18);
     cyl(V(3.3),V(3.7),6.9,steel,18);
     cyl(V(3.8),V(4),3.95,socket,6,spin);
     if(dist>length+2)guides.push([V(-length),point]);
     if(active)marks.push(V(4));
   }
   function pinned(sign,id){
     let [y,Z]=joints[id],point=[sideshift(sign)+sign*(sideX(y)+11),y,Z(y)];
     let live=sign===1?s===5:id<2?s===1:s===2;
     let t=live?at(s===5?.55:.45,.93):1;
     const final=s===8?at((sign<0?.05:.62)+.036*id,(sign<0?.31:.87)+id*.035):0;
     let gap=s===0?spread*113:(1-final)*7+(1-t)*119;
     screw(point,[sign,0,0],gap,live||(s===8&&(sign<0?p<.52:p>=.52)),t*20+final*15);
   }
   if(!close){
     side(-1);
     if(s>=5||!s)side(1);
     joints.forEach(([y,Z],id)=>{
       if(s===1&&id>=2)return;
       const active=s===(id<2?1:2);
       const t=active?at(.035,.48):1,delta=(1-t)*143;
       const B=([x,h,z])=>[delta+x*(sideX(h)-11),h,z+Z(h)];
       box(-1,y-20,-10,1,y+20,10,0,B);
       for(const k of [-1,1]){
         const tip=B([k,y,0]);
         dot(tip,[k,0,0]);
         if((k===-1&&active&&delta>3)||(k===1&&s===5&&p<.48)||spread>.02)guides.push([tip,[k*(sideX(y)-11)+sideshift(k),y,Z(y)]]);
       }
       if(id!==0){
         for(let k of [-1,1])dot(B([0,y+k*20,0]),[0,k,0],5.1);
       }
       if(id===1){
         const tag=([x,h,z])=>[x+delta,h,z+Z(h)];
         box(-92,198,10.1,92,222,10.5,0,tag,ivory);
         face([[-10,201,11],[0,220,11],[10,201,11]],ink,0,tag);
         face([[-7,203,11.5],[0,216,11.5],[7,203,11.5]],ivory,0,tag);
         box(-.85,207,12,.85,212,12.2,0,tag,ink);box(-.85,204,12,.85,205.5,12.2,0,tag,ink);
       }
       pinned(-1,id);if(!s||s>=5)pinned(1,id);
     });
   }
   if(s>=3||!s){
     const angle=s===4?.20*at(.02,.53):s===5?.2+.106*at(.01,.22)-.306*at(.48,.69):0;
     const dx=s===4?157*(1-at(.1,.88)):0,dy=spread*69,dz=spread*71;
     const T=([x,y,z])=>[x+dx,240+(y-240)*cos(angle)+(z-57.44)*sin(angle)+dy,57.44+(z-57.44)*cos(angle)-(y-240)*sin(angle)+dz];
     const points=[[-172,40],[172,40],[172,79],[198,79],[198,186],[-198,186],[-198,79],[-172,79]];
     const A=[[-172,40],[172,40],[172,79],[-172,79]],D=[[-198,79],[198,79],[198,186],[-198,186]];
     extrude(A,230,250,T,lightBoard,[2]);part--;extrude(D,230,250,T,lightBoard,[0]);
     for(const k of [-1,1]){
       const a=T([k*172,240,57.44]),q=s===3?at(.06,.88):1,dist=12+(1-q)*74;
       dot(a,[k,0,0],5.2);
       const v=t=>T([k*(172+t),240,57.44]);
       cyl(v(dist-31),v(dist),4.9,peg);
       for(let i=0;i<8;i++){
         const w=t=>T([k*(172+t),240+4.7*cos(i*tau/8),57.44+4.7*sin(i*tau/8)]);
         cyl(w(dist-29),w(dist-1),.46,hole,4);
       }
       if(s===3){if(dist>31)guides.push([v(dist-31),a]);marks.push(v(dist));}
       if(s===4&&k===-1){if(dx>20)guides.push([v(12),[-172,240,57.44]]);marks.push(v(12))}
       if(s===5&&k===1&&p<.46)guides.push([v(12),[172+sideshift(1),240,57.44]]);
     }
     dot(T([0,230,front(230)]),[0,-1,0],5);
     if(s===4&&p<.79)arrows.push([T([148,269,141]),T([25,269,141])]);
     if(s===5&&p<.47)arrows.push([T([96,250,185]),T([96,323,170])]);
   }
   if(last){
     const gap=s===6?70*(1-at(.30,.57)):spread*115;
     const T=([x,y,z])=>[x,y+gap,z-47];
     const end=40,R=16,L=186,D=113;
     for(let k of [-1,1]){
       extrude([[-L,k*R],[L,k*R],[L,k*D],[-L,k*D]],480,500,T,lightBoard,[0]);part--;
       face([[-end,480,k*R],[end,480,k*R],[end,500,k*R],[-end,500,k*R]],lightBoard,0,T);
       for(let j=0;j<18;j++){
         const a=-Math.PI/2+j*Math.PI/18,b=a+Math.PI/18;
         const z0=R*sin(a),z1=R*sin(b);
         extrude([[k*(end+R*cos(a)),z0],[k*L,z0],[k*L,z1],[k*(end+R*cos(b)),z1]],480,500,T,lightBoard,[0,2]);part--;
       }
     }
     part++;
     for(const Z of [post,rear]){
       dot(T([0,480,Z(480)+47]),[0,-1,0],5);
       if(gap>4)guides.push([[0,480,Z(480)],[0,480+gap,Z(480)]]);
     }
     if(s!==6||p>.44)for(const [j,[y,Z]] of joints.slice(1).entries()){
       const t=s===6?at(.56+j*.04,.9+j*.04):1;
       const dist=s===0?spread*98:107*(1-t);
       screw([0,y-20,Z(y)],[0,-1,0],dist,s===6,t*23,true);
     }
     if(s===7&&p>.44){
       for(let k of [-1,1])arrows.push([[k*121,602-at(.5,.84)*25,-45],[k*121,534-at(.5,.84)*25,-45]]);
     }
   }
   let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
   for(const [,vertices] of faces)for(const [x,y] of vertices){left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);}
   const factor=min(1,W*.924*zoom/(right-left),H*.928*zoom/(bottom-top));
   const correctionX=(options.panX||0)*ratio,correctionY=(options.panY||0)*ratio;
   const centerPx=W*.5+correctionX,centerPy=H*(.49+.048*(s===7?at(.24,.50):0))+correctionY;
   let offsetX=(left+right)*.5,offsetY=(top+bottom)*.5;
   for(const [,vertices] of faces)for(let v of vertices){v[0]=centerPx+(v[0]-offsetX)*factor;v[1]=centerPy+(v[1]-offsetY)*factor;}
   ox=centerPx+(ox-offsetX)*factor;oy=centerPy+(oy-offsetY)*factor;scale*=factor;
   for(const [id,vertices,col,illum] of faces){
     part=id;offset=(id*67)%431;material=col;lit=illum;wood=col===timber||col===lightBoard;
     for(let j=2;j<vertices.length;j++)tri(vertices[0],vertices[j-1],vertices[j]);
   }
   shade();
   ctx.putImageData(buf,0,0);
   ctx.save();
   ctx.globalCompositeOperation='destination-over';
   const shadow=(pt,a,b,opacity)=>{
     const [x,y]=project(...pt);
     ctx.save();ctx.translate(x,y);ctx.scale(scale*a,scale*b);
     let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(68,46,23,'+opacity+')');g.addColorStop(1,'rgba(68,46,23,0)');
     ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
   };
   if(el>0&&flip<.15&&!close){
     for(const f of feet)shadow(f,62,12+se*26,.22);
     if(feet.length===4)shadow([0,-4,0],320,200*se+36,.115);
   }else if(flip>3&&s===6)shadow([0,493+70*(1-at(.30,.57)),-47],276,142*se+18,.13);
   if(close)shadow([0,191,118],251,99,.1);
   ctx.restore();
   if(thumb)return;
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=accent;
   ctx.globalAlpha=s===0?.65:.88;ctx.lineWidth=ratio*1.45;ctx.setLineDash([3*ratio,4*ratio]);
   for(let [a,b] of guides){
     let A=project(...a),B=project(...b);
     ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();
   }
   ctx.globalAlpha=1;ctx.setLineDash([]);
   for(const pt of marks){
     let [x,y,z]=project(...pt);
     if(zbuf[round(x)+W*round(y)]>z+14)continue;
     const r=max(9*ratio,scale*14);
     ctx.globalAlpha=.12;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
     ctx.globalAlpha=.84;ctx.stroke();
   }
   ctx.globalAlpha=1;
   for(let [a,b] of arrows){
     let A=project(...a),B=project(...b);
     ctx.save();ctx.translate(B[0],B[1]);ctx.rotate(Math.atan2(A[1]-B[1],A[0]-B[0]));
     const len=Math.hypot(A[1]-B[1],A[0]-B[0]);
     const u=min(len/5,ratio*3.6);
     ctx.beginPath();ctx.moveTo(len,-u);ctx.lineTo(3*u,-u);ctx.lineTo(3*u,-2.36*u);ctx.lineTo(0,0);ctx.lineTo(3*u,2.36*u);ctx.lineTo(3*u,u);ctx.lineTo(len,u);ctx.closePath();ctx.fill();ctx.restore();
   }
   ctx.restore();
 };
}
