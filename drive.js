import {roads,parked,free,blocked,route} from './layout.js?v=cast3d-01'
const {PI,sin,cos,hypot,abs,min,max,sign,atan2}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const nearest=u=>clamp(Math.round(u/44)*44,-44,44)
const corner=(x,z)=>({x,z})
export function createFleet(){
 return [...parked,[-4,35.5,0,2],[4,-17,0,2],[-40,-15,0,2],[40,22,Math.PI,2]].map(([x,z,a,index],id)=>({id,x,z,a,index,car:true,bike:index===2,name:index===2?'Motorbike':index?'SUV':'Coupe',speed:0,steer:0,metres:0,brake:false}))
}
export function createTraffic(){
 // One travelling car per lane. Keep each approach separate at the edge.
 return [false,true].flatMap(vertical=>roads.flatMap((road,i)=>[1,-1].map(dir=>{
 const u=dir*([-27,15,30][i]+(vertical?4:-3))
 const lane=road+dir*(vertical?-1.7:1.7)
 return {x:vertical?lane:u,z:vertical?u:lane,a:vertical?(dir>0?PI:0):dir*PI/2,vertical,dir,index:(i+(dir>0?1:0))%2,metres:0,speed:4.6}
 })))
}
// Each axis gets a green interval followed by amber and an all-red interval.
export function signalState(time,vertical){
 const cycle=(time+(vertical?0:13))%26
 return cycle<10?'green':cycle<12?'amber':'red'
}
export function approach(b,time){
 const vertical=abs(cos(b.a))>abs(sin(b.a)),dir=sign(vertical?-cos(b.a):sin(b.a))
 const position=vertical?b.z:b.x
 const across=vertical?b.x:b.z
 if(abs(across-nearest(across))>5.1)return null
 let remaining=Infinity
 for(let r of roads){
 const d=(r-position)*dir-7.35-(b.bike?1.05:2.34)
 if(d>=-.02)remaining=min(remaining,max(0,d))
 }
 return remaining<19?{remaining,vertical,color:signalState(time,vertical)}:null
}
function footprint(x,z,a,test,bike=false){
 let dx=(bike ? .55:1.27)*sin(a),dz=-(bike ? .55:1.27)*cos(a)
 return test(x,z)||test(x-dx,z-dz)||test(x+dx,z+dz)
}
function hits(x,z,b,r){
 const u=x-b.x,v=z-b.z,half=b.bike ? .55:1.27
 if(b.bike)r-=.47
 if(abs(u)>r+half||abs(v)>r+half)return false
 const t=clamp(u*sin(b.a)-v*cos(b.a),-half,half)
 return (u-t*sin(b.a))**2+(v+t*cos(b.a))**2<r*r
}
export function touchesCar(x,z,fleet){
 return fleet.some(b=>hits(x,z,b,1.15))
}
function collision(x,z,a,vehicle,fleet,traffic,people){
 const margin=vehicle.bike ? .43:0
 return footprint(x,z,a,(u,v)=>max(abs(u),abs(v))>52.1||min(abs(u-nearest(u)),abs(v-nearest(v)))>4.49+margin||
 fleet.some(b=>vehicle!==b&&hits(u,v,b,1.96-margin))||traffic.some(b=>hits(u,v,b,1.95-margin))||
 people.some(p=>hypot(p.x-u,p.z-v)<1.54-margin),vehicle.bike)
}
function stopForLight(b,time){
 const light=approach(b,time)
 if(!light||light.color==='green')return Infinity
 if(light.color==='amber'&&light.remaining<b.speed*.52&&b.speed>2)return Infinity
 return light.remaining
}
// Find the first occupied stretch of lane, including walkers and crossing traffic.
export function trafficStep(cars,fleet,people,dt,time){
 for(let b of cars){
 const dx=b.vertical?0:b.dir,dz=b.vertical?b.dir:0
 const occupied=(x,z)=>people.some(p=>hypot(p.x-x,p.z-z)<1.63)||
 fleet.some(v=>hits(x,z,v,2.03))||cars.some(v=>b!==v&&hits(x,z,v,2.02))
 let room=stopForLight(b,time)
 for(let i=0;i<=7;i+=.25){
 if(occupied(b.x+dx*(1.27+i),b.z+dz*(1.27+i))){room=min(room,max(0,i-.4));break}
 }
 const target=min(5.1,Math.sqrt(2*5*room)),before=b.speed
 b.speed=clamp(target,b.speed-9*dt,b.speed+2.6*dt)
 b.brake=b.speed<before||room<.3
 const travel=min(room,b.speed*dt)
 if(travel===room)b.speed=0
 b.x+=travel*dx;b.z+=travel*dz;b.metres+=travel
 if(b.x*dx+b.z*dz>56){
 const x=dx?-56*dx:b.x,z=dz?-56*dz:b.z
 if(!footprint(x,z,b.a,occupied)){b.x=x;b.z=z}
 else b.speed=0
 }
 }
}
export function driveStep(b,fleet,traffic,people,throttle,steer,brake,dt,time){
 const count=max(1,Math.ceil(dt*75)),h=dt/count
 b.blocked=false;b.wait=false
 for(let i=0;i<count;i++){
 const opposite=throttle*b.speed<0
 const room=stopForLight(b,time)
 b.brake=brake||opposite
 let target=brake||opposite?0:throttle*(throttle<0?5:b.bike?16:15)
 if(room<Infinity&&b.speed>=0&&throttle>=0){
 target=min(target,Math.sqrt(2*11*room))
 b.brake=b.brake||b.speed>target
 b.wait=room<.05
 }
 const change=h*(brake?20:opposite||b.brake?14:throttle?b.bike?9:7.4:4.5)
 b.speed+=clamp(target-b.speed,-change,change)
 b.steer+=clamp(steer-b.steer,-h*5.8,h*5.8)
 if(abs(b.speed)<.001){b.speed=0;continue}
 const travel=min(room,b.speed*h)
 const a=b.a+b.steer*travel/((b.bike?2.45:3.4)+abs(b.speed)*.16)
 const x=b.x+travel*sin((a+b.a)/2),z=b.z-travel*cos((a+b.a)/2)
 if(collision(x,z,a,b,fleet,traffic,people)){
 b.speed=0;b.blocked=true;b.brake=true;break
 }
 b.a=atan2(sin(a),cos(a));b.x=x;b.z=z;b.metres+=travel
 }
}
export function exitSpot(car,fleet,traffic,people){
 let best=null,score=Infinity
 for(const side of [1,-1])for(const offset of [0,-.85,.85,-1.8,1.8])for(const reach of [1.66,2.23,2.86]){
 const x=car.x+cos(car.a)*side*reach+sin(car.a)*offset
 const z=car.z+sin(car.a)*side*reach-cos(car.a)*offset
 if(!free(x,z)||touchesCar(x,z,fleet)||traffic.some(b=>hits(x,z,b,1.65))||people.some(p=>hypot(p.x-x,p.z-z)<.74))continue
 let curb=min(abs(x-nearest(x)),abs(z-nearest(z)))
 let cost=hypot(reach,offset)+(curb<5.36?3:0)-.24*curb
 if(cost<score){score=cost;best={x,z}}
 }
 return best
}
// Join the nearest street, then route by intersections to the destination frontage.
export function driveRoute(b,door){
 const x=nearest(b.x),z=nearest(b.z)
 const goal=door.nx?corner(nearest(door.x),door.z):corner(door.x,nearest(door.z))
 const points=roads.flatMap(x=>roads.map(z=>corner(x,z)))
 const vertical=abs(b.x-x)<abs(b.z-z)
 const start=vertical?corner(x,b.z):corner(b.x,z)
 const nodes=[start,...points,goal],len=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set()
 len[0]=0
 for(let i=0;i<nodes.length;i++){
 let u=-1
 for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&(u<0||len[j]<len[u]))u=j
 seen.add(u)
 for(let j=1;j<nodes.length;j++){
 const p=nodes[u],q=nodes[j]
 if(!(p.x===q.x&&roads.includes(p.x)||p.z===q.z&&roads.includes(p.z)))continue
 const v=len[u]+distance(p,q)
 if(v<len[j]){len[j]=v;prev[j]=u}
 }
 }
 const path=[]
 for(let at=nodes.length-1;at>0;at=prev[at])path.unshift(nodes[at])
 while(path.length>1&&distance(b,path[0])<5.4)path.shift()
 return path
}

