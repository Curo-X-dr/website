const $=s=>document.querySelector(s)
const icons=[
'<path d="M10 6H6v11a10 10 0 0020 0V6h-4M16 27v4a11 11 0 0022 0v-8"/><path class="gold" d="M10 4v5m12-5v5"/><circle cx="38" cy="18" r="5"/><circle class="gold" cx="38" cy="18" r="1"/>',
'<rect x="4" y="11" width="28" height="26" rx="6"/><path d="M32 20l11-6v20l-11-6"/><path class="gold" d="M18 19v10m-5-5h10"/>',
'<path d="M3 22L24 4l21 18m-36-5v22q0 3 3 3h24q3 0 3-3V17"/><path class="gold" d="M24 21v12m-6-6h12"/>',
'<rect x="14" y="3" width="20" height="42" rx="10" transform="rotate(45 24 24)"/><path d="M17 17l14 14"/><path class="gold" d="M26 14l4-4q3-3 6-1"/>'
]
const icon=i=>'<svg viewBox="0 0 48 48" class="icon" aria-hidden="true">'+icons[i]+'</svg>'
icons[0]='<rect x="5" y="9" width="38" height="34" rx="7"/><path d="M5 19h38M15 5v9M33 5v9"/><path class="gold" d="M16 30l6 6 11-12"/>'
icons[2]=icons[1]
icons[1]='<path d="M8 5h21l11 11v27H8zM29 5v12h11M15 36h18"/><path class="gold" d="M23 18v12m-6-6h12"/>'
const services=[['Appointments','appointments'],['Health records','records'],['Consult online','consult'],['Reminders','reminders']]
const arrow='<svg class="up"><use href="#arrow"/></svg>'
// Reserve the illustrated shortcuts for the service navigation.
const serviceArt=[
 '<path fill="var(--teal-wash)" d="M6 18H50V44Q50 50 44 50H12Q6 50 6 44Z"/><rect x="6" y="10" width="44" height="40" rx="7"/><path d="M6 21H50M17 5V15M39 5V15"/><path class="accent" d="M19 35L25 41L38 28"/>',
 '<path fill="var(--teal-wash)" d="M15 10H10Q5 10 5 15V45Q5 51 11 51H36Q40 51 40 46"/><path fill="white" d="M20 5H37L49 17V40Q49 45 44 45H20Q15 45 15 40V10Q15 5 20 5Z"/><path d="M36 5V18H49"/><path class="accent" d="M31 22V36M24 29H38"/>',
 '<rect x="3" y="11" width="36" height="34" rx="8" fill="var(--teal-wash)"/><path d="M39 23L50 16Q53 14 53 18V38Q53 42 50 40L39 33Z"/><path class="accent" d="M21 21V35M14 28H28"/>',
 '<path fill="var(--teal-wash)" d="M19 21L33 7A12 12 0 0 1 50 24L36 38Z"/><path d="M19 21L7 33A12 12 0 0 0 24 50L36 38"/><path class="accent" d="M32 18L37 13Q40 10 43 13"/>'
]
$('.dock').innerHTML=services.map(([name],i)=>
 '<button class="service" data-service="'+i+'"><svg viewBox="0 0 56 56" class="icon" aria-hidden="true">'+serviceArt[i]+'</svg><span>'+name+'</span></button>'
).join('')
const dialog=$('dialog'),panel=$('#panel')
function show(title,html,top='CURO'){
 panel.innerHTML='<div class="tag">'+top+'</div><h2 id="heading">'+title+'</h2>'+html
 if(!dialog.open)dialog.showModal()
 $('.close').focus({preventScroll:true})
}
function choices(){
 show('How can we help?',services.map(([name],i)=>'<button class="row" data-detail="'+i+'">'+name+arrow+'</button>').join('')+'<button class="row" data-play>How it works <span>▶</span></button>','Get started')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 $('.menu').setAttribute('aria-expanded',String(b===$('.menu')&&$('.menu').getAttribute('aria-expanded')==='false'))
 if(e.target===dialog||b===$('.close'))dialog.close()
 if(!b)return
 const d=b.dataset
 if('start'in d)choices()
 if('detail'in d||'service'in d){
 if(dialog.open)dialog.close()
 location.hash=services[d.detail??d.service][1]
 document.getElementById(location.hash.slice(1)).scrollIntoView()
 }
 if('play'in d){
 if(dialog.open)dialog.close()
 location.hash='story'
 $('#story').scrollIntoView()
 startStory()
 }
 if(b.id==='join')show('Partner with CURO','<details open><summary>Doctors</summary><p>Verify your mobile number in the CURO Doctor app. Add your practice details, registration, qualifications and availability, then submit your profile for review.</p></details><details><summary>Clinics and pharmacies</summary><p>Prepare your service list, location, hours and registration details. Online applications for clinics and pharmacies aren’t available here yet.</p></details>','For providers')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('.menu').setAttribute('aria-expanded','false')})
const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
 entry.target.classList.add('revealed')
 reveal.unobserve(entry.target)
 }
})
document.querySelectorAll('.block>*,.service').forEach(el=>{
 if(el.getBoundingClientRect().top>innerHeight)reveal.observe(el)
})
const about=$('#about'),trace=$('.trace use')
function updateTrace(){
 const position=about.getBoundingClientRect()
 const progress=(innerHeight-position.top-position.height*.32)/(innerHeight*.55)
 trace.style.strokeDashoffset=matchMedia('(prefers-reduced-motion:reduce)').matches||$('.pause').getAttribute('aria-label')==='Play animation'?0:1-Math.min(1,Math.max(0,progress))
}
addEventListener('scroll',updateTrace,{passive:true})
addEventListener('resize',updateTrace)
$('.pause').addEventListener('click',updateTrace)
updateTrace()
let originLink
document.querySelectorAll('a[href="#privacy"]').forEach(link=>link.addEventListener('click',()=>originLink=link))
$('#return').onclick=e=>{
 if(originLink){e.preventDefault();history.back()}
}
addEventListener('hashchange',()=>{
 if(location.hash==='#privacy')$('#privacy').focus()
 else if(originLink){originLink.focus({preventScroll:true});originLink=null}
})