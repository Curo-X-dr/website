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

// The tracker has one marker, the mascot.
const ns='http://www.w3.org/2000/svg'
const thread=document.createElementNS(ns,'svg')
thread.setAttribute('class','thread')
thread.setAttribute('aria-hidden','true')
const trail=document.createElementNS(ns,'path')
trail.setAttribute('class','trail')
thread.append(trail)
$('main').append(thread)
const photo=$('.photoWindow img')
const anchors=[$('.hero canvas'),...features,$('#tour'),$('#about'),$('#story'),$('#partners'),$('#faq'),$('#finish')]
// The guide and the section tracker use the same measured page positions.
const guide=$('#guide'),avatar=$('.guide-avatar'),note=$('#guide-note')
const tips=[
 ['Welcome to CURO','Pick a service below to try a demo.'],
 ['Appointments','Choose a day and time, then preview your booking.'],
 ['Health records','Open a sample prescription or lab report to see its details.'],
 ['Consultations','Switch between Video and Chat to compare the two views.'],
 ['Reminders','Try snoozing the sample reminder for ten minutes.'],
 ['App tour','Tap the phone screen to see the next step.'],
 ['Family care','See how CURO brings visits and records together for your family.'],
 ['Our story','Choose a step to follow the family’s story.'],
 ['For providers','Find out how your practice can partner with CURO.'],
 ['Questions','Open a question to read the answer.'],
 ['Thanks for exploring!','Use the links below to revisit a demo or contact CURO.']
]
let greeting=!location.hash || location.hash==='#home',leaving=false,section=0,settle,timeout
const visited=new Set([0])
function positionGuide(){
 const mobile=innerWidth<=820
 const height=innerHeight
 const distance=clamp(scrollY/Math.max(1,layout.at(-1)-height*.5))
 // Start above the ECG on the stacked mobile layout.
 const start=Math.min(height*.73,layout[0]-anchors[0].clientHeight*.28)
 const rest=mobile?start+(height*.8-start)*distance:height*(.39+.32*distance)
 const Y=note.hidden?rest:Math.max(rest,height-(mobile?96:116))
 guide.style.setProperty('--gy',Y+'px')
 return Y
}
function closeTip(){
 if(note.hidden)return
 clearTimeout(timeout)
 if(note.contains(document.activeElement))avatar.focus({preventScroll:true})
 note.hidden=true
 avatar.setAttribute('aria-expanded','false')
 guide.classList.remove('speaking')
 positionGuide()
 request()
}
function showTip(auto=false){
 if(guide.hidden||greeting||leaving||location.hash==='#privacy'||$('dialog').open)return
 visited.add(section)
 note.querySelector('strong').textContent=tips[section][0]
 note.querySelector('p').textContent=tips[section][1]
 note.hidden=false
 avatar.setAttribute('aria-expanded','true')
 guide.classList.add('speaking')
 positionGuide()
 request()
 if(auto)timeout=setTimeout(()=>{
  if(!note.matches(':hover,:focus-within'))closeTip()
 },4800)
}
function settled(){
 clearTimeout(settle)
 settle=setTimeout(()=>{
  guide.classList.remove('walking')
  if(!visited.has(section)&&motionOn())showTip(true)
 },370)
}
function enterSite(){
 if(!greeting)return
 greeting=false
 leaving=true
 guide.classList.replace('greeting','departing')
 request()
 $('.guide-hello').inert=true
 $('main').inert=$('footer').inert=false
 avatar.tabIndex=0
 setTimeout(()=>{
  leaving=false
  guide.classList.remove('departing')
  settled()
 },motionOn()?1000:0)
}
if(greeting){
 $('main').inert=$('footer').inert=true
 $('.guide-start').focus({preventScroll:true})
}else{
 guide.classList.remove('greeting')
 $('.guide-hello').inert=true
 avatar.tabIndex=0
}
guide.addEventListener('click',e=>{
 if(greeting)enterSite()
 else if(e.target.closest('.guide-avatar'))note.hidden?showTip():closeTip()
})
$('.guide-close').onclick=closeTip
$('.guide-hide').onclick=()=>{
 closeTip()
 guide.hidden=true
 request()
 $('.guide-restore').hidden=false
}
$('.guide-restore').onclick=()=>{
 guide.hidden=false
 request()
 $('.guide-restore').hidden=true
 avatar.focus({preventScroll:true})
 showTip()
}
document.addEventListener('keydown',e=>{
 if(greeting&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!['Control','Alt','Shift','Meta','CapsLock'].includes(e.key)){
  enterSite()
  return
 }
 if(e.key==='Escape')closeTip()
})
document.addEventListener('pointerdown',e=>{
 if(!guide.contains(e.target))closeTip()
})
// Browser scroll restoration and layout shifts must never dismiss the welcome.
addEventListener('wheel',e=>{if(e.deltaX||e.deltaY)enterSite()},{passive:true})
addEventListener('touchmove',enterSite,{passive:true})
addEventListener('hashchange',()=>{enterSite();closeTip()})
addEventListener('scroll',()=>{
 if(greeting)return
 if(guide.hidden)return
 if(!note.hidden)closeTip()
 if(motionOn())guide.classList.add('walking')
 settled()
},{passive:true})
let layout=[],thresholds=[],raf=0
// Draw the ECG vertically, with the tallest peaks pointing into the page.
function drawTracker(width,height,mobile,side,center){
 const gap=mobile?34:Math.max(35,Math.min(51,width*.03))
 const shoulder=gap+42
 const amplitude=mobile?15:Math.min(24,(width-side)*.55)
 const spacing=Math.max(196,Math.min(320,height*.34))
 const reach=Math.max(155,Math.round(spacing*.65))
 function beat(y){
  const x=n=>(side+n*amplitude).toFixed(1)
  return `V${y-47} Q${side} ${y-42} ${x(-.14)} ${y-39}
   Q${x(-.38)} ${y-34} ${x(-.12)} ${y-30}
   Q${side} ${y-28} ${side} ${y-24}
   V${y-13} L${x(.22)} ${y-8} L${x(-1)} ${y} L${x(.48)} ${y+7} L${side} ${y+13}
   V${y+21} C${side} ${y+30} ${x(-.38)} ${y+31} ${x(-.38)} ${y+39}
   S${side} ${y+49} ${side} ${y+57}`
 }
 let path=`M${side} ${-height-64}`
 const count=Math.max(0,Math.floor((height-reach)/spacing))
 for(let i=count;i>=0;i--)path+=beat(-reach-i*spacing)
 path+=`V${-shoulder} C${side} ${-gap-16} ${center} ${-gap-26} ${center} ${-gap}
  M${center} ${gap} C${center} ${gap+26} ${side} ${gap+16} ${side} ${shoulder}`
 for(let i=0;i<=count;i++)path+=beat(reach+i*spacing)
 trail.setAttribute('d',path+'V'+(height+64))
}
function measure(){
 layout=anchors.map(el=>{
  const box=el.getBoundingClientRect()
  return box.top+scrollY+box.height*.5
 })
 thresholds=layout.map((center,i)=>center-anchors[i].offsetHeight*.46)
 update()
}
function update(){
 raf=0
 if(location.hash==='#privacy')return
 const enabled=motionOn()
 const mobile=innerWidth<=820
 const height=innerHeight,focus=height*.5,y=scrollY
 const width=document.documentElement.clientWidth
 const side=width-(mobile?12:Math.min(52,width*.037))
 const next=thresholds.findLastIndex((top,i)=>i===0||y+focus>=top)
 if(section!==next){
  section=next
  closeTip()
  settled()
 }
 const center=Math.min(side,width-(mobile?40:42))
 guide.style.setProperty('--gx',center+'px')
 const Y=positionGuide()
 if(enabled){
  const photoProgress=clamp((y+height-layout[6])/(height+400))
  photo.style.transform='scale(1.08) translateY('+((photoProgress-.5)*6)+'%)'
 }
 thread.style.opacity=greeting||guide.hidden?0:1
 thread.style.top=Y+'px'
 const size=width+'x'+height
 if(thread.dataset.size!==size){
  drawTracker(width,height,mobile,side,center)
  thread.dataset.size=size
 }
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
