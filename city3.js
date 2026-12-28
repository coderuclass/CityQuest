import {T,accelerated,paint,point,PI,cos,sin,hypot,abs,max,min,clamp,group,pool,box,texture} from './stage.js?v=cast3d-01'
import {sky,logo,shadow,buildCity,roomSet,hidingSpot} from './district.js?v=cast3d-01'
import {character} from './rig.js?v=cast3d-01'
import {vehicle} from './rides.js?v=cast3d-01'
import {blocked,doors} from './layout.js?v=cast3d-01'
const {city,step}=buildCity()
const canvas=document.querySelector('#city'),ctx=canvas.getContext('2d',{alpha:false})
const postAnchor=new T.Vector3(),camera=new T.PerspectiveCamera(),scene=group(),movers=group(city),indoors=new Map()
const heroes=[0,1].map(k=>character(scene,k,0,false,logo))
const people=new Map(),cars=[],treasures=[],trail=[]
const blob=pool(scene,shadow,0,0,1.52,1.05,.065)
const ease=(speed,dt)=>1-Math.exp(-speed*dt)
let lastRoom=-1,lastRide,lastFleet,lastSpots,base,cast,arm,pitch=-.132,zoom=0
let w,h,scale,yaw=0,previous=0
function skybox(a,t,n){
 const span=max(w*.93,h*1.87),height=span*sky.height/sky.width
 let horizon=h*.5+Math.tan(pitch)*h*.5/Math.tan(camera.fov*PI/360)
 const start=w*.5-span*.5-(a/PI+t*.0035)%2*span
 ctx.fillStyle='#1b71eb';ctx.fillRect(0,0,w,h)
 for(let i=-3;i<=3;i++){
  ctx.save();ctx.translate(start+i*span+(i%2?span:0),horizon-height*.92)
  if(i%2)ctx.scale(-1,1)
  ctx.drawImage(sky,0,0,span+1,height);ctx.restore()
 }
 if(n>.001){
  const grad=ctx.createLinearGradient(0,0,0,h*.62)
  grad.addColorStop(0,'#090c3c');grad.addColorStop(.6,'#382876');grad.addColorStop(1,'#bd5174')
  ctx.globalAlpha=n*.94;ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='white'
  for(let i=0;i<134;i++){
   const r=(i%4+1)*.62
   ctx.globalAlpha=n*(.66+.3*sin(t*1.6+i))
   ctx.fillRect(((i*.618034-a/PI+3)%1)*w,(i*.3347%1)*h*.46,r,r)
  }
  ctx.globalAlpha=1
 }
}
function syncRoom(s){
 if(base)scene.remove(base)
 if(cast)scene.remove(cast)
 if(s.room&&!indoors.has(s.room.id))indoors.set(s.room.id,roomSet(s.room))
 base=s.room?indoors.get(s.room.id):city;scene.add(base);cast=group(scene)
 lastRoom=s.room;lastSpots=null
}
function setup(s){
 if(lastFleet!==s.fleet){
  lastFleet=s.fleet
  movers.clear();cars.length=0
  for(const [i,p] of [...s.fleet,...s.traffic].entries())cars.push(vehicle(movers,p,i))
 }
 if(lastRoom!==s.room)syncRoom(s)
 if(lastSpots!==s.spots){
  lastSpots=s.spots
  for(let x of treasures)cast.remove(x.root)
  treasures.length=0
  for(let p of s.spots)treasures.push(hidingSpot(cast,p))
 }
}
function frameCamera(s,dt,reset){
 const {hero:p,angle:a,ride,room,opening}=s
 const run=ride?min(1,abs(ride.speed)/14):p.run||0
 zoom+=(run-zoom)*ease(5.5,dt)
 const aim=ride?-.176:(opening?.spot.kind==='tree'?-.02:-.134)+(s.pitch||0)
 pitch+= (aim-pitch)*(reset?1:ease(12,dt))
 const follow=(ride?ride.bike?5.76:6.69:4.34)+zoom*.35
 let S=sin(a),C=cos(a)
 // Slide past a storefront on a glancing turn. Check the full segment from
 // the player so the spring cannot push through the side of a building.
 const safe=(x,z)=>room?abs(x)<8.45&&z>-7.47&&z<8.39:abs(x)<54.47&&abs(z)<54.44&&!blocked(p.x,p.z,x,z,.46)
 let preferred=follow
 if(!safe(p.x-S*follow,p.z+C*follow)){
  let lo=0,hi=follow
  for(let i=0;i<10;i++){const d=(lo+hi)*.5;if(safe(p.x-S*d,p.z+C*d))lo=d;else hi=d}
  const portion=clamp((follow-lo)/follow)
  let dx=-S*lo,dz=C*lo
  const alongX=-S*(lo+portion*follow*clamp((abs(S)-.35)*2))
  const alongZ=C*(lo+portion*follow*clamp((abs(C)-.35)*2))
  if(abs(S)>.35&&safe(p.x+alongX,p.z+dz))dx=alongX
  if(abs(C)>.35&&safe(p.x+dx,p.z+alongZ))dz=alongZ
  preferred=max(.15,hypot(dx,dz))
  if(preferred>.15){
   S=-dx/preferred;C=dz/preferred
   yaw=Math.atan2(S,C)
  }
 }
 arm=reset?preferred:min(preferred,arm+(preferred-arm)*ease(8,dt))
 camera.near=.1
 const high=ride?3.12:2.56
 const height=high+(arm-follow)*(ride?.21:.216)+.24*(p.jump||0)-min(2.9,arm*.72)*(pitch+.134)
 camera.position.set(p.x-S*arm,max(height,1.35),p.z+C*arm)
 camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0)
 camera.fov=(ride?62:57)+zoom*5+max(0,.95-w/h)*26+10*(1-arm/follow)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[8]=ride?0:.137;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
