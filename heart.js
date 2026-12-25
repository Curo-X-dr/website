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
// CURO app icon outline, centered on the 180px artwork and scaled for the hero.
const outline=document.createElementNS('http://www.w3.org/2000/svg','path')
outline.setAttribute('d','M-164 192C-220 106 -270 -90 -188 -174C-112 -252 42 -218 44 -64C146 -134 270 -36 216 66C162 168 0 236 -164 192Z')
const heart=new Path2D(outline.getAttribute('d'))
const length=outline.getTotalLength()
const halo=dust.map(([angle])=>outline.getPointAtLength(length*angle/(2*PI)))
// Locate the two contacts in the outline's local coordinates, before canvas scaling.
const baseline=22
function contact(side){
 let inner=0,outer=260
 for(let i=0;i<12;i++){
  const mid=(inner+outer)/2
  if(ctx.isPointInPath(heart,side*mid,baseline))inner=mid
  else outer=mid
 }
 return side*outer
}
const leftEdge=contact(-1),rightEdge=contact(1)
function lead(start,end,progress,incoming){
 const color=incoming?'#0060A9':'#1A9FA0'
 const point=f=>[start+(end-start)*f,baseline+.56*wave((f-.5)*.91)]
 const ink=ctx.createLinearGradient(start,0,end,0)
 ink.addColorStop(incoming?0:1,'transparent')
 ink.addColorStop(incoming?.33:.67,color)
 ink.addColorStop(incoming?1:0,color)
 ctx.save()
 ctx.lineCap=ctx.lineJoin='round'
 ctx.lineWidth=4
 ctx.strokeStyle=ink
 ctx.globalAlpha=.65
 ctx.beginPath()
 for(let i=0;i<=120;i++)ctx.lineTo(...point(i/120))
 ctx.stroke()
 if(progress>=0&&progress<=1){
  const fade=Math.min(1,(incoming?progress:1-progress)*5)
  ctx.globalAlpha=fade
  ctx.strokeStyle=ctx.fillStyle=color
  ctx.beginPath()
  for(let i=24;i>=0;i--)ctx.lineTo(...point(Math.max(0,progress-i/120)))
  ctx.stroke()
  ctx.shadowColor=color
  ctx.shadowBlur=10
  ctx.beginPath()
  ctx.arc(...point(progress),7,0,2*PI)
  ctx.fill()
 }
 ctx.restore()
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(devicePixelRatio,2)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
 const mobile=w<=820
 cx=w*(mobile?.5:.735);cy=h*(mobile?.49:.455)
 r=Math.min(w*(mobile?.337:.185),h*.448,322)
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
 const phase=t*beatsPerSecond
 // The incoming point reaches the rim at phase zero. The outgoing point
 // starts on the opposite rim as the heart rebounds.
 const cycle=phase%1
 const beat=cycle<.4?Math.sin(PI*cycle/.4)**2:0
 const pump=cycle<.24?Math.sin(PI*cycle/.24)**2:0
 const pulse=1+.095*pump-.028*beat
 ctx.save()
 ctx.translate(x*7,y*6)
 ctx.rotate(.055*x+.014*sin(t*.8))
 const size=.81*pulse
 const span=w<=820?333:322
 lead(-span,leftEdge*size,(cycle-.56)/.44,true)
 lead(rightEdge*size,span,(cycle-.14)/.42,false)
 ctx.scale(size,size)
 const gold=ctx.createLinearGradient(-55,-210,60,203)
 gold.addColorStop(0,'#ffe48a')
 gold.addColorStop(.24,'#ffc333')
 gold.addColorStop(.65,'#F9A825')
 gold.addColorStop(1,'#e68900')
 ctx.fillStyle=gold
 ctx.shadowColor='rgba(219,133,0,.32)'
 ctx.shadowBlur=22+pump*26
 ctx.shadowOffsetY=12
 ctx.fill(heart)
 ctx.shadowColor='transparent'
 ctx.shadowOffsetY=0
 ctx.save()
 ctx.clip(heart)
 const rim=ctx.createLinearGradient(0,-196,0,191)
 rim.addColorStop(0,'#fff3ba')
 rim.addColorStop(.55,'rgba(255,221,92,.3)')
 rim.addColorStop(1,'#cf7300')
 ctx.strokeStyle=rim
 ctx.lineWidth=13
 ctx.stroke(heart)
 ctx.restore()
 // Specular highlights on the two rounded lobes.
 ctx.lineCap='round'
 ctx.lineWidth=6
 ctx.strokeStyle='rgba(255,255,240,.78)'
 ctx.beginPath()
 ctx.moveTo(-194,-142)
 ctx.bezierCurveTo(-166,-196,-92,-205,-52,-174)
 ctx.moveTo(82,-55)
 ctx.bezierCurveTo(126,-69,174,-48,191,-13)
 ctx.stroke()
 ctx.restore()
 const particles=ctx.createLinearGradient(-238,125,217,-130)
 particles.addColorStop(0,'#ed9700')
 particles.addColorStop(1,'#ffb600')
 ctx.fillStyle=particles
 for(let i=0;i<dust.length;i++){
 const [a,b,c,d]=dust[i]
 const f=size*(1.04+b*b*(.18+c*.44)+.035*sin(t+a))
 let X=halo[i].x*f,Y=halo[i].y*f
 const dx=X-(mouseX-cx)/scale,dy=Y-(mouseY-cy)/scale
 const force=Math.max(0,1-(dx*dx+dy*dy)/9000)
 X+=dx*force*force;Y+=dy*force*force
 ctx.globalAlpha=(.2+.6*d)*.55
 ctx.beginPath();ctx.arc(X+sin(t+a)*6,Y+sin(t+c*9)*7,.45+1.5*d**6,0,2*PI);ctx.fill()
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
