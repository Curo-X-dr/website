;(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const gallery=$('.gallery'), phone=$('.handset'), glass=$('.glass')
const steps=[...document.querySelectorAll('.tourSteps button')]
let screen=0,swiped=false,start
function choose(n){
 screen=(n+steps.length)%steps.length
 steps.forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===screen)
  glass.children[i].hidden=i!==screen
 })
 glass.setAttribute('aria-label',glass.children[screen].alt+'. Show next app screen')
 phone.style.setProperty('--ry',[-19,10,-10][screen]+'deg')
}
steps.forEach((b,i)=>b.onclick=()=>choose(i))
glass.onclick=()=>{if(!swiped)choose(screen+1);swiped=false}
glass.onpointerdown=e=>{start=e.clientX;swiped=false;glass.setPointerCapture(e.pointerId)}
glass.onpointerup=e=>{
 if(Math.abs(e.clientX-start)>32){choose(screen+Math.sign(start-e.clientX));swiped=true}
}
glass.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(screen+(e.key==='ArrowLeft'?-1:1))}
}
choose(0)
const clamp=v=>Math.max(0,Math.min(1,v))
const smooth=v=>{const a=clamp(v);return a*a*(3-2*a)}
const mix=(a,b,p)=>a+(b-a)*p
const features=[...document.querySelectorAll('.feature')]
const motionOn=()=>!reduced.matches&&!document.body.classList.contains('motionOff')
function follow(el,handler){
 const update=(x,y)=>handler(el,x,y)
 el.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!motionOn())return
  const box=el.getBoundingClientRect()
  update((e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5)
 })
 el.addEventListener('pointerleave',()=>update(0,0))
}
document.querySelectorAll('.primary,.dark,.transport button:not(.dark)').forEach(button=>{
 follow(button,(el,x,y)=>el.style.translate=x*13+'px '+y*10+'px')
})
follow(gallery,(_,x,y)=>{
 phone.style.setProperty('--ry',([-19,10,-10][screen]+x*25)+'deg')
 phone.style.setProperty('--rx',(6-y*22)+'deg')
})
follow($('#stage'),(el,x,y)=>{
 el.querySelector('.plants').style.translate=x*22+'px '+y*8+'px'
 el.querySelector('.scenery').style.transform='translate('+(-x*10)+'px,'+(-y*5)+'px)'
})
features.forEach(f=>follow(f.querySelector('.showroom'),(el,x)=>el.style.setProperty('--shift',x*56+'px')))
const observer=new IntersectionObserver(entries=>{
 for(const item of entries)item.target.classList.toggle('on',item.isIntersecting)
},{threshold:.22})
observer.observe(gallery);observer.observe($('#finish'))

