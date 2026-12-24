;(()=>{
const canvas=$('canvas'),ctx=canvas.getContext('2d'),pause=$('.pause')
let mouseX=-2000,mouseY=-2000,w,h,r,cx,cy,px=0,py=0,x=0,y=0,t=0,last=0,visible=true,frame
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const {sin,cos,PI}=Math
// One shared animation clock for the sculpture and both simulated ECG traces.
const rhythm=$('#rhythm')
let traceVisible=false
const beatsPerSecond=66/60
const bump=(x,width)=>Math.exp(-((x/width)**2))
function wave(phase){
 const u=phase-Math.round(phase)
 return -10*bump(u+.21,.044)+14*bump(u+.051,.022)
       -63*bump(u,.025)+29*bump(u-.055,.027)-16*bump(u-.265,.074)
}
function drawTrace(){
 const points=[]
 for(let i=0;i<=1100;i+=2){
  const gain=Math.min(1,i/110,(1100-i)/110)
  points.push(i+','+(56+gain*.8*wave(t*beatsPerSecond+(i-550)/320)).toFixed(2))
 }
 rhythm.setAttribute('d','M'+points.join(' L'))
}
let seed=87
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const dust=Array.from({length:1350},()=>[rand()*PI*2,rand(),rand(),rand()])
// Each particle follows a stable target on the calendar during the first scroll.
const calendar=document.createElementNS('http://www.w3.org/2000/svg','path')
calendar.setAttribute('d','M-101 -84H101Q122 -84 122 -63V90Q122 111 101 111H-101Q-122 111 -122 90V-63Q-122 -84 -101 -84ZM-122 -31H122M-63 -108V-62M63 -108V-62M-46 35L-11 67L51 6')
const perimeter=calendar.getTotalLength()
const targets=dust.map((_,i)=>calendar.getPointAtLength(perimeter*i/dust.length))
let centerY=0
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(devicePixelRatio,2)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
 const mobile=w<=820
 cx=w*(mobile?.5:.735);cy=h*(mobile?.49:.455)
 r=Math.min(w*(mobile?.393:.185),h*.448,322)
 centerY=scrollY+canvas.getBoundingClientRect().top+cy
 draw()
}
function draw(){
 if(!w||!h)return
 ctx.clearRect(0,0,w,h)
 ctx.save()
 ctx.translate(cx,cy)
 const scale=r/250
 ctx.scale(scale,scale)
 // The ripple field extends past the edges of the sculpture.
 for(let j=0;j<40;j++){
 const u=j/40
 ctx.beginPath()
 for(let a=-cx/scale-15;a<(w-cx)/scale+20;a+=12){
 const b=110+sin(a*.008+t*.33+u*2)*56+sin(a*.004-u*3)*80+u*64+y*15
 if(a< -cx/scale)ctx.moveTo(a,b);else ctx.lineTo(a,b)
 }
 ctx.strokeStyle='rgba(26,159,160,'+(.038+.033*cos(6*u))+')';ctx.lineWidth=.78;ctx.stroke()
 }
 ctx.translate(x*17,y*14+6*sin(t*.8))
 const scroll=paused?0:Math.max(0,Math.min(1,(scrollY/Math.max(1,centerY)-.24)/.64))
 const morph=scroll*scroll*(3-2*scroll)
 const phase=t*beatsPerSecond
 const u=phase-Math.round(phase)
 const beat=bump(u-.065,.082)+.38*bump(u-.265,.096)
 const pulse=1+.011*bump(u+.065,.1)-.041*beat
 ctx.scale(pulse,pulse)
 // Rotate a bundle of curved strands in 3D, then project onto the hero plane.
 const yaw=.13*sin(t*.6)+.39*x, pitch=.08*cos(t*.42)-.28*y
 const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch)
 function project(X,Y,Z){
  const z=Z*ca-X*sa
  const k=1120/(1120-z*cb-Y*sb)
  return [(X*ca+Z*sa)*k,(Y*cb-z*sb)*k]
 }
 const light=ctx.createRadialGradient(15+x*80,-25+y*80,12,0,0,260)
 light.addColorStop(0,'rgba(255,255,255,.36)')
 light.addColorStop(.58,'rgba(26,159,160,'+(.05+.055*beat)+')')
 light.addColorStop(1,'rgba(0,165,207,0)')
 ctx.fillStyle=light;ctx.fillRect(-270,-270,540,540)
 const grad=ctx.createLinearGradient(-238,125,217,-130)
 grad.addColorStop(0,'#0060A9');grad.addColorStop(.34,'#0060A9');grad.addColorStop(.67,'#1A9FA0');grad.addColorStop(1,'#1A9FA0')
 function path(u){
 const v=2*PI*u,s=sin(v),c=cos(v),q=sin(v+t*.55),z=cos(v+t*.55)
 const m=24*s+12*q,n=30*c+15*z
 ctx.beginPath()
 const depth=53*c+14*q
 const top=project(0,-108+m,depth*.48)
 ctx.moveTo(...top)
 ctx.bezierCurveTo(...project(-113+n,-296+m,depth),...project(-314+50*c,-144+45*q,-55*s),...project(-192+39*s,34+45*c,60*q))
 ctx.bezierCurveTo(...project(-142+55*q,107+37*s,depth),...project(-35+n,160+35*z,-30*z),...project(0,218+m*.45,depth*.4))
 ctx.bezierCurveTo(...project(47+n,147+32*z,depth),...project(147+70*q,104+40*c,60*s),...project(197+41*s,20+38*c,-61*q))
 ctx.bezierCurveTo(...project(319+35*c,-170+45*q,-depth),...project(105+n,-285+m,55*z),...top)
 }
 ctx.strokeStyle=grad
 for(let i=0;i<155;i++){
 const u=i/155
 path(u)
 ctx.globalAlpha=(1-morph)*(.2+.16*cos(u*PI*6+t))
 ctx.lineWidth=1.05+sin(u*PI*8+t)*.44
 ctx.stroke()
 }
 // A soft highlight travels out along both lobes as the heart releases.
 const release=(phase+.02)%1
 if(release<.74){
  ctx.save()
  ctx.globalCompositeOperation='screen'
  ctx.strokeStyle='#95fff2'
  ctx.lineWidth=1.6
  ctx.globalAlpha=(1-morph)*.46*sin(PI*release/.74)**2
  ctx.setLineDash([90,2400])
  for(let i=0;i<12;i++){
   path(i/12)
   const distance=release*890+3*i
   ctx.lineDashOffset=-distance
   ctx.stroke()
   ctx.lineDashOffset=-(1390-distance)
   ctx.stroke()
  }
  ctx.restore()
 }
 ctx.globalAlpha=1
 ctx.fillStyle=grad
 for(let i=0;i<dust.length;i++){
 const [a,b,c,d]=dust[i]
 const angle=a+t*.022
 const f=1+(b-.43)*(.32+c*c*.85)
 let X=227*sin(angle)**3*f,Y=(-181*cos(angle)+71*cos(2*angle)+29*cos(3*angle)+14*cos(4*angle)-20)*f
 ;[X,Y]=project(X,Y,(c-.5)*160)
 const dx=X-(mouseX-cx)/scale,dy=Y-(mouseY-cy)/scale
 const force=Math.max(0,1-(dx*dx+dy*dy)/9000)
 X+=dx*force*force;Y+=dy*force*force
 const target=targets[i]
 const travel=Math.min(1,morph*(1.25-.25*c))
 X+=(target.x-X)*travel
 Y+=(target.y-Y)*travel
 ctx.globalAlpha=.2+.6*d
 ctx.beginPath();ctx.arc(X+sin(t+a)*6,Y+sin(t+c*9)*7,.45+1.5*d**6,0,2*PI);ctx.fill()
 }
 if(morph>0){
  ctx.globalAlpha=morph*morph
  ctx.strokeStyle=grad
  ctx.lineWidth=4
  ctx.lineCap='round'
  ctx.stroke(new Path2D(calendar.getAttribute('d')))
 }
 ctx.globalAlpha=1-morph
 // Scroll the waveform itself. Taper it where it meets the two terminals.
 ctx.transform(ca,0,0,cb,0,0)
 const ink=ctx.createLinearGradient(-130,0,130,0)
 ink.addColorStop(0,'#0060A9');ink.addColorStop(.56,'#0060A9');ink.addColorStop(1,'#1A9FA0')
 ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.lineCap='round'
 ctx.beginPath()
 for(let i=-130;i<=130;i++){
  const gain=Math.min(1,(130-Math.abs(i))/42)
  ctx.lineTo(i,gain*wave(phase+i/190))
 }
 ctx.shadowColor='#1A9FA0';ctx.shadowBlur=2+beat*13;ctx.stroke()
 for(const pos of [-130,130]){
  ctx.beginPath();ctx.arc(pos,0,4.5+beat*2,0,2*PI);ctx.fill()
 }
 ctx.restore()
}
function animate(now){
 frame=0
 if((!visible&&!traceVisible)||paused)return
 if(now-last>=15){
 if(last)t+=(now-last)/1000
 last=now
 x+=(px-x)*.08;y+=(py-y)*.08
 if(visible)draw()
 if(traceVisible)drawTrace()
 }
 frame=requestAnimationFrame(animate)
}
function update(){
 document.body.classList.toggle('motionOff',paused)
 pause.textContent=paused?'▶':'Ⅱ'
 pause.setAttribute('aria-label',(paused?'Play':'Pause')+' animation')
 if(paused||document.hidden||(!visible&&!traceVisible)){
  cancelAnimationFrame(frame);frame=0;last=0
 }else if(!frame)frame=requestAnimationFrame(animate)
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{paused=e.matches;update();updateTrace()})
pause.onclick=()=>{paused=!paused;update()}
window.addEventListener('pointermove',e=>{mouseX=e.clientX;mouseY=e.clientY-canvas.getBoundingClientRect().top;px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([entry])=>{traceVisible=entry.isIntersecting;update()}).observe(rhythm.ownerSVGElement)
document.addEventListener('visibilitychange',update)
resize();drawTrace();update()
})()
