function cabinetRenderer(canvas) {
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
     if(z-left>17||z-top>17)v*=.917;
     else if(z-right>17||z-bottom>17)v*=.78;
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
   const flip=0,tilting=0,close=false;
   let angle=.57,elev=.42;
   if(s<=10&&s>0){angle=[0,-.42,-.61,-.48,.07,.59,-.62,-.65,-2.47,.46,-.21][s];elev=[0,.76,.78,.43,.68,.29,.45,.51,.31,.36,.61][s]}
   if(s>10&&s<=21){angle=[-.55,-.47,-.58,.62,.64,.73,.62,-.54,.6,.83,.66+2.35*at(.02,.42)][s-11];elev=.48}
   if([22,23,32,33,34].includes(s)){angle=.75;elev=.65}
   if(s>=24&&s<=37){
     if(![32,33,34].includes(s)){angle=s===30?-2.3:s===31?-.47:s===27?-.43:s===25?-1.31:s===37?-1.31+1.86*at(.56,.96):-.86;elev=s===37?-.145+.5*at(.55,.96):s===25?.19:.38}
   }
   if(s===38||s===39||s===40||s===41){angle=options.longSide?-.45:.39;elev=options.longSide?-.17:.17}
   if(s===42){angle=-.15;elev=.15} if(s===41&&!options.longSide){angle=.36;elev=-.03} if(s===10)elev=-.44; if(s===20)elev=-.34;
   let az=angle+yaw,el=clamp(elev+pitch,-1.45,1.47);
   let ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el),cr=1,sr=0;
   scale=min(W,H)/415*zoom;ox=W*.5;oy=H*.5;
   const centerX=0,centerY=0,centerZ=0;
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
   const A=[-1,1],t=at(.055,.93),u=1-t,all=s===0||s>=37,open=options.longSide;
   const white=night?[241,241,237]:[235,236,234], snow=[243,242,235], edge=[196,199,199], grey=[194,192,189],rubber=[54,60,68],red=[176,50,49],wine=[136,33,32],red2=[156,42,41],navy=[53,98,172],blue=tint;
   let R=([x,y,z])=>[x,y,z];
   const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
   const block=(x,y,z,a,b,c,col=white,F=R)=>box(x,y,z,a,b,c,0,F,col);
   const tube=(a,b,r,c,F=R,n=12)=>cyl(F(a),F(b),r,c,n);
   const guide=(a,b,F=R)=>guides.push([F(a),F(b)]);
   const marker=(a,F=R)=>marks.push(F(a));
   const arrow=(a,b,F=R)=>arrows.push([F(a),F(b)]);
   const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],NX=[-1,0,0],NY=[0,-1,0],NZ=[0,0,-1];
   const dir=(k,i=0)=>[0,1,2].map(j=>j===i?k:0);
   function fast(a,d,type,act,dist=70,q=t,F=R){
     const drift=act?dist*(1-q):0;
     const P=n=>add(a,d,n+drift),C=act?blue:steel;
     if(type==='cam'||type==='big'){
       const r=type==='cam'?11:13;
       tube(P(-10),P(2),r,C,F,18);
       const e=abs(d[0])?[0,cos(q*3.14),sin(q*3.14)]:abs(d[1])?[cos(q*3.14),0,sin(q*3.14)]:[cos(q*3.14),sin(q*3.14),0];
       tube(add(P(2.3),e,-8),add(P(2.3),e,8),1.64,act?snow:socket,F,6);
     }else if(type==='stud'){
       tube(P(-12),P(27),4.7,C,F);tube(P(24),P(30),7.2,steel,F);tube(P(-1),P(3),6.3,steel,F);
     }else if(type==='screw'){
       tube(P(-15),P(1),3.9,steel,F);tube(P(0),P(4),7,C,F);
     }else{
       let r=type==='fat'?7:type==='mini'?4:5;
       tube(P(-14),P(type==='mini'?12:19),r,act?[199,135,60]:peg,F);
     }
     if(act){
       const b=P(type==='stud'?31:type==='cam'||type==='big'||type==='screw'?5:16);
       if(drift>16)guide(P(-12),a,F);
       marker(b,F);
       if(drift>12)tube(a,add(a,d,1),type==='cam'||type==='big'?11:5,hole,F);
     }
   }
   const rotateX=([x,y,z])=>[x,-z,y];
   const rotateZ=([x,y,z])=>[-y,x,z];
   const shift=(a,b,c,base=R)=>v=>base(add(v,[a,b,c]));
   function wheel(x,z,h=0,active=false,F=R){
      const T=shift(x,h,z,F);
      block(-20,50,-37,20,54,37,steel,T);
      for(let i of A)block(i*13-2,21,-10,i*13+2,51,10,steel,T);
      tube([-11,22,0],[11,22,0],22,rubber,T,20);
      tube([-13,22,0],[13,22,0],15,grey,T,20);
      tube([-17,22,0],[17,22,0],6,steel,T);
      if(active)for(let i of A)fast([0,50,i*27],NY,'screw',true,92,at(.48,.94),T);
   }
   function wheelbars(a,b,c,slid=0){
     for(let k of A){
       let x=k*323;
       const T=shift(0,0,slid);
       block(x-25,54,-259,x+25,72,259,white,T);
       for(let m of A){
         let z=m*197;
         wheel(x,z,a?-93*(1-at(.03,.48)):0,a,T);
         if(b||c)for(let offset of [-11,11])fast([x+offset,63,m*259],dir(m,2),'fat',b,83,t,T);
       }
       if(c&&slid<0)guide([x,63,259+slid],[x,63,259]);
     }
   }
   function drawer(s0,move){
      const build=s0>0&&s0<=10;
      R=build?rotateX:shift(0,0,move);
      const dx=spread*28,lo=s0===3?-184*u:0;
      for(let k of A){
        if(s0===2)continue; if(s0>=3&&s0<9&&k<0)continue;
        const offset=s0===1&&k<0?-725:s0===9&&k<0?-192*u:0;
        const T=s0===1?([x,y,z])=>[x,-k*z,(k<0?387:0)+y]:shift(0,0,offset);
        block(-376,7,k*267-8,376,302,k*267+8,snow,T);
        if(build)for(let i of A)for(let y of [104,236])
          fast([i*363,y,k*259],dir(-k,2),'stud',s0===1,98,t,T);
        if(s0===9&&k<0&&u>.07)for(let i of A)guide([i*363,170,-259+offset],[i*363,170,-259]);
      }
      if(s0===1)return;
      for(let k of A){
        const F=s0===2?([x,y,z])=>[z,k*(x-k*363),y+(k<0?0:321)]:shift(k*dx,0,lo);
        block(k*363-8,54,-259,k*363+8,268,259,white,F);
        if(build){
          for(let m of A)for(let y of [143,223])fast([k*363,y,m*259],dir(m,2),'pin',s0===2,77,t,F);
          if(s0===3&&u>.05)guide([k*363,123,259+lo],[k*363,123,259]);
          for(let m of A)for(let y of [104,236]){
            const n=m===1?4:10;
            if(s0>=n)fast([k*355,y,m*232],dir(-k),'cam',s0===n,93,t,F);
            else tube([k*355,y,m*232],[k*354,y,m*232],10,rubber,F);
          }
        }
      }
      if(s0===0||s0>=5){
        const q=s0===5?-378*u:0;
        block(-357,72,-261+q,357,78,261+q,grey);
        if(s0===5&&u>.12)arrow([0,83,220+q],[0,83,340+q]);
      }
      if(!s0||s0>=8)wheelbars(false,false,s0===8,s0===8?-178*u:0);
   }
   if(s===6||s===7){R=([x,y,z])=>[x,-y,-z];wheelbars(s===6,s===7,false)}
   else if(s>0&&s<=10)drawer(s,0);
   function carcass(){
     const xoff=s===24?187*u:0;
     for(const m of A){
       if(s===11&&m<0||s>=14&&s<=17&&m<0||s===18&&m>0||s===13)continue;
       const D=s===11||s===18,turn=s===12;
       const F=D||turn?([x,y,z])=>[x,-m*(z-267*m),y+(turn?m*146:0)]:shift(xoff,0,s===19&&m<0?-202*u:0);
       block(-384,325,m*267-8,384,493,m*267+8,white,F);
       if(s<=21){
         if(s>=12)for(const [x,y] of [[-269,333],[269,333],[0,367],[0,457]])fast([x,y,m*259],dir(-m,2),'stud',s===12,90,t,F);
         for(let y of [381,436])fast([-384,y,m*267],NX,'pin',s===11||s===18,81,t,F);
         if(s===19&&m<0&&u>.05)guide([0,409,-259-202*u],[0,409,-259]);
       }
     }
     if(s===11||s===12||s===18)return;
     if(s===13){
       R=([x,y,z])=>[z,x,y];
       block(-8,341,-259,8,493,259);
       fast([0,404,259],Z,'pin',true,95);return;
     }
     let off=s===14?-198*u:0;
     const div=shift(xoff,0,off);
     block(-8,341,-259,8,493,259,white,div);
     if(s===14&&u>.1)guide([0,404,259+off],[0,404,259]);
     if(s>=15){
       let slide=s===15?-183*(1-at(.33,.96)):0;
       const shelf=shift(xoff,0,slide);
       block(-384,325,-259,384,341,259,snow,shelf);
       if(s===15)for(let k of A)fast([k*149,333,259],Z,'pin',true,69,at(.03,.33),shelf);
       if(s>=17&&s<=21){
          for(let k of A)fast([k*149,333,-259],NZ,'pin',s===17,77,t,shelf);
          fast([0,404,-259],NZ,'pin',s===17,77);
          for(let z of [-165,165])fast([-384,333,z],NX,'pin',s===17,77,t,shelf);
       }
       if(s===21)for(let k of A)for(let j of A)fast([k*269,325,j*230],NY,'big',true,76,at(.34,.93),shelf);
     }
     for(let k of A){
       let target=k<0?20:16;
       if(s>=target&&s<=21)for(let y of [367,457])fast([8,y,k*231],X,'cam',s===target,90,t,div);
     }
     if(s===24&&u>.05)for(let k of A)for(let y of [359,468])guide([-384+xoff,y,k*267],[-384,y,k*267]);
     if(s>=25&&s<=37)for(let k of A){
       const n=k<0?25:37;
       if(s<n)continue;
       for(let j of A)for(let y of [349,470])fast([k*355,y,j*259],dir(-j,2),'big',s===n,95,n===37?at(.02,.54):t);
     }
     if(s===35||s===36){
       for(let j of A)for(let y of [381,435])fast([384,y,j*267],X,'pin',s===35,90);
       for(let j of A)fast([384,333,165*j],X,'pin',s===35,90);
     }
   }
   function gable(k,solo=false){
     const dd=k*(spread*178+(s===36?193*u:0));
     const T=solo?([x,y,z])=>[z,-k*(x-k*392),y]:shift(dd,0,0);
     extrude([[-275,0],[275,0],[275,508],[269,521],[9,776],[0,780],[-9,776],[-269,521],[-275,508]],392*k-8,392*k+8,([z,x,y])=>T([x,y,z]),snow);
     if(solo||s===24||s===36){
       for(let m of A)for(let y of [349,470]){
         const active=s===22||s===32;
         fast([k*384,y,m*267],dir(-k),'stud',active,92,t,T);
       }
     }
     if(!solo||s===23||s>=33){
       for(let j of A){
         const dy=(s===23||s===33)?-105*u:0;
         block(k*392-7,-4+dy,185*j-29,k*392+7,dy,185*j+29,steel,T);
         if(solo)for(let z of [-17,17]){
           tube([k*392,dy,185*j+z],[k*392,dy+17,185*j+z],5,blue,T);
           if(u>.14)guide([k*392,dy,185*j+z],[k*392,0,185*j+z],T);
         }
       }
     }
     if(s===28||s===34)fast([k*384,737,0],dir(-k),'mini',true,105,t,T);
     if(s===36&&u>.1)for(let z of [-267,0,267]){let y=z===0?760:380;guide([384+dd,y,z],[384,y,z])}
   }
   function doors(){
     for(let j of A){
       if(s<30&&s!==0)continue;
       if(s===30&&j>0)continue;
       const isNew=(s===30&&j<0||s===31&&j>0);
       let opened=s===0?.004+.37*spread:s===43?.76*(1-at(.05,.7)):s>=37?.82:0;
       for(let k of A){
         let dx=(isNew?u*(k===1?362:380):0)+k*181;
         if(k>0)dx-=304*opened;
         const heightOff=(k<0?0:-10)+spread*70;
         const F=([x,h,v])=>R([x+dx,501+v*.702+(h+heightOff)*.712,j*(263-v*.712+(h+heightOff)*.702)]);
         const panel=k<0?red:red2;
         const chunk=(x0,x1,a,b)=>block(x0,-5,a,x1,2,b,panel,F);
         chunk(-178,178,0,365);
         for(let m of A)for(let [l,h] of [[0,133],[232,365]])chunk(m<0?-202:178,m<0?-178:202,l,h);
         if(isNew&&u>.07&&k===1)arrow([125,13,201],[0,13,201],F);
       }
     }
   }
   function rails(){
     if(s>=26||!s)for(let j of A){
       const slide=s===26?418*u:0;
       const F=shift(slide,spread*28,j*spread*42);
       tube([-384,499,j*262],[384,499,j*262],13,red,F,18);
       block(-384,488,j*261-10,384,499,j*261+10,wine,F);
       if(s===26&&u>.07)guide([-384+slide,499,j*262],[-384,499,j*262]);
     }
     if(!s||s>=29){
       const h=spread*134,dx=s===29?334*u:0;
       tube([-384+dx,760+h,0],[384+dx,760+h,0],14,red,R,18);
       tube([-400+dx,760+h,0],[400+dx,760+h,0],7,grey);
       if(s===29&&u>.05)guide([-384+dx,760,0],[-384,760,0]);
     }
   }
   const solo=[22,23,32,33,34].includes(s);
   if(s===27){
     tube([-385,0,0],[385,0,0],17,red,R,24);
     block(-385,-17,-14,385,-6,14,wine);
     tube([-405+463*u,0,0],[405+463*u,0,0],7.6,grey);
     if(u>.1)arrow([569+100*u,32,0],[420+100*u,32,0]);
     for(let k of A)marker([405*k+463*u,0,0]);
   }else if(solo)gable(s<32?-1:1,true);
   else if(s>=11||s===0){
     if(s<=21&&s>0)R=rotateX;
     if(s>=24&&s<=37){
       const a=Math.PI/2*(s===37?1-at(.57,.97):1);
       R=([x,y,z])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
     }
     const mount=s>=38&&s<=41;
     let dist=0;
     if(mount)dist=open?(s===38?0:s===39?344*at(.01,.36):s===40?344*(1-at(.02,.51)):0):s===40?377*(1-at(.01,.91)):s===41?0:377;
     if(mount)R=shift(open?0:dist,0,open?dist:0);
     if(s>=24||!s){gable(-1);if(s>=36||!s)gable(1)}
     carcass();
     rails();doors();
     if(all&&!mount){
       const push=s===42?239+327*(1-at(.04,.49)):s===43?239*(1-at(.32,.94)):s===0?7+spread*314:0;
       if(s!==37)drawer(0,push);
       R=([x,y,z])=>[x,y,z];
       if(s===43||s===42&&p>.44)for(let i of A){
         const F=R;
         const h=s===42?113*(1-at(.54,.9)):0;
         tube([i*(384-h),291,249],[i*(365-h),291,249],14,steel,F);
         fast([i*(365-h),291,249],dir(-i),'screw',s===42,95,at(.62,.95),F);
         if(h>4)guide([i*(384-h),291,249],[i*384,291,249],F);
       }
       if(s===43&&u>.14)arrow([0,141,410+push],[0,141,301+push]);
     }
     if(mount){
       R=([x,y,z])=>[x,y,z];
       const wall=[210,220,232],f=[219,223,225];
       if(open)block(-561,0,-301,534,905,-290,wall);
       else block(-430,0,-381,-418,894,387,wall);
       const F=open?([a,b,c])=>[a,b,c-290]:([a,b,c])=>[c-418,b,a];
       const level=open?311:40;
       let place=[0,level,2];
       if(s===38){
         const L=115*(1-at(.02,.78))+7;
         tube([0,level,L],[55,level+42,L+132],7,peg,F);
         tube([0,level,L],[8,level+6,L+17],4,rubber,F);
         if(L>28)guide([0,level,L],place,F);
       }
       if(s===38||s===39){
          for(let i of A)tube([-15,level-15*i,3],[15,level+15*i,3],3.6,blue,F);
          marker(place,F);
       }
       if(s>=39){
         const hang=s===39?95*(1-at(.39,.92)):0;
         const T=shift(0,level,hang,F);
         block(-19,-20,3,19,17,8,navy,T);
         block(-19,-21,4,19,-15,open?102:48,navy,T);
         tube([0,0,8],[0,0,13],14,steel,T);
         fast([0,0,13],Z,'screw',s===39,73,at(.45,.95),T);
         if(s===41){
           if(open){
             block(-19,297,89,19,324,99,navy,F);
             fast([0,297,96],NY,'screw',true,68,t,F);
           }else{
             block(-19,18,34,19,59,39,navy,F);
             fast([0,40,39],Z,'screw',true,104,t,F);
           }
         }
       }
       if(s===40&&u>.1)arrow([0,112,423+dist],[0,112,294+dist],F);
     }
   }
   let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
   for(const [,vertices] of faces)for(const [x,y] of vertices){left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);}
   const factor=min(1,W*.866*zoom/(right-left),H*.865*zoom/(bottom-top));
   const correctionX=(options.panX||0)*ratio,correctionY=(options.panY||0)*ratio;
   const centerPx=W*.5+correctionX,centerPy=H*(.5)+correctionY;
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

   if((s===0||s>=42)&&el>0){
     shadow([0,0,50+135*spread],630,385*se+51,.22);
     for(let k of [-1,1])shadow([k*(392+spread*178),0,0],122,268*se+14,.12);
   }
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
     if(zbuf[round(x)+W*round(y)]>z+14&&![38,39,41,42].includes(s))continue;
     const r=max(6.4*ratio,min(scale*16,ratio*14));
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