// Project a travelling pulse along the outer page margin, outside the controls.
const ns='http://www.w3.org/2000/svg'
const thread=document.createElementNS(ns,'svg')
thread.setAttribute('class','thread')
thread.setAttribute('aria-hidden','true')
thread.innerHTML='<path class="trail"/><g class="traveller"><circle class="disc" r="22"/><g class="mark" transform="translate(-12 -12) scale(.5)"></g></g><circle class="spark" r="3.5"/>'
$('main').append(thread)
const point=$('.traveller'), mark=$('.mark'), trail=$('.trail'), spark=$('.spark')
// Sample each subpath separately so the morph preserves gaps in the icons.
const heart='M24 43C-13 19 7 -3 24 13C41 -3 61 19 24 43Z'
const shapes=[heart,'M6 11H42V42H6ZM14 5V16M34 5V16M6 20H42M16 30L22 36L33 25','M9 4H29L40 15V44H9ZM29 4V15H40M24 19V31M18 25H30M16 37H32','M4 11H31V37H4ZM31 20L44 13V35L31 28M17 19V29M12 24H22','M7 27L27 7A10 10 0 0 1 41 21L21 41A10 10 0 0 1 7 27ZM17 17L31 31',heart]
const samples=shapes.map(d=>d.split('M').slice(1).map(part=>{
 const path=document.createElementNS(ns,'path')
 path.setAttribute('d','M'+part)
 const length=path.getTotalLength()
 return Array.from({length:41},(_,i)=>path.getPointAtLength(length*i/40))
}))
function strokesFor(container){return Array.from({length:5},()=>{
 const path=document.createElementNS(ns,'path')
 path.setAttribute('class','token');path.setAttribute('vector-effect','non-scaling-stroke')
 container.append(path);return path
})}
const strokes=strokesFor(mark)
const chapterIcons=features.map((el,i)=>{
 const badge=document.createElementNS(ns,'svg')
 badge.setAttribute('class','chapterIcon')
 badge.setAttribute('aria-hidden','true')
 badge.setAttribute('viewBox','0 0 48 48')
 el.querySelector('.copy .tag').prepend(badge)
 const group=strokesFor(badge)
 return {group,badge}
})
function morph(strokes,n,target,amount){
 amount=Math.round(amount*80)/80
 const key=n+'-'+target+'-'+amount
 if(strokes.last===key)return
 strokes.last=key
 strokes.forEach((stroke,j)=>{
  const from=samples[n][j],to=samples[target][j]
  if(!from&&!to){stroke.setAttribute('d','');return}
  const mid={x:24,y:24}
  const coords=Array.from({length:41},(_,i)=>{
   const a=from?.[i]||mid,b=to?.[i]||mid
   return mix(a.x,b.x,amount).toFixed(2)+','+mix(a.y,b.y,amount).toFixed(2)
  })
  stroke.setAttribute('d','M'+coords.join('L'))
  stroke.style.opacity=from&&to?1:from?1-amount:amount
 })
}
const photo=$('.photoWindow img')
const anchors=[$('.hero canvas'),...features,$('#tour'),$('#about'),$('#story'),$('#partners'),$('#faq'),$('#finish')]
let layout=[],raf=0
function measure(){
 chapterIcons.forEach(({badge})=>badge.anchor=badge.getBoundingClientRect().top+scrollY)
 layout=anchors.map(el=>{
  const box=el.getBoundingClientRect()
  return box.top+scrollY+box.height*.5
 })
 update()
}
function update(){
 raf=0
 if(location.hash==='#privacy')return
 const enabled=motionOn()
 chapterIcons.forEach(({group,badge},i)=>{
  const distance=(badge.anchor-scrollY)/innerHeight
  const p=enabled?smooth((.98-distance)/.29):1
  morph(group,0,i+1,p)
  badge.style.transform='scale('+(1+.32*Math.sin(Math.PI*p))+')'
 })
 if(!enabled)return
 const photoProgress=clamp((scrollY+innerHeight-layout[6])/(innerHeight+400))
 photo.style.transform='scale(1.08) translateY('+((photoProgress-.5)*6)+'%)'
 const mobile=innerWidth<=820
 const low=mobile?10:Math.min(35,innerWidth*.025)
 const height=innerHeight,focus=height*.5
 const start=layout[0],end=layout.at(-1)
 const y=scrollY
 const enter=smooth(y/Math.max(1,start*.87))
 const finish=smooth((y+height*.83-end+150)/245)
 const side=innerWidth-low
 const X=mix(mix(innerWidth*(mobile?.5:.735),side,enter),innerWidth*.5,finish)
 const Y=mix(mix(start-y,focus,enter),end-y,finish)
 const intro=smooth((enter-.91)/.09)
 const opacity=intro*(1-finish)
 thread.style.opacity=opacity
 if(!opacity)return
 let shape=0
 for(let i=1;i<=5;i++)shape+=smooth((y+focus-layout[i-1])/(layout[i]-layout[i-1]))
 const n=Math.min(4,Math.floor(shape))
 morph(strokes,n,n+1,shape-n)
 const size=mobile?.36:Math.min(1,low/25)
 point.setAttribute('transform','translate('+X+' '+Y+') scale('+size+')')
 mark.style.opacity=mobile?0:1
 $('.disc').style.fill=mobile?'#00aaa5':'white'
 const baseline=Y+75
 const path='M'+side+' 0V'+(baseline-36)+'l-4 7 4 4 0 5 9 6 -18 7 9 8V'+height
 trail.setAttribute('d',path)
 trail.style.opacity=enter*(1-finish)
 spark.setAttribute('cx',side);spark.setAttribute('cy',(y*.66)%height)
}
function request(){if(!raf)raf=requestAnimationFrame(update)}
addEventListener('scroll',request,{passive:true})
new ResizeObserver(measure).observe($('main'))
addEventListener('resize',measure)
addEventListener('hashchange',measure)
function motion(){
 document.body.classList.toggle('motionOff',$('.pause').getAttribute('aria-label')==='Play animation')
 measure()
}
$('.pause').addEventListener('click',motion)
reduced.addEventListener('change',motion)
motion()
})()
