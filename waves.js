// Sample points from the art once per size. Keep descriptions readable without JS.
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const works = [...document.querySelectorAll('.work')]
const visible = new Set()
let timer = 0
function schedule(){
  clearTimeout(timer)
  if (document.hidden || reduced.matches || !visible.size) return
  const group = [...visible]
  const el = group[schedule.index++ % group.length]
  el.shimmer()
  timer = setTimeout(schedule, 2100)
}
schedule.index = 0
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target)
    else visible.delete(entry.target)
  }
  schedule()
}, {threshold:.22})
reduced.addEventListener('change',schedule)
document.addEventListener('visibilitychange',schedule)
for (const card of works){
 const image=card.querySelector('img'),canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d')
 let frame,points=[],w,h,centerX,centerY,age,last=0,idle
 function seed(area){
  w=area.width;h=area.height
  const ratio=Math.min(devicePixelRatio||1,2)
  canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)
  const temp=document.createElement('canvas'),sample=temp.getContext('2d',{willReadFrequently:true})
  temp.width=Math.floor(w);temp.height=Math.floor(h)
  let pixels
  if(image.naturalWidth){
   const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight),iw=image.naturalWidth*scale,ih=image.naturalHeight*scale
   sample.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih)
   try{pixels=sample.getImageData(0,0,temp.width,temp.height).data}catch{}
  }
  points=[]
  for(let i=0;i<8500&&points.length<1250;i++){
   const x=Math.floor(Math.random()*temp.width),y=Math.floor(Math.random()*temp.height),ix=(y*temp.width+x)*4
   const lum=pixels?pixels[ix+2]/255:0.08
   if(Math.random()>.012+lum*.85)continue
   points.push({x,y,lit:lum,phase:Math.random()*6.28,size:.38+Math.random()*.95})
  }
 }
 function ripple(event,auto=false){
  if(reduced.matches || !image.naturalWidth || (auto && frame))return
  const b=canvas.getBoundingClientRect()
  if(!points.length||b.width!==w||b.height!==h)seed(b)
  centerX=event?.clientX!=null?Math.max(0,Math.min(w,event.clientX-b.left)):w/2
  centerY=event?.clientY!=null?Math.max(0,Math.min(h,event.clientY-b.top)):h/2
  age=performance.now()
  idle=auto
  if(!auto) last=age
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function draw(now){
  const elapsed=Math.max(0,(now-age)/1000),fade=Math.max(0,1-elapsed/(idle?2.8:1.55))
  ctx.clearRect(0,0,w,h)
  if(!fade||reduced.matches||!visible.has(card)){frame=0;return}
  const intensity=idle?.45*Math.sin(fade*Math.PI):fade
  for(const p of points){
   const dx=p.x-centerX,dy=p.y-centerY,r=Math.hypot(dx,dy)+.01
   const wave=(r-elapsed*(idle?62:215))/26,amp=Math.exp(-wave*wave*.5)
   const strength=intensity*(.18+amp*.82)
   const offset=amp*intensity*(11+4*Math.sin(p.phase)),swirl=intensity*(1+amp*5)*Math.sin(p.phase+elapsed*6)
   ctx.fillStyle=p.lit>.57?'#cfeaff':'#278bff';ctx.globalAlpha=strength*(.52+p.lit*.43)
   ctx.fillRect(p.x+(dx*offset-dy*swirl)/r,p.y+(dy*offset+dx*swirl)/r,p.size,p.size)
  }
  ctx.globalAlpha=1;frame=requestAnimationFrame(draw)
 }
 card.shimmer=()=>ripple(null,true)
 observer.observe(card)
 card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')ripple(e)})
 card.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&performance.now()-last>430)ripple(e)})
 card.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))ripple()})
}
