// Distance along a sidewalk made of straight sections and quarter circles.
const {PI,cos,sin,hypot,atan2,min,max}=Math
const limit=(x,v)=>max(-v,min(v,x)),difference=(a,b)=>atan2(sin(b-a),cos(b-a))
function sample(p,s){
 const r=p.radius, side=24+PI*r/2
 s=(s%(4*side)+4*side)%(4*side)
 const corner=Math.floor(s/side),u=s-side*corner
 let theta=corner*PI/2,dx=min(u,24)-12,dz=-12-r,bend=max(0,u-24)/r
 dx+=r*sin(bend);dz+=r*(1-cos(bend))
 return {x:p.cx+dx*cos(theta)-dz*sin(theta),z:p.cz+dz*cos(theta)+dx*sin(theta),a:theta+PI/2+bend+(p.sign<0?PI:0)}
}
export function startWalk(people){
 for(const [i,p] of people.entries()){
 const [cx,cz,s,sign]=[[-22,22,46,1],[22,22,97,-1],[22,-22,43,1],[-22,22,104,1],[22,22,39,-1],[-22,-22,62,1]][i]
 Object.assign(p,{cx,cz,s,sign,radius:i<3?1.32:2.08,speed:1.22+i*.058,phase:i*.211,walk:1,head:0,stop:0,waiting:false,rest:10+i*4})
 Object.assign(p,sample(p,s))
 }
}
export function animate(p,hero,time,dt,inside){
 const local=p.local,dx=hero.x-p.x,dz=hero.z-p.z,d=hypot(dx,dz),look=atan2(dx,-dz)
 p.waiting=local?!inside&&d<(p.waiting?3.35:2.45):d<6
 const n=p.index||0
 let facing=PI+.23*sin(time*.71+n)
 if(local){
 if((p.rest-=dt)<=0){p.rest=19+n*2.7;p.stop=1.6+n*.18}
 p.stop=max(0,p.stop-dt)
 const course=sample(p,p.s),v=1.22+n*.058
 facing=course.a
 const target=p.waiting||p.stop?0:v*max(0,cos(difference(p.a,facing)))
 const old=p.speed
 p.speed+=limit(target-old,dt*(old>target?3.3:2.05))
 const step=(old+p.speed)*.5*dt
 p.s+=step*p.sign
 let q=sample(p,p.s)
 p.x=q.x;p.z=q.z
 p.phase=(p.phase+step/(1.34+.032*n))%1
 p.walk=p.speed/v
 facing=q.a
 if(p.stop&&!p.waiting)facing+=sin(p.stop*1.8)*.42
 }
 if(p.waiting&&(!local||p.walk<.52))facing=local?look:PI+limit(difference(PI,look),1.08)
 p.a+=limit(difference(p.a,facing),dt*(local?3.45:1.8))
 const head=p.waiting?limit(difference(p.a,look),.67):.18*sin(time*1.25+n)+.1*sin(time*.6)
 p.head=(p.head||0)+limit(head-(p.head||0),dt*3.6)
 p.breath=time*(2.21+n*.073)+n
}
