// Only the Pages gallery uses progressive disclosure. Without JS the copy stays visible.
const cards = [...document.querySelectorAll('.work')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const effects = new Map()
let active = null
let leaveTimer
let scrollTimer

function show(card, event) {
  clearTimeout(leaveTimer)
  clearTimeout(scrollTimer)
  if (active === card) return
  if (active) {
    active.classList.remove('is-open')
    active.querySelector('.preview').setAttribute('aria-expanded', 'false')
    effects.get(active)?.dim()
  }
  active = card
  if (!card) return
  card.classList.add('is-open')
  card.querySelector('.preview').setAttribute('aria-expanded', 'true')
  effects.get(card)?.light(event)

  // Bring the last description into view when the visitor is already at the end.
  const atEnd = document.documentElement.scrollHeight - scrollY - innerHeight < 12
  if (atEnd || !event || event.pointerType === 'touch') {
    const start = scrollY
    scrollTimer = setTimeout(() => {
      if (active !== card || Math.abs(start - scrollY) > 3) return
      const bounds = card.getBoundingClientRect()
      const extra = bounds.bottom + 20 - innerHeight
      if (extra > 0 && bounds.top > extra) {
        window.scrollBy({top:extra, behavior:reduced.matches ? 'instant' : 'smooth'})
      }
    }, reduced.matches ? 0 : 330)
  }
}

for (const card of cards) {
  const button = card.querySelector('.preview')
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') show(card, event)
  })
  card.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || card !== active) return
    leaveTimer = setTimeout(() => { if (card === active) show(null) }, 85)
  })
  card.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) show(card)
  })
  card.addEventListener('focusout', event => {
    if (card === active && !card.contains(event.relatedTarget)) show(null)
  })
  button.addEventListener('click', event => {
    if (event.pointerType === 'mouse' && event.detail && card === active) return
    show(active === card ? null : card, event.detail ? event : undefined)
  })
}
document.addEventListener('pointerdown', event => {
  if (active && !active.contains(event.target)) show(null)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') show(null)
})
document.documentElement.classList.add('interactive')

