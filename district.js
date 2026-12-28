import {T,texture,image,group,box,oval,cyl,gem,panel,pool,PI,sin,cos,abs,max,min,shape} from './stage.js?v=cast3d-01'
import {doors,blocks,roads} from './layout.js?v=cast3d-01'
import {signalState} from './drive.js?v=cast3d-01'
const [sky,logoImg,front,extra,book,interiors,other,art]=await Promise.all(['breeze.webp','logo.png','shops.png','more.png','bookfront.webp','interiors.webp','extras.webp','puzzle-cover.webp'].map(image))
export {sky}
export const logo=texture(480,160,c=>c.drawImage(logoImg,0,0,480,160),.86)
const navy=0x203259,white=0xfff2cd,gold=0xffbf27,ink=0x2c355c
let seed=828
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function slice(img,i){
 let n=i===-1?1:2,w=img.width/n,h=img.height/n
 const size=Math.floor(min(w,h))-6
 return texture(size,size,c=>c.drawImage(img,i===-1?3:i%2*w+3,i<2?3:h+3,w-6,h-6,0,0,size,size),.34)
}
export function sign(text,bg='#25245b',color='white'){
 return texture(1024,216,c=>{c.scale(2,2);c.fillStyle=bg;c.fillRect(0,0,512,108)
  c.font='italic 900 64px Arial';c.textAlign='center';c.fillStyle=color;c.fillText(text,256,77,470)
 },.72)
}
export const shadow=texture(64,64,g=>{
 const grad=g.createRadialGradient(32,32,3,32,32,32)
 grad.addColorStop(0,'#191039a0');grad.addColorStop(.64,'#1c154365');grad.addColorStop(1,'#1c154300')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
})
const sunshine=texture(96,96,g=>{
 const grad=g.createRadialGradient(48,48,4,48,48,48)
 grad.addColorStop(0,'#ffdf70a3');grad.addColorStop(1,'#ffd05000')
 g.fillStyle=grad;g.fillRect(0,0,96,96)
})
const panels=[front,front,front,front,extra,extra,extra,null,book].map((im,i)=>im&&slice(im,i===8?-1:i%4))
const finishes=[0x4bdba6,0xff6043,0xff9942,0xffd349,0xff789b,0xff9956,0x5bded2,0x8484dd,0x537ae4]
const stone=[0xfdf1cf,0xffac72,0xff6862,0x42cec7,0xa692ff,0xffc849,0x81b8ed]
const billboard=texture(768,320,(c,w,h)=>{
 c.drawImage(art,0,-18,w,455);c.drawImage(logoImg,32,34,224,74)
 c.font='italic 900 68px Arial';c.fillStyle='white';c.fillText('ROBOT',27,194);c.fillStyle='#ffd241';c.fillText('RALLY',27,260)
},.66)
const lightWindows=texture(768,1024,g=>{g.scale(2,2)
 for(let j=0;j<10;j++)for(let k=0;k<6;k++)if((j*155+k*67)%19<6){
  g.fillStyle=j%2?'#ffe297':'#ffc36b';g.fillRect(k*64+4,j*52+7,58,42)
  g.fillStyle='#714760';g.fillRect(k*64+29,j*52+7,3,42)
 }
},1)
const buildingTex=Array.from({length:5},(_,i)=>texture(768,1024,g=>{g.scale(2,2);const w=384,h=512
 let grad=g.createLinearGradient(0,0,w,h)
 grad.addColorStop(0,['#3ac5e7','#939fff','#5ab7ed','#57dccf','#5ba9fa'][i]);grad.addColorStop(1,'#263768')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let j=0;j<10;j++)for(let k=0;k<6;k++){
  let x=k*64,y=j*52
  g.fillStyle=rnd()<.13?'#fff1b977':'#21127030';g.fillRect(x+1,y+1,61,48)
  g.fillStyle='#11295c';g.fillRect(x,y,3,52);g.fillRect(x,y,64,5)
  g.fillStyle='#95e7ff';g.fillRect(x,y+5,64,2)
 }
 g.fillStyle='#ffffff2a';g.transform(1,0,-.55,1,0,0);g.fillRect(230,0,105,520);g.fillRect(350,0,35,520)
},.26))
const roadTex=texture(1536,1536,(g,w)=>{
 const scale=w/112
 g.translate(w/2,w/2);g.scale(scale,scale)
 const rect=(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(x,z,w,h)}
 rect(-56,-56,112,112,'#f3d1ad')
 for(let i=-55;i<56;i+=1.5){
  rect(i,-56,.045,112,'#885e7770');rect(-56,i,112,.045,'#885e7770')
 }
 for(let r of roads)for(let i=0;i<2;i++){
  rect(r-5.65,-56,11.3,112,'#fff1cd');g.rotate(PI/2)
 }
 for(let r of roads)for(let i=0;i<2;i++){
  rect(r-5.35,-56,10.7,112,'#505980');g.rotate(PI/2)
 }
 for(let i=0;i<28000;i++)rect(rnd()*112-56,rnd()*112-56,rnd()*.21,.07,i%2?'#00064120':'#ffffff1c')
 for(let j=0;j<2;j++){
  for(let r of roads){
   for(let q of [-44,0])for(let s of [-1,1]){
    rect(r+s*.15,q+7,.105,30,'#ffcb39')
    rect(r+s*5.12,q+7,.129,30,'#fefbdb')
    for(let z=9;z<37;z+=4)rect(r+s*2.82,q+z,.102,1.95,'#dde6fa')
   }
   for(let q of roads)for(let s of [-1,1]){
    for(let i=0;i<10;i++)rect(r-4.81+i,q+s*6-.76,.57,1.52,'#fff7e5')
    rect(r+(s>0?.15:-5.1),q+s*7.21,4.88,.15,'#fff7e5')
   }
  }
  g.rotate(PI/2)
 }
 for(let [x,z] of blocks){
  g.fillStyle='#35256a40';g.beginPath()
  for(let [u,v] of [[0,24],[-4,21],[-4,-3],[20,-3],[24,0]])g.lineTo(x+u,z+v)
  g.fill()
  g.shadowColor='#352261a0';g.shadowBlur=15;rect(x,z,24,24,'#473562');g.shadowBlur=0
 }
})
function flat(g,tex,x,y,z,w,h){
 let o=panel(g,tex,x,y,z,w,h);o.rotation.x=-PI/2;return o
}
function foliage(p,x,y,z,w,i){
 const shades=[0x147753,0x209b56,0x56c943,0x94de3b,0xb6ec43]
 const b=gem(p,shades[i%5],x,y,z,w,w*.86,w*.91)
 b.rotation.set(rnd(),rnd(),rnd());return b
}
export function bush(g,flowers){
 for(let i=0;i<13;i++){
  let a=i*2.41,k=i/13
  foliage(g,.73*k*sin(a),.767-.44*k,.72*k*cos(a),.49-.17*k,abs(3-i%4))
  if(flowers&&i%2===0){
   let f=group(g,(.46+.49*k)*sin(a),1.14-k*.68,(.46+.49*k)*cos(a))
   f.rotation.y=a
   for(let j=0;j<5;j++)gem(f,0xff6033,.082*cos(j*1.257),.082*sin(j*1.257),0,.071)
   gem(f,0xffda23,0,0,.049,.06)
  }
 }
}
const leaf=new T.BufferGeometry(),verts=[]
for(let i=0;i<=6;i++){
 let k=i/6,z=2.65*k,y=2.8*k-3.69*k*k,w=.47*sin(k*PI)+.014
 verts.push(-w,y-.5*w,z,0,y,z,w,y-.5*w,z)
}
leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3))
let ids=[]
for(let a=0;a<18;a+=3)ids.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)
leaf.setIndex(ids);leaf.computeVertexNormals()
export function palm(g,h){
 const size=h/6
 for(let i=0;i<8;i++){
  const r=size*(.24-i*.013)
  cyl(g,i%2?0xb15c37:0xce7942,sin(i*.51)*.15,(i+.5)*h/8,0,r,h/8+.045,r*.81,7)
 }
 const top=group(g,0,h,0)
 for(let i=0;i<12;i++){
  const l=shape(top,leaf,[0x14ad79,0x29c660,0x89dd36,0x05a555][i%4],0,0,0,size,size,size)
  l.rotation.order='YXZ';l.rotation.y=i*2.4;l.rotation.x=.32-i*.105;l.both=true
 }
 for(let i=0;i<4;i++)gem(g,0x98512b,.23*cos(i*1.57),h-.18,.23*sin(i*1.57),size*.19)
 return top
}
const officeNames=new Map(),letters=new Map()
const glass=Array.from({length:3},(_,i)=>texture(768,720,(c,w,h)=>{
 const tint=c.createLinearGradient(0,0,0,h)
 tint.addColorStop(0,['#396d9b','#2f5b8e','#454e8d'][i])
 tint.addColorStop(.42,['#68baca','#82b6d9','#94acd9'][i])
 tint.addColorStop(.48,'#617ea4')
 tint.addColorStop(1,'#213259')
 c.fillStyle=tint;c.fillRect(0,0,w,h)
 for(let k=0;k<10;k++){
  let y=270+Math.sin(k*1.78+i)*86
  c.fillStyle='#26376b60';c.fillRect(k*81,y,80,500)
  c.fillStyle='#ffedcc33';for(let u=y+8;u<520;u+=24)c.fillRect(k*81+4,u,70,9)
 }
 c.fillStyle='#16294c99';c.fillRect(0,614,768,106)
 c.fillStyle='#e7fbff22';c.transform(1,0,-.44,1,0,0)
 for(let x of [236,723]){c.fillRect(x,0,102,h);c.fillRect(x+119,0,24,h)}
},.25))
function fascia(t){
 if(letters.has(t))return letters.get(t)
 const [label,bg,fg,trim]=[
  ['STARBUCKS','#084438','#fffdf5','#e9c682'],
  ['McDonald’s','#bd1220','#fff8ef','#ffcc22'],
  ['NIKE','#202030','#fff9ef','#ffca8d'],
  ['LEGO','#d71921','#ffffff','#ffea37'],
  ['DUNKIN’','#fff1db','#ed520e','#fa3576'],
  ['Apple','#485267','#ffffff','#cadce9'],
  ['adidas','#1c1c2b','#ffffff','#fff9eb'],null,
  ['CoderU Book Store','#101f43','#ffde8b','#e2b669']
 ][t]
 const art=texture(1792,192,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  const glint=c.createLinearGradient(0,0,0,h)
  glint.addColorStop(0,'#00000055');glint.addColorStop(.22,'#ffffff22');glint.addColorStop(1,'#00000024')
  c.fillStyle=glint;c.fillRect(0,0,w,h)
  c.font=t===8?'bold 144px Georgia,serif':t===5?'500 142px Arial,sans-serif':(t===2||t===3?'italic ':'')+'900 140px Arial,sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  let space=(w-min(c.measureText(label).width,w-250))/2-66
  c.fillStyle=trim
  for(let x of [45,w-space])for(let y of [88,108])c.fillRect(x,y,space-45,5)
  for(let y of [5,h-10])c.fillRect(0,y,w,5)
  c.shadowColor='#030b2366';c.shadowOffsetY=5;c.shadowBlur=6
  if(t===3){c.lineWidth=15;c.strokeStyle='#1b1c28';c.strokeText(label,w/2,104)}
  c.fillStyle=fg;c.fillText(label,w/2,104,w-250)
 },.62)
 letters.set(t,art)
 return art
}
// The display remains lit below the fascia while the upper storeys
// fall into cool dusk. All branches of one chain share a single map.
const showroom=new Map(),switches=[]
function storeLights(mesh,kind){
 const day=mesh.paint
 if(!showroom.has(day)){
  const night=texture(day.w,day.h,(ctx,w,h)=>{
   const im=ctx.createImageData(w,h)
   im.data.set(new Uint8ClampedArray(day.data.buffer))
   ctx.putImageData(im,0,0)
   ctx.scale(w,h)
   const office=kind===7,top=office?0:kind===8?.55:.735
   if(office){
    const window=ctx.createLinearGradient(0,0,0,1)
    window.addColorStop(0,'#34486dbb');window.addColorStop(.26,'#67889d77')
    window.addColorStop(.29,'#ffc97a88');window.addColorStop(.87,'#f2af6155');window.addColorStop(1,'#412744bb')
    ctx.fillStyle=window;ctx.fillRect(0,0,1,1)
    ctx.fillStyle='#fff5cf';for(let x of [.165,.50,.835])ctx.fillRect(x-.081,.305,.162,.014)
   }else{
    const tint=ctx.createLinearGradient(0,0,0,1)
    tint.addColorStop(0,'#0c163889');tint.addColorStop(top-.02,'#1114397a')
    tint.addColorStop(top+.028,'#160a2300');tint.addColorStop(1,'#ff982412')
    ctx.fillStyle=tint;ctx.fillRect(0,0,1,1)
   }
   ctx.globalCompositeOperation='screen'
   for(const x of [.18,.50,.82]){
    ctx.save();ctx.translate(x,top+(1-top)*.43);ctx.scale(.207,(1-top)*.69)
    const light=ctx.createRadialGradient(0,0,.07,0,0,1)
    light.addColorStop(0,office?'#ffdd8c55':'#ffbc5766')
    light.addColorStop(.6,'#ff9e3330');light.addColorStop(1,'#ffb64b00')
    ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
  },1)
  showroom.set(day,night)
 }
 switches.push({mesh,day,night:showroom.get(day)})
}
const spill=texture(128,128,(g,w,h)=>{
 const q=g.createRadialGradient(64,64,2,64,64,64)
 q.addColorStop(0,'#ffdf92a6');q.addColorStop(.46,'#f9c06968');q.addColorStop(1,'#ffb43a00')
 g.fillStyle=q;g.fillRect(0,0,w,h)
},.94)

function frontBay(bay,p,awnings){
 const g=group(bay),color=finishes[p.theme]||stone[p.id%7]
 if(p.theme!==7){
  storeLights(panel(g,panels[p.theme],0,4.92,.045,11.9,9.84),p.theme)
  const t=p.theme,book=t===8,signY=book?5.04:t>=4?3.44:3.19
  const frame=book?0xc18a40:0x313248,doorH=book?4.29:2.46,halfW=book?1.69:1.14
  box(g,frame,0,signY,.156,11.68,1.26,.22)
  panel(g,fascia(t),0,signY,.275,11.62,1.21).glow=1
  for(const side of [-1,1]){
   box(g,frame,side*halfW,doorH/2,.104,.095,doorH,.112)
   box(g,frame,side*.037,doorH/2,.096,.063,doorH,.093)
   box(g,0xffce72,side*.147,1.19,.215,.048,.68,.061)
   for(let y of [.89,1.49])box(g,frame,side*.147,y,.136,.061,.061,.17)
   if(book)continue
   for(let y of [5.64,8.17]){
    box(g,0x283952,side*3.4,y+.43,.46,3.98,.05,.07)
    for(let x=-2;x<=2;x++)box(g,white,side*3.4+x*.96,y+.21,.46,.046,.42,.052)
   }
  }
  box(g,frame,0,doorH,.11,2*halfW+.1,.09,.13)
  for(let s of [-1,1])box(g,white,s*5.88,4.94,.07,.24,10,.27)
  box(g,color,0,4.06,.24,11.75,.22,.62)
  if(p.theme!==8)for(const side of [-1,1]){
   const shade=group(g,side*3.91,2.62,.456)
   awnings.push({shade,p,side})
   for(let j=-3;j<=3;j++){
    const cloth=j%2?color:white
    box(shade,cloth,j*.49,0,0,.49,.108,.98).rotation.x=.361
    box(shade,cloth,j*.49,-.244,.406,.487,.19,.092)
   }
   const pot=group(g,side*5.323,0,.478)
   cyl(pot,0x9f4c31,0,.29,0,.306,.58,.419)
   cyl(pot,0xff9950,0,.55,0,.46,.15)
   for(let j=0;j<5;j++)foliage(pot,sin(j*2)*.221,.93+sin(j*3)*.22,cos(j*2)*.22,.36,j%3+1)
  }
  box(g,white,0,9.91,.13,12,.32,.64)
  if(p.theme!==8){
   for(let y of [5.58,8.11]){
    box(g,white,0,y,.27,11.9,.134,.83)
    box(g,color,0,y-.103,.27,11.8,.11,.7)
   }
  }
 }else{
  box(g,stone[p.id%7],0,2.65,.045,11.93,5.3,.08)
  for(let s of [-1,1]){
   box(g,navy,s*3.74,2,.11,3.96,3.7,.17)
   storeLights(panel(g,glass[p.id%3],s*3.74,2,.21,3.66,3.39),7)
   for(let x of [-.61,.61])box(g,navy,s*3.74+x,2,.23,.065,3.4,.069)
   box(g,navy,s*3.74,2.96,.23,3.71,.061,.074)
   box(g,white,s*3.74,.26,.254,4,.12,.33)
  }
  box(g,ink,0,1.6,.18,3.08,3.2,.2)
  for(let s of [-1,1]){
   box(g,0x4384ab,s*.737,1.58,.289,1.38,2.97,.09)
   box(g,gold,s*.135,1.36,.396,.072,.74,.102)
  }
  box(g,white,0,3.51,.329,3.74,.19,1.054)
  if(!officeNames.has(p.name))officeNames.set(p.name,sign(p.name.toUpperCase()))
  panel(g,officeNames.get(p.name),0,4.202,.148,4.87,1.036).glow=1
  box(g,white,0,5.18,.22,11.92,.25,.56)
 }
}
export function buildCity(){
 const stage=group(),city=group(stage),awnings=[],signals=[],canopy=[],lamps=[],balloons=[],windows=[]
 flat(city,roadTex,0,0,0,112,112)
 for(const [i,[x,z]] of blocks.entries()){
  box(city,stone[i],x+12,5,z+12,24,10,24)
  for(let j=0;j<4;j++){
   let k=i*4+j,X=x+6+j%2*12,Z=z+6+12*(j>>1),h=3+((k*13)%6)*3
   const g=group(city,X,10,Z);g.reach=h+10
   box(g,stone[k%7],0,h/2,0,10.7,h,10.7)
   for(let s=0;s<4;s++){
    let q=group(g);q.rotation.y=s*PI/2
    panel(q,buildingTex[k%5],0,h/2,5.366,9.4,h)
    windows.push(panel(q,lightWindows,0,h/2,5.389,9.4,h))
    for(let r=0;r<h;r+=3)box(q,white,0,r,5.38,10.77,.164,.31)
    if((k+s)%4===1)panel(q,billboard,0,2.54,5.69,9.7,4.07)
   }
   box(g,white,0,h,0,11,.39,11)
   box(g,navy,0,h+.58,0,7,1.18,6)
   if(k%3===0)cyl(g,gold,0,h+2.7,0,.145,4,.075)
  }
 }
 for(let p of doors){
  let bay=group(city,p.wallX,0,p.wallZ);bay.rotation.y=Math.atan2(p.nx,p.nz)
  bay.reach=21
  if(abs(p.wallX)>50||abs(p.wallZ)>50){
   const h=p.theme===8?10:8+p.id%4*2
   box(bay,stone[p.id%7],0,h/2,-6,13.98,h,11.98)
   if(p.theme!==8){
    panel(bay,buildingTex[p.id%5],0,(h+5)/2,.035,12.78,h-5)
    box(bay,white,0,h,.01,14,.29,.84)
   }
  }else if(p.theme===7)panel(bay,buildingTex[p.id%5],0,7.54,.039,11.7,4.84)
  frontBay(bay,p,awnings)
  const book=p.theme===8,office=p.theme===7
  const poolGroup=group(stage,p.wallX,0,p.wallZ)
  poolGroup.rotation.y=bay.rotation.y;poolGroup.range=42;poolGroup.reach=10
  lamps.push(poolGroup)
  pool(poolGroup,spill,0,.49,office?7:9.6,7,.032)
  for(let side of [-1,1]){
   const x=side*(office?1.72:book?1.96:p.theme===0?1.54:1.41),y=book?2.76:office?2.31:p.theme===0?1.84:1.93
   if(p.theme!==0){
   box(bay,0x243454,x,y,.225,.205,.482,.215)
   box(bay,0xffeca0,x,y,.326,.138,.335,.112).glow=1
   for(let s of [-1,1])box(bay,0xbd8644,x,y+s*.184,.321,.196,.04,.16)
   }
   if(!office)pool(poolGroup,spill,3.69*side,.55,4.8,4.1,.033)
  }
 }
 for(let i=0;i<44;i++){
  const g=group(city,sin(i*2.4)*99,0,cos(i*2.4)*99),h=17+27*rnd()
  g.rotation.y=i*2.4
  box(g,0x5474ae,0,h/2,0,10,h,12)
  panel(g,buildingTex[i%5],0,h*.5,-6.02,9.65,h,PI)
  box(g,0x85b2ef,0,h,0,7,3,8)
 }
 for(let r of roads){
  for(let s of [-1,1])for(let [i,q] of [-34,-22,-10,10,22,34].entries()){
   let x=r+s*6.48,z=q
   if(r===0&&(s<0&&q>0||s>0&&q===10))continue
   let g=group(stage,x,0,z);g.occluder=true;g.reach=12;g.range=64
   pool(g,shadow,-.76,-.27,3.93,1.78)
   if(i%3!==1)canopy.push(palm(g,5.42+1.05*(i%3)))
   else{
    cyl(g,0x9c5338,0,1.57,0,.254,3.3,.197)
    for(let j=0;j<12;j++)foliage(g,1.34*sin(2.4*j),3.6+1.64*rnd(),1.18*cos(2.4*j),1.46,j%4+1)
   }
  }
  for(let q of [-29,-16,16,29]){
   const g=group(stage,q,0,r-6.42);g.occluder=true;g.reach=6;g.range=58
   cyl(g,ink,0,2.06,0,.089,4.1,.06);cyl(g,navy,0,.37,0,.21,.74,.142)
   box(g,navy,0,4.17,.38,.28,.17,1.06)
   box(g,0xfff1a1,0,4.053,.63,.224,.093,.52).glow=1
   lamps.push(pool(g,spill,0,1.57,6.5,7.3,.036))
  }
  for(let q of roads)for(let k=0;k<4;k++){
   const pivot=group(stage,r,0,q);pivot.rotation.y=k*PI/2
   let g=group(pivot,5.51,0,6.11);g.reach=5;g.range=64;g.post=true
   cyl(g,ink,0,1.96,0,.094,3.95,.074)
   box(g,0x182240,0,3.37,0,.546,1.462,.38)
   box(g,0x374368,0,3.37,-.105,.572,1.52,.29)
   for(let i=-1;i<2;i++)box(g,0x202946,0,3.37+i*.38,-.264,.355,.066,.066)
   box(g,0xffc715,0,4.108,-.095,.601,.068,.362)
   for(let i=0;i<3;i++){
    const bulb=cyl(g,0x353457,0,3.79-i*.423,.205,.18,.071);bulb.rotation.x=PI/2
    signals.push({bulb,axis:k%2===0,i})
   }
  }
 }
 for(let i=0;i<6;i++){
  const b=group(stage)
  for(let j=0;j<10;j++)oval(b,j%2?white:[0xf35346,0x7151f4,0x00cabf][i%3],1.62*sin(j*.628),0,1.62*cos(j*.628),1.01,3.48,1.01)
  cyl(b,navy,0,-2.9,0,.63,1.35,1.36)
  box(b,gold,0,-4.17,0,1.29,1.08,1.22)
  balloons.push(b)
 }
 city.updateMatrixWorld()
 city.fixed=true
 return {city:stage,step(t,dark,eye){
  for(const {shade,p,side} of awnings){
   const x=eye.x-p.wallX,z=eye.z-p.wallZ
   const across=abs(x*p.nz-z*p.nx-side*3.91)
   shade.visible=across>2.14||x*p.nx+z*p.nz>1.34||eye.y<2.05||eye.y>3.17
  }
  const states=[signalState(t,false),signalState(t,true)]
  for(const {bulb,axis,i} of signals){
   let on=states[+axis]===['red','amber','green'][i]
   bulb.paint=on?[0xff363a,0xffb91e,0x16ff9a][i]:0x38354a;bulb.glow=+on
  }
  for(let [i,g] of canopy.entries())g.rotation.z=.052*sin(t*1.8+i)
  for(let g of lamps)g.visible=dark>.34
  for(const {mesh,day,night} of switches)mesh.paint=dark>.32?night:day
  for(let [i,o] of windows.entries())o.visible=dark>.34+(i%7)*.074
  for(let [i,g] of balloons.entries()){
   let a=i*1.05+t*.011
   g.position.set(sin(a)*61,18+5*sin(a*6+t*.33),cos(a)*61);g.rotation.y=a
  }
 }}
}

const displays=[0,1,2,3,4,5,6,7].map(i=>slice(i<4?interiors:other,i%4))
const books=texture(1024,1024,g=>{g.scale(2,2)
 g.fillStyle='#462441';g.fillRect(0,0,512,512)
 for(let j=0;j<6;j++){
  for(let i=0;i<32;i++){
   let h=39+rnd()*36
   g.fillStyle=['#fc853a','#7139ab','#1eafaf','#2b66ae','#f5c332','#cf3263'][floorRand(6)]
   g.fillRect(i*16,j*85+77-h,14,h);g.fillStyle='#ffdb9288';g.fillRect(i*16,j*85+82-h,14,4);g.fillRect(i*16,j*85+65,14,2)
  }
  g.fillStyle='#d28049';g.fillRect(0,j*85+77,512,8)
 }
})
function floorRand(n){return Math.floor(rnd()*n)}
const exit=sign('EXIT','#167f68'),desk=sign('SERVICE','#643452','#fff0b0')
export function roomSet(p){
 const g=group(),t=p.theme,accent=finishes[t]
 g.fixed=true
 box(g,0xfad59d,0,-.09,0,19,.18,19)
 for(let i=-8;i<=8;i++)box(g,0xd99969,0,.005,i,18,.006,.018)
 box(g,accent,0,.016,.5,10,.023,11)
 for(let s of [-1,1]){
  box(g,white,4.81*s,.033,.5,.053,.013,10.67)
  box(g,white,0,.033,.5+5.31*s,9.62,.013,.057)
 }
 box(g,0xffebc3,0,6.11,0,19,.22,19)
 for(let i=0;i<4;i++){
  let wall=group(g);wall.rotation.y=PI/2*i
  const z=i?-9:-8
  box(wall,0xba7648,0,3,z-.12,18.3,6,.24)
  for(let x=-9;x<=9;x+=.48)box(wall,0xcb8557,x,3,z,.411,5.95,.077)
  for(let x of [-6,0,6]){
   if(i===2&&x===0)continue
   if(t===8||x===0){
    panel(wall,t===8?books:displays[t],x,2.56,z+.11,5.8,5.12)
    for(let s of [-1,1])box(wall,0x693945,x+s*2.93,2.59,z+.12,.13,5.3,.4)
    box(wall,0x70362e,x,5.15,z+.11,6,.15,.44)
   }else{
    box(wall,ink,x,3.19,z+.116,.48,1.84,.27)
    box(wall,0xfff2b4,x,3.19,z+.24,.242,1.52,.16).glow=1
   }
  }
  box(wall,0x79403e,0,.17,z+.08,18,.34,.23)
  if(i===2){
   box(wall,ink,0,1.8,z+.2,3.48,3.6,.2)
   for(let s of [-1,1])box(wall,0x83c3de,.8*s,1.75,z+.34,1.48,3.3,.12)
   panel(wall,exit,0,4,z+.27,2.62,.6)
  }
 }
 panel(g,sign(p.name.toUpperCase()),0,5.32,-7.64,6.13,1.16)
 box(g,0x7d3835,-3.4,.534,-2.32,3.26,1.055,.74)
 box(g,0xffbb63,-3.4,1.084,-2.32,3.47,.112,.89)
 panel(g,desk,-3.4,.571,-1.93,1.95,.43)
 box(g,ink,-4.48,1.341,-2.278,.58,.435,.177)
 for(let x of [-6.7,-3.65,3.65,6.7])for(let z of [-4,3]){
  cyl(g,navy,x,5.29,z,.022,1.54)
  cyl(g,navy,x,4.54,z,.499,.42,.158)
  cyl(g,0xffe88a,x,4.33,z,.465,.047).glow=1
 }
 return g
}
const goldPiece=new T.Shape()
goldPiece.moveTo(-.4,-.4);goldPiece.lineTo(-.15,-.4);goldPiece.bezierCurveTo(-.31,-.08,.31,-.08,.15,-.4);goldPiece.lineTo(.4,-.4);goldPiece.lineTo(.4,-.15);goldPiece.bezierCurveTo(.78,-.33,.78,.33,.4,.15);goldPiece.lineTo(.4,.4);goldPiece.lineTo(.15,.4);goldPiece.bezierCurveTo(.33,.78,-.33,.78,-.15,.4);goldPiece.lineTo(-.4,.4);goldPiece.lineTo(-.4,.15);goldPiece.bezierCurveTo(-.08,.31,-.08,-.31,-.4,-.15);goldPiece.closePath()
const piece=new T.ExtrudeGeometry(goldPiece,{depth:.11,bevelSize:.035,bevelThickness:.034,bevelSegments:2,curveSegments:7})
export function hidingSpot(parent,p){
 const root=group(parent,p.x,0,p.z),body=group(root),tree=p.kind==='tree',chest=p.kind==='box'
 root.reach=6;root.range=60
 const spark=[],prize=shape(root,piece,0xffc20d,0,0,0)
 prize.glow=.37
 let lid
 if(tree)palm(body,3.27)
 else if(!chest)bush(body,true)
 else{
  lid=group(body,0,.777,-.464)
  box(body,0x097786,0,.428,0,1.44,.707,.964)
  box(lid,0x0aa5b2,0,.192,.464,1.44,.37,.964)
  for(let x of [-.573,.573]){
   box(body,gold,x,.428,0,.187,.747,1.017)
   box(lid,gold,x,.193,.464,.187,.408,1.017)
  }
  for(let y of [.108,.707])box(body,gold,0,y,0,1.546,.13,1.048)
  box(body,ink,0,.699,.537,.407,.446,.078).rotation.z=.785
  box(body,gold,0,.699,.575,.307,.312,.119).rotation.z=.785
  box(body,0xfffacc,0,.699,.64,.118,.118,.058).rotation.z=.785
 }
 const sh=pool(root,shadow,0,0,2.36,1.89,.052)
 for(let i=0;i<10;i++){
  const star=group(root)
  gem(star,0xffee6d,0,0,0,.034,.179,.032).glow=1
  gem(star,0xffffff,0,0,0,.11,.035,.039).glow=1
  spark.push(star)
 }
 return {root,step(state){
  const t=state.time,done=state.found.has(p.tile),open=state.opening?.spot===p,phase=open?state.opening.phase:0
  body.visible=sh.visible=!done||tree||chest
  if(chest)lid.rotation.x=done?-1.5:-min(1,phase*2.6)*1.67
  else body.rotation.z=sin(phase*33)*sin(phase*PI)*.172
  const h=tree?2.89:chest?1.33:1.19
  prize.visible=!done&&(tree||open)
  prize.position.set(.43*sin(phase*PI),tree?h+.14*sin(t*2)-1.43*phase*phase:h+sin(phase*2)*1.19,tree?.56:0)
  prize.rotation.y=-state.angle+phase*PI*2+.32*sin(t*2)
  prize.rotation.z=.148*sin(3*t)
  prize.scale.setScalar(tree?.66+phase*.42:min(1,phase*3))
  for(let [i,s] of spark.entries()){
   s.visible=!done
   let a=2.4*i+t,b=(t*.76+i*.15)%1,d=.84+phase*1.61
   s.position.set(d*cos(a),h-.39+b+phase*1.44,d*sin(a))
   s.scale.setScalar(sin(b*PI)*(.83+phase*1.4))
  }
 }}
}