function nearLens(root,p,r){
 const x=root.position.x,z=root.position.z,dx=x-camera.position.x,dz=z-camera.position.z
 const u=(dx*sin(yaw)-dz*cos(yaw))
 return u>=-.67&&u<arm-.37&&abs(dx*cos(yaw)+dz*sin(yaw))<r
}
function labels(s){
 const {hero,room,ride,goal}=s
 const tag=(x,z,y,label,color)=>{
  const d=hypot(x-hero.x,z-hero.z)
  if(d>13||(!room&&blocked(hero.x,hero.z,x,z,.01)))return
  const [u,v,dep]=point(x,y,z)
  if(dep<1.5||u<0||u>w||v<0||v>h)return
  const a=clamp(1.29-d*.048,.72,1)*scale
  ctx.save();ctx.translate(u,v);ctx.scale(a,a)
  ctx.font='bold 15px Nunito,Arial';ctx.textAlign='center'
  const l=ctx.measureText(label).width/2+11
  ctx.fillStyle='#171633dc';ctx.beginPath();ctx.roundRect(-l,-15,l*2,28,9);ctx.fill()
  ctx.fillStyle=color;ctx.fillText(label,0,4);ctx.restore()
 }
 if(!ride){
  for(let a of s.actors)if(!a.customer||hypot(a.x-hero.x,a.z-hero.z)<2.08)tag(a.x,a.z,2.22,'•••','#fff')
  if(!room){
   for(let b of s.fleet)if(hypot(b.x-hero.x,b.z-hero.z)<8.1)tag(b.x,b.z,2.07,b.bike?'Ride':'Drive','#9dfff0')
  }
 }
 if(!goal)return null
 const dx=goal.x-hero.x,dz=goal.z-hero.z,D=hypot(dx,dz)
 const [u,v,d]=point(goal.x,goal.kind==='tree'?3.91:2.31+.086*sin(s.time*3),goal.z)
 const off=d<.24||u<42*scale||u>w-42*scale||dx*sin(yaw)-dz*cos(yaw)<-.2
 const dir=dx*cos(yaw)+dz*sin(yaw)>0?1:-1
 return {x:off?(dir>0?innerWidth-45:45):u/scale,y:off?innerHeight*.52:v/scale,d:D,dir,off}
}
export function render(s){
 const {hero,ride,room,time:t,angle,light}=s
 let dt=clamp(t-previous,0,.09),reset=lastRoom!==room||lastFleet!==s.fleet||ride!==lastRide
 previous=t;lastRide=ride;yaw=angle
 setup(s)
 // Keep lettering stable during motion, including high-DPI and Retina displays.
 const ratio=max(1,devicePixelRatio||1)
 scale=accelerated()?min(2,ratio,3200/innerWidth,2000/innerHeight):min(1.25,ratio,1664/innerWidth,1080/innerHeight)
 w=Math.round(innerWidth*scale);h=Math.round(innerHeight*scale)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 frameCamera(s,dt,reset)
 if(!room){
  skybox(yaw,t,light);step(t,light,camera.position)
  for(const [i,p] of [...s.fleet,...s.traffic].entries()){
   const b=cars[i];b.step(p);b.root.visible=p===ride||(!nearLens(b.root,hero,p.bike?.54:1.13)&&hypot(p.x-hero.x,p.z-hero.z)<47&&!blocked(hero.x,hero.z,p.x,p.z,-1.4))
  }
 }else{ctx.fillStyle='#ffdfa9';ctx.fillRect(0,0,w,h)}
 const chosen=heroes[hero.avatar||0]
 for(let o of heroes)o.root.visible=o===chosen&&(!ride||ride.bike)&&arm>1.59
 chosen.pose(hero,t,ride?.bike,s.opening?sin(s.opening.phase*PI):0)
 blob.position.x=hero.x;blob.position.z=hero.z;blob.visible=!ride
 for(const a of people.values()){a.root.visible=a.sh.visible=false}
 for(const p of s.actors){
  if(hypot(p.x-hero.x,p.z-hero.z)>30||(!room&&blocked(camera.position.x,camera.position.z,p.x,p.z,-.05)&&camera.near<.3))continue
  let i=p.local?p.index:p.style-1,key=(p.customer?'shop':p.local?'street':'staff')+i+!!p.bag
  if(!people.has(key)){
   let b=character(scene,p.customer?4:p.local?2:3,i,p.bag)
   b.sh=pool(scene,shadow,0,0,1.27,.91,.062);people.set(key,b)
  }
  let b=people.get(key);b.pose(p,t,false,0,hypot(camera.position.x-p.x,camera.position.z-p.z))
  b.root.visible=b.sh.visible=!nearLens(b.root,hero,.56)
  b.sh.position.x=p.x;b.sh.position.z=p.z
 }
 for(let b of treasures){b.step(s);b.root.visible=!nearLens(b.root,hero,.86)&&(room||!blocked(hero.x,hero.z,b.root.position.x,b.root.position.z,-1.2))}
 if(!room)for(let g of city.children){
  if(g.occluder)g.visible=!nearLens(g,hero,.62)
  const post=g.children[0]
  if(post?.post){
   const v=post.getWorldPosition(postAnchor)
   const back=(camera.position.x-v.x)*sin(g.rotation.y)+(camera.position.z-v.z)*cos(g.rotation.y)
   post.visible=back>0||hypot(v.x-camera.position.x,v.z-camera.position.z)>5.95
  }
 }
 const target=s.goal,d=target?hypot(target.x-hero.x,target.z-hero.z):0
 for(let i=0;i<25;i++){
  if(!trail[i]){
   const node=group(scene)
   for(let k of [-1,1]){
    const chevron=box(node,0xffdf36,k*.125,0,0,.345,.03,.096);chevron.rotation.y=-k*.57;chevron.glow=1
   }
   trail.push(node)
  }
  let q=trail[i],f=1.53+1.63*i
  q.visible=f<d-.67
  if(q.visible){
   q.position.set(hero.x+(target.x-hero.x)*f/d,.082,hero.z+(target.z-hero.z)*f/d)
   q.rotation.y=-Math.atan2(target.x-hero.x,hero.z-target.z)
   q.scale.setScalar(.93+.14*sin(5*t-i))
  }
 }
 paint(ctx,camera,scene,room?0:light,!!room)
 finish(s)
 const result=labels(s)
 return result
}

