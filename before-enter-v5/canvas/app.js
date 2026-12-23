const $=q=>document.querySelector(q)
const film=$('video'),canvas=$('canvas'),g=canvas.getContext('2d'),play=$('#play'),seek=$('#seek')
const chapters=[...document.querySelectorAll('.chapter')]
let live=false,s=Studio.init(),assets={},drag=null,timer=0
function playing(){
 play.innerHTML='<svg width="18" viewBox="0 0 20 20" fill="currentColor"><path d="'+(film.paused?'M5 2L18 10L5 18Z':'M4 3H8V17H4ZM12 3H16V17H12Z')+'"/></svg>'
 play.setAttribute('aria-label',film.paused?'播放':'暂停')
}
function update(){
 const t=film.currentTime
 seek.value=t;seek.style.setProperty('--t',100*t/24+'%')
 $('time').textContent='00:'+String(Math.floor(t)).padStart(2,'0')
 chapters.forEach((a,i)=>a.classList.toggle('active',i===(t>=15?2:t>=7?1:0)))
}
// Some static servers ignore Range. A local blob keeps chapters seekable.
const url=film.querySelector('source').getAttribute('src')
const ready=(location.protocol.startsWith('http')&&!url.startsWith('data:')?
 fetch(url).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{film.src=URL.createObjectURL(blob)}).catch(()=>{}):
 Promise.resolve()).then(()=>new Promise(resolve=>{
  if(film.readyState>=1||film.error)return resolve()
  film.addEventListener('loadedmetadata',resolve,{once:true})
  film.addEventListener('error',resolve,{once:true})
  film.preload='metadata';film.load()
 }))
