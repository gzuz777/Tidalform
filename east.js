// Perspective drawings for the illustrated east Kochi tour, separate from the STL.
function east(ctx,W,H,t,orbit=0,tilt=0,zoom=1,level=4,station='INFOPARK',tour=null){
const {sin,cos,PI}=Math,water=station==="FERRY",integrated=station==="INFOPARK",u=integrated?t/16:t/8,A=tour?tour.angle+orbit:(water?-.62+.49*u:integrated?-.96+1.61*u:-.6+.99*u)+orbit,P=tour?tour.pitch+tilt:(water?.14+.085*u:integrated?.34-.22*sin(PI*u)-.21*(.5+.5*cos(PI*Math.min(1,u/.36))):.254-.145*sin(PI*u))+tilt
const follow=integrated?(.5+.5*cos(PI*Math.min(1,u/.36))):0
const pan=water?(20*Math.max(0,1-u/.81)**1.65-3):follow*(67-25*Math.min(t,2.68)+1.92*Math.min(t,2.68)**2)
const a=cos(A),b=sin(A),c=cos(P),d=sin(P),distance=tour?tour.range/zoom:(water?35+5*u-5*sin(PI*u):integrated?91-31*sin(PI*u)-53*follow:88-18*sin(PI*u))/zoom,F=Math.min(W*1.01,H*1.29),Y=tour?tour.target:water?3.2:integrated?11.8-2.2*follow:11
let seed=321,R=()=> (seed=seed*16807%2147483647)/2147483647
let bg=ctx.createRadialGradient(W*.53,H*.39,0,W*.55,H*.46,W*.79);bg.addColorStop(0,'#1b2536');bg.addColorStop(.51,'#090e16');bg.addColorStop(1,'#030508');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
let white='#cddaea',dim='#49596e',gold='#ffb774',blue='#54d6e5',amber='#ff773b'
const scale=Math.max(.65,W/1350)
let railScale=1
function project([x,y,z]){x=x*railScale+pan;let l=x*b+z*a,r=distance+l*c-(y-Y)*d;return r<1?null:[W*.5+(x*a-z*b)*F/r,H*.427-((y-Y)*c+l*d)*F/r,F/r]}
function draw(v,stroke=dim,fill=null,w=.75){
 let outside=15
 ctx.beginPath();for(let q of v){let p=project(q);if(!p)return;outside&=(p[0]<-5?1:p[0]>W+5?2:0)|(p[1]<-5?4:p[1]>H+5?8:0);ctx.lineTo(p[0],p[1])}
 if(outside)return
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w*scale;ctx.stroke()}}
function line(v,q,col,w){draw([v,q],col,null,w)}
function panel(x,y,z,X,T,Z,fill,col=null,w){draw([[x,y,z],[X,y,Z],[X,T,Z],[x,T,z]],col,fill,w)}
function flat(x,y,z,X,Z,fill,col){draw([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],col,fill)}
function box(x,y,z,X,T,Z,fill='#151f2c',col=dim){
let side=x*railScale+pan+distance*b*c>0?x:X
panel(side,y,z,side,T,Z,'#0c121e',col)
panel(x,y,z,X,T,z,fill,col)
if((Y+distance*d)>T)flat(x,T,z,X,Z,'#243041',col)}
function sign(x,y,z,text,ink=white,size=.65){
let p=project([x,y,z]);if(!p||p[0]<-140||p[0]>W+140)return
let k=Math.max(8,Math.min(21,p[2]*size));ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(Math.atan2(b*(d+(y-Y)*c/distance),a))
ctx.font='bold '+k+'px monospace';let w=ctx.measureText(text).width;ctx.fillStyle='#090d16';ctx.fillRect(-w/2-6,-k,w+12,1.65*k);ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText(text,0,k*.22);ctx.restore()}
function light(v,r,col){let p=project(v);if(!p||p[0]<-32||p[0]>W+32||p[1]<-32||p[1]>H+32)return;ctx.fillStyle=col;ctx.beginPath();ctx.arc(p[0],p[1],Math.max(.7,r*p[2]),0,7);ctx.fill()}
function person(x,y,z,id){let k=sin(t*7+id)*.22;light([x,y+1.42,z],.135,gold);line([x,y+1.25,z],[x,y+.64,z],id%3?white:amber,2.5);for(let j of [-1,1]){line([x,y+.68,z],[x+j*k,y,z],white,1.3);line([x,y+1.18,z],[x-j*k,y+.82,z],white,1.1)}}
for(let i=0;i<430;i++){ctx.fillStyle='#c5ddff46';ctx.fillRect(R()*W,R()*H*.58,1,1)}
// World-space wavelets. Batch nearby highlights and use the playhead as the clock.
function swell(end){
 const pen=(col,width)=>{ctx.strokeStyle=col;ctx.lineWidth=width*scale;ctx.stroke()}
 for(let j=0;j<4;j++){
 ctx.beginPath()
 for(let i=j;i<332;i+=4){
 let row=i%24,x0=((i*37.83)%96)-48,z0=end-1-row*1.53-1.2*sin(i*3.76),len=1.25+2.1*(1+sin(i*4.31))
 let drift=.47*sin(.81*t+i),crest=.47*cos(i*1.58-t*1.53)
 for(let k=0;k<=8;k++){
 let x=x0+drift+len*k/8,z=z0+crest+.21*sin(x*.85+z0*.51-t*1.31)+.08*sin(2.3*x+t)
 let p=project([x,.09+.033*sin(k*.4+i+t),z])
 if(!p)break
 if(k===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1])
 }}
 pen(['#4f9eb563','#629eb040','#91def45e','#4797ad49'][j],j===2?1.15:.83)}
}
function rings(x,z,radius,strength=1,phase=0){
 for(let i=0;i<3;i++){
 let u=(t*.37+phase+i/3)%1,r=radius*(.07+.93*u)
 let alpha=strength*(1-u)*Math.min(1,u*9)
 for(let j=0;j<3;j++){
 let arc=[]
 for(let k=0;k<=12;k++){
 let q=2*PI*(j+k/13)/3+phase+.22*t,rr=r*(1+.035*sin(6*q+t*2))
 arc.push([x+rr*cos(q),.125,z+rr*sin(q)])}
 draw(arc,'rgba(129,223,245,'+alpha+')',null,1.32)}
 }}
