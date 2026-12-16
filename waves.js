// A fixed description panel leaves the entire gallery in its resting layout.
const cards = [...document.querySelectorAll('.work')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x))
let active = null, revealTimer, settleFrame
const panels = new Map(cards.map(card => [card,card.querySelector('.summary')]))

function placePanel(card) {
  const panel = panels.get(card)
  const rect = card.getBoundingClientRect()
  const art = card.querySelector('.art').getBoundingClientRect()
  const width = document.documentElement.clientWidth, height = innerHeight
  const w = panel.offsetWidth, h = panel.offsetHeight, gap = 14
  const center = rect.left + rect.width/2
  let x = clamp(center-w/2, gap, width-w-gap)
  let y = rect.top-h-gap, side = 'above'
  if (y < gap) {
    if (rect.bottom+h+gap*2 <= height) {
      side = 'below'
      y = rect.bottom+gap
    } else if (Math.max(rect.left,width-rect.right) >= w+gap*2) {
      side = 'beside'
      x = rect.left > width-rect.right ? rect.left-gap-w : rect.right+gap
      y = art.top+(art.height-h)/2
    } else {
      // On short screens keep the launch control exposed.
      y = rect.top > height-rect.bottom ? rect.top-h-gap : rect.bottom+gap
      if (y+h > height-gap) y = rect.top-h-gap
      side = 'beside'
    }
  }
  panel.dataset.side = side
  panel.style.left = Math.round(x)+'px'
  panel.style.top = Math.round(clamp(y,gap,height-h-gap))+'px'
  panel.style.setProperty('--tip',clamp(center-x,18,w-18)+'px')
}
function show(card, delayed=false) {
  if (card===active) return
  clearTimeout(revealTimer)
  if (active) {
    active.classList.remove('is-lit','is-open')
    active.querySelector('.preview').setAttribute('aria-expanded','false')
  }
  active=card
  if (!card) return
  card.classList.add('is-lit')
  function reveal() {
    if (card!==active) return
    placePanel(card)
    card.classList.add('is-open')
    card.querySelector('.preview').setAttribute('aria-expanded','true')
  }
  if (delayed) revealTimer=setTimeout(reveal,165)
  else reveal()
}
for (const card of cards) {
  const image=card.querySelector('img')
  const bloom=image.cloneNode()
  bloom.className='bloom'
  bloom.setAttribute('aria-hidden','true')
  image.after(bloom)
  card.addEventListener('pointerenter',e=>{
    if (e.pointerType==='mouse') show(card,true)
  })
  card.addEventListener('pointerleave',e=>{
    if (e.pointerType==='mouse' && active===card) show(null)
  })
  card.addEventListener('focusin',e=>{
    if (e.target.matches(':focus-visible')) show(card)
  })
  card.addEventListener('focusout',e=>{
    if (active===card && !card.contains(e.relatedTarget)) show(null)
  })
  card.querySelector('.preview').addEventListener('click',e=>{
    if (e.pointerType==='mouse' && e.detail && active===card) return
    show(active===card ? null : card)
  })
}
document.addEventListener('pointerdown',e=>{
  if (active && !active.contains(e.target)) show(null)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape') show(null)})
function reposition() {
  if (!active || settleFrame) return
  settleFrame=requestAnimationFrame(()=>{
    settleFrame=0
    if (!active) return
    const rect=active.getBoundingClientRect()
    if (rect.bottom<10 || rect.top>innerHeight-10) show(null)
    else if (active.classList.contains('is-open')) placePanel(active)
  })
}
addEventListener('scroll',reposition,{passive:true})
addEventListener('resize',reposition)
document.documentElement.classList.add('interactive')

// Shared coordinates let a sweep continue between illustrations. Bright points
// spring back to their original positions, while loose dust travels with the hand.
function createField(){
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d',{alpha:true})
  if (!ctx) return
  canvas.className='stardust'
  canvas.setAttribute('aria-hidden','true')
  document.body.append(canvas)
  const sources=new Map()
  const inView=new Set()
  const random=Math.random, tau=2*Math.PI
  const sprites=['#1680ff','#40baff','#d8eeff','#91a2ff'].map(color=>{
    const c=document.createElement('canvas')
    c.width=c.height=40
    const brush=c.getContext('2d')
    const g=brush.createRadialGradient(20,20,0,20,20,20)
    g.addColorStop(0,'#ffffff')
    g.addColorStop(.115,color)
    g.addColorStop(.26,color+'72')
    g.addColorStop(.58,color+'20')
    g.addColorStop(1,color+'00')
    brush.fillStyle=g
    brush.fillRect(0,0,40,40)
    return c
  })
  let width,height,scale,frame=0,lastFrame=0,hand=null,drifting=[],trail=[],lastScroll=scrollY
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting) inView.add(entry.target)
      else inView.delete(entry.target)
    }
  })
  for(const card of cards) observer.observe(card)
  function clear(){
    if(frame) cancelAnimationFrame(frame)
    frame=lastFrame=0
    hand=null
    drifting.length=trail.length=0
    for (const source of sources.values()) source.moving=false
    ctx.clearRect(0,0,width,height)
  }
  function resize(){
    width=document.documentElement.clientWidth
    height=innerHeight
    scale=Math.min(devicePixelRatio||1,1.6)
    canvas.width=Math.round(width*scale)
    canvas.height=Math.round(height*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.globalCompositeOperation='lighter'
    sources.clear()
    clear()
  }
  function sample(card) {
    const img=card.querySelector('img')
    if (!img.naturalWidth) return
    const r=img.getBoundingClientRect()
    const w=Math.round(r.width),h=Math.round(r.height)
    if(!w||!h)return
    let source=sources.get(card)
    if(source && source.w===w && source.h===h) {
      source.x=r.left
      source.y=r.top
      return source
    }
    const c=document.createElement('canvas')
    c.width=w
    c.height=h
    const s=c.getContext('2d',{willReadFrequently:true})
    const k=Math.min(w/img.naturalWidth,h/img.naturalHeight)
    const iw=img.naturalWidth*k,ih=img.naturalHeight*k
    s.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih)
    let pixels
    try { pixels=s.getImageData(0,0,w,h).data } catch { return }
    const points=[]
    for(let i=0;i<16000 && points.length<1050;i++){
      const x=Math.floor(random()*w),y=Math.floor(random()*h),at=(y*w+x)*4
      const brightness=(pixels[at]+pixels[at+1]+pixels[at+2]*2)/1020
      if(brightness<.045||random()>brightness*1.45) continue
      points.push({x,y,dx:0,dy:0,vx:0,vy:0,heat:0,phase:random()*tau,
        reach:.54+random()*.7,weight:.2+random()**2*1.25,
        size:2.5+random()**3*4.5,color:brightness>.58?2:random()<.45?1:0})
    }
    source={points,x:r.left,y:r.top,w,h,moving:false}
    sources.set(card,source)
    return source
  }
  function spark(x,y,size,color,alpha){
    if(alpha<.012) return
    ctx.globalAlpha=Math.min(1,alpha)
    ctx.drawImage(sprites[color],x-size/2,y-size/2,size,size)
  }
  function wake(){
    if(!frame && !reduced.matches && !document.hidden) frame=requestAnimationFrame(draw)
  }
  // Apply force to the whole swept segment, even when pointer events are sparse.
  function disturb(source,a,b,ux,uy,speed,distance) {
    const reach=48+speed*36
    if(Math.max(a.x,b.x)<source.x-reach||Math.min(a.x,b.x)>source.x+source.w+reach||
       Math.max(a.y,b.y)<source.y-reach||Math.min(a.y,b.y)>source.y+source.h+reach)return
    for(const p of source.points){
      const dx=p.x+source.x+p.dx-a.x, dy=p.y+source.y+p.dy-a.y
      const dot=clamp(dx*ux+dy*uy,0,distance)
      const nx=dx-ux*dot,ny=dy-uy*dot,rr=nx*nx+ny*ny
      const range=reach*p.reach
      if(rr>=range*range) continue
      const force=(1-rr/(range*range))**2
      const push=(.2+speed)*Math.min(1,distance/22)*force*p.weight
      const curl=Math.sin(.05*p.x+.031*p.y+b.t*.0016)+.47*Math.cos(p.phase)
      const inv=1/Math.sqrt(rr+25)
      p.vx+=push*(ux*1.75+nx*inv*1.55-ny*inv*curl*2.4)
      p.vy+=push*(uy*1.75+ny*inv*1.55+nx*inv*curl*2.4)
      const limit=Math.max(1,Math.hypot(p.vx,p.vy)/(3+6*p.weight))
      p.vx/=limit
      p.vy/=limit
      p.heat=Math.min(1,p.heat+force*(.18+speed))
      source.moving=true
    }
  }
  function emit(x,y,ux,uy,energy,spread){
    const side=(random()+random()+random()-1.5)*spread,along=(random()-.5)*spread*.45
    const drift=1.4*Math.sin(x*.03+y*.014+performance.now()*.0023)
    const twist=(random()-.5)*2.2+side*.045+drift,drag=(random()-.35)*2.6
    const bright=random()
    drifting.push({
      x:x-uy*side+ux*along,y:y+ux*side+uy*along,
      vx:energy*(ux*drag-uy*twist),vy:energy*(uy*drag+ux*twist),
      age:0,life:30+random()*60,phase:random()*tau,
      tint:bright>.86?2:bright>.65?1:bright>.55?3:0,
      size:bright>.966?9+random()*7:2.4+random()**2*4.8,
      intensity:.48+random()*.62
    })
  }
  function sweep(e){
    if(reduced.matches||document.hidden)return
    const over=e.target.closest('.grid')
    if(!over||e.pointerType!=='mouse'){hand=null;return}
    const launch=e.target.closest('.launch')
    if(launch && e.clientY>=launch.getBoundingClientRect().top){hand=null;return}
    const b={x:e.clientX,y:e.clientY,t:performance.now()}
    const a=hand
    hand=b
    if(!a||b.t-a.t>160)return
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
    if(d<.5||d>420)return
    const ux=dx/d,uy=dy/d
    const speed=Math.min(1.5,d/Math.max(6,b.t-a.t)*.56)
    let near=false
    for(const card of inView){
      const art=card.querySelector('.art').getBoundingClientRect()
      if(Math.max(a.y,b.y)<art.top-40||Math.min(a.y,b.y)>art.bottom+42)continue
      if(Math.max(a.x,b.x)<art.left-76||Math.min(a.x,b.x)>art.right+76)continue
      near=true
      const source=sample(card)
      if(source)disturb(source,a,b,ux,uy,speed,d)
    }
    const density=near?2.45:.26
    const count=Math.floor(d*density+random())
    for(let i=0;i<count;i++){
      const u=random()
      emit(a.x+dx*u,a.y+dy*u,ux,uy,.4+speed*.8,near?14+speed*13:9)
    }
    if(near){
      const steps=Math.ceil(d/9)
      for(let i=1;i<=steps;i++){
        const f=i/steps
        trail.push({x:a.x+dx*f,y:a.y+dy*f,energy:Math.min(1,d/steps*.15),age:0,phase:random()*tau})
      }
    }
    if(drifting.length>2200)drifting.splice(0,drifting.length-2200)
    if(trail.length>140)trail.splice(0,trail.length-140)
    wake()
  }
  function draw(now){
    frame=0
    ctx.clearRect(0,0,width,height)
    if(document.hidden||reduced.matches)return
    const step=clamp((now-lastFrame)/16.67,.3,2)
    lastFrame=now
    let moving=false
    for(const source of sources.values()){
      if(!source.moving)continue
      source.moving=false
      for(const p of source.points){
        if(p.heat<.018){p.dx=p.dy=p.vx=p.vy=p.heat=0;continue}
        const angle=(p.x+p.dx)*.036+(p.y+p.dy)*.022+now*.002
        const wind=Math.cos(angle)*p.heat*.08
        const vx=p.vx
        p.vx=(p.vx-(p.dx*.009+wind*p.vy)*step)*(.89**step)
        p.vy=(p.vy-(p.dy*.009-wind*vx)*step)*(.89**step)
        p.dx+=p.vx*step
        p.dy+=p.vy*step
        p.heat*=.955**step
        const shimmer=.62+.31*Math.sin(p.phase+now*.006)
        spark(source.x+p.x+p.dx,source.y+p.y+p.dy,p.size,p.color,p.heat*shimmer)
        source.moving=moving=true
      }
    }
    for(const f of trail){
      f.age+=step
      f.x+=.36*Math.sin(f.y*.02+f.phase)*step
      f.y-=.25*step
      spark(f.x,f.y,64+f.age*1.5,0,.13*f.energy*Math.max(0,1-f.age/32)**2)
    }
    trail=trail.filter(f=>f.age<32)
    for(const p of drifting){
      p.age+=step
      const life=p.age/p.life,phase=now*.0017
      // A smoothly varying flow bends neighboring grains into small eddies.
      const flow=Math.sin(.021*p.y+phase)+Math.cos(.015*p.x-phase*.7)
      const spin=.055*Math.sin(.017*p.x+.024*p.y+phase+p.phase*.3)
      const vx=p.vx
      p.vx=(p.vx+step*(.045*flow-spin*p.vy))*.971**step
      p.vy=(p.vy+step*(spin*vx-.031*Math.cos(.024*p.x-phase)))*.971**step
      p.x+=p.vx*step
      p.y+=p.vy*step
      const fade=Math.max(0,1-life)**1.55
      const alpha=p.intensity*fade*(.68+.32*Math.sin(p.phase+now*.007))
      spark(p.x,p.y,p.size*(1-.32*life),p.tint,alpha)
    }
    drifting=drifting.filter(p=>p.age<p.life)
    if(moving||drifting.length||trail.length)wake()
    else lastFrame=0
  }
  function glint(card){
    if(reduced.matches||document.hidden||!inView.has(card))return
    const field=sample(card)
    if(!field)return
    for(const p of field.points) {
      if(random()>.075)continue
      p.heat=Math.max(p.heat,.5+random()*.34)
      p.vx+=Math.sin(p.phase)*.6
      p.vy-=random()*.76
    }
    field.moving=true
    wake()
  }
  resize()
  for(const card of cards){
    card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')glint(card)})
    card.addEventListener('focusin',()=>glint(card))
  }
  document.addEventListener('pointermove',sweep,{passive:true})
  document.addEventListener('pointerleave',()=>{hand=null})
  addEventListener('resize',resize)
  addEventListener('scroll',()=>{
    const dy=scrollY-lastScroll
    lastScroll=scrollY
    hand=null
    for(const field of sources.values())field.y-=dy
    for(const p of drifting)p.y-=dy
    for(const p of trail)p.y-=dy
  },{passive:true})
  document.addEventListener('visibilitychange',clear)
  reduced.addEventListener('change',clear)
  function twinkle(){
    if(!reduced.matches && !document.hidden && inView.size){
      glint(active || [...inView][Math.floor(random()*inView.size)])
    }
    setTimeout(twinkle,(active?480:1550)+random()*1100)
  }
  twinkle()
}
createField()
