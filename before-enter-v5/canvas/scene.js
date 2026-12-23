// All positions are in the same 1088 x 612 space in the film and the interactive workspace.
const Studio=(()=>{
const box=[432,80,592,368],blue='#315bf6',ink='#161b2c'
const init=()=>({structure:false,style:false,path:[],dark:1,phase:'edit',split:.54,progress:0})
const circle=(t=1)=>Array.from({length:1+Math.round(96*t)},(_,i)=>{
 let a=Math.PI*i/48-1.35
 return [728+Math.cos(a)*(106+4*Math.sin(5*a)),241+Math.sin(a)*145]
})
function draw(c,s,assets){
 const rect=(x,y,w,h,r,col,edge)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=1.35;c.strokeStyle=edge;c.stroke()}}
 const txt=(str,x,y,n=16,col=ink,weight=500,align='left')=>{
  c.font=weight+' '+n+'px "Microsoft YaHei", "PingFang SC", sans-serif';c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y)
 }
 const line=(pts,col,w=1)=>{c.beginPath();for(let p of pts)c.lineTo(...p);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 const card=(x,y,w,h,r,color,border)=>{c.save();c.shadowColor='#1b325613';c.shadowBlur=17;c.shadowOffsetY=4;rect(x,y,w,h,r,color);c.restore();rect(x,y,w,h,r,null,border)}
 c.save();c.fillStyle='#f7f8fc';c.fillRect(0,0,1088,612)
 c.fillStyle='#d5dbea';for(let x=4;x<1088;x+=20)for(let y=8;y<612;y+=20)c.fillRect(x,y,1.5,1.5)
 rect(0,0,1088,54,0,'#fff')
 line([[0,54],[1088,54]],'#e6eaf0')
 for(let i=0;i<3;i++)rect(29+i*5,21-i*4,10,12,2,i===2?blue:'#e3eaff','#6384ff')
 txt('社火十二时辰',66,34,18,ink,700);txt('/',190,34,16,'#b1b6c2')
 txt('插画微调',213,34,16,'#626c81')
 txt('重置画布',1055,33,15,'#585f71',500,'right')
 const review=s.phase==='review',busy=s.phase==='busy',done=s.phase==='done',edit=s.phase==='edit',scope=s.path.length>0
 for(let i=0;i<2;i++){
  let y=i?275:80,active=i?s.style:s.structure
  c.save();c.strokeStyle=active?blue:'#aab3c8';c.lineWidth=active?2:1.5;c.setLineDash(active?[]:[5,5]);c.beginPath();c.moveTo(324,y+86);c.bezierCurveTo(401,y+86,354,264,432,264);c.stroke();c.restore()
  card(64,y,260,173,16,'white',active?blue:'#dfe3ed')
  c.save();rect(65,y+1,258,121,[15,15,0,0],i?'#080d1d':'#edf1f8');c.clip()
  if(i)c.drawImage(assets.silk,64,y,260,122)
  else c.drawImage(assets.plan,96,y,196,122)
  c.restore()
  rect(76,y+11,26,25,7,i?'#252b3f':'#fff');txt(i?'B':'A',89,y+29,14,i?'#fff':ink,700,'center')
  txt(i?'粒子样片':'结构图',79,y+154,16,ink,600)
  rect(190,y+131,122,33,9,active?'#e9efff':'#f1f3f8')
  txt((active?'✓  ':'＋ ')+(i?'保留蓝光':'锁定鼓阵'),251,y+154,15,active?blue:'#344362',600,'center')
  rect(319,y+81,10,10,5,active?blue:'#a7b0c2','#fff')
 }
 rect(425,257,14,14,7,blue,'#fff')
 const split=432+592*s.split, level=[.20,.42,.65][s.dark]
 c.save();rect(...box,17,'#050919');c.clip()
 let grad=c.createRadialGradient(734,246,15,734,246,350)
 grad.addColorStop(0,'#101e44');grad.addColorStop(.65,'#080f24');grad.addColorStop(1,'#060a16');c.fillStyle=grad;c.fillRect(...box)
 function after(){
  c.save()
  if(scope){c.beginPath();s.path.forEach(p=>c.lineTo(...p));c.closePath();c.clip()}
  c.fillStyle='rgba(3,6,17,'+level+')';c.fillRect(...box)
  if(s.style){
   c.drawImage(assets.glow,...box)
  }
  c.restore()
 }
 c.drawImage(assets.tower,...box)
 if(!s.structure)c.drawImage(assets.drums,...box)
 if(review||done){c.save();if(review){c.beginPath();c.rect(split,80,1024-split,368);c.clip()}after();c.restore()}
 if(s.structure)c.drawImage(assets.drums,...box)
 if(scope&&(edit||busy)){
  c.save();c.lineJoin='round';c.lineCap='round';line(s.path,'#8beaff',2.7)
  if(!s.drawing){c.closePath();c.fillStyle='#488dff22';c.fill();c.stroke()}c.restore()
 }
 if(review){
  line([[split,80],[split,448]],'#fff',1.6)
  rect(split-19,245,38,38,19,'#fff');txt('↔',split,271,21,ink,600,'center')
  txt('原稿',453,112,15,'#fff');txt('修改后',1005,112,15,'#fff',500,'right')
 }else{
  rect(448,95,done?100:88,30,8,'#ffffff1a')
  txt(done?'已保留 · 02':'原稿 · 01',460,116,14,'#eff4ff',600)
  if(edit)txt(scope?'重新圈选  /  点空白清除':'在图上圈出修改范围',1004,426,14,'#c3d2ed',500,'right')
  if(busy){
   rect(575,384,306,46,13,'#1c2950')
   txt(s.progress<.4?'核对修改范围':s.progress<.8?'调整选区明暗':'准备对照图',592,413,16,'#fff')
   rect(712,405,146,5,3,'#576593');rect(712,405,s.progress*146,5,2,'#93dfff')
  }
 }
 c.restore()
 card(64,474,960,112,19,'#fff','#d8dfef')
 const scopeText=(scope?'圈内压暗':'整图压暗')+' '+Math.round(level*100)+'%'
 const mods=[scopeText,s.structure?'保留十二面鼓':'鼓阵可调整',s.style?'保留蓝光':'同步降低蓝光']
 txt(review?'拖动分隔线，对比同一处细节':done?'已保留修改，原稿仍可找回':busy?'正在预览修改':'把社火插画调暗一点',88,514,21,ink,700)
 txt(mods.join('   ·   '),88,558,16,'#50607c')
 if(edit){
  ;['轻微','适中','明显'].forEach((item,i)=>{
   rect(610+i*67,509,63,42,10,i===s.dark?'#e9efff':'#f4f5f9')
   txt(item,641+i*67,536,16,i===s.dark?blue:'#747b8a',600,'center')
  })
 }
 if(review)txt('撤回',774,537,17,ink,600,'center')
 if(!busy){
  rect(844,505,156,50,13,blue)
  txt(review?'保留修改':done?'恢复原稿':'预览修改  ↵',922,537,18,'#fff',700,'center')
 }
 c.restore()
}
return {draw,init,circle,box}
})()
if(typeof module!=='undefined')module.exports=Studio
