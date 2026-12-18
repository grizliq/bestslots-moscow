const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const modal=$('#viewer'),body=$('#body'),nav=$('#nav')
function closeMenu(){nav.classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String(nav.classList.toggle('open')))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
const link=i=>games[i].slug+'.html',pc=g=>g.rtp.toFixed(2).replace('.',',')+'%'
function open(title,html){
 $('#modalName').textContent=title;body.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
let toastTimer
function notify(msg){let t=$('.toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),1900)}
function load(k){try{return new Set((JSON.parse(localStorage.getItem('bestslots.'+k)||'[]')).filter(i=>Number.isInteger(i)&&games[i]))}catch{return new Set()}}
let fav=load('saved'),cmp=load('compare')
function sync(){
 for(let [key,set] of [['saved',fav],['compare',cmp]])try{localStorage.setItem('bestslots.'+key,JSON.stringify([...set]))}catch{}
 for(let [selector,set] of [['#saves b',fav],['#compare b',cmp]]){
  const n=$(selector);n.textContent=set.size;n.classList.toggle('on',set.size>0);n.hidden=selector==='#saves b'&&!set.size
 }
 for(let el of all('[data-fav]')){
  let on=fav.has(+el.dataset.fav)
  el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',(on?'Удалить из избранного · ':'В избранное · ')+games[+el.dataset.fav].name)
 }
 for(let el of all('[data-cmp]')){
  let on=cmp.has(+el.dataset.cmp)
  el.setAttribute('aria-pressed',String(on));el.querySelector('span').textContent=on?'Добавлено':'Сравнить'
 }
}
sync()
function saved(){
 open('Избранное',fav.size?[...fav].map(i=>'<div class="savedRow"><img alt="" src="assets/'+games[i].art+'"><a href="'+link(i)+'">'+games[i].name+'</a><button data-remove="'+i+'">Убрать</button></div>').join(''):'<p>Нажмите на сердце в углу обложки, чтобы сохранить игру на этом устройстве.</p>')
 all('[data-remove]').forEach(x=>x.onclick=()=>{fav.delete(+x.dataset.remove);sync();saved()})
}
function compare(ids=[...cmp],preview=false){
 if(!ids.length)return open('Сравнение игр','<p>Добавьте до трёх игр с помощью кнопки с тремя столбцами под обложкой.</p><a class="yellow" style="margin-top:18px" href="./#catalog">В каталог</a>')
 let html='<table class="comparison" style="--num:'+ids.length+'"><thead><tr><th>Игра</th>'+ids.map(i=>'<th><a href="'+link(i)+'"><img src="assets/'+games[i].art+'" alt="">'+games[i].name+'</a>'+(!preview&&cmp.has(i)?'<button data-drop="'+i+'">Убрать</button>':'')+'</th>').join('')+'</tr></thead><tbody>'
 for(let [name,key] of [['Студия','studio'],['RTP','rtp'],['Поле','field'],['Расчёт','kind'],['Волатильность','vol'],['Особенности','tags']])html+='<tr><td>'+name+'</td>'+ids.map(i=>'<td>'+(key==='rtp'?pc(games[i]):key==='tags'?games[i].tags.join(', '):games[i][key])+'</td>').join('')+'</tr>'
 open('Сравнение игр',html+'</tbody></table><p>'+(ids.length===1?'Для сравнения добавьте ещё одну игру.':'Значения RTP могут различаться между версиями.')+'</p>')
 all('[data-drop]').forEach(el=>el.onclick=()=>{cmp.delete(+el.dataset.drop);sync();compare(ids.filter(k=>k!==+el.dataset.drop))})
}
$('#saves').onclick=saved;$('#compare').onclick=()=>compare()
all('[data-fav]').forEach(x=>x.onclick=()=>{
 const i=+x.dataset.fav
 if(fav.has(i))fav.delete(i);else fav.add(i)
 sync();notify(fav.has(i)?'Игра в избранном':'Игра удалена из избранного')
})
all('[data-cmp]').forEach(x=>x.onclick=()=>{
 const i=+x.dataset.cmp
 if(cmp.has(i))cmp.delete(i)
 else if(cmp.size===3){notify('Можно сравнить до трёх игр');return}
 else cmp.add(i)
 sync();notify(cmp.has(i)?'В сравнении · '+cmp.size+' из 3':'Убрано из сравнения')
})
all('.pair').forEach(button=>button.onclick=e=>compare(e.currentTarget.dataset.pair.split(',').map(Number),true))
if($('#catalog')){
 let active=0,posters=all('.poster'),tag='Все игры',result=games.map((_,i)=>i),previous=-1
 const stack=$('.stack'),stage=$('#deck'),randomButton=$('#random'),buttonText=$('#random span'),feature=$('#featured'),jump=$('#jump')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let anim=null
 const mod=(a,n)=>((a%n)+n)%n
 function rotate(step,land=false){
  if(anim)return
  active=mod(active+step,deck.length)
  posters.forEach((p,i)=>{
   const pose=mod(i-active+1,deck.length)
   p.dataset.pose=pose;p.inert=pose>2
   p.removeAttribute('aria-current')
   if(pose===1)p.setAttribute('aria-current','true')
  })
  feature.removeAttribute('aria-label');feature.href=link(deck[active]);feature.textContent=games[deck[active]].name
  stage.classList.toggle('picked',land)
  buttonText.textContent=land?'Выбрать ещё':'Случайный слот'
  jump.href=land?link(deck[active]):'#catalog'
  jump.firstChild.textContent=land?'Открыть обзор ':'К каталогу '
  jump.querySelector('svg').style.transform=land?'rotate(-90deg)':''
 }
 rotate(0)
 $('#prev').onclick=()=>rotate(-1);$('#next').onclick=()=>rotate(1)
 let start=null,swipe=false
 stack.onpointerdown=e=>{swipe=false;start=[e.clientX,e.clientY]}
 stack.onpointercancel=()=>start=null
 stack.onpointerup=e=>{if(!start||anim)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){swipe=true;rotate(dx<0?1:-1)}}
 stack.addEventListener('click',e=>{if(swipe||anim){e.preventDefault();swipe=false}},true)
 stack.ondragstart=()=>false
 function endSpin(){
  if(!anim)return
  const job=anim;cancelAnimationFrame(job.frame)
  anim=null;stack.style.removeProperty("opacity")
  active=job.destination;previous=deck[active]
  posters.forEach(p=>{for(let k of ['transform','opacity','visibility','z-index','top'])p.style.removeProperty(k)})
  stage.classList.remove('spinning')
  stage.removeAttribute('aria-busy')
  stack.inert=false
  $('#prev').disabled=$('#next').disabled=false
  feature.removeAttribute('aria-disabled')
  rotate(0,true)
  feature.setAttribute('aria-label','Выбрано: '+feature.textContent+'. Открыть обзор')
  if(!reduce.matches)posters[active].animate([{scale:'1'},{scale:'1.045'},{scale:'1'}],{duration:380,easing:'ease-out'})
 }
 function random(){
  if(anim){endSpin();return}
  if(!result.length){notify('Нет игр для выбора. Сбросьте фильтры.');return}
  let ids=result.filter(i=>i!==previous&&i!==deck[active])
  if(!ids.length)ids=result.length>1?result.filter(i=>i!==previous):result
  const winner=ids[Math.floor(Math.random()*ids.length)],destination=deck.indexOf(winner)
  let distance=mod(destination-active,deck.length)+deck.length
  if(distance>21)distance-=deck.length
  const job=anim={destination,frame:0}
  stage.classList.remove('picked');stage.classList.add('spinning');stage.setAttribute('aria-busy','true')
  feature.removeAttribute('aria-label');feature.removeAttribute('href');feature.setAttribute('aria-disabled','true')
  stack.inert=true
  $('#prev').disabled=$('#next').disabled=true
  buttonText.textContent='Остановить'
  jump.firstChild.textContent='К каталогу ';jump.href='#catalog';jump.querySelector('svg').style.transform=''
  feature.textContent='Выбираем игру…'
  const t0=performance.now()
  const draw=now=>{
   if(anim!==job)return
   const t=Math.min(1,Math.max(0,(now-t0)/(reduce.matches?560:2600)))
   if(t>=1){endSpin();return}
   if(reduce.matches){
    stack.style.opacity=String(1-.48*Math.sin(Math.PI*t))
   }else{
    const ease=1-Math.pow(1-t,2.4),pos=active+distance*ease
    for(let i=0;i<posters.length;i++){
     const card=posters[i],x=mod(i-pos+deck.length/2,deck.length)-deck.length/2,d=Math.abs(x)
     if(d>2.05){card.style.visibility='hidden';continue}
     const near=Math.min(1,d)
     card.style.visibility='visible';card.style.opacity=String(Math.max(0,Math.min(1,2-d)))
     card.style.zIndex=String(30-Math.round(d*12))
     card.style.top=(52+3*near)+'%'
     card.style.transform='translate(-50%,-50%) translate3d('+(x*77)+'%,'+(Math.max(0,d-1)*11)+'%,0) rotate('+(3*(1-near)+(x<0?14:15)*x)+'deg) scale('+(1-.14*d)+')'
    }
   }
   job.frame=requestAnimationFrame(draw)
  }
  job.frame=requestAnimationFrame(draw)
 }
 randomButton.onclick=random
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&anim)endSpin()})
 function apply(){
  if(anim)endSpin()
  if(stage.classList.contains("picked"))rotate(0)
  let q=$('#search').value.toLowerCase().trim(),studio=$('#studio').value,vol=$('#vol').value,min=+$('#min').value,sort=$('#sort').value
  let count=[studio,vol,min].filter(Boolean).length
  $('#filters b').hidden=!count;$('#filters b').textContent=count
  let cards=all('.cards .card')
  result=games.map((_,i)=>i).filter(i=>{
   let g=games[i]
   let ok=(!studio||g.studio===studio)&&(!vol||g.vol===vol)&&g.rtp>=min&&(tag==='Все игры'||g.tags.includes(tag))&&[g.name,g.alias||'',g.studio,g.studio==='Pragmatic Play'?'Прагматик Плей':'',g.kind,...g.tags].join(' ').toLowerCase().includes(q)
   cards[i].hidden=!ok
   return ok
  })
  if(sort==='rtp')result.sort((a,b)=>games[b].rtp-games[a].rtp)
  if(sort==='name')result.sort((a,b)=>games[a].name.localeCompare(games[b].name))
  result.forEach((v,i)=>cards[v].style.order=i*2)
  $('.catalog-note').hidden=result.length===0;$('#total').textContent=result.length;$('#empty').hidden=result.length!==0
  all('[data-tag]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tag===tag)))
 }
 $('#search').oninput=apply
 all('select').forEach(x=>x.onchange=apply)
 all('[data-tag]').forEach(x=>x.onclick=()=>{tag=x.dataset.tag;apply()})
 $('#filters').onclick=()=>{let p=$('#panel');p.hidden=!p.hidden;$('#filters').setAttribute('aria-expanded',String(!p.hidden))}
 all('[data-reset]').forEach(x=>x.onclick=()=>{$('#search').value='';all('select').forEach(x=>x.selectedIndex=0);tag='Все игры';apply()})
 $('#showAll').onclick=()=>{
  let btn=$('#showAll'),expand=btn.getAttribute('aria-expanded')!=='true'
  all('#rating tbody tr').slice(5).forEach(x=>x.hidden=!expand)
  btn.setAttribute('aria-expanded',String(expand));btn.firstChild.textContent=expand?'Свернуть ':'Все '+games.length+' игр '
 }
 apply()
}



// Local archive previews have no web server to resolve directory indexes.
if(location.protocol==='file:'){
 const localIndex=a=>{if(a.protocol==='file:' && a.pathname.endsWith('/')) a.pathname+='index.html'}
 all('a[href]').forEach(localIndex)
 const dialog=document.querySelector('dialog:not(#age-gate)')
 if(dialog)new MutationObserver(()=>dialog.querySelectorAll('a[href]').forEach(localIndex)).observe(dialog,{childList:true,subtree:true})
}