// Use bright pixels from each illustration as the source of the light trails.
const visible = new Set()
const observer = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (isIntersecting) {
      visible.add(target)
      if (active === target) effects.get(target)?.light()
    } else visible.delete(target)
  }
})
function illustration(card) {
  const image = card.querySelector('img')
  const canvas = card.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const bloom = image.cloneNode()
  bloom.className = 'bloom'
  bloom.setAttribute('aria-hidden','true')
  image.after(bloom)
  let w, h, points, raf = 0, start = 0, mode = 'idle', lastMove = 0
  let x, y, aimX, aimY, waveX, waveY
  function seed(bounds) {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    w = Math.round(bounds.width)
    h = Math.round(bounds.height)
    canvas.width = Math.ceil(w * ratio)
    canvas.height = Math.ceil(h * ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    const temp = document.createElement('canvas')
    temp.width = w
    temp.height = h
    const sample = temp.getContext('2d',{willReadFrequently:true})
    const scale = Math.min(w/image.naturalWidth, h/image.naturalHeight)
    const iw = image.naturalWidth*scale, ih = image.naturalHeight*scale
    sample.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih)
    let pixels
    try { pixels = sample.getImageData(0,0,w,h).data } catch {}
    points = []
    for (let i=0; i<12500 && points.length<1550; i++) {
      const px = Math.floor(Math.random()*w), py = Math.floor(Math.random()*h)
      const lit = pixels ? pixels[(py*w+px)*4+2]/255 : .08
      if (Math.random() > .014 + lit*.92) continue
      points.push({x:px,y:py,lit,phase:Math.random()*Math.PI*2,size:.5+Math.random()*1.15})
    }
  }
  function aim(event,bounds) {
    // Bias edge hits towards the artwork, including when hovering the text below it.
    const u = event ? Math.min(1,Math.max(0,(event.clientX-bounds.left)/bounds.width)) : .5
    const v = event ? (event.clientY-bounds.top)/bounds.height : .5
    aimX = w*(.18+.64*u)
    aimY = h*(v > 1 ? .6 : .2+.6*Math.max(0,v))
  }
  function light(event, idle=false) {
    if (reduced.matches || !image.naturalWidth || (idle && raf)) return
    const bounds = canvas.getBoundingClientRect()
    if (!points || w!==Math.round(bounds.width) || h!==Math.round(bounds.height)) seed(bounds)
    aim(event,bounds)
    mode = idle ? 'idle' : 'active'
    waveX = x = aimX
    waveY = y = aimY
    lastMove = start = performance.now()
    if (!raf) raf = requestAnimationFrame(draw)
  }
  function dim() {
    if (raf) { mode = 'out'; start = performance.now() }
  }
  function draw(now) {
    raf = 0
    ctx.clearRect(0,0,w,h)
    if (reduced.matches || document.hidden || !visible.has(card)) return
    const t = Math.max(0,now-start)/1000
    const idle = mode==='idle', out = mode==='out'
    if ((idle && t>=2.8) || (out && t>=.34)) return
    const span = Math.min(w,h)
    x += (aimX-x)*.15
    y += (aimY-y)*.15
    const phase = idle ? t/2.8 : (t%2.6)/2.6
    const radius = span*(idle ? phase*.82 : .055+Math.min(1,phase*2.05)*.85)
    const wave = idle ? .35*Math.sin(phase*Math.PI) : out ? 0 : Math.max(0,1-phase*2)
    const glow = idle ? 0 : out ? .82*(1-t/.34) : .84+.14*Math.cos(now*.0035)
    ctx.globalAlpha = 1
    if (glow>0) {
      const aura = ctx.createRadialGradient(x,y,0,x,y,span*.51)
      aura.addColorStop(0,'rgba(57,173,255,'+(.32*glow)+')')
      aura.addColorStop(.42,'rgba(9,100,255,'+(.18*glow)+')')
      aura.addColorStop(1,'rgba(0,44,255,0)')
      ctx.fillStyle = aura
      ctx.fillRect(0,0,w,h)
    }
    for (const p of points) {
      const dx=p.x-waveX, dy=p.y-waveY, distance=Math.hypot(dx,dy)+.01
      const delta=(distance-radius)/(span*.084)
      const front=Math.exp(-delta*delta)*wave
      const spin=Math.sin(p.phase+now*.0026)
      const offset=front*(13+8*spin)+glow*2.1*spin
      const swirl=(front*8+glow*2.8)*Math.cos(p.phase+now*.0023)
      const size=p.size*(idle?.72:1+front*.8)
      ctx.fillStyle=p.lit>.46 || front>.56?'#c9efff':'#329eff'
      ctx.globalAlpha=Math.min(1,(glow*(.26+.2*spin)+front*1.5)*(idle?.54:.65+p.lit*.54))
      ctx.fillRect(p.x+(dx*offset-dy*swirl)/distance,p.y+(dy*offset+dx*swirl)/distance,size,size)
    }
    ctx.globalAlpha=1
    raf=requestAnimationFrame(draw)
  }
  card.addEventListener('pointermove',event=>{
    if (event.pointerType!=='mouse' || active!==card || reduced.matches) return
    if (!raf) { light(event); return }
    aim(event,canvas.getBoundingClientRect())
    const now=performance.now()
    if (now-lastMove>600 && Math.hypot(aimX-waveX,aimY-waveY)>18) {
      waveX=aimX; waveY=aimY; lastMove=start=now
    }
  })
  image.addEventListener('load',()=>{if (active===card) light()})
  effects.set(card,{light,dim})
  observer.observe(card)
}
for (const card of cards) illustration(card)
let index=0
setInterval(()=>{
  if (document.hidden || reduced.matches || active || !visible.size) return
  const group=[...visible]
  effects.get(group[index++ % group.length])?.light(null,true)
},2100)
function resume() {
  if (active && !document.hidden && !reduced.matches) effects.get(active)?.light()
}
reduced.addEventListener('change',resume)
document.addEventListener('visibilitychange',resume)
