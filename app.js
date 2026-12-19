const $=id=>document.getElementById(id),canvas=$('view'),c=canvas.getContext('2d'),nav=document.querySelector('nav'),motion=matchMedia('(prefers-reduced-motion: reduce)').matches
let W,H,time=location.hash==='#edappally'?27.9:1,play=!motion&&location.hash!=='#edappally',last=0,current=-1,yaw=0,drag=null
function resize(){W=canvas.width=Math.min(1920,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)*quality));H=canvas.height=Math.round(W*canvas.clientHeight/canvas.clientWidth)}
let pitch=0,mag=1,detail=4,rate=1,quality=1,queued=false,slow=0
function draw(t){cityFrame(c,W,H,t,yaw,pitch,mag,detail);if(!motion&&play){let fade=Math.max(0,1-Math.min(t%8,8-t%8)/0.21);if(fade){c.fillStyle='rgba(4,7,12,'+(.88*fade)+')';c.fillRect(0,0,W,H)}}}
function queue(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;render()})}}
function reset(){pitch=0;mag=1;yaw=0}
const layerNames=[['Bridge','Promenade','Skyline','People & boats'],['Fishing nets','Promenade','Old town','Fishing crews'],['Flyover','Roads','Buildings','People & cars'],['Rails','Roads','Buildings','People & cars']]
const buttons=Array.from({length:4},(_,i)=>{
 const el=document.createElement('button')
 el.onclick=()=>{detail=i+1;queue()};$('layersPanel').append(el);return el
})
function panelOpen(v){$('layersPanel').hidden=!v;$('detail').setAttribute('aria-expanded',v)}
$('detail').onclick=()=>panelOpen($('layersPanel').hidden)
function focusMode(v){document.body.classList.toggle('focus',v);$('restore').hidden=!v;panelOpen(false)}
$('focus').onclick=()=>focusMode(true)
$('restore').onclick=()=>focusMode(false)
function zoomBy(k){mag=Math.max(.74,Math.min(1.72,mag*k));queue()}
$('plus').onclick=()=>zoomBy(1.14)
$('minus').onclick=()=>zoomBy(1/1.14)
$('home').onclick=()=>{reset();queue()}
$('speed').onclick=()=>{rate=rate===1?.5:rate===.5?1.5:1;$('speed').textContent=rate+'×'}
$('tourSeek').oninput=e=>{playing(false);time=+e.target.value;queue()}
$('snap').onclick=()=>{
 playing(false);render()
 const sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1080
 cityFrame(sheet.getContext('2d'),1920,1080,time,yaw,pitch,mag,detail)
 const file=places[current].replaceAll(' ','-')+'-'+time.toFixed(1)+'.png'
 sheet.toBlob(blob=>{if(!blob)return;let link=document.createElement('a');link.download=file;link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)})
}
addEventListener('keydown',e=>{
 if(dlg.open||!$('studio').hidden||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'){focusMode(false);return}
 if(e.key.toLowerCase()==='h')focusMode($('restore').hidden)
 if(e.target.tagName==='INPUT')return
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();playing(!play)}
 if(e.key==='ArrowRight')go(current+1)
 if(e.key==='ArrowLeft')go(current-1)
 if(/^[1-4]$/.test(e.key))buttons[+e.key-1].click()
})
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
let scale=(movie?8.8:8.1*Math.min(1,m.size/m.bed))*zoom*(section===3&&movie?m.size/220:1),cx=958,cy=426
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
if(!movie){if(bad)poly(ring((m.bed/m.size-1)*36,0),null,orange,2);return}
let fade=c.createLinearGradient(360,0,590,0);fade.addColorStop(0,'#080c11');fade.addColorStop(1,'#080c1100');rect(0,0,590,810,fade)
for(let i=0;i<3;i++)poly([[54,36+i*7],[70,28+i*7],[86,36+i*7],[70,44+i*7],[54,36+i*7]],null,orange,2)
txt('Tidalform',101,53,25,white,true);txt('STUDIO   /   CONCEPT',282,51,13,mute,false,true)
txt('KOCHI     /     KERALA      •      IN',1084,50,14,white,false,true)
rect(54,84,1332,1,'#30404b')
let step=movie?section:2
let heads=[['Will it fit','my printer?'],['Choose','a place.'],['Shape the','skyline.'],bad?['Too wide','for this bed.']:['Room on','every side.'],['Review the','model.'],['Kochi,','in miniature.']][step]
let info=[['A first print starts with a place.','The hard part is knowing which','settings to trust.'],['Pick a sample to see its shape','before adjusting print settings.'],['Raise the buildings to bring out','detail on a small print.'],bad?['Keep 5 mm clear on each edge.','Resize the tile in one step.']:['The tile now leaves a 5 mm','margin on all four sides.'],['STL saves the shape in one material.','Check supports and fine details','in your slicer before printing.'],['Choose a place. Shape it. Check fit.','One model throughout.']][step]
txt(['00   /   FIRST PRINT','01   /   LOCATION','02   /   BUILDING HEIGHT','03   /   BED CHECK','04   /   EXPORT','05   /   TIDALFORM'][step],56,174,16,orange,true,true)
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
function mesh(m){
let g=grid(m.place,m.level),tris=[],s=m.size/(N-1)
function quad(a,b,c,d){tris.push([a,b,c],[a,c,d])}
function V(x,y,b=false){return [x*s,y*s,b?0:2+g[x][y].z]}
for(let x=0;x<N-1;x++)for(let y=0;y<N-1;y++){
let a=V(x,y),b=V(x+1,y),c=V(x+1,y+1),d=V(x,y+1),A=V(x,y,true),B=V(x+1,y,true),C=V(x+1,y+1,true),D=V(x,y+1,true)
quad(a,b,c,d);quad(D,C,B,A)
if(!x)quad(D,A,a,d)
if(!y)quad(A,B,b,a)
if(x==N-2)quad(B,C,c,b)
if(y==N-2)quad(C,D,d,c)
}
let buf=new ArrayBuffer(84+50*tris.length),dv=new DataView(buf);dv.setUint32(80,tris.length,true)
tris.forEach(([a,b,c],i)=>{let u=b.map((v,j)=>v-a[j]),v=c.map((w,j)=>w-a[j]),n=u.map((_,j)=>u[(j+1)%3]*v[(j+2)%3]-u[(j+2)%3]*v[(j+1)%3]),l=Math.hypot(...n);[...n.map(x=>x/l),...a,...b,...c].forEach((x,j)=>dv.setFloat32(84+50*i+4*j,x,true))})
return buf}
places.forEach((v,i)=>{let b=document.createElement('button');b.innerHTML='<i></i><small>0'+(i+1)+'</small>'+v;b.onclick=()=>go(i);nav.append(b);$('place').add(new Option(v,i))})
function go(i){time=((i+4)%4)*8;yaw=0;render()}
function render(){
let s=Math.floor(time/8)
if(s!==current){
current=s;reset();
buttons.forEach((el,i)=>el.textContent='Layer '+(i+1)+' · '+layerNames[s][i])
$('name').textContent=places[s];$('kind').textContent=['Waterfront','Heritage coast','Interchange','Kochi Metro  ·  Blue Line'][s];$('code').textContent='COK — 0'+(s+1)
$('sub').textContent=['Rainbow Bridge','Chinese fishing nets','Vyttila flyover','Metro station · LuLu Mall skywalk'][s]+'   /   Kochi'
if(!motion)$('heading').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:520})
}
for(let i=0;i<4;i++){let b=nav.children[i];b.classList.toggle('active',s===i);b.firstChild.style.transform='scaleX('+clamp(time/8-i)+')'}
$('counts').textContent='00:'+String(Math.floor(time)).padStart(2,'0')+' / 00:32'
if($('detail').dataset.state!==current+'-'+detail){
$('detail').dataset.state=current+'-'+detail;$('detail').textContent='Layers  0'+detail+' / 04  ⌄'
buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i+1===detail))}
$('tourSeek').value=time
$('stationMap').hidden=s!==3;draw(time)}
function playing(v){play=v;if(!v&&current>=0)queue();$('play').textContent=v?'Ⅱ':'▶';$('play').ariaLabel=v?'Pause':'Play'}
$('play').onclick=()=>playing(!play);$('prev').onclick=()=>go(current-1);$('next').onclick=()=>go(current+1)
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);panelOpen(false);drag=[e.clientX,yaw,e.clientY,pitch];playing(false)}
canvas.onpointermove=e=>{if(drag){pitch=Math.min(.22,Math.max(-.09,drag[3]+(e.clientY-drag[2])/canvas.clientHeight));yaw=Math.min(.44,Math.max(-.44,drag[1]+(e.clientX-drag[0])/canvas.clientWidth*1.5));queue()}}
canvas.onlostpointercapture=()=>drag=null
let dlg=document.querySelector('dialog')
$('about').onclick=()=>dlg.showModal();$('close').onclick=()=>dlg.close()
function tick(n){if(play&&!dlg.open&&!document.hidden&&!$('tour').hidden&&n-last>=16){
time=(time+rate*Math.min(.1,(n-last)/1000))%32;last=n
let start=performance.now();render()
if(performance.now()-start>31&&quality>.68&&++slow>7){quality*=.82;slow=0;resize()}
}else if(!play||dlg.open||document.hidden||$('tour').hidden)last=n;requestAnimationFrame(tick)}
function clock(){$('clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'})}
clock();setInterval(clock,1000);resize();playing(play);render();requestAnimationFrame(tick)
onresize=()=>{if(!$('tour').hidden){resize();render()}}
let ac
;[7,15,21,12,6].forEach((h,i)=>$('audio').innerHTML+='<i style="--h:'+h+'px;--d:-'+i*.22+'s"></i>')
$('audio').onclick=async()=>{if(!ac){ac=new AudioContext();for(let f of [110,164.81,220.4,329.6,440]){let o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),a=ac.createGain();l.frequency.value=f/2200;a.gain.value=.014;g.gain.value=.018;o.frequency.value=f;l.connect(a).connect(g.gain);o.connect(g).connect(ac.destination);o.start();l.start()}await ac.resume()}else if(ac.state==='running')await ac.suspend();else await ac.resume();$('audio').classList.toggle('on',ac.state==='running');$('audio').setAttribute('aria-pressed',ac.state==='running')}
const cv=$('tile'),ctx=cv.getContext('2d'),off=document.createElement('canvas');off.width=1440;off.height=810
let model
function update(){
let valid=['size','bed'].every(id=>$(id).value&&$(id).validity.valid)
model={place:$('place').selectedIndex,angle:+$('rotate').value*PI/180,level:$('level').value/100,size:valid?+$('size').value:170,bed:valid?+$('bed').value:180}
let {size,bed,level}=model,ok=size<=bed-10
$('ratio').textContent=level.toFixed(2)+'×'
$('msg').textContent=!valid?'Use whole numbers. Tile 40–400 mm, bed 60–410 mm.':ok?'Fits with '+(bed-size)/2+' mm on each side.':(size>bed?'Tile exceeds bed by '+(size-bed)+' mm. ':'Too little clearance. ')+'Allow 5 mm on each side.'
$('msg').style.color=valid&&ok?blue:orange
$('save').disabled=!valid||!ok;$('fit').hidden=!valid||ok;$('fit').textContent='Resize to '+(bed-10)+' mm'
paint(off.getContext('2d'),12,model);ctx.drawImage(off,420,90,1020,660,0,0,1020,660)
}
document.oninput=update;$('fit').onclick=()=>{$('size').value=model.bed-10;update()}
$('save').onclick=()=>{if($('save').disabled)return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([mesh(model)]));a.download=places[model.place]+'-'+model.size+'mm.stl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
let turn;cv.onpointerdown=e=>{turn=[e.clientX,+$('rotate').value];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(turn){$('rotate').value=(turn[1]+e.clientX-turn[0]+3600)%360;update()}};cv.onlostpointercapture=()=>turn=null;update()
$('make').onclick=()=>{focusMode(false);$('place').selectedIndex=current;$('tour').hidden=true;$('studio').hidden=false;update();$('back').focus({preventScroll:true})}
$('back').onclick=()=>{$('studio').hidden=true;$('tour').hidden=false;resize();if(current!==$('place').selectedIndex)go($('place').selectedIndex);else render();scrollTo(0,0);$('make').focus()}
