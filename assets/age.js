(()=>{
 const gate=document.querySelector('#age-gate')
 const bar=gate.querySelector('.age-track'),thumb=gate.querySelector('.age-thumb')
 const label=gate.querySelector('.age-label'),help=gate.querySelector('#age-help')
 const regular=help.textContent, motion=matchMedia('(prefers-reduced-motion: reduce)')
 const file=location.protocol==='file:', key='bestslots.age.v1', ttl=2592000
 let progress=0, pointer=null, frame=0, accepted=false, startX=0, startY=0, startP=0, dragging=false
 function remembered(){
  try{
   if(file)return Number(localStorage.getItem(key))>Date.now()
   return document.cookie.split(';').some(x=>x.trim()===key+'=1')
  }catch{return false}
 }
 function remember(){
  try{
   if(file)localStorage.setItem(key,String(Date.now()+ttl*1000))
   else document.cookie=key+'=1; Path=/; Max-Age='+ttl+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')
  }catch{}
 }
 const travel=()=>Math.max(1,bar.clientWidth-thumb.offsetWidth-2*thumb.offsetLeft)
 function draw(v){
  progress=Math.max(0,Math.min(v,1))
  bar.style.setProperty('--shift',progress*travel()+'px')
  bar.style.setProperty('--progress',progress)
 }
 function complete(){
  if(accepted)return
  accepted=true
  pointer=null
  cancelAnimationFrame(frame)
  remember()
  draw(1)
  bar.classList.add('done')
  label.textContent='Подтверждено'
  help.textContent='Возраст подтверждён'
  setTimeout(()=>gate.close(),motion.matches?0:320)
 }
 function reset(){
  if(accepted)return
  pointer=null
  cancelAnimationFrame(frame)
  help.textContent=regular
  if(motion.matches||!progress){draw(0);return}
  const from=progress, time=performance.now()
  function settle(now){
   const t=Math.max(0,(now-time)/45)
   draw(from*(1+t)*Math.exp(-t))
   if(progress>.001)frame=requestAnimationFrame(settle)
   else draw(0)
  }
  frame=requestAnimationFrame(settle)
 }
 thumb.addEventListener('pointerdown',e=>{
  if(accepted||pointer!==null||!e.isPrimary||e.button!==0)return
  cancelAnimationFrame(frame)
  pointer=e.pointerId
  thumb.setPointerCapture(pointer)
  startX=e.clientX;startY=e.clientY;startP=progress;dragging=false
  const time=performance.now()
  function hold(now){
   if(pointer===null||dragging)return
   if(now-time>200){
    draw(Math.max(0,(now-time-200)/1250))
    if(progress>=1){complete();return}
    help.textContent='Удерживайте до конца'
   }
   frame=requestAnimationFrame(hold)
  }
  frame=requestAnimationFrame(hold)
 })
 thumb.addEventListener('pointermove',e=>{
  if(pointer!==e.pointerId||accepted)return
  if(Math.abs(e.clientY-startY)>64){reset();return}
  const dx=e.clientX-startX
  if(!dragging&&Math.abs(dx)<9)return
  dragging=true
  cancelAnimationFrame(frame)
  draw(startP+dx/travel())
  help.textContent=progress>=.94?'Отпустите для подтверждения':'Потяните стрелку до конца'
 })
 thumb.addEventListener('pointerup',e=>{
  if(pointer!==e.pointerId)return
  if(dragging&&progress>=.94)complete()
  else reset()
 })
 for(const type of ['pointercancel','lostpointercapture'])thumb.addEventListener(type,e=>{if(pointer===e.pointerId)reset()})
 thumb.addEventListener('contextmenu',e=>e.preventDefault())
 thumb.addEventListener('click',e=>{if(e.detail===0&&pointer===null)complete()})
 thumb.addEventListener('focus',()=>{if(thumb.matches(':focus-visible'))help.textContent='Нажмите Enter или пробел, чтобы подтвердить возраст'})
 thumb.addEventListener('blur',()=>{if(!accepted&&pointer===null)help.textContent=regular})
 gate.addEventListener('cancel',e=>{e.preventDefault();reset();gate.querySelector('.age-exit').focus()})
 window.addEventListener('blur',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 window.addEventListener('resize',()=>{if(gate.open)draw(progress)})
 function check(){
  if(remembered()){if(gate.open)gate.close();return}
  if(gate.open)return
  accepted=false
  bar.classList.remove('done')
  label.textContent='Мне есть 18 лет'
  gate.showModal()
  draw(0)
  help.textContent=regular
 }
 check()
 window.addEventListener('pageshow',e=>{if(e.persisted)check()})
})()
