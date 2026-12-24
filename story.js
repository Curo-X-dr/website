;(()=>{
const chapters=[
 ['At home','A change of <em>plans.</em>','Dad wants to see a doctor, but the trip across town feels like too much today. His daughter Meera sits down with him to look at their options.','Meera and her father sit together by the window.'],
 ['Find care','A doctor they <em>choose.</em>','Meera opens CURO. Together they compare doctors and book a video appointment for the afternoon.','A doctor profile appears on Meera’s phone.'],
 ['The visit','A familiar <em>face.</em>','Dad joins the video call. He tells the doctor how he’s been feeling and opens his latest report in CURO so they can talk it through.','Dad speaks with a doctor on a video call.'],
 ['Medicines','One less <em>errand.</em>','Dad opens his new prescription in Health Records. Meera helps him set reminders for the times his doctor recommended.','A prescription and a medicine bottle appear together.'],
 ['Together','Time for <em>tea.</em>','The visit is over and the reminders are set. Dad pours two cups of tea. Now they can get back to their favourite debate — who makes the better brew?','Meera and Dad sit together with two steaming cups of tea.']
]
const stage=$('#stage'),play=$('#playback'),timeline=$('#timeline')
const person=(role,x,y,scale)=>{
 const dad=role==='dad',doc=role==='doctor',hair=dad?'#eaf4f4':'#102e43',shirt=dad?'#17677c':doc?'#faffff':'#fdac48'
 return `<g transform="translate(${x} ${y}) scale(${scale} ${scale})">
 <g class="breathe">
 ${dad?'':'<rect x="-65" y="-92" width="130" height="169" rx="60" fill="#102e43"/>'}
 <path d="M-99 157L-90 72Q-88 22 0 21T90 72L99 157Z" fill="${shirt}"/>
 <path d="M-21 3v37q21 33 42 0V3" fill="#bc684d"/>
 <g class="nod">
 <rect x="-53" y="-88" width="106" height="120" rx="49" fill="#ec9d70"/>
 <path fill="${hair}" d="M-54 -12Q-81 -108 0 -101Q67 -102 54 -15L43 -56Q15 -52 -9 -78Q-21 -55 -46 -49Z"/>
 <circle cx="-52" cy="-18" r="10" fill="#ec9d70"/><circle cx="52" cy="-18" r="10" fill="#ec9d70"/>
 <g fill="#142e40" class="blink"><circle cx="-19" cy="-28" r="3.8"/><circle cx="19" cy="-28" r="3.8"/></g>
 <path d="M-11 4Q0 14 11 4" stroke="#883d34" stroke-width="3" fill="none"/>
 ${dad?`<g fill="none" stroke="#163750" stroke-width="3"><circle cx="-22" cy="-28" r="16"/><circle cx="22" cy="-28" r="16"/><path d="M-6 -28H6M-38 -28H-53M38 -28H53"/></g><path d="M-26 2Q-21 -12 0 -7Q21 -12 26 2Q10 4 0 0T-26 2" fill="#f4f4f0"/>`:'<circle cy="-46" r="3" fill="#aa4634"/><circle cx="-54" cy="-4" r="6" fill="#ffd274"/><circle cx="54" cy="-4" r="6" fill="#ffd274"/>'}
 </g>
 <path d="M-62 154l4-59m120 59-4-59" fill="none" stroke="#092941" opacity=".2" stroke-width="4"/>
 ${doc?'<path d="M-26 32C-77 59 -45 119 -16 91T-5 49M30 32Q58 50 42 95" stroke="#145468" fill="none" stroke-width="6"/><circle cx="42" cy="96" r="13" fill="#00a59e"/>':''}
 </g></g>`
}
const cup=x=>`<g transform="translate(${x},0)"><path d="M15 308q33 0 0 19" fill="none" stroke="white" stroke-width="6"/><path d="M-22 302h44q0 37-22 37t-22-37" fill="white"/><path class="steam" d="M-6 293q-8-10 0-18t0-17M5 288q-8-10 0-18" stroke="white" stroke-width="4" fill="none"/></g>`
const family=person('dad',200,193,1)+person('daughter',403,207,.94)
const scenes=[
 family+'<g class="bob"><rect x="268" y="47" width="65" height="52" rx="22" fill="white"/><text x="300" y="84" text-anchor="middle" fill="#057b80" font-size="35">?</text></g>',
 `<g class="bob"><rect x="192" y="33" width="216" height="356" rx="34" fill="#092941"/><rect x="202" y="44" width="196" height="338" rx="26" fill="white"/><rect x="267" y="52" width="66" height="9" rx="5" fill="#092941"/><circle cx="300" cy="154" r="78" fill="#cef3ef"/>${person('doctor',300,141,.56)}<path d="M241 249H359M260 266H340" stroke="#aecacc" stroke-width="8"/><rect x="224" y="287" width="152" height="34" rx="17" fill="#008e91"/><text x="300" y="310" text-anchor="middle" fill="white" font-size="16">Video call</text></g>`,
 person('dad',190,194,1)+'<rect x="290" y="58" width="246" height="257" rx="23" fill="#14334b"/><rect x="300" y="68" width="226" height="219" rx="18" fill="#93d6db"/>'+person('doctor',412,162,.79)+'<circle cx="412" cy="295" r="6" fill="#63f9df"/>',
 `<g class="bob"><rect x="150" y="79" width="216" height="276" rx="17" fill="#28768a"/><rect x="161" y="91" width="194" height="250" rx="10" fill="white"/><rect x="208" y="65" width="100" height="43" rx="12" fill="#16485b"/><path d="M257 132v53m-27-26h54" stroke="#009b97" stroke-width="15"/><path d="M202 217H313M202 245H280M202 273H302" stroke="#a5c7cd" stroke-width="9"/></g><rect x="342" y="200" width="118" height="141" rx="26" fill="#079695"/><rect x="354" y="173" width="94" height="38" rx="7" fill="white"/><path d="M342 266H460" stroke="#ffe2a8" stroke-width="56"/><path d="M401 251v30m-15-15h30" stroke="#e58937" stroke-width="9"/>`,
 family+cup(218)+cup(387)
]
stage.innerHTML=`<svg role="img" viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="room" x2=".9" y2="1"><stop stop-color="#def9ee"/><stop offset="1" stop-color="#93d1ce"/></linearGradient>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#aee1ef"/><stop offset="1" stop-color="#fff3d1"/></linearGradient>
<linearGradient id="table" x2="0" y2="1"><stop stop-color="#f3c28c"/><stop offset="1" stop-color="#c57b58"/></linearGradient>
</defs>
<rect width="600" height="420" fill="url(#room)"/><g class="scenery">
<rect x="75" y="24" width="450" height="259" rx="100" fill="url(#sky)" stroke="#fff" stroke-width="9"/>
<circle class="sun" cx="428" cy="99" r="44" fill="#ffd073"/>
<g class="clouds" fill="#fff" opacity=".71"><ellipse cx="164" cy="101" rx="56" ry="10"/><ellipse cx="169" cy="88" rx="28" ry="21"/><ellipse cx="217" cy="105" rx="29" ry="6"/></g>
<path d="M77 202Q160 90 285 197Q430 94 523 180V279H77" fill="#a6e2d6"/>
<path d="M300 24V270M75 154H525" stroke="white" stroke-width="10"/>
<path d="M57 8Q160 93 55 224L42 291H0V8ZM548 8Q462 149 557 190L576 274H600V8" fill="#61bdb5" opacity=".42"/></g>
<rect x="48" y="217" width="504" height="161" rx="47" fill="#68bab6"/>
<g id="frame"></g>
<path d="M0 337H600V420H0" fill="#f8d19d"/><path d="M0 355H600V420H0" fill="url(#table)"/>
<path d="M46 383H193M396 372H572M286 401H435" stroke="#d99862" stroke-width="3"/>
<g class="plants" fill="#166b6b">
<path d="M0 420V310Q57 328 63 419M600 420V278Q557 305 549 420"/>
<path d="M44 420Q10 354 115 338Q102 390 44 420M578 420Q591 359 489 365Q515 414 578 420" fill="#338c80"/>
<path d="M0 418V366Q54 356 77 422M600 420V353Q540 366 535 420" fill="#125261"/></g>
</svg>`
timeline.innerHTML=chapters.map(([label],i)=>`<button data-chapter="${i}"><span>0${i+1}</span> ${label}<i></i></button>`).join('')
let index=-1,progress=0,running=false,inView=false,last=0,raf
const duration=8500
function render(value){
 progress=Math.max(0,Math.min(5,value))
 const i=Math.min(4,Math.floor(progress))
 if(i!==index){
 index=i
 const [,title,text,alt]=chapters[i]
 $('#caption').innerHTML=`<div class="tag">Chapter 0${i+1} / 05</div><h3>${title}</h3><p>${text}</p>`
 $('#stage svg').setAttribute('aria-label',alt)
 const frame=$('#frame')
 const old=frame.lastElementChild
 frame.querySelectorAll('.dissolve').forEach(el=>el.remove())
 if(old){
  old.setAttribute('class','dissolve')
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)old.remove()
  else setTimeout(()=>old.remove(),650)
 }
 frame.insertAdjacentHTML('beforeend','<g class="enter">'+scenes[i]+'</g>')
 $('.scenery').classList.toggle('end',i===4)
 $('#previous').disabled=i===0
 $('#next').disabled=i===4
 }
 Array.from(timeline.children).forEach((b,j)=>{
 b.style.setProperty('--part',Math.max(0,Math.min(1,progress-j)))
 b.setAttribute('aria-current',j===index?'step':'false')
 })
}
function tick(now){
 if(last)render(progress+Math.min(now-last,100)/duration)
 last=now
 if(progress>=5)return setPlaying(false)
 raf=requestAnimationFrame(tick)
}
function setPlaying(on){
 running=on
 cancelAnimationFrame(raf)
 last=0
 const active=running&&inView&&!document.hidden
 stage.classList.toggle('active',active)
 play.textContent=running?'Ⅱ  Pause':progress===5?'↻  Replay':progress?'▶  Resume':'▶  Play story'
 if(active)raf=requestAnimationFrame(tick)
}
function jump(v){render(v);setPlaying(running&&progress<5)}
window.startStory=()=>{render(0);setPlaying(true)}
play.onclick=()=>{if(progress===5)render(0);setPlaying(!running)}
$('#previous').onclick=()=>jump(index-1)
$('#next').onclick=()=>jump(index+1)
timeline.onclick=e=>{const b=e.target.closest('button');if(b)jump(+b.dataset.chapter)}
$('#story').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(Math.min(4,index+(e.key==='ArrowRight'?1:-1)))}
}
let drag
stage.onpointerdown=e=>{
 stage.setPointerCapture(e.pointerId)
 drag={x:e.clientX,i:index}
}
stage.onpointermove=e=>{
 if(drag)$('#frame').style.translate=Math.max(-38,Math.min(38,(e.clientX-drag.x)*.28))+'px'
}
stage.onpointerup=e=>{
 if(!drag)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)>32)jump(Math.max(0,Math.min(4,drag.i-Math.sign(dx))))
 else play.click()
}
stage.onlostpointercapture=()=>{drag=null;$('#frame').style.translate=''}
new IntersectionObserver(([entry])=>{
 inView=entry.isIntersecting
 setPlaying(running)
},{threshold:.28}).observe(stage)
document.addEventListener('visibilitychange',()=>setPlaying(running))
render(0);setPlaying(false)
})()