const gentle=matchMedia('(prefers-reduced-motion: reduce)').matches
function finish(s){
 const {time:t,opening,hero,room,ride}=s
 ctx.save()
 const edge=ctx.createRadialGradient(w*.5,h*.44,h*.23,w*.5,h*.46,hypot(w,h)*.56)
 edge.addColorStop(0,'#201c5200');edge.addColorStop(1,'#1a105d42')
 ctx.fillStyle=edge;ctx.fillRect(0,0,w,h)
 function bloom(x,y,size,tint){
  const a=ctx.createRadialGradient(x,y,0,x,y,size)
  a.addColorStop(0,tint);a.addColorStop(1,'#ffba2100')
  ctx.fillStyle=a;ctx.fillRect(x-size,y-size,size*2,size*2)
 }
 if(!room&&s.light>.18){
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=s.light
  for(const p of doors){
   const x=p.wallX+p.nx*.44,z=p.wallZ+p.nz*.44
   const dx=camera.position.x-x,dz=camera.position.z-z
   if(dx*p.nx+dz*p.nz<=.08||dx*dx+dz*dz>900||blocked(camera.position.x,camera.position.z,x,z))continue
   const office=p.theme===7,book=p.theme===8
   for(let side of [-1,1]){
    const k=side*(office?1.72:book?1.96:p.theme===0?1.54:1.41)
    const [u,v,d]=point(x+k*p.nz,book?2.76:office?2.31:p.theme===0?1.84:1.93,z-k*p.nx)
    if(d>1.3)bloom(u,v,min(h*.14,h*.47/d),'#ffcf7b87')
   }
  }
  for(let car of [...s.fleet,...s.traffic]){
   if(car===ride||hypot(car.x-hero.x,car.z-hero.z)>25||blocked(hero.x,hero.z,car.x,car.z))continue
   const a=car.a,x=car.x+sin(a)*(car.bike?.68:2.21),z=car.z-cos(a)*(car.bike?.68:2.21)
   if((camera.position.x-x)*sin(a)-(camera.position.z-z)*cos(a)<.15)continue
   for(let k of car.bike?[0]:[-.677,.677]){
    const [u,v,d]=point(x+cos(a)*k,car.bike?1.11:.79,z+sin(a)*k)
    if(d>1.2)bloom(u,v,h*.67/d,'#ffda7799')
   }
  }
 }
 if(opening){
  const {phase:q,spot}=opening
  const [x,y,d]=point(spot.x,spot.kind==='tree'?2.89-1.43*q*q:1.25+sin(2*q)*1.19,spot.z)
  if(d>.25){
   ctx.globalCompositeOperation='screen';ctx.globalAlpha=sin(PI*q)
   bloom(x,y,h*1.73/d,'#ffed71c0')
   if(!gentle)for(let i=0;i<16;i++){
    const angle=i*2.4,dist=q*h*(1.29+i%4*.45)/d
    ctx.beginPath();ctx.moveTo(x+cos(angle)*dist*.76,y+sin(angle)*dist*.76);ctx.lineTo(x+cos(angle)*dist,y+sin(angle)*dist)
    ctx.strokeStyle='#fff1ae';ctx.lineWidth=2.4*scale;ctx.stroke()
   }
  }
 }
 ctx.restore()
}
