// Local time drives all movement so a paused view can be exported exactly.
function cityFrame(ctx,w,h,seconds,yaw,pitch,zoom,level){
 const stop=Math.floor(seconds/8),t=seconds%8,k=.5-.5*Math.cos(Math.PI*t/8)
 if(stop===3)return east(ctx,w,h,t,yaw,pitch,zoom,level,'EDAPPALLY')
 const angle=[-.44+.83*k,.52-.88*k,-.44+.83*k][stop]
 const range=[78-18*k,53-12*k,81-34*k][stop]
 const target=[8,5.4,5][stop]
 const tilt=[.29-.14*k,.2+.13*k,.71-.51*k][stop]
 east(ctx,w,h,t,yaw,pitch,zoom,level,'CITY',{angle,range,target,pitch:tilt,paint:kit=>district(kit,stop)})
}
function district({swell,rings,wake,ctx,W,H,t,level,project,draw,flat,panel,line,light,box,sign,person,R,white,gold,blue,dim,amber,office,b},s){
const {sin,cos,PI}=Math,live=level===4
const curve=(count,fn,col,width)=>draw(Array.from({length:count+1},(_,i)=>fn(i/count)),col,null,width)
function palm(x,z,h){
 let tip=[x+.86,h,z]
 curve(9,v=>[x+.86*v*v,h*v,z], '#937660',3)
 for(let j=0;j<10;j++){
 let a=j*PI/5,l=2.4+.8*sin(j*17),f=v=>[tip[0]+l*cos(a)*v,h+sin(PI*v)*1.25-v*(j%3)*.58,z+l*sin(a)*v]
 curve(8,f,'#69baa2',1.25)
 for(let k=2;k<9;k++){let [X,y,Z]=f(k/10);line([X,y,Z],[X+.29*cos(a),y-.55,Z+.23],'#387e72',1.3)}
 }}
function lamp(x,z,y=0){
 line([x,y,z],[x,y+3.4,z],white,1.2)
 light([x,y+3.42,z],.36,'#ffbe642b');light([x,y+3.42,z],.13,gold)
}
function water(){
 for(let i=-15;i<5;i++)flat(-160,.01,i*5,160,i*5+5,'#081c2b')
 swell(18)
 for(let i=0;i<470;i++){
 let x=R()*118-59,z=R()*53-32,m=R(),v=sin(1.7*t+i*.5),shine=cos(.76*x+.55*sin(z*.84+t))
 x+=.35*v
 line([x,0,z],[x+.27+m*1.24,0,z+.03],shine>.9?(m>.48?'#fba66391':'#65d3ff99'):'#4283a363',.55+m)}
}
function boat(x,z){
 wake(x-4.45,z,1.46,15,1)
 const h=.09*sin(t*3),p=(a,y,r=0)=>[x+a,h+y,z+r]
 for(let i=0;i<55;i++){
 let k=i*.19,r=sin(i+t*3)*.41+(1.2+k*.23)*(i%2?1:-1)
 line(p(-5-k,.02,r),p(-4-k,.02,r+.03),'#a9e2ff77',1.15)}
 draw([p(-5.5,1,-1.4),p(6.4,1.35,-1.4),p(4.9,.08,-1.4),p(-5,.08,-1.4)],blue,'#165269')
 line(p(-5.45,.79,-1.42),p(6,.99,-1.42),gold,2)
 flat(x-5.5,h+1,z-1.4,x+6.4,z+1.4,'#819dab',white)
 box(x-4,h+1,z-1.2,x+3.5,h+3.1,z+1.2,'#d1d2bd')
 for(let i=-4;i<3;i++){panel(x+i+.13,h+1.34,z-1.21,x+i+.96,h+2.9,z-1.21,'#193647');line(p(i+.15,2.7,-1.23),p(i+.92,2.7,-1.23),gold)}
 flat(x-4.4,h+3.18,z-1.5,x+3.9,z+1.5,'#318698',white)
 line(p(2,3.18),p(2,4.21),white);light(p(2,4.21),.09,amber)
 for(let j of [-3.5,2.84]){light(p(j,1.62,-1.3),.26,amber);light(p(j,1.62,-1.32),.13,dim)}
}
if(s<2){
 if(level>=3){
 for(let j=-6;j<=6;j++){
 let x=j*11,h=s?2+j*j%3:4+Math.round(7*(.5+.5*sin(3.8*j+1.4)))
 if(!s)office(x,29+(j%3)*2,9.8,8,h,j%2?blue:gold)
 else{
 let y=4.8+1.3*(j*j%3),z=24+j%2
 box(x,0,z,x+10.7,y,z+7,j%2?'#806452':'#685d58','#baa386')
 draw([[x-.3,y,z],[x+1.3,y+2.7,z+3],[x+9.4,y+2.7,z+3],[x+11,y,z]],gold,'#8d4129')
 for(let i=0;i<23;i++)line([x+i*.47,y,z],[x+1.3+i*.36,y+2.7,z+3],'#d78857')
 for(let k=0;k<4;k++){
 let X=x+1.4+k*2.58
 panel(X-.86,.9,z,X+.86,3.32,z,'#162738',gold)
 curve(16,m=>[X+.86*cos(PI*m),3.32+.84*sin(PI*m),z],gold,1.4)
 if(y>5)panel(X-.67,4.55,z,X+.67,y-.35,z,k%2?'#245658':'#c58046',white)
 }
 flat(x,4.26,z-1,x+10.7,z,'#603c31',gold)
 }
 }}
 water()
 if(level>=2){
 box(-68,0,18,68,1.22,24,'#2c4051',dim)
 for(let j=-7;j<=7;j++){let x=j*8
 lamp(x,18,1.22)
 if(level>=3)palm(x+3,20,5.1+cos(j*9))
 if(live)person(x+t*.52,1.23,19,j)}}
 if(!s){
 // Twin illuminated arches, transverse braces and suspended deck.
 for(let x of [-36,-24,24,36]){
 rings(x,-2.2,4,.74,.012*(x+36))
 for(let z of [-2.1,2.1])box(x-.49,0,z-.47,x+.49,2.32,z+.47,'#34435a')
 flat(x-1.1,.25,-3,x+1.1,3,'#203949',dim)}
 box(-50,1.75,-3,50,2.43,3,'#223043',white)
 for(let i=-46;i<=46;i++)line([i,2.45,-3],[i,2.45,3],'#46556a')
 let arch=(x,z,h=0)=>[x,3.2+(14.2+h)*cos(PI*x/48),z]
 for(let x=-24;x<=24;x+=3){
 line(arch(x,3),arch(x,-3),white,1.5)
 if(x<24)line(arch(x,3),arch(x+3,-3),dim)}
 for(let z of [3,-3]){
 if(z<0&&live)for(let i=0;i<18;i++)person(-33+((i*4+t*.85*(i%2?1:-1)+68)%68),2.45,i%2?1:-1,i)
 for(let x=-38;x<=38;x++){
 line([x,2.4,z],[x,3.62,z],white)
 if(Math.abs(x)<=24&&x%2===0)line([x,3.3,z],arch(x,z),'#91c5df',1.1)}
 for(let y of [2,2.75,3.6])line([-40,y,z],[40,y,z],y===2?blue:white,1.45)
 for(let h of [0,.65,1.3])curve(72,m=>arch(m*48-24,z,h),h===.65?amber:gold,h===.65?3:1.6)
 for(let x=-24;x<24;x++){
 line(arch(x,z,x%2?1.3:0),arch(x+1,z,x%2?0:1.3),amber)
 light(arch(x,z,.65),.094,'#fff4bb')}
 }
 for(let i=-32;i<=32;i+=8){
 lamp(i,-2.8,2.48);light([i,6,-2.8],.32,'#ff9a393f')
}
for(let i=0;i<150;i++){
 let x=sin(i*91)*22,z=-3-i*.15,r=.48*sin(i*4+t*2)
 line([x+r,.03,z],[x+r+1,.04,z],'#ff773b7f',1.4)}
 if(live)boat(-24+t*5.9,-10.5)
 }else{
 // Pivoting shore cranes with rope-suspended counterweights and a sagging net.
 for(let j of [-2,2,-1,1,0]){
 let x=17*j,theta=.21+.25*sin(t*.76+j*1.8),h=7+9*sin(theta),out=-9*cos(theta)
 rings(x,1.1,3.6,.52,.014*(x+34))
 let contact=Math.max(0,Math.min(1,(7-h)*.68))
 if(contact>0)rings(x,out,6.5,contact,.04*(x+34))
 for(let r of [-2.1,2.1]){
 for(let z of [1,4,7,10,13,16])line([x+r,0,z],[x+r,1.5,z],gold,3)
 line([x+r,1.5,0],[x+r,7,3],gold,3)
 line([x+r,1.5,6],[x+r,7,3],gold,3)}
 for(let i=0;i<36;i++)flat(x-2.4,1.54,.5*i,x+2.4,.5*i+.49,'#462f26','#785842')
 let apex=[x,7+6*cos(theta),3+6*sin(theta)]
 for(let dir of [-1,1]){
 let pivot=[x+dir*2.1,7,3],tail=[x+dir*1.15,7-6*sin(theta),3+6*cos(theta)]
 line(pivot,apex,white,2.15);line(tail,pivot,gold,3)
 for(let k of [-1,1]){
 let tip=[x+dir*5.4,h-4,out+k*4.6]
 line(pivot,tip,gold,2.35);line(apex,tip,white,1);line(tail,apex,dim,1.5)
 line(tip,[tip[0],h-4,out-k*4.6],blue)}
 for(let k=0;k<3;k++){
 let a=tail[0]+.31*k,y=tail[1]-2.35+.5*k
 line(tail,[a,y,tail[2]],white);light([a,y,tail[2]],.24,'#ba9165')}
 }
 line([x-2.65,7,3],[x+2.65,7,3],amber,3)
 for(let i=-10;i<=10;i++)for(let r of [0,1]){
 let m=i/10
 curve(16,q=>{let n=q*2-1;return [x+5.4*(r?m:n),Math.max(.02,h-4-2.83*(1-n*n)*(1-m*m)),out+4.6*(r?n:m)]},i%5?'#79cfd866':'#adecffff',i%5?.72:1.15)}
 if(live)for(let k=0;k<3;k++)person(x+k-1+.28*sin(t+k),1.55,4+k,k)
 lamp(x+2.2,1,1.55)
 }}
 return
}
// Two levels of traffic, each lane parameterized by distance.
for(let i=-9;i<=14;i++)flat(-76,0,i*6,76,i*6+6,'#121c27','#172431')
if(level>=3)for(let i of [-1,1])for(let j=6;j>=0;j--){
 const x=i*(18+6*j)
 office(x-4.4,15+j*5,8.8,10,3+(j*3+(i+1))%6,j%2?blue:gold)
}
if(level>=3)for(let r of [-1,1]){
 for(let i=0;i<5;i++){
 let x=r*(19+i*9)
 box(x-4,0,8,x+4,4.6,14,'#2b3849',dim)
 panel(x-3.65,3,7.9,x+3.65,4.12,7.9,i%2?'#99492b':'#215e68',white)
 for(let k=-3;k<4;k++)panel(x+k,.2,7.9,x+k+.83,2.84,7.9,i%3?'#1a2638':'#7b6757',dim)
 for(let k=0;k<4;k++)line([x-3,3.3+k*.13,7.8],[x+1,3.3+k*.13,7.8],gold)
 }
 for(let j=4;j>=0;j--)office(r*32-4,-3-j*9,7,7,2+j%3,dim)
}
function vehicle(x,y,z,horizontal,dir,id){
 const long=id%6===0?3.7:1.85
 let p=(q,h,k)=>[x+(horizontal?q:k),y+h,z+(horizontal?k:q)]
 let paint=['#287187','#b97142','#acbac8','#4c5978','#6999a4'][id%5]
 box(...p(-long,.19,-.92),...p(long,.91,.92),paint,dim)
 box(...p(-long+.52,.91,-.8),...p(long-.55,long>2?2.24:1.53,.8),'#1a3247','#87a6ba')
 for(let k of [-.64,.64]){let a=p(dir*long,.62,k)
 light(a,.12,dir<0?white:amber)
 line(a,p(dir*(long+1.38),.02,k),dir<0?'#d3e7ff80':'#ff603780',1.8)}
 for(let k of [-1,1])light(p(k*(long-.66),.27,-.95),.25,'#0c121a')
}
if(level>=2){
 for(let z=-42;z<58;z+=4){
 flat(-11,.06,z,11,z+4,'#24303c')
 for(let x of [-10,-5,5,10])line([x,.08,z],[x,.08,z+2.4],white)
 flat(-.6,.1,z,.6,z+4,'#38525a')
 }
 for(let r of [-1,1]){
 for(let i=0;i<13;i++)flat(r*(1+i*.69),.12,12,r*(1.42+i*.69),15,white)
 for(let z=-26;z<50;z+=8){lamp(r*11,z);if(level>=3)palm(r*14,z,5.5)}
 if(live)for(let i=0;i<19;i++){
 let z=(Math.floor(i/2)*11+t*(i%2?6:8)+r*5+110)%110-49
 vehicle(r*(i%2?3:7.56),0,r*z,false,r,i)
 if(i%2)person(r*12.5,0,30-i*3+t*.5,i)}
 }}
const path=(x,y,z)=>[x,y,4.8*sin(x*.046)+z]
for(let x=-60;x<=60;x+=12){
 let z=path(x,0,0)[2]
 box(x-.68,0,z-1.34,x+.68,6.55,z+1.34,'#28384a')
 for(let k of [-1,1])line([x,4.4,z],[x,6.52,z+k*3.7],white,2.5)}
for(let x=-80;x<80;x+=2){
 draw([path(x,7,-5),path(x,7,5),path(x+2,7,5),path(x+2,7,-5)],null,'#384451')
 draw([path(x,6.28,-5),path(x,7.18,-5),path(x+2,7.18,-5),path(x+2,6.28,-5)],dim,'#243044')
 for(let z of [-4.8,0,4.8])line(path(x,7.2,z),path(x+2,7.2,z),z?white:gold,1.55)
 if(x%4===0)for(let z of [-2.5,2.5])line(path(x,7.09,z),path(x+2,7.09,z),white)}
if(live)for(let r of [1,-1])for(let i=0;i<16;i++){
 let x=r*((i*8+9*t)%128-64)
 vehicle(...path(x,7.06,r*2.4),true,r,i)}
for(let x=-48;x<48;x+=8){
 let v=path(x,7,-5)
 line(v,path(x,11,-5),white,1.4);line(path(x,11,-5),path(x,11,-3),white)
 light(path(x,11,-3),.15,gold)}
for(let x of [-15,-9])line(path(x,7,-5),path(x,11.7,-5),white,2)
sign(-12,11.2,path(-12,0,-5)[2],'VYTTILA  ↗',blue,.61)
}
