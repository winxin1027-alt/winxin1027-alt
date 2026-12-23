// Run node src/build.cjs from a checkout. No network, fonts or packages needed.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const projects = require('./projects.json')
process.chdir(path.join(__dirname, '..'))
const write = (name,data) => fs.writeFileSync(name,data+'\n')
const embed = id => 'data:image/webp;base64,'+fs.readFileSync('assets/'+id+'.webp').toString('base64')
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const identity = ['Yuxin','WHAT IF-Creative Collaboration','build the next chapter!']
const email = 'winxin1027@gmail.com'
const cv = [
  ['Huawei 2012 Labs','UX Design Intern','2026'],
  ['UCAS','Sciences for the Habitat','2024–2027'],
  ['Dalian University of Technology','Environmental Design','2020–2024']
]
const milestones = [
 [96,288,178,'First Principles','of Design'],
 [298,251,130,'Interdisciplinary','Parametric Design'],
 [540,208,93,'Knowledge Modeling','& 3D Reconstruction'],
 [782,182,63,'AI Design Workflows','& Vibe Design'],
 [983,116,34,'AI Experience','Evaluation']
]
const ascent = milestones.map(m=>m.slice(3).join(' ')).concat('NEXT').join(' → ')
const sections = [
 ['Selected Projects',projects.slice(0,4)],
 ['AI Design Practice',projects.slice(4,7)],
 ['Vibe Coding',projects.slice(7)]
]
const alt = p => [p.title,p.body.join(' '),p.skills.join(' · ')].join(' — ')
// Reserve space for the longest description in each row. Keep keyword baselines aligned.
function rowLayout(items){
 const artHeight=175
 const titleY=artHeight+28
 const copyY=titleY+30
 const lineHeight=21.5
 const maxLines=key=>Math.max(...items.map(p=>p[key].length))
 const skillY=copyY+lineHeight*(maxLines('body')-1)+31
 const lastSkillY=skillY+(maxLines('skills')-1)*20
 const buttonY=lastSkillY+21
 const height=items[0].url ? buttonY+buttonHeight+32 : lastSkillY+38
 return {artHeight,titleY,copyY,lineHeight,skillY,buttonY,height}
}
const text = (x,y,s,size,weight=400,fill='#fafafa',spacing=0,align='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" letter-spacing="${spacing}" text-anchor="${align}">${esc(s)}</text>`
const mid = (x,y,...args) => text(x,y,...args,'middle')
const line = (x,y,end,color='#42454a') => `<path d="M${x} ${y}H${end}" stroke="${color}"/>`
const at = (x,y,content) => `<g transform="translate(${x} ${y})">${content}</g>`
const motion = `
  text{font-family:Arial,Helvetica,sans-serif}
  .drift,.pulse,.spark,.climb{animation-iteration-count:infinite;animation-timing-function:ease-in-out}
  .drift,.spark{transform-box:fill-box;transform-origin:center}
  .drift{animation-name:drift;animation-duration:7s}
  .pulse{animation-name:pulse;animation-duration:6s}
  .spark{animation-name:spark;animation-duration:5s;opacity:.34}
  .climb{animation-name:climb;animation-duration:11s}
  @keyframes drift{0%,100%{transform:scale(.89);opacity:0}32%{opacity:.66}85%{transform:scale(1.1);opacity:0}}
  @keyframes pulse{0%,100%{opacity:.43}50%{opacity:1}}
  @keyframes spark{0%,100%{opacity:.11;transform:translate(0,1px)}52%{opacity:.81;transform:translate(0,-2px)}}
  @keyframes climb{0%{stroke-dashoffset:90;opacity:0}10%,78%{opacity:.93}94%,100%{stroke-dashoffset:-1050;opacity:0}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important}.drift,.climb{opacity:0}}
`
const svg = (w,h,body,title) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${esc(title)}</title><style>${motion}</style>
<defs>
<radialGradient id="halo"><stop stop-color="#fff"/><stop offset=".18" stop-color="#81eaff"/><stop offset=".36" stop-color="#008dff" stop-opacity=".95"/><stop offset="1" stop-color="#007aff" stop-opacity="0"/></radialGradient>
<radialGradient id="mist"><stop stop-color="#007aff" stop-opacity="0"/><stop offset=".67" stop-color="#007aff" stop-opacity=".03"/><stop offset=".85" stop-color="#1f94ff" stop-opacity=".21"/><stop offset="1" stop-color="#006aff" stop-opacity="0"/></radialGradient>
</defs><rect width="100%" height="100%" fill="#000"/>${body}</svg>`

function summit(compact=false){
 const route='M96 288 C134 294 153 272 186 280 S259 263 298 251 C331 241 355 235 397 240 S476 264 540 208 C585 189 596 234 660 219 S739 190 782 182 C818 179 845 167 865 149 S908 152 942 133 Q958 123 983 116'
 let result = `<image width="1145" height="382" preserveAspectRatio="none" xlink:href="${embed('ascent')}"/><g fill="none" stroke-linecap="round">`
 for(const [stroke,width,opacity] of [['#006aff',11,.14],['#008cff',5.5,.45],['#22aeff',2.9,1],['#a7e8ff',1.25,1]]){
   result += `<path d="${route}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
 }
 result += `<path class="climb" d="${route}" stroke="#f1fcff" stroke-width="3.7" stroke-dasharray="47 1300"/>
 <path d="M984 116Q1045 111 1101 52" stroke="#53baff" stroke-width="2" stroke-dasharray="3 7"/>
 <path d="M1088 54L1101 52L1099 65" stroke="#66c6ff" stroke-width="2.3"/></g>`+mid(1099,35,'NEXT',17,500,'#63c3ff',1.4)
 milestones.forEach(([x,y,t,a,b],i)=>{
   result+=`<path d="M${x} ${t+39}V${y}" stroke="#a9b7c5" stroke-width="1.1"/><circle class="pulse" style="animation-delay:-${6-i}s" cx="${x}" cy="${y}" r="17" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`
   if(compact)result+=mid(x,t+20,'0'+(i+1),39,400,'#f5f7fa',-.3)
   else for(const [j,label] of [a,b].entries()) result+=mid(x,t+j*25,label,21.8,400,'#f5f7fa',-.28)
 })
 return result
}
function header(){
 let content='<path d="M35 35h35" stroke="#0098ff" stroke-width="7"/>'
 content+=text(965,44,email,19,400,'#afd8ff',-.25,'end')
 content+=text(29,132,identity[0],104,700,'#fff',-5.8)+text(34,182,identity[1],41,700,'#fff',-1.5)+text(36,221,identity[2],25,400,'#c8cdd5',-.3)
 content+=line(35,251,965,'#75797e')
 cv.forEach(([org,field,date],i)=>{
   const y=280+i*43
   content+=text(35,y,org,20,700,'#fafafa',-.42)+text(425,y,field,20,400,'#e4e8ee',-.25)+text(965,y,date,20,400,'#e4e8ee',-.25,'end')+line(35,y+14,965)
 })
 return content+'<g transform="translate(0 394) scale(.87336245)">'+summit()+'</g>'
}
// Stagger low-amplitude highlights. The original illustrations stay still.
function art(p,i,w,h){
 const delay=(i*1.73%7).toFixed(2)
 const dispWidth = Math.min(w-6,h*([286,286,286,286,382,382,382][i]||229)/194)
 let dust=''
 for(let j=0;j<3;j++){
   let dots=''
   for(let k=0;k<14;k++){
     const angle=(k*137.508+j*49+i*29)*Math.PI/180
     const r=.30+.17*Math.abs(Math.sin(k*15.7+j*71+i*25))
     const x=(w/2+Math.cos(angle)*dispWidth*r).toFixed(1)
     const y=(h/2+Math.sin(angle)*h*r).toFixed(1)
     dots+=`<circle cx="${x}" cy="${y}" r="${(k%3)*.19+.4}"/>`
   }
   dust+=`<g class="spark" fill="${j===1?'#d7ecff':'#319fff'}" style="animation-delay:-${(+delay+j*1.7).toFixed(2)}s">${dots}</g>`
 }
 return `<image x="3" width="${w-6}" height="${h}" opacity="${p.level}" xlink:href="${embed(p.id)}"/>
 <ellipse class="drift" cx="${w/2}" cy="${h/2}" rx="${dispWidth*.45}" ry="${h*.46}" fill="url(#mist)" style="animation-delay:-${delay}s"/>${dust}`
}
const demoColumns=3
const buttonHeight=42
// The README links the entire SVG. Give the link a visible, always-on label.
function demoButton(x,y){
 const width=960/demoColumns-30
 return at(x,y,`<defs><linearGradient id="launch" x2="100%" y2="35%">
   <stop stop-color="#0c325c"/><stop offset="1" stop-color="#061c36"/>
 </linearGradient></defs>
 <rect x=".5" y=".5" width="${width-1}" height="${buttonHeight-1}" rx="9" stroke="#337ec7" fill="url(#launch)"/>
 ${text(14,26.5,'Open demo',15.5,700,'#e7f4ff',-.3)}
 <path transform="translate(${width-32} 11)" d="M4 16 16 4M5 4h11v11" fill="none" stroke="#69c2ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`)
}
function tile(p,w,row,col){
 const i=projects.indexOf(p), isDemo=!!p.url
 // Align each linked tile with the columns of the 960-unit grid above it.
 const left=isDemo ? 35-40*col/demoColumns : 15
 const size=p.id==='shehuo'?19:21.3
 let content=at(0,1,art(p,i,w,row.artHeight))
 content+=text(left,row.titleY,p.title,size,700,'#fafafa',-.55)
 p.body.forEach((s,k)=>{content+=text(left,row.copyY+row.lineHeight*k,s,15.5,400,'#b1b5bb',-.1)})
 p.skills.forEach((s,k)=>{content+=text(left,row.skillY+20*k,s,14.6,400,'#81c5ff',-.12)})
 if(isDemo)content+=demoButton(left,row.buttonY)
 return content
}
function section(title){
 return line(35,0,965,'#696f75')+text(34,53,title,36,700,'#fff',-1.43)
}
const mdImg=(name,w,desc)=>`<img align="top" width="${w}%" src="assets/${name}.svg" alt="${esc(desc)}">`
function readme(){
 const topAlt = [...identity,email,...cv.map(x=>x.join(' · ')),ascent,...sections.slice(0,2).flatMap(([title,items])=>[title,...items.map(alt)]),'Vibe Coding'].join('. ').replace('!.','!')
 let top=header(), y=738
 for(const [title,items] of sections.slice(0,2)){
   top+=at(0,y,section(title))
   const w=960/items.length,row=rowLayout(items)
   items.forEach((p,i)=>{top+=at(20+i*w,y+78,tile(p,w,row))})
   y+=78+row.height
 }
 top+=at(0,y,section('Vibe Coding'))
 write('assets/profile.svg',svg(1000,y+71,top,'Yuxin · Projects and AI design practice'))
 // A named anchor keeps GitHub from adding a link to the raw image.
 let md='<a id="portfolio">'+mdImg('profile',100,topAlt)+'</a>'
 const demos=sections[2][1],demoLayout=rowLayout(demos)
 const w=1000/demoColumns
 for(const [i,p] of demos.entries()){
   write('assets/'+p.id+'-demo.svg',svg(w,demoLayout.height,tile(p,w,demoLayout,i%demoColumns),alt(p)))
   md+=`<a href="${p.url}" target="_blank" rel="noopener noreferrer">${mdImg(p.id+'-demo',(100/demoColumns).toFixed(4),'Open demo for '+alt(p))}</a>`
 }
 write('README.md','<div align="center">\n'+md+'\n</div>')
}
function page(){
 const cvRows=cv.map(([org,f,y])=>`<div><strong>${org}</strong><span>${f}</span><time>${y}</time></div>`).join('\n')
 const groups=sections.map(([title,items])=>{
  const cards=items.map(p=>{
   const name=esc(p.title)
   const action=p.url?`\n  <a class="launch" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-describedby="about-${p.id}">Open demo<span class="sr"> for ${name} (opens in a new tab)</span><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 16 4M5 4h11v11"/></svg></a>`:''
   return `<article class="work${p.url?' demo':''}" style="--level:${p.level}">
  <div class="art"><img src="assets/${p.id}.webp" alt=""></div>
  <h3>${name}</h3>
  <div class="skills">${p.skills.map(esc).join('<br>')}</div>
  <button type="button" class="preview" aria-label="About ${name}" aria-expanded="false" aria-controls="about-${p.id}"></button>${action}
  <div class="summary" id="about-${p.id}"><p>${esc(p.body.join(' '))}</p></div>
</article>`
  }).join('\n')
  const columns=items[0].url?demoColumns:items.length
  return `<section><h2>${title}</h2><div class="grid grid${columns}">\n${cards}\n</div></section>`
 }).join('\n')
 const labels=milestones.map(m=>'<li>'+esc(m.slice(3).join(' '))+'</li>').join('')+'<li>NEXT</li>'
 write('assets/summit.svg',svg(1145,382,summit(),ascent))
 write('assets/summit-small.svg',svg(1145,382,summit(true),ascent))
 write('index.html',`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#000000"><title>Yuxin · Creative Collaboration</title>
<meta name="description" content="Yuxin’s design projects, AI design practice and six interactive prototypes, including Before Enter.">
<link rel="stylesheet" href="style.css?v=drift3"><script src="waves.js?v=drift2" defer></script></head>
<body><main>
<header>
<div class="mark"></div><span class="email">${email}</span>
<h1>${identity[0]}</h1>
<p class="role">${identity[1]}</p>
<p class="tag">${identity[2]}</p>
<div class="cv">${cvRows}</div></header>
<figure><picture><source media="(max-width:740px)" srcset="assets/summit-small.svg"><img class="terrain" width="1145" height="382" src="assets/summit.svg" alt="${esc(ascent)}"></picture>
<ol aria-label="Design journey">${labels}</ol></figure>
${groups}
</main></body></html>`)
}
assert.equal(projects.length,13)
assert(projects.slice(0,7).every(p=>!p.url))
assert(projects.slice(7).every(p=>p.id==='before-enter'
 ? p.url==='https://winxin1027-alt.github.io/winxin1027-alt/before-enter-v5/'
 : /^https:\/\/[\w-]+\.vercel\.app\/$/.test(p.url)))
readme()
page()
