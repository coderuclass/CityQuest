// One coordinate system for street geometry, collision tests, route planning and maps.
export const roads=[-44,0,44]
export const blocks=[[-34,-34],[10,-34],[-34,10],[10,10]]
export const parked=[[3.85,36.25,0,0],[-4,18,Math.PI,1],[40,-25,Math.PI,1],[-40,16,0,0],[-4,-23,Math.PI,1],[25,-40,Math.PI/2,0],[4,50,0,1],[-21,40,-Math.PI/2,1]]
const obstacles=blocks.map(([x,z])=>[x-.5,z-.5,x+24.5,z+24.5])
export function free(x,z,inside=false){
 if(inside)return Math.abs(x)<7.8&&z>-7.25&&z<7.6&&!(x>-5.25&&x< -1.62&&z>-3.62&&z< -1.52)
 return Math.abs(x)<53.2&&Math.abs(z)<53.2&&!obstacles.some(([l,t,r,b])=>x>l&&x<r&&z>t&&z<b)
}
export function blocked(x,z,X,Z,margin=0){
 for(let [l,b] of blocks){
 let lo=0,hi=1
 for(let [v,r,q] of [[x,X-x,l],[z,Z-z,b]]){
 if(Math.abs(r)<.0001){if(v<q-margin||v>q+24+margin){hi=-1;break}}
 else{let a=(q-margin-v)/r,h=(q+24+margin-v)/r
 lo=Math.max(lo,Math.min(a,h));hi=Math.min(hi,Math.max(a,h))}
 }
 if(lo<hi)return true
 }
 return false
}
const corners=blocks.flatMap(([x,z])=>[[-1,-1],[-1,25],[25,-1],[25,25]].map(([u,v])=>({x:x+u,z:z+v})))
function cost(p,q){
 return blocked(p.x,p.z,q.x,q.z,.48)?Infinity:Math.hypot(p.x-q.x,p.z-q.z)
}
const edges=corners.map(p=>corners.map(q=>cost(p,q)))
export function route(start,end,room){
 if(room||Number.isFinite(cost(start,end)))return [end]
 let dist=corners.map(p=>cost(start,p)),prev=corners.map(()=>-1),seen=new Set()
 for(let k of corners.keys()){
 let u=-1
 for(let i of corners.keys())if(!seen.has(i)&&(u<0||dist[i]<dist[u]))u=i
 seen.add(u)
 for(let v of corners.keys())if(dist[u]+edges[u][v]<dist[v]){dist[v]=dist[u]+edges[u][v];prev[v]=u}
 }
 let best=Infinity,i=-1
 for(let j of corners.keys()){let d=dist[j]+cost(corners[j],end);if(d<best){best=d;i=j}}
 let path=[end];while(i>=0){path.unshift(corners[i]);i=prev[i]}
 return path
}

// Shop doors sit on the same 12 m bays as the outside walls. The normal points out.
export const doors=[]
const tenants={
 '-10,28':['Starbucks',0,0], '10,16':['McDonald’s',1,1],
 '34,-16':['LEGO',3,2], '-10,-28':['Nike',2,3],
 '10,28':['Apple',5], '-10,16':['Dunkin’',4], '-10,-16':['adidas',6],'10,-16':['adidas',6]
}
function entrance(x,z,nx,nz,tenant){
 const id=doors.length
 const [name,theme,landmark]=tenant||[['Bay Tower','Harbor Hall','Skyline Plaza','Ocean House'][id%4],7]
 const gap=landmark===4?2.35:Math.max(Math.abs(x),Math.abs(z))>54?2.2:1.12
 doors.push({name,place:name,id,theme,landmark,nx,nz,x:x+gap*nx,z:z+gap*nz,wallX:x,wallZ:z,door:true})
}
for(const [x,z] of blocks)for(const n of [6,18]){
 for(const [u,v,a,b] of [[x,z+n,-1,0],[x+24,z+n,1,0],[x+n,z,0,-1],[x+n,z+24,0,1]])
 entrance(u,v,a,b,tenants[u+','+v])
}
entrance(-1,-55,0,1,['CoderU Book Store',8,4])
for(const s of [-1,1])for(let j=-3;j<=3;j++){
 entrance(s*55,j*13,-s,0)
 if(s>0&&j!==0)entrance(j*14,-55,0,1)
 if(s<0&&Math.abs(j)>1)entrance(j*14,55,0,-1)
}
export const landmarks=Array.from({length:5},(_,i)=>doors.find(e=>e.landmark===i))
