const viewKey='tidalform.kochi.views.v1',camera=$('views'),sheet=$('poster')
let saved=[],format='wide',ready=false,sessionOnly=false
function snapshot(){return [time,yaw,elevation,zoom,layer].map(n=>+n.toFixed(5))}
function validShot(v){
return Array.isArray(v)&&v.length===5&&v.every(Number.isFinite)&&v[0]>=0&&v[0]<64&&Math.abs(v[1])<=3.15&&Math.abs(v[2])<=20&&v[3]>=.5&&v[3]<=3.5&&Number.isInteger(v[4])&&v[4]>=1&&v[4]<=4}
function restore(v){
 if(!validShot(v))return
 playing(false);time=v[0];layer=v[4];render()
 yaw=v[1];elevation=v[2];zoom=v[3]
 layers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===layer)))
 render()
}
function readLink(){
 if(!location.hash.startsWith('#view='))return
 let v=location.hash.slice(6).split(',').map(Number)
 if(validShot(v))restore(v)
}
function initViews(){
 ready=true;$('capture').disabled=false
 try{saved=JSON.parse(localStorage.getItem(viewKey)||'[]').filter(validShot).slice(0,12)}catch{saved=[]}
 readLink();addEventListener('hashchange',readLink)
}
function persist(){
 try{localStorage.setItem(viewKey,JSON.stringify(saved))}catch{sessionOnly=true}
 listViews()
}
function listViews(){
 const box=$('bookmarks');box.replaceChildren()
 if(!saved.length)box.textContent='Save an angle to revisit it here.'
 saved.forEach((v,i)=>{
 let row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button')
 row.className='row'
 open.textContent=places[Math.max(0,Math.floor(v[0]/8)-1)]+' · '+v[0].toFixed(1)+'s · '+v[3].toFixed(1)+'×'
 remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+open.textContent)
 open.onclick=()=>{camera.close();restore(v)}
 remove.onclick=()=>{saved.splice(i,1);persist();$('notice').textContent='View removed.'}
 row.append(open,remove);box.append(row)
 })
}
function paintPoster(){
 const [w,h]={wide:[1920,1080],square:[1600,1600],portrait:[1440,1800]}[format]
 sheet.width=w;sheet.height=h
 const p=sheet.getContext('2d')
 if(time<16)east(p,w,h,time,Math.max(-.55,Math.min(.55,yaw)),Math.max(-.13,Math.min(.32,elevation)),Math.min(1.6,Math.max(.64,zoom)),layer)
 else if(time>=56)east(p,w,h,time-56,Math.max(-.42,Math.min(.42,yaw)),Math.max(-.11,Math.min(.28,elevation)),Math.min(1.65,Math.max(.68,zoom)),layer,'FERRY')
 else if(time>=48||layer<3)mapPass(p,w,h,time%8,yaw,zoom)
 else{
  const prior=gpu
  try{gpu=null;project(p,w,h,time-16)}finally{gpu=prior}
 }
 let x=Math.round(w*.052),font=Math.round(Math.min(w,h)*.10)
 let gradient=p.createLinearGradient(0,h*.63,0,h)
 gradient.addColorStop(0,'#05060900');gradient.addColorStop(1,$('type').checked?'#050609fa':'#05060996');p.fillStyle=gradient;p.fillRect(0,0,w,h)
 if($('type').checked){
  p.font='bold '+Math.round(font*.21)+'px monospace';p.fillStyle='#ff8957'
  p.fillText('T I D A L F O R M    /    K O C H I     +     0'+(current+1),x,h*.756)
  p.font='500 '+font+'px Inter, Arial, sans-serif';p.fillStyle='#fafaf6';p.fillText(places[current],x,h*.874)
  let end=x+p.measureText(places[current]).width+10
  p.fillStyle='#ff743a';p.fillRect(end,h*.874-font*.08,font*.08,font*.08)
 }
 p.font=Math.round(w*.012)+'px monospace';p.fillStyle='#c8d3df'
 p.fillText(current===6?'HIGH COURT   /   ILLUSTRATED CONCEPT':current===0?'KAKKANAD   /   ILLUSTRATED CONCEPT':'TerraPrinter   /   © OpenStreetMap contributors',x,h*.954)
 p.textAlign='right';p.fillText('ATHUL H.   /   KOCHI, IN',w-x,h*.954)
 $('tip').textContent=w+' × '+h+' px · View links keep the same site permissions.'
}
$('capture').onclick=()=>{
 if(!ready)return
 $('urlField').hidden=true;$('notice').textContent=''
 camera.showModal();listViews();paintPoster()
}
$('exitViews').onclick=()=>camera.close()
document.querySelectorAll('[data-format]').forEach(b=>b.onclick=()=>{
 format=b.dataset.format;document.querySelectorAll('[data-format]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));paintPoster()
})
$('type').onchange=paintPoster
$('png').onclick=()=>{
 const name='Tidalform-'+places[current].replace(' ','-')+'-'+format+'.png'
 sheet.toBlob(blob=>{
 if(!blob){$('notice').textContent='Could not create the PNG. Try a smaller format.';return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 $('notice').textContent='PNG prepared for download.'
 },'image/png')
}
$('star').onclick=()=>{
 const v=snapshot()
 if(saved.some(q=>String(q)===String(v))){$('notice').textContent='Already saved.';return}
 if(saved.length>=12){$('notice').textContent='Remove one of your 12 views to save another.';return}
 saved.unshift(v);persist();$('notice').textContent=sessionOnly?'Saved for this session only.':'View saved in this browser.'
}
$('copy').onclick=async()=>{
 const url=new URL(location.href);url.hash='view='+snapshot().join(',')
 $('urlField').hidden=false;$('urlField').value=url.href
 try{
 if(location.protocol==='file:')throw Error()
 await navigator.clipboard.writeText(url.href);$('notice').textContent='Link copied. It opens paused at this angle.'
 }catch{
 $('urlField').hidden=false;$('urlField').value=url.href;$('urlField').select()
 $('notice').textContent=location.protocol==='file:'?'This address works only on this device.':'Select and copy this link.'
 }
}
$('seek').oninput=()=>{playing(false);time=+$('seek').value;queue()}
$('speed').onclick=()=>{
 const options=[.5,1,1.5,2];rate=options[(options.indexOf(rate)+1)%options.length]
 $('speed').textContent=rate+'×';$('speed').ariaLabel='Playback speed '+rate+'×'
}
function cinema(on){
 document.body.classList.toggle('clean',on);$('returnUI').hidden=!on
 if(on)$('returnUI').focus({preventScroll:true})
}
$('clean').onclick=()=>cinema(true);$('returnUI').onclick=()=>cinema(false)
addEventListener('keydown',e=>{
 if(!ready||camera.open||dlg.open||$('tour').hidden||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Escape')cinema(false)
 if(e.key.toLowerCase()==='h')cinema(!document.body.classList.contains('clean'))
 if(e.key.toLowerCase()==='c')$('capture').click()
 if(e.target.tagName==='INPUT')return
 if(e.key==='ArrowLeft')go(current-1)
 if(e.key==='ArrowRight')go(current+1)
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();playing(!play)}
})
