const places=['Marine Drive','Fort Kochi','Vyttila','Edappally'],orange='#ff743e',white='#f4f4ee',mute='#a3b2c0',blue='#80e4dc',N=72,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),{sin,cos,PI}=Math
function grid(place,level){
let h=[],seed=792+place,r=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<N;i++){h[i]=[];for(let j=0;j<N;j++){
let x=i-36,y=j-36,b=sin(y*.12)*4+y*.2-10,water=place===0?x<b&&x>b-25:place===1?y<sin(x*.15)*4-17:place===2?x+y>42:false
let road=place<2?i%8===0||j%8===0:Math.abs(x)<4||Math.abs(y-sin(x*.08)*5)<3
h[i][j]={z:water?0:road?1:1.6,k:water?0:road?1:2}
}}
for(let i=1;i<70;i+=4)for(let j=1;j<70;j+=4){
let z=2+r()**4*(place===1?4:15),w=r()>.4?3:2;if(r()<.16)continue
for(let a=i;a<i+w;a++)for(let b=j;b<j+3;b++)if(h[a][b].k==2)h[a][b]={z:1.6+level*z,k:3}
}
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
let x=i-36,y=j-36
if(place==0&&i>=8&&i<=28&&Math.abs(y)<2)h[i][j]={z:2+3*sin((i-8)*PI/20),k:4}
if(place==1&&i%12<2&&j>9&&j<24)h[i][j]={z:2,k:4}
if(place>=2&&(place==2?Math.abs(y-sin(x*.08)*5)<2:Math.abs(x)<2))h[i][j]={z:place===3&&Math.abs(y)<9?7:4,k:4}
}
return h}
function paint(c,t,state){
let movie=!state,section=Math.min(5,Math.floor(t/6)),p=t%6,m=state||{place:section===1?Math.max(0,3-Math.floor(p/1.25)):0,level:section===2?.3+.7*ease((p-1)/3):1,size:section===3?220-50*ease((p-2)/1.6):170,bed:180,angle:2.75+t*.067},bad=m.size>m.bed-10
let g=grid(m.place,m.level),a=m.angle,tilt=movie?(section===1?1.45-.6*ease((p-3.9)/2):section===0?.44+.58*ease(p/6):.68+.19*cos(t*.52)):.62,zoom=movie&&section===0?1.2-.2*ease(p/5):1
function rect(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function txt(str,x,y,size,col=white,bold=false,mono=false){c.font=(bold?'700 ':'400 ')+size+'px '+(mono?'monospace':'Inter, Arial, sans-serif');c.fillStyle=col;c.fillText(str,x,y)}
function poly(arr,col,stroke,l=.7){c.beginPath();for(let b of arr)c.lineTo(...b);if(col){c.closePath();c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}}
rect(0,0,1440,810,'#080c11')
let bg=c.createRadialGradient(970,407,20,970,407,610);bg.addColorStop(0,'#20333e');bg.addColorStop(1,'#080c11');rect(380,0,1060,810,bg)
for(let i=450;i<1440;i+=24)for(let j=96;j<750;j+=24)rect(i,j,1.3,1.3,'#7696a13d')
let scale=8.8*zoom*(section===3&&movie?m.size/220:1),cx=958,cy=426
function P(x,y,z){x-=36;y-=36;return [cx+scale*(x*cos(a)-y*sin(a)),cy+scale*((x*sin(a)+y*cos(a))*sin(tilt)-z*cos(tilt))]}
let ix=sin(a)>0?1:-1,iy=cos(a)>0?1:-1
let ring=(q,z)=>[P(-q,-q,z),P(N+q,-q,z),P(N+q,N+q,z),P(-q,N+q,z),P(-q,-q,z)]
poly(ring(0,-6),'#05080c')
if(section===3||!movie)poly(ring((m.bed/m.size-1)*36,-3.2),null,bad?orange:blue,2.5)
let rise=movie&&section===0?ease((p-.3)/3):1
let Z=(x,y)=>g[x]?.[y]?g[x][y].z*rise:-2.5
for(let u=0;u<N;u++)for(let v=0;v<N;v++){
let i=ix>0?u:71-u,j=iy>0?v:71-v,z=Z(i,j),k=g[i][j].k,x=i+(ix>0?1:0),y=j+(iy>0?1:0),q=Z(i+ix,j),w=Z(i,j+iy)
let light=movie&&section===4,ink=light?'#ffd4a6':'#a5c2d3'
if(z>q)poly([P(x,j,q),P(x,j+1,q),P(x,j+1,z),P(x,j,z)],k==4?'#b74622':light?'#ab8f77':'#3c586e','#182734',.4)
if(z>w)poly([P(i,y,w),P(i+1,y,w),P(i+1,y,z),P(i,y,z)],k==4?'#ed753c':light?'#d5b697':'#6e8a9c','#213644',.35)
let col=[(i*11+j*13)%17===0?'#276074':'#154052','#243746',light?'#c8b8a7':'#506777',ink,orange][k]
poly([P(i,j,z),P(i+1,j,z),P(i+1,j+1,z),P(i,j+1,z)],col,k===0?'#23516a':k===3?'#ebf9ff80':col,.55)
}
if(movie&&section===0)poly(ring(0,0),null,orange,1.4)
let fade=c.createLinearGradient(360,0,590,0);fade.addColorStop(0,'#080c11');fade.addColorStop(1,'#080c1100');rect(0,0,590,810,fade)
for(let i=0;i<3;i++)poly([[54,36+i*7],[70,28+i*7],[86,36+i*7],[70,44+i*7],[54,36+i*7]],null,orange,2)
txt('TerraPrinter',101,53,25,white,true);txt('STUDIO   /   CONCEPT',282,51,13,mute,false,true)
txt('KOCHI     /     KERALA      •      IN',1084,50,14,white,false,true)
rect(54,84,1332,1,'#30404b')
let step=movie?section:2
let heads=[['Will it fit','my printer?'],['Choose','a place.'],['Shape the','skyline.'],bad?['Too wide','for this bed.']:['Room on','every side.'],['Review the','model.'],['Kochi,','in miniature.']][step]
let info=[['A first print starts with a place.','The hard part is knowing which','settings to trust.'],['Pick a sample to see its shape','before adjusting print settings.'],['Raise the buildings to bring out','detail on a small print.'],bad?['Keep 5 mm clear on each edge.','Resize the tile in one step.']:['The tile now leaves a 5 mm','margin on all four sides.'],['STL saves the shape in one material.','Check supports and fine details','in your slicer before printing.'],['Choose a place. Shape it. Check fit.','One model throughout.']][step]
txt(['00   /   FIRST PRINT','01   /   LOCATION','02   /   BUILDING HEIGHT','03   /   BED CHECK','04   /   EXPORT','05   /   TERRAPRINTER STUDIO'][step],56,174,16,orange,true,true)
heads.forEach((v,i)=>txt(v,52,259+i*74,68,white,true))
info.forEach((v,i)=>txt(v,56,396+i*30,21,mute))
let rows=step===1?places:step===2?['Building height',m.level.toFixed(2)+'×']:step===3?['Square bed       '+m.bed+' mm','Tile width       '+Math.round(m.size)+' mm',bad?'Fit to '+(m.bed-10)+' mm  →':'Fits with margin']:step===4?['Marine Drive     '+Math.round(m.size)+' mm','Export STL   ↓']:step===0?['220 mm tile   /   180 mm bed']:['Independent design study']
rows.forEach((v,i)=>{let on=step===1?i===m.place:i===rows.length-1;rect(55,500+i*51,355,43,on?(step===3&&!bad?blue:orange):'#19242e',7);txt(v,71,528+i*51,17,on?'#101418':white,true,step===3)})
if(step===2){rect(55,622,355,4,'#384650');rect(55,622,355*m.level/1.5,4,orange);rect(49+355*m.level/1.5,617,14,14,white,7)}
rect(1050,674,340,56,'#090e15df',6);txt(places[m.place].toUpperCase()+'    /    SAMPLE',1065,697,14,white,true,true);txt('Illustrative geometry',1065,718,14,mute)
rect(54,752,1332,1,'#354453');txt('TP    /    01     +     PRODUCT DESIGN STUDY',54,786,13,mute,false,true)
for(let i=0;i<6;i++){rect(922+i*79,779,68,3,'#39454e');rect(922+i*79,779,68*clamp(t/6-i),3,orange)}
if(movie){let b=1-ease(Math.min(p,6-p)/.32);if(b)rect(0,0,1440,810,'rgba(6,9,13,'+b+')')}
}
