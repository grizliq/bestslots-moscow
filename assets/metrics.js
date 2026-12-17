(()=>{
 const id=Number(document.currentScript.dataset.counter)
 if(!Number.isSafeInteger(id)||id<1||location.hostname!=='bestslots.moscow'||location.protocol!=='https:')return
 const consent=document.getElementById('consent'),settings=document.getElementById('show-metrics'),gate=document.getElementById('age-gate')
 let active=false
 function read(){try{return localStorage.getItem('bestslots.stats')}catch{return null}}
 function start(){
  if(active)return
  active=true
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)}
  window.ym.l=Date.now()
  const tag=document.createElement('script')
  tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js'
  document.head.append(tag)
  window.ym(id,'init',{webvisor:false,clickmap:false,trackLinks:false,accurateTrackBounce:true,url:location.origin+location.pathname})
 }
 function ready(){
  if(gate.open)return
  settings.hidden=false
  if(read()==='yes')start()
  else if(read()!=='no')consent.hidden=false
 }
 gate.addEventListener('close',ready)
 ready()
 settings.onclick=()=>{consent.hidden=false;document.getElementById('decline').focus()}
 function choose(value){
  try{localStorage.setItem('bestslots.stats',value)}catch{}
  consent.hidden=true
  if(value==='yes')start()
  else if(active){active=false;window.ym(id,'destruct');location.reload()}
 }
 document.getElementById('accept').onclick=()=>choose('yes')
 document.getElementById('decline').onclick=()=>choose('no')
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[data-placement]')
  if(!active||!link)return
  const placement=link.dataset.placement
  const slot=placement.replace(/^card-/,'')
  const path=location.pathname.replace(/index\.html$/,'')
  const goal='partner_click'
  window.ym(id,'reachGoal',goal,{placement,path,brand:'Lucky Bear',slot})
  window.ym(id,'params',{[goal]:{[path]:placement}})
 },true)
})()
