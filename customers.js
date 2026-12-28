// Stops are [x, z, viewing angle, browsing time]. Keep separate aisles clear of the
// entrance, counter and all box positions, including the alternate bookshop spots.
const {PI,cos,sin,atan2,hypot,min,max,sqrt}=Math
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const limit=(x,k)=>max(-k,min(k,x))
const names=['Noah','Ella','Jay','Lily','James','Ava']
const lines=[
 ['One hot chocolate, please!','I’m picking out a muffin for my sister.','I like to sit by the window and watch the cars.'],
 ['I’m waiting for my fries.','I wonder what’s in the Happy Meal today.','My friends saved me a seat.'],
 ['I’m trying on a pair of running shoes.','Which would you pick, blue or green?','I need new shoes for basketball practice.'],
 ['I’m saving up for a space station.','That little rover has moving wheels!','I’m building a robot with my brother.'],
 ['I ordered a strawberry doughnut.','I’m taking a dozen back to my friends.','Sprinkles are my favorite.'],
 ['I’m picking up my new headphones.','I drew a robot on a tablet here.','I want to take photos of the city at night.'],
 ['I’m here for a new football.','I’m choosing a jacket for my morning runs.','I just found a backpack in my favorite color.'],
 ['I’m meeting a friend here.'],
 ['I’m checking out a book about space.','I found a story about a robot detective.','I’m looking for a book about building robots.']
]
const counter=[[-2.55,-.89,-.42,5.4],[-4.35,.3,-1.18,1.8],[-2.15,2.45,1.8,2.3]]
const rear=[[1.55,-6.35,.17,3.8],[-2.7,-6.35,-.29,4.6],[-.9,-6.15,.12,2.1]]
const right=[[2.35,1.45,-1.33,1.1],[4.9,3.18,1.3,1.4],[7.16,2.9,1.39,5.1],[4.45,3.28,-2,1.25]]
export function customers(room){
 const lobby=room.theme===7
 return (lobby?[counter]:[counter,rear,right]).map((route,i)=>{
  const index=(room.id+i*5)%6
  const [x,z,a]=route[0]
  return {customer:true,local:true,index,name:names[index],line:lines[room.theme][i],
   role:lobby?'Visitor':'Customer',bag:!lobby&&i!==1,route,x,z,a,stop:0,
   phase:.217*i,walk:0,speed:0,head:0,wait:[3.7,.8,1.5][i]+.17*index}
 })
}
export function browse(p,hero,time,dt){
 const hx=hero.x-p.x,hz=hero.z-p.z,d=hypot(hx,hz),look=atan2(hx,-hz)
 p.waiting=d<(p.waiting?2.35:1.86)
 if(!p.waiting&&p.wait>0){
  p.wait=max(0,p.wait-dt)
  if(!p.wait)p.stop=(p.stop+1)%p.route.length
 }
 const [x,z,view,pause]=p.route[p.stop]
 const dx=x-p.x,dz=z-p.z,dist=hypot(dx,dz),course=atan2(dx,-dz)
 const target=p.waiting?look:p.wait?view:course
 p.a+=limit(turn(p.a,target),dt*2.8)
 p.head+=limit(limit(turn(p.a,target),.55)+.15*sin(time*1.4+p.index)-p.head,dt*3)
 p.breath=time*(2.05+p.index*.09)+p.index
 const cruise=.91+.057*p.index
 const desired=p.waiting||p.wait?0:min(cruise,sqrt(3*dist))*max(0,cos(turn(p.a,course)))**3
 p.speed+=limit(desired-p.speed,dt*(desired<p.speed?2.85:1.75))
 const step=min(dist,p.speed*dt)
 if(step){
  p.x+=dx*step/dist;p.z+=dz*step/dist
  p.phase=(p.phase+step/(1.31+.027*p.index))%1
 }
 if(!p.wait&&dist-step<.001){p.wait=pause;p.speed=0}
 p.walk=p.speed/cruise
}
