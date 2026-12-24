;(()=>{
const canvas=$('canvas'),ctx=canvas.getContext('2d'),pause=$('.pause')
let mouseX=-2000,mouseY=-2000,w,h,r,cx,cy,px=0,py=0,x=0,y=0,t=0,last=0,visible=true,frame
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const {sin,cos,PI}=Math
// One shared animation clock for the sculpture and both simulated ECG traces.
const rhythm=$('#rhythm')
let traceVisible=false
const beatsPerSecond=72/60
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
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const ratio=Math.min(devicePixelRatio,2)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
 const mobile=w<=820
 cx=w*(mobile?.5:.735);cy=h*(mobile?.49:.455)
 r=Math.min(w*(mobile?.393:.185),h*.448,322)
 draw()
}
function draw(){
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
 ctx.strokeStyle='rgba(4,167,183,'+(.038+.033*cos(6*u))+')';ctx.lineWidth=.78;ctx.stroke()
 }
 ctx.translate(x*17,y*14+6*sin(t*.8))
 const phase=t*beatsPerSecond
 const u=phase-Math.round(phase)
 const beat=bump(u-.055,.069)+.46*bump(u-.255,.085)
 const pulse=1+.013*bump(u+.055,.09)-.048*beat
 ctx.scale(pulse,pulse)
 const grad=ctx.createLinearGradient(-238,125,217,-130)
 grad.addColorStop(0,'#1445b2');grad.addColorStop(.34,'#008ad0');grad.addColorStop(.67,'#00b6b3');grad.addColorStop(1,'#04d5a9')
 function path(u){
 const v=2*PI*u,s=sin(v),c=cos(v),q=sin(v+t*.55),z=cos(v+t*.55)
 const m=24*s+12*q,n=30*c+15*z
 ctx.beginPath()
 ctx.moveTo(0,-108+m)
 ctx.bezierCurveTo(-113+n,-296+m,-314+50*c,-144+45*q,-192+39*s,34+45*c)
 ctx.bezierCurveTo(-142+55*q,107+37*s,-35+n,160+35*z,0,218+m*.45)
 ctx.bezierCurveTo(47+n,147+32*z,147+70*q,104+40*c,197+41*s,20+38*c)
 ctx.bezierCurveTo(319+35*c,-170+45*q,105+n,-285+m,0,-108+m)
 }
 ctx.strokeStyle=grad
 for(let i=0;i<155;i++){
 const u=i/155
 path(u)
 ctx.globalAlpha=.2+.16*cos(u*PI*6+t)
 ctx.lineWidth=1.05+sin(u*PI*8+t)*.44
 ctx.stroke()
 }
 ctx.globalAlpha=1
 ctx.fillStyle=grad
 for(const [a,b,c,d] of dust){
 const angle=a+t*.022
 const f=1+(b-.43)*(.32+c*c*.85)
 let X=227*sin(angle)**3*f,Y=(-181*cos(angle)+71*cos(2*angle)+29*cos(3*angle)+14*cos(4*angle)-20)*f
 const dx=X-(mouseX-cx)/scale,dy=Y-(mouseY-cy)/scale
 const force=Math.max(0,1-(dx*dx+dy*dy)/9000)
 X+=dx*force*force;Y+=dy*force*force
 ctx.globalAlpha=.2+.6*d
 ctx.beginPath();ctx.arc(X+sin(t+a)*6,Y+sin(t+c*9)*7,.45+1.5*d**6,0,2*PI);ctx.fill()
 }
 ctx.globalAlpha=1
 // Scroll the waveform itself. Taper it where it meets the two terminals.
 const ink=ctx.createLinearGradient(-130,0,130,0)
 ink.addColorStop(0,'#1386ce');ink.addColorStop(.56,'#008f9f');ink.addColorStop(1,'#00bda6')
 ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.lineCap='round'
 ctx.beginPath()
 for(let i=-130;i<=130;i++){
  const gain=Math.min(1,(130-Math.abs(i))/42)
  ctx.lineTo(i,gain*wave(phase+i/190))
 }
 ctx.shadowColor='#00bfb9';ctx.shadowBlur=2+beat*13;ctx.stroke()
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
 pause.textContent=paused?'▶':'Ⅱ'
 pause.setAttribute('aria-label',(paused?'Play':'Pause')+' animation')
 if(paused||document.hidden||(!visible&&!traceVisible)){
  cancelAnimationFrame(frame);frame=0;last=0
 }else if(!frame)frame=requestAnimationFrame(animate)
}
pause.onclick=()=>{paused=!paused;update()}
window.addEventListener('pointermove',e=>{mouseX=e.clientX;mouseY=e.clientY-canvas.getBoundingClientRect().top;px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([entry])=>{traceVisible=entry.isIntersecting;update()}).observe(rhythm.ownerSVGElement)
document.addEventListener('visibilitychange',update)
resize();drawTrace();update()
})()
