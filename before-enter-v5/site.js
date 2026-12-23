const $=q=>document.querySelector(q)
const stories=[
 ['predict','动态补齐','Prompt Prediction','接住你的下半句','写论文时，反复出现的术语和章节名不必重打一遍。浅色文字提示下一句，前文高亮标明来源。按 Tab 采纳，继续输入就略过。',24,'#c8dcff','#2859cf',
 [[0,'从目录补齐 2.2.2 的标题'],[6.4,'从前文找回「威尼斯双年展」'],[11.4,'从「其一」接着写到「其三」']]],
 ['choose','任务选档','Model Routing','这次，值得想多久？','先拆开任务，再比较速度、精度和额度。只剩 8 点时，先交一份带出处的对比表，排版留到下一步。是否缩小范围，由你决定。',22,'#fae2a9','#91540a',
 [[0,'拆解任务，补充交付要求'],[5.4,'比较模型、思考强度与耗时'],[12.3,'额度紧张时，找到可完成的方案']]],
 ['draft','草稿恢复','Draft Recovery','发送失败，心血还在','一段长输入，两份附件。即使发送失败，也可以从草稿箱继续编辑，复用上次写过的要求，准备好再重试。',22,'#cce9d9','#146349',
 [[0,'模拟发送失败，原文和附件保留'],[7.7,'从草稿箱回到编辑现场'],[13,'插入历史输入，原地重试']]],
 ['space','多模态画布','Spatial Context','只改这里，别动其他','结构看这张，质感用那张。圈出想压暗的塔身，锁定十二面鼓。即使圈选时带上了鼓，保护条件依然优先。',24,'#ded5f6','#6241b6',
 [[0,'给两张参考图指定不同用途'],[7,'圈出塔身，保护重叠的鼓阵'],[15,'拖动对照线，决定保留或撤回']]]
]
const icons={
 play:'<path fill="currentColor" d="M5 4Q5 1.7 7 3L21 11Q22.5 12 21 13L7 21Q5 22.3 5 20Z"/>',
 pause:'<path fill="currentColor" d="M5 3h5v18H5zM14 3h5v18h-5z"/>',
 expand:'<path stroke="currentColor" stroke-width="2" d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/>',
 arrow:'<path stroke="currentColor" stroke-width="2" d="M5 19L19 5M5 5H19V19"/>'
}
const icon=k=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+icons[k]+'</svg>'
const stamp=t=>'00:'+String(Math.min(59,Math.max(0,Math.floor(t||0)))).padStart(2,'0')
const dialog=$('#lab'),all=$('#all'),frame=$('iframe')
let serial=false,current=-1,request=0
function autoplay(on){
 serial=on
 all.querySelector('span').textContent=on?'停止连播':'播放全部'
 all.querySelector('time').textContent=on?(current+1)+' / 4':'01:32'
 all.querySelector('svg').outerHTML=icon(on?'pause':'play')
}
function stop(){request++;players.forEach(p=>p.video.pause());autoplay(false)}
function tryDemo(i){
 stop()
 const src=i===3?'canvas/index.html':'composer.html?demo='+(i+1)
 if(window.inlineData){
  $('#outside').hidden=true
  frame.srcdoc=i===3?inlineData.art:inlineData.composer.replace('<html lang="zh-CN">','<html lang="zh-CN" data-demo="'+(i+1)+'">')
 }else{$('#outside').href=src;frame.src=src}
 $('#labname').textContent='0'+(i+1)+'　'+stories[i][1]
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{frame.removeAttribute('srcdoc');frame.src='about:blank'}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const players=stories.map(([id,name,en,title,body,seconds,tint,color,steps],i)=>{
 const n='0'+(i+1),el=document.createElement('section')
 el.id=id;el.className='story';el.style.setProperty('--tint',tint);el.style.setProperty('--accent',color)
 el.innerHTML='<div class="movie"><div class="screen"><video playsinline muted preload="none" aria-label="'+name+' · 焦点演示" poster="media/'+n+'.jpg"></video></div>'+
 '<div class="tools"><button aria-label="播放'+name+'">'+icon('play')+'</button><time>00:00</time><input type="range" min="0" max="'+seconds+'" value="0" step=".05" aria-label="'+name+'视频进度"><time>'+stamp(seconds)+'</time><button aria-label="全屏查看'+name+'">'+icon('expand')+'</button></div></div>'+
 '<div class="copy"><div class="details"><i>'+n+'</i>'+en+'</div><h2>'+title+'</h2><p>'+body+'</p><div class="steps">'+steps.map(([t,label])=>'<button><time>'+stamp(t)+'</time>'+label+'</button>').join('')+'</div><button class="trial">亲手试试 '+icon('arrow')+'</button></div>'
 $('#stories').append(el)
 const [btn,expand]=el.querySelectorAll('.tools button'),video=el.querySelector('video'),range=el.querySelector('input'),cue=[...el.querySelectorAll('.steps button')]
 if(window.inlineData)video.poster=inlineData[n+'.jpg']
 let preparing
 function prepare(){
  if(!preparing)preparing=(async()=>{
   let src='media/'+n+'.mp4'
   if(window.inlineData)src=inlineData[n+'.mp4']
   else if(location.protocol.startsWith('http'))try{
    const response=await fetch(src)
    if(response.ok)src=URL.createObjectURL(await response.blob())
   }catch{}
   video.src=src
   await new Promise((done,fail)=>{video.onloadedmetadata=done;video.onerror=fail;video.load()})
  })()
  return preparing
 }
 function sync(){
  const t=video.currentTime
  range.value=t;range.style.setProperty('--percent',100*t/seconds+'%')
  el.querySelector('time').textContent=stamp(t)
  cue.forEach((b,k)=>b.classList.toggle('selected',t>=steps[k][0]&&(!steps[k+1]||t<steps[k+1][0])))
  btn.innerHTML=icon(video.paused?'play':'pause')
  btn.setAttribute('aria-label',(video.paused?'播放':'暂停')+name)
 }
 sync();video.ontimeupdate=video.onplay=video.onpause=sync
 async function start(at,play=true){
  const token=++request
  current=i
  players.forEach((p,j)=>{if(i!==j)p.video.pause()})
  if(serial)autoplay(true)
  try{
   await prepare()
   if(token!==request)return
   if(at!==undefined)video.currentTime=at
   if(play)await video.play()
   sync()
  }catch{
   if(token===request){
    autoplay(false);preparing=null
    if(!el.querySelector('.fallback'))el.querySelector('.screen').insertAdjacentHTML('beforeend','<a class="fallback" target="_blank" href="media/'+n+'.mp4">在播放器中打开 ↗</a>')
   }
  }
 }
 video.onclick=btn.onclick=()=>{if(video.paused)start(video.ended?0:undefined);else stop()}
 range.oninput=()=>start(+range.value,!video.paused)
 cue.forEach((b,k)=>b.onclick=()=>{start(steps[k][0]);if(innerWidth<781)el.scrollIntoView({block:'start'})})
 expand.onclick=async()=>{const m=el.querySelector('.movie')
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(m.requestFullscreen)await m.requestFullscreen()
  else{await prepare();video.webkitEnterFullscreen?.()}
 }
 video.onended=async()=>{
  if(!serial||current!==i)return
  if(i===stories.length-1){autoplay(false);return}
  if(document.fullscreenElement)await document.exitFullscreen()
  players[i+1].show()
 }
 el.querySelector('.trial').onclick=()=>tryDemo(i)
 function show(){el.scrollIntoView({block:'center'});start(0)}
 return {video,el,show,prepare}
})
all.onclick=()=>{if(serial)stop();else{autoplay(true);players[0].show()}}
const links=[...document.querySelectorAll('.chapters a')]
links.forEach(a=>a.addEventListener('click',stop))
document.querySelectorAll('a[href="#top"]').forEach(a=>a.addEventListener('click',stop))
const track=()=>{
 const chosen=players.findIndex(p=>{const r=p.el.querySelector('.movie').getBoundingClientRect();return r.top<=innerHeight*.5&&r.bottom>=innerHeight*.5})
 links.forEach((a,k)=>a.classList.toggle('here',k===chosen))
}
window.addEventListener('scroll',track,{passive:true});track()
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