async function toggle(){await ready;if(!live&&film.paused)film.play().catch(playing);else film.pause()}
film.ontimeupdate=update;film.onplay=film.onpause=playing;playing()
film.onclick=play.onclick=toggle;seek.oninput=async()=>{const at=Number(seek.value);await ready;film.currentTime=at;update()}
chapters.forEach(btn=>btn.onclick=async()=>{await ready;film.currentTime=Number(btn.dataset.t);if(film.paused)toggle();update()})
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('.stage').requestFullscreen?$('.stage').requestFullscreen():film.webkitEnterFullscreen?.()
const loaded=Promise.all(['tower','drums','silk','glow','plan'].map(k=>new Promise((ok,no)=>{
 const img=new Image();img.onload=()=>{assets[k]=img;ok()};img.onerror=no;img.src='media/'+k+'.png'
})))
function paint(){
 g.setTransform(2,0,0,2,0,0)
 Studio.draw(g,s,assets)
}
function btn(parent,name,fn,selected){
 let b=document.createElement('button');b.textContent=name;b.onclick=fn
 if(selected!==undefined)b.setAttribute('aria-pressed',selected)
 $(parent).appendChild(b)
}
function refresh(){
 paint()
 const tools=$('#tools'),a=$('#actions')
 tools.replaceChildren();a.replaceChildren()
 let title,hint
 if(s.phase==='edit'){
  title=s.path.length?'圈内，谁有豁免权？':'试着只把塔调暗'
  hint=s.path.length?'观察塔旁两面鼓。锁定鼓阵后，即使圈到鼓也不会调暗它。可以改画一次，或直接预览。':'点选左侧两张参考图，在右侧原稿上画一个圈。也可以试试只选一张，或不圈选就调整整张图。'
  btn('#actions','A · 锁定鼓阵',()=>act('structure'),s.structure)
  btn('#actions','B · 保留蓝光',()=>act('style'),s.style)
  btn('#actions','圈选塔身',()=>act('circle'))
  btn('#actions','清除选区',()=>act('clear'))
  ;['轻微','适中','明显'].forEach((t,i)=>btn('#tools',t,()=>{s.dark=i;refresh()},i===s.dark))
  btn('#tools','预览修改 ↵',()=>act('enter'))
 }else if(s.phase==='busy'){
  title='正在核对范围';hint='本地合成图层，稍后可以拖动对比。'
 }else if(s.phase==='review'){
  title='把分隔线拖过鼓面'
  hint=(s.structure?'这版锁定了鼓阵。':'这版未锁定鼓阵。')+'试着切换下面的保护条件，观察同一个选区的不同结果。'
  btn('#actions',s.structure?'取消保护，看看差别':'锁定鼓阵',()=>act('structure'),s.structure)
  btn('#actions',s.style?'取消保留蓝光':'保留蓝光',()=>act('style'),s.style)
  btn('#tools','撤回重画',()=>act('back'))
  const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=s.split*100;range.style='width:32%'
  range.setAttribute('aria-label','原稿与修改后分隔线');range.oninput=()=>{s.split=range.value/100;paint()};tools.appendChild(range)
  btn('#tools','保留修改',()=>act('enter'))
 }else{
  title='原稿和修改条件都在';hint='恢复原稿会保留选区和参考关系。也可以从头再试一次。'
  btn('#actions','恢复原稿',()=>act('back'))
 }
 btn('#tools','重置',()=>act('reset'))
 $('#instruction').textContent=title;$('#hint').textContent=hint
}
function act(key){
 if(key==='reset'){cancelAnimationFrame(timer);s=Studio.init()}
 else if(key==='back'){cancelAnimationFrame(timer);s.phase='edit'}
 else if((key==='structure'||key==='style')&&['edit','review'].includes(s.phase))s[key]=!s[key]
 else if(key==='circle'&&s.phase==='edit')s.path=Studio.circle()
 else if(key==='clear'&&s.phase==='edit')s.path=[]
 else if(key==='enter'){
  if(s.phase==='edit'){
   s.phase='busy';s.progress=0;s.split=.54
   const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1200
   function tick(t){
    s.progress=Math.max(0,(t-start)/duration)
    if(s.progress>=1){s.phase='review';refresh()}else{paint();timer=requestAnimationFrame(tick)}
   }
   timer=requestAnimationFrame(tick)
  }else if(s.phase==='review')s.phase='done'
  else if(s.phase==='done')s.phase='edit'
 }
 refresh()
}
function locationOf(e){
 let r=canvas.getBoundingClientRect()
 return [(e.clientX-r.left)*1088/r.width,(e.clientY-r.top)*612/r.height]
}
function move(e){
 if(!drag||e.pointerId!==drag.id)return
 let [x,y]=locationOf(e);x=Math.max(432,Math.min(x,1024));y=Math.max(80,Math.min(y,448))
 if(s.phase==='edit'){s.path.push([x,y]);s.drawing=true}
 else if(s.phase==='review'){s.split=(x-432)/592;$('#tools input').value=s.split*100}
 paint()
}
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return
 let [x,y]=locationOf(e)
 if(y<54&&x>951)return act('reset')
 if(s.phase==='busy')return
 if(x>844&&x<1000&&y>505&&y<555)return act('enter')
 if(s.phase==='review'&&x>705&&x<836&&y>505&&y<555)return act('back')
 if(['edit','review'].includes(s.phase)){
  if(x>64&&x<324&&y>80&&y<253)return act('structure')
  if(x>64&&x<324&&y>275&&y<448)return act('style')
  if(x>432&&x<1024&&y>80&&y<448){
   canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,path:s.path}
   if(s.phase==='edit')s.path=[]
   move(e)
  }
  if(s.phase==='edit'&&x>610&&x<807&&y>509&&y<551){s.dark=Math.floor((x-610)/67);refresh()}
 }
}
canvas.onpointermove=move
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(!drag||e.pointerId!==drag.id)return
 if(s.drawing){
  if(e.type==='pointercancel')s.path=drag.path
  else {
   const [x,y]=s.path[0],[u,v]=s.path.at(-1),w=Math.abs(x-u),h=Math.abs(y-v)
   const area=Math.abs(s.path.reduce((sum,[a,b],i)=>{const [p,q]=s.path[(i+1)%s.path.length];return sum+a*q-b*p},0))/2
   if(w>10&&h>10&&area<w*h*.06){
    s.path=Array.from({length:97},(_,i)=>[(x+u+w*Math.cos(i*Math.PI/48))/2,(y+v+h*Math.sin(i*Math.PI/48))/2])
   }else if(area<64)s.path=[]
  }
  s.drawing=false
 }
 drag=null;refresh()
}
canvas.onkeydown=e=>{
 if(drag)return
 let key=e.key.toLowerCase(),action={a:'structure',b:'style',c:'circle',escape:'back',enter:'enter'}[key]
 if(action){e.preventDefault();act(action)}
 if(['1','2','3'].includes(key)&&s.phase==='edit'){s.dark=Number(key)-1;refresh()}
 if(s.phase==='review'&&['arrowleft','arrowright'].includes(key)){
  e.preventDefault();s.split=Math.min(1,Math.max(0,s.split+(key==='arrowleft'?-.05:.05)));refresh()
 }
}
$('#mode').onclick=async()=>{
 film.pause()
 try{await loaded}catch{$('#mode').textContent='图层读取失败，请解压完整文件夹';return}
 live=!live
 for(const el of [canvas,$('#tools'),$('#guide')])el.hidden=!live
 for(const el of [film,$('#transport'),$('#tour')])el.hidden=live
 $('#mode').innerHTML=live?'返回焦点演示 <span>↙</span>':'亲手试试 <span>↗</span>'
 if(live){refresh();canvas.focus({preventScroll:true})}
 if(matchMedia('(max-width:1080px)').matches)$('#show').scrollIntoView()
}
document.querySelector('#mode').click()
