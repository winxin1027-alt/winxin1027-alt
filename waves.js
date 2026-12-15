// Use the illustration's own bright points to seed the ripple.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let pinned=null
const works=[...document.querySelectorAll('.work')]
function reveal(card,on){
 card.classList.toggle('on',on)
 card.querySelector('button').setAttribute('aria-expanded',String(on))
 card.querySelector('.detail').setAttribute('aria-hidden',String(!on))
}
function clearPinned(){if(pinned)reveal(pinned,false);pinned=null}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.work'))clearPinned()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){clearPinned();works.forEach(c=>reveal(c,false))}})
for(const card of works){
 const button=card.querySelector('button'),image=card.querySelector('img'),canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d')
 let frame,points=[],w,h,centerX,centerY,age,last,seeded=false
 function seed(){
  const area=canvas.getBoundingClientRect()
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
   if(Math.random()>.026+lum*.85)continue
   points.push({x,y,lit:lum,phase:Math.random()*6.28,size:.35+Math.random()*.91})
  }
  seeded=true
 }
 function ripple(event){
  if(reduced.matches)return
  const b=canvas.getBoundingClientRect()
  if(!seeded||b.width!==w||b.height!==h)seed()
  centerX=event?.clientX!=null?Math.max(0,Math.min(w,event.clientX-b.left)):w/2
  centerY=event?.clientY!=null?Math.max(0,Math.min(h,event.clientY-b.top)):h/2
  last=age=performance.now()
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function draw(now){
  const elapsed=Math.max(0,(now-age)/1000),fade=Math.max(0,1-elapsed/1.45)
  ctx.clearRect(0,0,w,h)
  if(!fade||reduced.matches){frame=0;return}
  for(const p of points){
   const dx=p.x-centerX,dy=p.y-centerY,r=Math.hypot(dx,dy)+.01
   const wave=(r-elapsed*235)/26,amp=Math.exp(-wave*wave*.5)
   const strength=fade*(.24+amp*.76)
   const offset=amp*fade*(12+4*Math.sin(p.phase)),swirl=fade*(1+amp*5)*Math.sin(p.phase+elapsed*6)
   ctx.fillStyle=p.lit>.57?'#cfeaff':'#278bff';ctx.globalAlpha=strength*(.52+p.lit*.43)
   ctx.fillRect(p.x+(dx*offset-dy*swirl)/r,p.y+(dy*offset+dx*swirl)/r,p.size,p.size)
  }
  ctx.globalAlpha=1;frame=requestAnimationFrame(draw)
 }
 card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){reveal(card,true);ripple(e)}})
 card.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&performance.now()-last>285)ripple(e)})
 card.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&pinned!==card)reveal(card,false)})
 card.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){reveal(card,true);ripple()}})
 card.addEventListener('focusout',e=>{if(!card.contains(e.relatedTarget)&&card!==pinned)reveal(card,false)})
 button.addEventListener('click',e=>{
  if(pinned===card){clearPinned();return}
  clearPinned();pinned=card;reveal(card,true);ripple(e.detail?e:null)
 })
}
