;(()=>{
const dates=$('#dates'),times=$('#times')
const slots=[['9:00 AM','11:30 AM','3:00 PM'],['9:30 AM','1:00 PM','4:30 PM'],['10:00 AM','2:15 PM','5:30 PM'],['8:30 AM','1:15 PM','6:00 PM']]
const days=slots.map((_,i)=>{const d=new Date();d.setDate(d.getDate()+1+i);return d})
let date=0,time=0
function options(el,labels,select){
 el.innerHTML=labels.map((label,i)=>'<button aria-pressed="'+(!i)+'">'+label+'</button>').join('')
 Array.from(el.children).forEach((btn,i)=>btn.onclick=()=>{
 Array.from(el.children).forEach(b=>b.setAttribute('aria-pressed',b===btn))
 select(i)
 })
}
function chooseDay(i){
 date=i;time=0
 $('#dateLabel').textContent=days[i].toLocaleDateString('en-GB',{day:'numeric',month:'short'})
 options(times,slots[i],n=>time=n)
}
options(dates,days.map(day=>day.toLocaleDateString('en-GB',{weekday:'short'})+'<strong>'+day.getDate()+'</strong>'),chooseDay)
chooseDay(0)
function bookingPreview(open){
 const result=$('.result')
 for(const child of result.parentElement.children)if(child!==result)child.inert=open
 result.hidden=!open
 $(open?'#change':'#confirm').focus({preventScroll:true})
}
$('#confirm').onclick=()=>{
 $('#booking').textContent='Dr Arjun Nair · '+$('#dateLabel').textContent+' at '+slots[date][time]+'. This is a demo. No appointment was made.'
 bookingPreview(true)
}
$('#change').onclick=()=>bookingPreview(false)
const files=[['Prescription','14 May','Dr Arjun Nair','Follow-up consultation'],['Lab report','09 May','Laboratory','Report ready for review'],['Visit notes','02 May','General medicine','Initial appointment']]
options($('.files'),files.map(([name,date])=>icon(1)+name+'<small>'+date+'</small>'),i=>{
 $('#filePreview').innerHTML='<div><small>'+files[i][0]+' · '+files[i][1]+'</small><strong>'+files[i][2]+'</strong>'+files[i][3]+'</div>'
})
$('.files button').click()
options($('#modes'),['Video','Chat'],i=>{
 $('.portrait').hidden=!!i;$('#chat').hidden=!i
})
const actions=$('#alarmActions')
actions.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const reset=actions.children.length===1
 const taken=!reset&&b===actions.lastElementChild
 $('#hour').textContent=taken?'✓':reset?'08:00':'08:10'
 $('#period').textContent=taken?'Logged':'AM'
 $('#alarm').textContent=reset?'Time for your medication':taken?'Marked as taken in the demo':'Demo reminder moved to 8:10 AM'
 actions.innerHTML=reset?'<button>Snooze 10 min</button><button>Mark as taken</button>':'<button>Reset demo</button>'
 actions.firstElementChild.focus({preventScroll:true})
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('seen',entry.isIntersecting)
},{threshold:.15})
document.querySelectorAll('.feature').forEach(el=>{
 observer.observe(el)
 const room=el.querySelector('.showroom')
 room.onpointermove=e=>{
 if(e.pointerType!=='mouse')return
 const rect=room.getBoundingClientRect()
 room.style.setProperty('--tilt',((e.clientX-rect.left)/rect.width-.5)*9+'deg')
 }
 room.onpointerleave=()=>room.style.setProperty('--tilt','0deg')
})
})()