// Follow the walking path around the actual positions of parked vehicles.
export function walkingPath(start,end,room,fleet){
 const direct=route(start,end,room)
 if(room)return direct
 const result=[]
 let from=start
 for(let destination of direct){
 let pending=[destination],budget=9
 while(pending.length){
 const to=pending.shift(),dx=to.x-from.x,dz=to.z-from.z,length=dx*dx+dz*dz
 let obstacle=null,first=1
 if(length>1&&budget>0)for(const b of fleet){
 for(let shift of (b.bike?[-.55,0,.55]:[-1.27,0,1.27])){
 const x=b.x+sin(b.a)*shift-from.x,z=b.z-cos(b.a)*shift-from.z
 const t=clamp((x*dx+z*dz)/length,0,1)
 if(t<first&&t>.001&&hypot(x-t*dx,z-t*dz)<(b.bike ? .8:1.27)){
 first=t;obstacle=b
 }
 }
 }
 if(obstacle){
 budget--
 const b=obstacle,cs=cos(b.a),sn=sin(b.a)
 const corner=(i,j)=>({x:b.x+i*cs+j*sn,z:b.z+i*sn-j*cs})
 const pts=[]
 for(let sign of [-1,1]){
 const w=sign*(b.bike?1.08:1.65),l=sign*(b.bike?1.64:2.97)
 pts.push(corner(w,l),corner(w,-l),corner(w,0),corner(0,l))
 }
 const clear=(p,q)=>{
 if(blocked(p.x,p.z,q.x,q.z,.49))return false
 const n=Math.ceil(distance(p,q)/.22)
 for(let i=1;i<n;i++)if(hits(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n,b,b.bike?1.29:1.28))return false
 return true
 }
 const usable=pts.filter(p=>free(p.x,p.z)&&!touchesCar(p.x,p.z,fleet))
 let best=Infinity,path
 for(let u of usable)if(clear(from,u))for(let v of usable)if(clear(v,to)&&(v===u||clear(u,v))){
 const cost=distance(from,u)+distance(u,v)+distance(v,to)
 if(cost<best){best=cost;path=u===v?[u]:[u,v]}
 }
 if(path){pending.unshift(...path,to);continue}
 }
 result.push(to);from=to
 }
 }
 return result
}