function wake(x,z,half,length,speed,angle=0){
 const ca=cos(angle),sa=sin(angle)
 for(let side of [-1,1])for(let j=0;j<6;j++){
 let arc=[],u=(t*.7+j/6)%1
 for(let k=0;k<=26;k++){
 let d=k*length/26,lateral=side*(half*.69+Math.sqrt(d)*(.72+u*1.12)+.14*sin(2*d-4*t+j))
 arc.push([x-d*ca-lateral*sa,.145,z-d*sa+lateral*ca])}
 draw(arc,'rgba(163,234,250,'+(.62*(1-u)*speed)+')',null,1.7-u)}
}
if(tour)return tour.paint({swell,rings,wake,ctx,W,H,t,level,project,draw,flat,panel,line,light,box,sign,person,R,white,gold,blue,dim,amber,office,road,b})
if(level>=3)for(let j=2;j>=0;j--)for(let i=-9;i<=9;i++){
let x=i*12+R()*4,z=40+j*21,h=5+R()**2*36
box(x,0,z,x+9,h,z+9,'#0e1521','#2c3a50')
for(let k=1;k<h;k+=2){line([x,k,z],[x+9,k,z],'#42516a88');let r=R();line([x+r*6,k+.35,z],[x+r*6+2,k+.35,z],r>.7?'#f29a6666':'#91b1d155')}
}
for(let i=-12;i<13;i++){line([i*7,0,-31],[i*7,0,58],'#223043');line([-94,0,i*5],[94,0,i*5],'#1d2937')}
function road(z){
flat(-90,.02,z-4,90,z+4,'#0c1119','#62768e')
for(let x=-72;x<74;x+=4)line([x,.04,z],[x+2,.04,z],white)
for(let k of [-1,1]){
line([-85,.12,z+k*3.7],[85,.12,z+k*3.7],dim)
if(level===4)for(let j=0;j<10;j++){
let x=((j*13+9*t)%130-65)*k,q=z+k*1.8
box(x,0,q-1,x+3.6,.78,q+1,'#1b2231')
box(x+.7,.78,q-.95,x+2.8,1.37,q+.95)
line([x+1,1.12,q-1],[x+2.4,1.12,q-1],blue)
for(let side of [0,3.6]){let color=(side>0)===(k>0)?white:'#ff4829';light([x+side,.52,q-.8],.13,color);line([x+side,.15,q-.8],[x+side-k*1.7,.15,q-.8],color+'77',1.2)}}}}
function office(x,z,width,depth,floors,hue){
let h=2.65*floors,X=x+width,Z=z+depth,side=x+pan+distance*b*c>0?x:X
box(x,0,z,X,h,Z,'#101a2a','#7b90ab')
function facade(x1,z1,x2,z2,n){
let dx=(x2-x1)/n,dz=(z2-z1)/n
for(let i=0;i<floors;i++){
let y=i*2.65
for(let j=0;j<n;j++){
let r=R(),clr=r>.925?'#ffa461':r>.78?'#7f9bac':r>.49?'#293c53':'#172539'
panel(x1+(j+.1)*dx,y+.45,z1+(j+.1)*dz,x1+(j+.9)*dx,y+2.35,z1+(j+.9)*dz,clr)
}
line([x1,y+.12,z1],[x2,y+.12,z2],white,.9)
line([x1,y+.37,z1],[x2,y+.37,z2],dim,.65)}
for(let j=0;j<=n;j++){let x=x1+dx*j,z=z1+dz*j;line([x,0,z],[x,h,z],j%5===0?hue:'#627b93',j%5===0?1.35:.6)}
line([x1,h,z1],[x2,h,z2],hue,2)}
facade(side,z,side,Z,Math.ceil(depth/1.35));facade(x,z,X,z,Math.ceil(width/1.32))
for(let j=0;j<3;j++){let q=x+2+j*width/4;box(q,h,z+2,q+width*.18,h+1.35,z+5);for(let k=0;k<4;k++)line([q,h+.24*k,z+2],[q+width*.18,h+.24*k,z+2],dim)}
line([X-2,h,z+2],[X-2,h+3.2,z+2],white);light([X-2,h+3.2,z+2],.1,amber)
}
if(water){
if(level>=3){
for(let j=-4;j<5;j++)office(11*j,31+4*cos(j),9,8,4+Math.floor(4*(1+sin(j*7))),j%2?blue:gold)
road(23)
}
flat(-400,.05,-120,400,18,'#071d2b','#356475')
swell(15)
for(let i=0;i<470;i++){
let x=R()*124-62,z=R()*48-30,k=sin(t*2.4+i*7),shine=cos(x*1.18+sin(z*3+.9*t))
x+=k*.48
line([x,.07,z],[x+(.5+R())*(1.1+.7*k),.07,z],shine>.86?(x<0?'#6cd4ea80':'#ff994b90'):i%2?'#376582aa':'#144058',.5+R()*1.2)
}
if(level>=2){
for(let x of [-2,6,18])rings(x,3.2,3.1,.58,.04*(x+2))
box(-50,0,15,50,1.3,19,'#314053','#7394a9')
for(let x=-40;x<=40;x+=4){
line([x,1.3,15],[x,4.7,15],dim,1.5)
light([x,4.7,15],.12,gold)
if(level===4)person(x+sin(t+x),1.3,16,x)}
box(-3,.15,3.2,19,1.12,8,'#1d3144',white)
flat(8,1.2,8,12,16,'#56677a',white)
for(let x of [8,12]){
line([x,2.2,8],[x,2.2,16],blue,2)
for(let z=8;z<=16;z++)line([x,1.2,z],[x,2.2,z],white)}
for(let x=-2;x<=18;x+=2){
box(x-.18,.12,2.95,x+.18,1.21,3.35,'#0c1320')
line([x,1.1,7.6],[x,2.2,7.6],white)
if(x<8||x>=12)line([x,2.2,7.6],[x+2,2.2,7.6],white)
}
if(level>=3){
for(let x=-2;x<=18;x+=4){
line([x,1.12,6],[x,5.2,6],white,3)
for(let z of [3,8])line([x,3.8,6],[x,5.6,z],blue,1.7)
}
for(let i=0;i<6;i++)flat(-3,5.55,3+i,19,4+i,'#24516b','#80acbd')
panel(-3,5.18,3,19,5.6,3,'#134059',blue)
sign(8,5.37,2.98,'HIGH COURT   /   01',white,.56)
if(level===4)for(let i=0;i<10;i++)person(1+i*1.75+.42*sin(i+t),1.14,4.5+i%2,i)
}}
let progress=Math.max(0,1-u/.81),x=3-20*progress**1.65,z=.36-6*progress,y=.09*sin(2.8*t)
wake(x-7.8,z,2.6,17,Math.min(1,progress*2.8),.24)
rings(x+8.7,z-1.9,3.2,.47*(1-progress),.4)
rings(x-8.1,z-1.9,3.1,.49*(1-progress))
for(let j of [-1,1]){
for(let i=0;i<95;i++){
let a=R()*21,v=x-8-a,h=z+j*(2.25+.17*a+R()*1.6)
line([v,.13,h],[v+R()*2,.12,h+.2*sin(i+t*4)],'rgba(157,230,246,'+((.06+progress*.77)*R())+')',1.2)}
}
for(let i=0;i<170;i++){
let q=x+R()*17-9,r=z-2.65-R()*8
line([q+.25*sin(i+t*4),.13,r],[q+R()*1.5,.13,r],i%5?'#2f78f3a8':'#65ffed9a',1.3)}
// Twin hulls, cabin and forward wheelhouse based on the supplied side view.
function pt(q,h,r=0){return [x+q,h*.88+y,z+r]}
const pearl='#e2e8eb',silver='#a2b4c1',teal='#35c7c9',navy='#0c2889',glass='#08191f'
const face=(points,fill,stroke=null,w=.7)=>draw(points.map(v=>pt(...v)),stroke,fill,w)
const side=(points,r,fill,stroke=null)=>face(points.map(([q,h])=>[q,h,r]),fill,stroke)
const bar=(p,q,color=pearl,width=1.15)=>line(pt(...p),pt(...q),color,width)
const deck=(a,b,h,r,fill)=>face([[a,h,-r],[b,h,-r],[b,h,r],[a,h,r]],fill,silver)
const front=-distance*b*c-pan>x+8.43
function rail(start,end,r){
 for(let i=0;i<=4;i++){
 let q=start+(end-start)*i/4
 bar([q,1.48,r],[q,2.47,r],silver,1.3)}
 for(let h of [1.83,2.15,2.47])bar([start,h,r],[end,h,r])
}
for(let r of [2.54,-1.44]){
 const contour=[[-9.76,1.52],[-9.64,.68],[-9.22,.05],[9.47,.05],[9.83,.19],[10,1.52]]
 for(let k of [r,r-1.1]){
 side(contour,k,navy)
 side([[-9.7,.62],[9.89,.62],[10,1.52],[-9.76,1.52]],k,pearl)
 side([[-9.7,.59],[9.9,.59],[9.93,.85],[-9.72,.85]],k,'#08101a')
 bar([-9.72,1.29,k],[9.99,1.29,k],'#40515e',2)}
 for(let [lo,hi,fill] of [[.06,.59,navy],[.59,.85,glass],[.85,1.52,'#c5d2db']]){
 let q=h=>9.82+.18*h/1.52
 face([[q(lo),lo,r],[q(lo),lo,r-1.1],[q(hi),hi,r-1.1],[q(hi),hi,r]],fill)}
}
deck(-9.73,7.62,1.51,2.54,'#839aa5')
for(let r of [-2.54,1.44])face([[7.5,1.52,r],[10,1.52,r],[10,1.52,r+1.1],[7.5,1.52,r+1.1]],silver)
rail(-9.6,-7.1,2.43);rail(5.7,9.68,2.43)
for(let r of [-2.5,1.45])side([[7.2,1.5],[10,1.5],[9.73,2.05],[7.2,2.05]],r,'#218993')
for(let r of [-1.42,-.76,0,.76,1.42])bar([9.3,1.51,r],[8.9,2.46,r],pearl,2.5)
for(let h of [1.8,2.12,2.47])bar([9.5-.4*(h-1.5),h,-2.4],[9.5-.4*(h-1.5),h,2.4])
rail(-9.6,-7.1,-2.46)
side([[-9.75,1.5],[-9.75,2.06],[-8.4,2.06],[-8.4,1.5]],-2.5,teal)
const r=-2.31
side([[-7.6,1.51],[-7.95,3.94],[-7.74,4.17],[5.1,4.17],[5.65,1.51]],r,pearl)
side([[-7.65,1.51],[-8.08,4.12],[-7.46,4.12],[-7.14,1.51]],r,teal)
side([[-4.15,1.5],[-4.15,3.61],[-3.94,3.92],[-3.62,4.01],[-2.65,4.01],[-2.35,3.84],[-2.28,3.56],[-2.28,1.5]],r,'#354454')
side([[-3.91,1.51],[-3.91,2.77],[-3.05,2.77],[-3.05,1.51]],r,'#3658ae')
for(let h of [1.76,2.05,2.34,2.63])bar([-3,h,r],[-2.28,h,r])
bar([-3,1.51,r],[-3,2.72,r])
for(let i=0;i<8;i++)bar([-5.72,2.36+i*.119,r],[-4.74,2.36+i*.119,r],silver,1.7)
for(let k of [0,.44])draw([pt(-7.18+k,2.89,r),pt(-6.92+k,3.36,r),pt(-6.63+k,2.89,r)],k?'#3357b0':'#11aba8',null,3.8)
side([[-2.04,2.01],[-2.04,3.58],[-1.92,3.78],[4.19,3.78],[4.52,2.43],[4.42,2.28],[-.22,2.28],[-.42,1.91],[-1.92,1.91]],r,glass)
for(let i=0;i<13;i++){
 let q=-1.88+i*.47,h=i<3?2.02:2.31
 side([[q,h],[q-.09,h+.42],[q+.2,h+.45],[q+.34,h]],r,i%3?'#17383b':'#25454a')
 if(i%3===0)bar([q+.21,2.32,r],[q+.21,3.76,r],'#24383f')
}
for(let q of [-1.3,.8,3.1])side([[q,2.32],[q-.57,3.77],[q+.06,3.77],[q+.44,2.32]],r,'#91d7e312')
side([[4.32,4.16],[5.25,4.16],[5.8,1.5],[4.92,1.5]],r,'#2350c3')
deck(-9.83,5.3,4.16,2.46,pearl)
deck(-9.83,-7.53,4.19,2.48,teal)
bar([-9.83,4.12,-2.46],[-7.53,4.12,-2.46],teal,4)
for(let q of [-6.93,-3.22,1.15]){
 box(x+q,y+4.17*.88,z-.98,x+q+1.73,y+4.35*.88,z+.98,silver,silver)
 deck(q,q+1.73,4.36,.98,pearl)
 for(let i=0;i<5;i++)bar([q+.32+i*.23,4.38,-.57],[q+.32+i*.23,4.38,.57],dim)}
const f=-1.77
side([[5.36,1.51],[5.36,4.47],[8.48,4.47],[8,2.61],[8.25,1.51]],f,'#22999c')
side([[5.71,4.22],[8.42,4.22],[8,2.81],[6.52,3.11],[6.52,3.79],[5.65,3.79]],f,glass)
side([[5.78,2.8],[5.78,3.68],[6.36,3.68],[6.36,2.8]],f,glass)
bar([6.51,1.54,f],[6.51,3.8,f],silver)
bar([7.22,3,f],[7.47,4.21,f],dim,2)
if(front){
 face([[8,2.61,f],[8,2.61,-f],[8.25,1.51,-f],[8.25,1.51,f]],'#208e92')
 for(let k=0;k<3;k++){
 let a=f+k*1.18
 face([[8,2.7,a],[8.43,4.31,a],[8.43,4.31,a+1.18],[8,2.7,a+1.18]],'#07141b','#417178',1.65)
 bar([8.03,2.74,a+.15],[8.34,3.84,a+.89],'#354651',1.3)}
}
deck(5,8.78,4.48,2.03,teal)
deck(6.3,8.35,4.54,1.39,'#228f90')
bar([5,4.43,-2.03],[8.78,4.43,-2.03],teal,3)
rail(5.72,9.72,-2.43)
side([[5.53,1.51],[5.53,1.78],[9.95,1.78],[10,1.51]],-2.54,navy)
side([[7.7,1.78],[7.7,2.24],[9.68,2.24],[9.95,1.78]],-2.54,'#259c9f')
return
}
if(integrated&&level>=3){
office(-41,24,14,12,7,blue);office(-24,24,15,12,7,blue)
box(-27,3,25,-24,18,31,'#203447',white)
for(let i=1;i<7;i++)line([-27,i*2.6,25],[-24,i*2.6,25],gold)
sign(-24.5,19.2,23.9,'ATHULYA',blue,.96)
office(4,26,34,11,10,gold)
for(let x of [3,28])office(x,22,10,8,10,amber)
for(let x of [14,25])box(x,0,21.8,x+1.1,27,26,'#383840',gold)
for(let y=1;y<10;y++)line([14,y*2.65,22],[26,y*2.65,22],white)
sign(20,27,21,'JYOTHIRMAYA',gold,.94)
for(let x of [-25,20]){
box(x-6,4,18,x+6,4.5,25,'#43586b',white)
for(let j of [-5,5])line([x+j,0,18],[x+j,4,18],white,2)
for(let j=0;j<7;j++)box(x-5,j*.17,16+j*.45,x+5,(j+1)*.17,16.45+j*.45)
}
box(-12,9,24,6,11.5,26,'#213343',blue)
for(let x=-12;x<6;x++)line([x,9,24],[x+1,11.5,24],white)
for(let x=-42;x<=42;x+=6){
line([x,0,15],[x,5,15],gold,1.6)
for(let j=0;j<9;j++){let q=2*PI*j/9;draw([[x,5,15],[x+cos(q)*1.4,6,15+sin(q)],[x+cos(q)*2.7,4.1,15+sin(q)*2]],'#65a7a0',null,1.5)}
if(level===4)person(x+sin(t+x),0,13,x)}
}
if(station==='EDAPPALLY'&&level>=3){
 for(let i=-5;i<=5;i++)office(i*12,25+Math.cos(i)*4,10.5,8,4+Math.round(2.5+2.5*sin(i*12.98)),i%2?blue:gold)
 for(let x=-40;x<40;x+=10){
 box(x,0,14,x+9.8,4.5,20,'#233449')
 panel(x,3.28,13.9,x+9.8,4.16,13.9,x%20?'#2f787d':'#a55430')
 for(let i=0;i<7;i++)panel(x+i*1.37+.2,.2,13.9,x+i*1.37+1.25,3.1,13.9,i%2?'#345468':'#152633',dim)
 line([x,0,11],[x,5.2,11],white);light([x,5.2,11],.16,gold)
 if(level===4)person(x+t*.7,0,12,x)
 }}
