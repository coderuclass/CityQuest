import {customers,browse} from './customers.js?v=cast3d-01'
import {makeDeck,loadPictures,library} from './collection.js?v=cast3d-01'
import {soundtrack} from './music.js?v=cast3d-01'
import {puzzle,burst,hidingPlaces,origin} from './jigsaw.js?v=cast3d-01'
import {createFleet,createTraffic,trafficStep,driveStep,driveRoute,exitSpot,approach,touchesCar,walkingPath} from './drive.js?v=cast3d-01'
import {render} from './city3.js?v=cast3d-01'
import {startWalk,animate} from './motion.js?v=cast3d-01'
import {roads,blocks,free,doors,landmarks} from './layout.js?v=cast3d-01'
const $=id=>document.getElementById(id),{sin,cos,PI,hypot,atan2,abs,min,max}=Math,cap=(n,l,h)=>min(max(l,n),h)
const cast=[
 {name:'Mia',place:'Starbucks',x:-7.8,z:28,style:1,fact:'CoderU students build robots together.'},
 {name:'Ben',place:'McDonald’s',x:7.8,z:16,style:2,fact:'CoderU students use step-by-step instructions to guide robots.'},
 {name:'Leo',place:'LEGO',x:36.6,z:-16,style:3,fact:'CoderU students design their own games.'},
 {name:'Zoe',place:'Nike',x:-7.7,z:-28,style:4,fact:'At CoderU, we teach AI to spot patterns in pictures.'},
 {name:'Grace',place:'CoderU Book Store',style:5,fact:'Welcome to CoderU Book Store. Enjoy browsing!'}
]
const exitDoor={name:'Exit',x:0,z:7.35,exit:true}
const makePicture=await loadPictures(),decks=library.map((_,level)=>makeDeck(level))
let picture,teaser,timer
function showPreview(){
 const index=decks[level].preview()
 if(teaser?.n===level+3&&teaser.name===library[level][index])return
 teaser=makePicture(level,index)
 const order=Array.from({length:teaser.count},(_,i)=>i)
 order.push(...order.splice(teaser.n-1,1))
 document.querySelector('.previewArt').innerHTML=puzzle(new Set(order),'lobby',teaser)
 $('puzzleName').textContent=teaser.name+' · '+teaser.count+' pieces'
}
function announce(){
 const el=$('reveal')
 clearTimeout(timer);el.hidden=false
 el.innerHTML='<img alt="" src="'+picture.url+'"><div><small>'+levels[level]+'  •  '+picture.count+' pieces</small><b>'+picture.name+'</b></div>'
 timer=setTimeout(()=>el.hidden=true,3550)
}
let aim=0,tilt=0,turnRate=0,velocityX=0,velocityZ=0,airSpeed=0
function steady(){aim=angle;tilt=turnRate=velocityX=velocityZ=airSpeed=hero.jump=hero.run=hero.speedNow=0}
let staff,shoppers=[],places=[],spots=[],opening=null
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const guidance=['Follow the golden trail to each hiding spot.','Find the gold markers on your map.','Search without markers. Watch for sparkles.']
const clock=t=>Math.floor(Math.round(t)/60)+':'+String(Math.round(t)%60).padStart(2,'0')
const locals=[
 ['Max',-7.8,19,'CoderU teaches coding, robotics and AI.'],
 ['Sophie',8.4,20,'CoderU has reached students in over 20 countries.'],
 ['Eli',39,-2,'Darshan and Akhila co-founded CoderU.'],
 ['Olivia',-38,18,'CoderU has reached over 500,000 students.'],
 ['Alex',-3.2,6.7,'WitBlox is CoderU’s robotics division.'],
 ['Finn',2.3,-6.9,'CoderU students can find activities on their dashboard.']
].map(([name,x,z,fact],i)=>({name,x,z,fact,style:i%5+1,index:i,local:true}))
const hero={x:-.55,z:39,a:0,phase:0,walk:0}
let slow=0,level=0,angle=0,time=0,room=false,actors=[],goal=cast[0],near=null,keys={},mode='',last=performance.now(),mouse=null,sound=true,ac
const pin=$('pin'),talk=$('talk'),panel=$('panel')
const levels=['Easy','Medium','Hard'],found=new Set()
let lighting=0,light=0,trail=[],joy=[0,0],toastTimer
function notify(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function personal(){try{return +localStorage.getItem('city-best-'+(level+3))||0}catch{return 0}}
function select(group,i){
 Array.from($(group).children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 if(group==='levels'){level=i;showPreview()}else hero.avatar=i
 $('best').textContent=guidance[level]+(personal()?'   Best '+clock(personal()):'')
}
for(let group of ['characters','levels'])Array.from($(group).children).forEach((b,i)=>b.onclick=()=>select(group,i))
let fleet=createFleet(),traffic=createTraffic(),ride=null,parking=false,engine=null,brakeHeld=false
function resetRide(){
 fleet=createFleet();traffic=createTraffic();ride=null;parking=false;brakeHeld=false
 document.body.classList.remove('driving')
 $('instruments').hidden=true
 $('driveKeys').hidden=true;$('walkKeys').hidden=false
 motor()
}
function motor(){
 if(!ride||!sound||mode||!ac){
 if(engine){let {o,g}=engine;g.gain.setTargetAtTime(0,ac.currentTime,.03);o.stop(ac.currentTime+.18);engine=null}
 return
 }
 if(!engine){
 const o=ac.createOscillator(),g=ac.createGain()
 o.type=ride.bike?'sine':'triangle';g.gain.value=0;o.connect(g);g.connect(ac.destination);o.start()
 engine={o,g}
 }
 const speed=abs(ride.speed)
 engine.o.frequency.setTargetAtTime((ride.bike?83:46)+speed*(ride.bike?9:4.2),ac.currentTime,.09)
 engine.g.gain.setTargetAtTime(.012+.002*speed,ac.currentTime,.1)
}
function boardVehicle(b){
 ride=b;parking=false;keys={};release();mouse=null
 Object.assign(hero,{x:b.x,z:b.z,a:b.a,walk:0})
 angle=b.a;steady();near=null;talk.hidden=true
 document.body.classList.add('driving')
 $('instruments').hidden=false;$('driveKeys').hidden=false;$('walkKeys').hidden=true
 $('model').textContent=b.name
 notify('Follow the road. Press E to park and get out.')
}
function dismount(){
 const p=exitSpot(ride,fleet,traffic,locals)
 parking=false;keys={};release();mouse=null
 if(!p){notify('Move to a clear spot to get out.');return}
 ride.speed=0;ride.steer=0;ride.brake=false
 Object.assign(hero,p,{a:angle,walk:0});ride=null;steady();near=null
 document.body.classList.remove('driving')
 $('instruments').hidden=true;$('driveKeys').hidden=true;$('walkKeys').hidden=false
 $('toast').hidden=true;motor();update()
}
function controls(dt,fw,rt){
 const b=ride
 driveStep(b,fleet,traffic,locals,parking?0:cap(fw,-1,1),parking?0:cap(rt,-1,1),!!(brakeHeld||keys[' ']||parking),dt,time)
 Object.assign(hero,{x:b.x,z:b.z,a:b.a,walk:0})
 if(!mouse&&!keys.q&&!keys.r)angle=turn(angle,b.a,1-Math.exp(-6.5*dt))
 if(parking&&abs(b.speed)<.1){dismount();return}
 const speed=abs(b.speed),km=Math.round(speed*3.6)
 $('speed').textContent=km
 $('gear').textContent=km===0?'P':b.speed<0?'R':'D'
 $('dial').style.strokeDasharray=(km/60*100)+' 100'
 const light=approach(b,time)
 const info=$('junction')
 info.hidden=!light
 if(light){
 info.dataset.light=light.color
 info.textContent=light.color==='green'?'Green · Go':light.color==='amber'?'Amber · Slow':'Red · Stop'
 }
 const close=hypot(hero.x-goal.x,hero.z-goal.z)<10
 const task=level===2?'Explore the city':level===1?'Check the map':(close?'Park near ':'Drive to ')+goal.name
 if($('task').textContent!==task)$('task').textContent=task
 $('driveNote').textContent=parking?'Braking…':b.blocked?'Path blocked':b.wait?'Waiting for green':close?'Stop to explore':km===0?'Ready':b.speed<0?'Reverse':b.brake?'Braking':'Cruising'
 motor()
}
const footBrake=$('footBrake')
footBrake.onpointerdown=e=>{footBrake.setPointerCapture(e.pointerId);brakeHeld=true}
footBrake.onlostpointercapture=()=>brakeHeld=false

function configure(){
 soundtrack(false);$('reveal').hidden=true;clearTimeout(timer)
 resetRide()
 mode='setup';keys={};mouse=null;joy=[0,0];$('overlay').hidden=true;$('start').hidden=false
 document.body.classList.add('lobbyOpen');select('characters',hero.avatar||0);select('levels',level)
 $('begin').disabled=false;$('begin').textContent='Start hunt'
}
$('begin').onclick=()=>{
 const index=decks[level].draw()
 picture=teaser?.name===library[level][index]?teaser:makePicture(level,index)
 soundtrack(true)
 resetRide();room=null;near=null;opening=null;startWalk(locals);time=0;angle=0;light=0;found.clear();places=hidingPlaces(landmarks,level)
 const facing=level===0?atan2(places[0].x-origin.x,origin.z-places[0].z):.055
 Object.assign(hero,{...origin,a:facing,phase:0,walk:0})
 angle=hero.a;steady();document.body.classList.remove('lobbyOpen');$('start').hidden=true;mode='';closePanel();update();ping(true)
 announce();notify('Get close and press E to search.')
}
$('lighting').onclick=()=>{
 lighting=(lighting+1)%3;$('lighting').textContent=['Auto','Day','Night'][lighting]
 notify(['Day and night cycle','Daylight','Night lights'][lighting])
}
function update(){
 $('heading').hidden=$('lighting').hidden=!!room
 actors=room?[staff,...shoppers]:locals
 spots=places.filter(p=>p.inside===room)
 const remaining=places.filter(p=>!found.has(p.tile))
 const local=room&&remaining.find(p=>p.inside===room)
 const next=remaining[0]
 goal=room?local||exitDoor:next?.inside||next||null
 const total=found.size
 $('step').textContent=picture.name+'  •  '+total+' / '+picture.count
 $('thumbnail').innerHTML=puzzle(found,'mini',picture)
 $('bars').innerHTML=Array.from({length:picture.count},(_,i)=>'<b class="'+(i<total?'done':i===total?'now':'')+'"></b>').join('')
 $('score').innerHTML=levels[level]+'　<span>'+total*100+' pts</span>'
 $('task').textContent=room?local?'Find the box':'Return to the street':!next?'Picture complete!':level===2?'Explore the city':level===1?'Check the map':goal.door?'Enter '+goal.name:goal.action
}
function path(){
 if(!goal||opening||level>0&&goal!==exitDoor)return []
 return ride?driveRoute(ride,goal):walkingPath(hero,goal,room,fleet)
}
function searchSpot(spot){
 if(found.has(spot.tile)||opening)return
 $('reveal').hidden=true;opening={spot,phase:0,from:angle}
 keys={};mouse=null;release();talk.hidden=true;pin.hidden=true
 $('toast').hidden=true
}
const compass=$('heading').getContext('2d'),directions=['N','NE','E','SE','S','SW','W','NW']
function compassStep(){
 if(innerWidth<975||room)return
 const turns=angle*4/PI
 compass.clearRect(0,0,680,96)
 compass.textAlign='center'
 for(let i=Math.floor(turns*5)-11;i<=Math.floor(turns*5)+11;i++){
  const x=340+(i-turns*5)*32
  compass.globalAlpha=cap((340-abs(x-340))/96,0,1)
  compass.fillStyle= i%5===0?'#fff':'#b5cce1'
  if(i%5===0){
   compass.font='bold 29px Nunito';compass.fillText(directions[(i/5%8+8)%8],x,48)
  }else compass.fillRect(x,28,3,14)
 }
 compass.globalAlpha=1;compass.fillStyle='#ffdc51';compass.beginPath();compass.moveTo(328,75);compass.lineTo(340,56);compass.lineTo(352,75);compass.fill()
}
// Preserve short taps even if a slower device renders both key events in one frame.
let keyFrame=0
const pressedAt=new Map()
function frame(now){
 requestAnimationFrame(frame)
 const elapsed=(now-last)/1000,dt=min(.115,elapsed);last=now
 if(mode)return
 if(elapsed>.1&&elapsed<1)slow++
 else slow=max(0,slow-1)
 time+=dt
 if(opening){
  let o=opening
  o.phase=min(1,o.phase+min(.19,elapsed)/(reduced.matches ? .12:1.22))
  angle=turn(o.from,atan2(o.spot.x-hero.x,hero.z-o.spot.z),min(1,o.phase*3))
  hero.a=angle;hero.walk=0;hero.jump=0;tilt*=Math.exp(-9*dt)
 }else {
  const steps=ride?1:Math.max(1,Math.ceil(dt*75))
  for(let i=0;i<steps;i++)move(dt/steps)
  keyFrame++
  for(const k of Object.keys(keys))if(keys[k]===2)delete keys[k]
 }
 for(let p of locals)animate(p,hero,time,dt,room)
 trafficStep(traffic,fleet,room||ride?locals:[hero,...locals],dt,time)
 if(room){
  animate(staff,hero,time,dt,true)
  for(const p of shoppers)browse(p,hero,time,dt)
 }
 let targetLight=lighting===0?cap(.5-.75*cos(time*PI/65),0,1):lighting===2?1:0
 light=cap(targetLight,light-dt*.83,light+dt*.83)
 trail=path();compassStep()
 let waypoint=trail[0]
 let g=render({hero,angle,pitch:tilt,actors,goal:waypoint,time,room,light,found,ride,fleet,traffic,spots,level,picture,opening,fast:slow>3&&(ride||hero.walk>.15)})
 if(opening){
  if(opening.phase>=1){
   const spot=opening.spot
   opening=null;steady();found.add(spot.tile);update();ping(true)
   if(found.size===picture.count){
    const sec=Math.max(1,Math.round(time))
    if(!personal()||sec<personal())try{localStorage.setItem('city-best-'+(level+3),String(sec))}catch{}
   }
   progress(spot)
  }
  return
 }
 let total=0,lastPoint=hero
 for(let p of trail){total+=hypot(p.x-lastPoint.x,p.z-lastPoint.z);lastPoint=p}
 if(g){
  pin.style.left=g.x+'px';pin.style.top=cap(g.y,145,innerHeight-65)+'px'
  $('meters').textContent=Math.ceil(total)+' m'
  $('diamond').firstChild.textContent=g.off?(g.dir>0?'›':'‹'):trail.length>1?'•':'!'
 }
 near=nearby()
 pin.hidden=!g||near===goal||!!ride&&total<6
 talk.hidden=!near
 if(near){
  let label=ride?(parking?'Parking…':abs(ride.speed)>.2?'Park & exit':ride.bike?'Get off bike':'Exit car'):near.action|| (near.car?(near.bike?'Ride motorbike':'Drive '+near.name):near.door?'Enter '+near.name:near.exit?'Exit to street':'Talk to '+near.name)
  if(talk.dataset.name!==label){talk.dataset.name=label;talk.innerHTML='<kbd>E</kbd> '+label}
 }
 drawMap($('radar'))
}
function nearby(){
 if(ride)return ride
 const distance=p=>hypot(hero.x-p.x,hero.z-p.z)
 for(const p of spots)if(!found.has(p.tile)&&distance(p)<=2.85)return p
 let closest=null,dist=Infinity
 for(let p of room?[staff,exitDoor]:[...doors,...actors,...fleet]){
  const d=distance(p)
  if(d>(p.car?(p.bike?2.39:3.32):p.exit?1.85:p.door?2.45:2.72))continue
  if(p===goal||p===exitDoor)return p
  if(d<dist){dist=d;closest=p}
 }
 if(room&&!closest){
  dist=2.05
  for(const p of shoppers){const d=distance(p);if(d<dist){dist=d;closest=p}}
 }
 return closest
}
function passable(x,z){
 return free(x,z,room)&&(room||!touchesCar(x,z,fleet))&&spots.every(p=>p.kind==="bush"&&found.has(p.tile)||hypot(x-p.x,z-p.z)>(p.kind==='tree' ? .81:1.12))
}

function move(dt){
 let fw=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+joy[1]
 let rt=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy[0]
 let look=(keys.r?1:0)-(keys.q?1:0)
 turnRate+=(look*2.52-turnRate)*(1-Math.exp(-dt*19))
 aim+=turnRate*dt
 if(ride){
  if(mouse||look)angle=turn(angle,aim,1-Math.exp(-dt*22))
  controls(dt,fw,rt)
  if(!mouse)aim=angle
  return
 }
 angle=turn(angle,aim,1-Math.exp(-dt*25))
 let len=max(1,hypot(fw,rt)),speed=(keys.shift?(room?5:8.4):(room?3.3:5.25))/len
 let smooth=1-Math.exp(-dt*(fw||rt?16:23))
 velocityX+=((fw*sin(angle)+rt*cos(angle))*speed-velocityX)*smooth
 velocityZ+=((-fw*cos(angle)+rt*sin(angle))*speed-velocityZ)*smooth
 let x=hero.x,z=hero.z
 if(passable(x+velocityX*dt,z))hero.x+=velocityX*dt
 if(passable(hero.x,z+velocityZ*dt))hero.z+=velocityZ*dt
 let moved=hypot(hero.x-x,hero.z-z)
 hero.speedNow+=((moved/max(.001,dt))-hero.speedNow)*(1-Math.exp(-dt*16))
 hero.stride=1.48+min(1,hero.speedNow/5.25)*1.38+hero.run*.96
 if(moved>.0003){
  hero.a=turn(hero.a,atan2(hero.x-x,z-hero.z),1-Math.exp(-dt*18))
  hero.phase=(hero.phase+moved/hero.stride)%1
 }
 hero.walk+=(min(1,moved/max(.0001,dt*2.9))-hero.walk)*(1-Math.exp(-dt*18))
 hero.run+=((keys.shift&&moved>.001?1:0)-hero.run)*(1-Math.exp(-dt*7))
 airSpeed-=dt*17;hero.jump=max(0,hero.jump+airSpeed*dt)
 if(!hero.jump)airSpeed=0
}
function turn(from,to,k){return from+k*atan2(sin(to-from),cos(to-from))}
function drawMap(el,full=false){
 const g=el.getContext('2d'),w=el.width
 g.save();g.scale(w/400,w/400);g.fillStyle='#128b9f';g.fillRect(0,0,400,400)
 g.translate(200,200)
 let k=room?17:full?3.33:7.5
 g.scale(k,k)
 if(!full){g.rotate(-angle);g.translate(-hero.x,-hero.z)}
 const rect=(x,z,w,h,col)=>{g.fillStyle=col;g.fillRect(x,z,w,h)}
 if(!room){
 rect(-57,-57,114,114,'#354462')
 for(let d of roads){rect(d-5,-57,10,114,'#8c98aa');rect(-57,d-5,114,10,'#8c98aa')}
 for(let [x,z] of blocks){rect(x,z,24,24,'#182543');for(let i of [0,1])for(let j of [0,1])rect(x+1+i*11.5,z+1+j*11.5,10.5,10.5,'#526580')}
 rect(-8,-56,14,3,'#c39bec')
 g.lineWidth=full?1:.55;g.strokeStyle='#ffdd49';g.beginPath();g.moveTo(hero.x,hero.z);for(let p of (full?path():trail))g.lineTo(p.x,p.z);g.stroke()
 }else{rect(-9,-8,18,17,'#7c503a');rect(-7.9,-7,15.8,15,'#dca671');rect(-5,-5,10,12,'#af5e63')}
 if(!room)for(let p of fleet)if(p!==ride){
 g.save();g.translate(p.x,p.z);g.rotate(p.a);g.scale(1/k,1/k)
 rect(-6,-9,12,18,'#081632');rect(-4,-7,8,14,p.bike?'#ffd950':'#53e3ff');rect(-3,-4,6,3,'#122643')
 g.restore()
 }
 if(!room)for(let p of doors)if(p.landmark==null)rect(p.x-.7,p.z-.7,1.4,1.4,'#b3e6ff')
 if(room){
 rect(-5,-2.65,3.2,.82,'#51322e')
 if(goal&&(level===0||goal===exitDoor)){g.strokeStyle='#ffdd49';g.lineWidth=.28;g.beginPath();g.moveTo(hero.x,hero.z);g.lineTo(goal.x,goal.z);g.stroke()}
 }
 const markers=room?[staff,exitDoor,...spots]:places.map(p=>p.inside||p)
 for(let [i,p] of markers.entries()){
  const spot=room?(p.kind?p:null):places[i],done=spot&&found.has(spot.tile)
  if(level===2&&spot&&!done&&!(p.door&&full))continue
  g.save();g.translate(p.x,p.z);g.scale(1/k,1/k)
  if(!full)g.rotate(angle)
  let active=p===goal&&level===0
  let mark=p.exit?'↥':done?'✓':p===staff?'…':p.door?(level===2?'•':'▣'):spot.kind==='tree'?'♠':spot.kind==='box'?'▣':'✿'
  g.beginPath();g.arc(0,0,active?13:10,0,2*PI);g.fillStyle=done?'#67f2c5':active?'#ffda36':spot&&level!==2?'#ffe687':'#f6f7ff';g.fill();g.strokeStyle='#242c4a';g.lineWidth=2;g.stroke()
  g.fillStyle='#171732';g.font='bold 15px Arial';g.textAlign='center';g.fillText(mark,0,5)
  if(full&&(level===0||p.door||room)){
   const l=room||p.door?p.name:spot.kind==='tree'?'Palm':'Bush'
   g.font='bold 13px Nunito';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1a2031';g.fillStyle='#fff'
   const ty=p.name==='Apple'||p.name==='Dunkin’'||p.z< -39||p.name==='South bush'||p.name==='North palm'||room&&p===staff?27:-16
   const tx=!room?cap(p.x*3.33,-180+g.measureText(l).width/2,180-g.measureText(l).width/2)-p.x*3.33:0
   g.strokeText(l,tx,ty);g.fillText(l,tx,ty)
  }
  g.restore()
 }

 g.translate(hero.x,hero.z);g.rotate(ride?ride.a-(full?0:angle):full?angle:0);let hScale=full ? .54:1;g.scale(hScale/k,hScale/k)
 g.beginPath();g.moveTo(0,-22);g.lineTo(15,16);g.lineTo(0,10);g.lineTo(-15,16);g.closePath();g.fillStyle='#6338fa';g.lineWidth=4;g.strokeStyle='white';g.stroke();g.fill();g.restore()
}
$('talk').onclick=()=>interact(near)
let city=$('city')
city.onpointerdown=e=>{if(opening)return;mouse={x:e.clientX,y:e.clientY,a:aim,tilt};city.setPointerCapture(e.pointerId)}
city.onpointermove=e=>{if(!mouse)return
 let d=e.clientX-mouse.x
 if(abs(d)>4||abs(e.clientY-mouse.y)>4||mouse.drag){mouse.drag=true;aim=mouse.a-d*.0054;tilt=cap(mouse.tilt+(e.clientY-mouse.y)*.003,-.34,.35)}}
city.onpointerup=e=>{if(mouse&&!mouse.drag&&!mode&&near&&!ride)interact(near);mouse=null}
city.onpointercancel=()=>mouse=null
const stick=$('stick')
function joystick(e){
 let box=stick.getBoundingClientRect(),x=e.clientX-box.x-box.width/2,y=e.clientY-box.y-box.height/2
 let len=hypot(x,y);joy=len<9?[0,0]:[x/len,-y/len]
 stick.firstChild.style.transform='translate('+joy[0]*26+'px,'+(-joy[1]*26)+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)}
function release(){joy=[0,0];stick.firstChild.style.transform='none'}
stick.onlostpointercapture=release
onblur=()=>{keys={};mouse=null;brakeHeld=false;release();if(ride&&!mode)pauseGame()}
onkeydown=e=>{
 let k=e.key.toLowerCase()
 if(mode==='setup'||opening)return
 if(k==='escape'){if(!e.repeat)mode==='win'?restart():mode?closePanel():pauseGame();return}
 if(mode){
  if(!e.repeat&&(k==='m'&&mode==='map'||k==='p'&&mode==='progress'))closePanel()
  return
 }
 if(k==='p'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();if(!e.repeat)progress();return}
 if(k==='m'){showMap();return}
 if(ride&&k===' '){e.preventDefault();keys[k]=true;return}
 if(k==='e'&&!e.repeat&&near)interact(near)
 if(k==='c'&&!e.repeat){aim=angle+atan2(sin(hero.a-angle),cos(hero.a-angle));tilt=0;turnRate=0}
 if(k===' '&&!ride){e.preventDefault();if(!e.repeat&&!hero.jump)airSpeed=6.1}
 if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()
 if(!e.repeat)pressedAt.set(k,keyFrame)
 keys[k]=true
}
onkeyup=e=>{
 const k=e.key.toLowerCase()
 if(keys[k]&&pressedAt.get(k)===keyFrame&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','r'].includes(k))keys[k]=2
 else delete keys[k]
 pressedAt.delete(k)
}
function icon(){
 $('audio').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="'+(sound?'M16 8q3 4 0 8M19 5q5 7 0 14':'M16 10l5 5m0-5-5 5')+'"/></svg>'
 $('audio').setAttribute('aria-pressed',sound)
}
function ping(win=false){
 if(!sound||!window.AudioContext)return
 try{ac??=new AudioContext();ac.resume()
 let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime;o.connect(g);g.connect(ac.destination)
 o.frequency.setValueAtTime(win?550:390,s);o.frequency.exponentialRampToValueAtTime(win?1300:300,s+.1)
 g.gain.setValueAtTime(.052,s);g.gain.exponentialRampToValueAtTime(.0001,s+.22);o.start();o.stop(s+.24)}catch{}
}
$('audio').onclick=()=>{sound=!sound;icon();ping();motor()};icon()

const button=(action,text,cls='cta')=>'<button class="'+cls+'" data-do="'+action+'">'+text+'</button>'
const brow=s=>'<div class="eyebrow">'+s+'</div>'
const title=s=>'<h2>'+s+'</h2>'
let actions={},returnFocus
function modal(kind,body,fns,lock=false){
 if(!mode)returnFocus=document.activeElement
 $('reveal').hidden=true;soundtrack(true,kind);mode=kind;mouse=null;keys={};brakeHeld=false;release();actions=fns;motor()
 $('overlay').hidden=false
 panel.className=kind==='progress'||kind==='win'?'puzzlePanel '+kind:''
 panel.setAttribute('aria-label',panel.className?picture.name+' puzzle':'Game menu')
 $('toast').hidden=true
 document.querySelectorAll('body>header,body>nav,body>button').forEach(b=>b.inert=true)
 panel.innerHTML=(lock?'':button('close','×','close'))+body
 if(!lock)panel.querySelector('.close').setAttribute('aria-label','Close')
 panel.scrollTop=0
 $('overlay').scrollTop=0
 panel.querySelector('button:not(.close)')?.focus({preventScroll:true,focusVisible:false})
}
function closePanel(){
 document.querySelectorAll('body>header,body>nav,body>button').forEach(b=>b.inert=false)
 mode='';soundtrack(true);$('overlay').hidden=true;panel.innerHTML='';keys={};actions={};returnFocus?.blur()
}
panel.onclick=e=>{let a=e.target.dataset.do;if(a==='close')closePanel();else if(a&&actions[a])actions[a]()}
document.addEventListener('keydown',e=>{
 if(!mode||mode==='setup'||e.key!=='Tab')return
 const buttons=[...panel.querySelectorAll('button,input,select,summary')].filter(b=>!b.disabled&&b.getClientRects().length),i=buttons.indexOf(document.activeElement)
 buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();e.preventDefault()
})
function showMap(){
 if(opening)return
 const tip=level===2?'Look for sparkles on sidewalks, in shops and in building lobbies.':'Gold marks hiding spots. A tick means you found the piece.'
 modal('map',brow(room?room.name:'City map')+title(found.size+' of '+picture.count+' pieces')+'<canvas id="bigMap" width="740" height="740"></canvas><p class="mapTip">'+(room?'Return to the door to head outside.':tip)+'</p>'+button('go','Back to the hunt'),{go:closePanel})
 drawMap($('bigMap'),true)
}
function progress(spot=null){
 if(opening)return
 const total=found.size,won=total===picture.count,kind=spot?.kind
 const label=won?picture.name+' complete!':kind==='tree'?'It fell from the palm!':kind==='bush'?'Hidden in the leaves!':kind==='box'?'Box unlocked!':picture.name
 const counts=['bush','tree','box'].map((type,i)=>{
  const max=places.filter(p=>p.kind===type).length,n=places.filter(p=>p.kind===type&&found.has(p.tile)).length
  return '<div class="tally '+(n===max?'all':'')+'"><span class="miniProp '+type+'"></span><span>'+['Bushes','Palms','Boxes'][i]+'</span><b>'+n+'/'+max+'</b></div>'
 }).join('')
 const stat=won?total*100+' points  •  '+clock(time)+'  •  '+levels[level]:spot?'+100 points  •  '+(picture.count-total)+(total===picture.count-1?' piece left':' pieces left'):total===0?'Find all '+picture.count+' pieces':(picture.count-total)+(total===picture.count-1?' piece left':' pieces left')
 const controls=won?button('again','New hunt')+button('menu','Change player or level','minor'):button('go','Keep exploring')+button('map','View map','minor')
 const body=brow((spot?picture.name:levels[level])+'　'+total+' / '+picture.count)+title(label)+'<div class="board">'+puzzle(found,'board',picture,spot?.tile)+(spot?burst():'')+'</div><div class="rewardText">'+stat+'</div><div class="tallies">'+counts+'</div><div class="row">'+controls+'</div>'
 modal(won?'win':'progress',body,{go:closePanel,map:showMap,again:()=>$('begin').onclick(),menu:restart},won)
 if(spot){
  const current=panel.querySelector('.landing')
  current?.addEventListener('animationend',e=>{if(e.animationName==='snapIn'&&current.isConnected)ping(true)},{once:true})
 }
}
function pauseGame(){
 if(opening)return
 modal('pause',brow('City Quest')+title('Game paused')+button('resume','Resume hunt')+button('log','My puzzle','minor')+button('help','How to play','minor')+button('restart','Restart hunt','minor'),{resume:closePanel,log:()=>progress(),help:how,restart:()=>modal('confirm',title('Start over?')+'<p>You’ll lose your pieces and get new hiding spots.</p>'+button('yes','Start over')+button('no','Keep playing','minor'),{yes:restart,no:closePanel})})
}
function how(){
 if(opening)return
 modal('help',brow('How to play')+title(picture.name)+'<p>Find all '+picture.count+' pieces in any order. Search flowering bushes, shake short palms and open treasure boxes inside shops'+(level===2?' and building lobbies':'')+'. The hiding spots change with every new hunt.</p><div class="fact">'+guidance[level]+'</div><p>Walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrows. Hold Shift to sprint and press Space to jump. Drag to look around or hold Q or R to turn. Press C to recenter the camera.</p><p>Get close and use <kbd>E</kbd> to search, enter a shop or talk. Each piece snaps into your picture.</p><p>Use <kbd>E</kbd> to get in or out of a parked car or bike. Steer with A and D, drive with W, reverse with S and brake with Space. Get out to search.</p><p><kbd>P</kbd> Puzzle　<kbd>M</kbd> Map　<kbd>Esc</kbd> Pause</p>'+button('go','Got it'),{go:closePanel})
}
$('pause').onclick=pauseGame;$('help').onclick=how;$('quest').onclick=()=>progress();$('map').onclick=showMap
function restart(){closePanel();configure()}
function transition(door){
 keys={};release();mouse=null
 if(door){
  room=door
  shoppers=customers(room)
  let person=cast[room.landmark]||{name:['Sam','Charlie','Taylor','Morgan'][room.id%4],style:6,fact:locals[room.id%6].fact}
  staff={...person,place:room.name,x:-3.4,z:-3,a:PI}
  angle=0;Object.assign(hero,{x:0,z:4.5,a:0,walk:0})
 }else{
  angle=atan2(room.nx,-room.nz)
  const next=places.find(p=>!found.has(p.tile)&&p.inside!==room),dest=next?.inside||next
  if(dest&&level===0&&room.theme!==8){
   const along=(dest.x-room.x)*room.nz-(dest.z-room.z)*room.nx
   angle+=along>=0?PI/2:-PI/2
   angle=atan2(sin(angle),cos(angle))
  }
  Object.assign(hero,{x:room.x,z:room.z,a:angle,walk:0})
  room=null;staff=null;shoppers=[]
 }
 steady();$('toast').hidden=true
 update()
}
function interact(p){
 if(mode||opening||!p||p!==nearby())return
 keys={};ping()
 if(ride){if(abs(ride.speed)<.1)dismount();else{parking=true;release()}return}
 if(p.car){boardVehicle(p);return}
 if(p.exit){transition(null);return}
 if(p.door){transition(p);return}
 if(p.kind){searchSpot(p);return}
 if(p.customer){
  modal('chat',brow(room.name+' · '+p.role)+title(p.name)+'<p>'+p.line+'</p>'+button('go','See you!'),{go:closePanel})
  return
 }
 const tip=room?(spots.length?(found.has(spots[0].tile)?'You’ve already opened the box here.':'There’s a golden box in this shop.'):'I haven’t seen a box in here.'):[
 'The bushes with orange flowers are worth a look.',
 'Look up! A piece can get caught in the palm leaves.',
 'Try the shops for gold and teal boxes.',
 'The short palms are small enough to shake.',
 'A little sparkle means there’s a piece nearby.',
 'Try the CoderU Book Store.'][p.index%6]
 modal('chat',brow(p.place||'City local')+title(p.name)+'<p>'+tip+'</p><p class="fact">'+p.fact+'</p>'+button('go','Thanks!')+button('map','Show map','minor'),{go:closePanel,map:showMap})
}

configure()
requestAnimationFrame(frame)