if(level>=2)road(-14)

if(level>=2)road(6)
for(let x=-144;x<=144;x+=12){
box(x-.77,0,-.96,x+.77,6.6,.96)
for(let side of [-1,1])draw([[x-.77,4,side],[x-2,6.8,side],[x+2,6.8,side],[x+.77,4,side]],'#76859b','#162133')}
for(let k=-150;k<150;k+=6){flat(k,7.4,-4,k+6,4,"#243041",dim);panel(k,6.6,-4,k+6,7.4,-4,"#152333",dim)}
for(let x=-150;x<150;x+=6){
for(let j=0;j<7;j++)line([x+j*.85,7.48,-3.55],[x+j*.85,7.48,3.55],'#647281')
for(let q of [-3.05,-1.25,1.25,3.05])line([x,7.58,q],[x+6,7.58,q],white,1.6)
line([x,6.9,-4],[x+6,6.9,-4],blue,1.3)}
railScale=1.7
if(level>=3){
box(-20,6.8,4,20,8,8)
for(let x=-20;x<=20;x+=4){line([x,7.4,7],[x,13,7],white,2);line([x,9,7],[x+3,13,7],dim)}
if(level===4)for(let i=0;i<22;i++)person(-18+i*1.65+sin(t+i),8,5,i)
}
let train=u<.41?-58*(1-u/.41)**2:u<.59?0:62*((u-.59)/.41)**2
let door=Math.max(0,Math.min(1,(u-.42)*28,(.58-u)*28))
if(level>=3){
panel(-20,11.95,6,20,12.35,6,'#32465c',dim)
for(let x=-18;x<=18;x+=3)light([x,11.94,5],.12,white)
}
// Draw the far coach first. The end glass slopes back towards the roof.
for(let j of b<0?[0,1,2]:[2,1,0]){
let x=train+(j-1)*12.55,s=j-1,L=x-6.1+(j===0?1.18:0),D=x+6.1-(j===2?1.18:0),z=-3.68
if(j!==2)panel(x+6,8.25,-3.43,x+6.52,10.91,-3.43,'#283541',dim)
panel(L,7.86,z,D,8.27,z,'#101c29',dim)
for(let k of [-3.8,3.8])for(let h of [-.48,.48])light([x+k+h,7.92,z],.31,'#080e17')
flat(L,11.12,z,D,-.42,'#526878',dim)
for(let k of [-3,2])box(x+k-1,11.13,-3,x+k+1.3,11.36,-1)
panel(L,8.16,z,D,11.12,z,'#a7becc',white)
panel(L,8.97,z,D,10.8,z,'#0a1d2c')
panel(L,8.36,z,D,8.76,z,'#00a2b9')
for(let h=0;h<2;h++)draw(Array.from({length:43},(_,n)=>[L+(D-L)*n/42,8.71+.17*sin(n*.35+h*.9),z]),h?blue:'#e2f8ff',null,1.1)
for(let k=-3;k<=3;k++)line([x+k*.19,11.15,-3.12],[x+k*.19,11.15,-.8],dim)

panel(L,10.87,z,D,11.02,z,'#44d5db')
for(let i=0;i<5;i++){
let q=L+.16+i*(D-L-.18)/5,w=(D-L-.18)/5-.13
if(i%2===0){
q+=w*.21;w*=.58
panel(q,8.2,z,q+w,10.76,z,'#0a121b',dim)
for(let h of [-1,1]){
let p=q+(h===1?w/2:0)+h*door*w*.41
panel(p,8.21,z,p+w*.5,10.74,z,'#91abb9','#112534')
panel(p+.13,9.08,z,p+w*.5-.13,10.55,z,'#192d3c','#608790')
}
light([q+w/2,10.95,z],.064,door>.05?amber:white)
}else{
panel(q,9.12,z,q+w,10.57,z,'#36556a')
line([q+w*.5,9.12,z],[q+w*.5,10.57,z],'#132638',2)
line([q,9.18,z],[q+w,9.18,z],blue)
line([q,10.44,z],[q+w,10.44,z],'#f3d7aa',1)
if(j+i!==3&&level===4){
let m=q+w*.53,y=9.51+.16*sin(i+j)
light([m,y+.22,z],.14,'#142535')
draw([[m-.31,9.12,z],[m-.21,y,z],[m+.18,y,z],[m+.3,9.12,z]],null,'#142535')}
draw([[q,9.12,z],[q+.63,10.56,z],[q+1.14,10.56,z],[q+.5,9.12,z]],null,'#a3dfef30')
}}
if(s){
let v=s>0?D:L,p=(n,y,r=z)=>[v+s*n,y,r]
let cab=[p(0,8.16),p(1.13,8.34),p(1.36,8.91),p(1.23,10.15),p(.81,10.97),p(0,11.12)]
draw(cab,blue,'#00a9b8')
draw([p(0,9),p(1.34,9),p(1.22,10.15),p(.78,10.81),p(0,10.81)],null,'#0d2333')
draw([p(.13,9.3),p(1.02,9.3),p(.68,10.55),p(.13,10.55)],dim,'#395569')
line(p(0,8.55),p(1.25,8.78),'#008d9f',2)
if((-distance*b*c-pan-v*railScale)*s>0){
for(let k=1;k<5;k++){
let f=cab[k],g=cab[k+1]
draw([f,g,[g[0],g[1],-.42],[f[0],f[1],-.42]],dim,k===2||k===3?'#0a2133':'#00b7c5')}
draw([p(1.32,9.06,-3.3),p(1.2,10.15,-3.23),p(.91,10.68,-3.05),p(.91,10.68,-1.05),p(1.2,10.15,-.87),p(1.32,9.06,-.8)],'#4b95a7','#0b1828')
for(let h of [-1,1]){
let r=-2.05+1.36*h
draw([p(1.16,9.97,r),p(1.35,9.05,r),p(1.32,8.72,r-h*.16),p(1.28,8.6,r-h*.49)],s>0?'#ffffe4':'#ff604a',null,2.4)
line(p(1.32,9.21,r-.85*h),p(1.02,10.27,r-.53*h),dim,1)}
for(let i=-3;i<=3;i++)light(p(.94,10.55,-2.05+i*.12),.038,gold)
for(let r of [-3.36,-.75])light(p(1.35,8.72,r),.12,s>0?'#ffffde':'#ff6054')
}
light(p(1,8.74),.09,s>0?white:amber)
}}
railScale=1.7
if(level>=3){
for(let q=-20;q<20;q+=5){
flat(q,8.16,-7.65,q+5,-3.85,'#243041',dim)
panel(q,6.77,-7.65,q+5,8.16,-7.65,'#18293a',dim)
}
flat(-20,8.18,-4.58,20,-4.28,gold)
for(let i=-98;i<=98;i++)line([i*.2,8.2,-4.56],[i*.2,8.2,-4.31],'#805737')
for(let k=-18;k<=18;k+=3){
for(let h of [-1,1])draw([[k+h*.5,8.2,-6.5],[k+h*.5,8.2,-5.15],[k+h*.8,8.2,-5.57]],white,null,1.1)
line([k,7.28,-7.67],[k+2,7.28,-7.67],dim)}
for(let x of [-19,19]){
for(let r of [8.62,9.16])line([x-1,r,-7.5],[x+1,r,-7.5],white)
for(let i=-1;i<=1;i+=.25)line([x+i,8.18,-7.5],[x+i,9.16,-7.5],dim)}
for(let x=-20;x<=20;x+=2.5)line([x,8.19,-7.6],[x,8.19,-4.65],dim)
line([-20,7.75,-7.66],[20,7.75,-7.66],blue,1.3)
for(let x of [-20,20]){
let s=Math.sign(x),end=x+s*10
draw([[x,8.16,-7.6],[end,0,-7.6],[end-s,0,-7.6],[x,6.8,-7.6]],dim,'#162638')
for(let i=0;i<25;i++){
let dx=x+s*i*.4,y=8.16-i*.3264
flat(dx,y,-7.6,dx+s*.4,-4.7,'#364457',dim)
panel(dx+s*.4,y-.33,-7.6,dx+s*.4,y,-4.7,'#121d29')
if(i%4===0)line([dx,y,-7.6],[dx,y+1.03,-7.6],white)}
for(let r of [-7.6,-4.7])line([x,9.19,r],[end,1.03,r],gold,1.3)
}
for(let x=-18;x<=18;x+=6){
panel(x-.2,0,-7.4,x+.2,6.77,-7.4,'#202e40',dim)
line([x,5,-7.4],[x+1.5,6.77,-7.4],dim,2)
line([x,5,-7.4],[x-1.5,6.77,-7.4],dim,2)}
// Edappally. The concourse links the island structure to a roadside entry pavilion.
// Architectural dimensions and mural layout are illustrative.
if(station==='EDAPPALLY'){
 const sea='#16b6ba',stone='#91a9b5',outline='#526b7b'
 panel(-18,3.68,-7.72,18,6.77,-7.72,'#11212f',stone)
 for(let j=-18;j<18;j++){
   panel(j+.05,4.14,-7.74,j+.95,6.49,-7.74,j%3?'#233f51':'#345866',outline)
   line([j+.2,4.16,-7.75],[j+.64,6.48,-7.75],'#62879d82')
   if(j%3===0)line([j,4.28,-7.76],[j+1.5,4.28,-7.76],gold,1.6)
 }
 for(let h of [3.78,6.6])line([-18,h,-7.81],[18,h,-7.81],sea,2)
 for(let j=-18;j<=18;j+=6)panel(j-.19,0,-7.86,j+.19,6.75,-7.86,'#53687a',stone)
 // Original pepper vine panels inspired by the station's Spices and Crops theme.
 function vine(x,y,z){
   const stem=[]
   for(let k=0;k<16;k++)stem.push([x+.15*sin(k*.48),y+k*.14,z])
   draw(stem,'#f8c56d',null,1.45)
   for(let k of [3,6,9,12]){
    let [a,b]=stem[k],d=k%2?1:-1
    draw([[a,b,z],[a+d*.29,b+.51,z],[a+d*.68,b+.56,z],[a+d*.41,b+.11,z]],'#a7d696',k%2?'#207966':'#3ca284')
    line([a,b,z],[a+d*.68,b+.56,z],gold)
    if(k===6||k===12)for(let j=0;j<5;j++)light([a+.09*j,b-.12*j,z],.07,'#ffc96f')
   }
 }
 for(let j of [-15,-9,9,15]){
   panel(j-1.08,4,-7.87,j+1.08,6.62,-7.87,'#153c3b',gold)
   vine(j,4.15,-7.88)
 }
 panel(-5.6,4.08,-7.87,5.6,6.43,-7.87,'#0b424d',sea)
 sign(0,5.28,-7.9,'EDAPPALLY',white,1.15)
 // Glass pedestrian connection over the moving traffic lanes.
 for(let z=-8;z>-21;z-=2){
   flat(-12.9,4,z,-10.9,z-2,'#648595',stone)
   for(let q of [-12.9,-10.9]){
    panel(q,4,z,q,6.72,z-2,'#1d5467ca',stone)
    line([q,4,z],[q,6.7,z-2],stone,1.45)
    line([q,4.45,z],[q,4.45,z-2],gold,1.3)
   }
   flat(-13.01,6.78,z,-10.79,z-2,'#297b8c',sea)
 }
 box(-14.3,0,-24,-9.55,7.25,-19.5,'#194057',stone)
 for(let q=-14.1;q<-9.6;q+=.63){
   panel(q,.2,-24.1,q+.55,7,-24.1,'#2d526b',stone)
   line([q,.25,-24.12],[q+.45,4,-24.12],'#618190')
 }
 for(let k of [-13.55,-10.36])vine(k,4.47,-24.2)
 panel(-13.5,0,-24.2,-10.4,3.4,-24.2,'#081723',sea)
 for(let j=0;j<12;j++)line([-13.33+j*.105,j*.24,-24.25],[-12.6+j*.105,j*.24,-24.25],stone)
 panel(-11.75,0,-24.25,-10.67,3.06,-24.25,'#4a707b',white)
 line([-11.21,0,-24.25],[-11.21,3.06,-24.25],stone)
 flat(-14.6,7.35,-24.4,-9.25,-19.5,'#177382',blue)
 sign(-11.94,5.59,-24.4,'METRO',white,.76)
 sign(-11.94,3.77,-24.4,'LuLu Mall  ↗',gold,.52)
 if(level===4)for(let i=0;i<5;i++)person(-13.7+i*.82+.21*sin(t+i),0,-24.7,i)
}
if(level===4)for(let i=0;i<8;i++)person(-16+i*4.45+.55*sin(t+i),8.18,-5.45,i)
for(let x=-20;x<=20;x+=5){
panel(x-.13,8.17,-7.3,x+.13,12.32,-7.3,'#385468','#839db1')
for(let h of [-1,1])line([x,11.16,-7.3],[x+h*.85,12.32,-7.3],white,1.25)}
const roof=(x,i)=>[x,12.38+2.72*sin(PI*i/16),7.6*cos(PI*i/16)]
for(let i=0;i<16;i++){
for(let q=-20;q<20;q+=5)draw([roof(q,i),roof(q+5,i),roof(q+5,i+1),roof(q,i+1)],'#52677b',i===7||i===8?'#214055aa':i<8?'#3b5267':'#192d40')
}
for(let x=-20;x<=20;x+=2.5)draw(Array.from({length:9},(_,i)=>roof(x,i+8)),x%5?'#66849a':'#acccdb',null,x%5?.7:1.3)
for(let q=-20;q<20;q+=5)panel(q,11.92,-7.62,q+5,12.48,-7.62,'#152638',blue)
for(let x of [-12.5,12.5]){
for(let h of [-.52,.52])line([x+h,12.1,-7.5],[x+h,11.28,-7.5],white)
sign(x,11.32,-7.55,x<0?'EXIT  ↙':'02  →',gold,.46)}
for(let x=-19;x<20;x+=5)line([x,11.93,-7.67],[x+2.8,11.93,-7.67],'#ffdda2',1.55)
if(station==='EDAPPALLY'){
 for(let j=-20;j<20;j+=2)panel(j,12.02,-7.79,j+2,12.53,-7.79,'#16abb7',blue)
 sign(0,12.23,-7.83,'ഇടപ്പള്ളി   •   EDAPPALLY',white,.75)
}else sign(0,12.23,-7.7,station+'   •   02',blue,.71)
for(let x of [-17,17])sign(x,12.2,-7.7,x<0?'←  01':'02  →',white,.56)}
}
