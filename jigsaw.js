import {shuffle} from './collection.js?v=cast3d-01'
import {doors} from './layout.js?v=cast3d-01'
// Each internal edge appears twice, traversed in opposite directions.
const pathFor=(i,n)=>{
 const x=i%n,y=Math.floor(i/n)
 let d='M'+x*100+' '+y*100
 const edge=(a,b,sign)=>{
  const point=(u,v=0)=>' '+(a*u-b*v*sign)+' '+(b*u+a*v*sign)
  if(!sign){d+=' l'+point(100);return}
  d+=' l'+point(35)+' c'+point(12)+point(1,8)+point(2,14)
  d+=' c'+point(2,15)+point(24,15)+point(26)
  d+=' c'+point(1,-6)+point(-10,-14)+point(2,-14)+' l'+point(35)
 }
 const dir=(a,b)=>(a+b)%2===0?1:-1
 edge(1,0,y&&dir(x,y));edge(0,1,x===n-1?0:dir(x+1,y))
 edge(-1,0,y===n-1?0:-dir(x,y+1));edge(0,-1,x&&-dir(x,y))
 return d+' Z'
}
export function puzzle(found,id,picture,arriving=-1){
 const {name,n,count,url}=picture,side=n*100,mid=side/2
 const paths=Array.from({length:count},(_,i)=>pathFor(i,n))
 const complete=found.size===count
 const frame=paths.map((path,i)=>'<path d="'+path+'" class="socket"/>'+(found.has(i)?'':'<circle cx="'+(i%n*100+50)+'" cy="'+(Math.floor(i/n)*100+50)+'" r="3" fill="#758cbb"/>')).join('')
 const tiles=[...found].map(i=>{
  const x=i%n*100+50,y=Math.floor(i/n)*100+50
  return '<g class="tile '+(i===arriving?'landing':'')+'" style="--dx:'+(mid-x)+'px;--dy:'+(mid-y)+'px;transform-origin:'+x+'px '+y+'px"><clipPath id="'+id+i+'"><path d="'+paths[i]+'"/></clipPath><use href="#'+id+'art" clip-path="url(#'+id+i+')"/><path class="seam" d="'+paths[i]+'"/></g>'
 }).join('')
 return '<svg class="puzzleArt'+(complete?' complete':'')+'" role="img" aria-label="'+name+', '+found.size+' of '+count+' pieces" viewBox="0 0 '+side+' '+side+'"><defs><image id="'+id+'art" href="'+url+'" width="'+side+'" height="'+side+'"/></defs>'+frame+tiles+(complete?'<use class="finishArt" href="#'+id+'art"/>':'')+'</svg>'
}

export const search={box:'Open the box',tree:'Shake the tree',bush:'Search the bush'}
export function burst(){
 return '<div class="burst" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--spin:'+((360*i)/24)+'deg;--wait:'+(i%3*.046)+'s;--paint:'+['#ffdc49','#42efde','#ffffff','#ff9d4c'][i%4]+'"></i>').join('')+'</div>'
}
// Each strip is a stretch of pavement. Keep one prop per strip, clear of
// doors, parked vehicles, street lights and the city's permanent trees.
const strips=[]
for(const sx of [-1,1])for(const sz of [-1,1]){
 for(const vertical of [true,false])for(const edge of [7.08,36.92,50.86]){
  const zone=strips.length
  const offsets=edge<50?[12.65,19.35,24.65,31.35]:
   vertical?[6.4,16.5,29.4,36.4]:[9.8,19.5,23.4,32.2]
  const sites=offsets.map((n,i)=>({
   key:'s'+zone+'.'+i,zone,x:sx*(vertical?edge:n),z:sz*(vertical?n:edge),
   nx:vertical?1:0,nz:vertical?0:1,inside:null
  }))
  strips.push({zone,sites,sector:sx+','+sz})
 }
}
// Local room coordinates are shared by every shop. Leave the doorway,
// customer paths and both sides of the counter clear.
const aisles=[[6.1,-5.1],[3.9,-2],[-6.2,.95],[-5.9,5.65],[4.05,5.92],[6.3,-.1]]
const historyKey='city-quest-locations-v1'
let memory={},canSave=true
function previousHunts(){
 if(!canSave)return memory
 try{
  const data=JSON.parse(localStorage.getItem(historyKey))
  if(data&&Array.isArray(data.last))return data
 }catch{}
 return memory
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const origin={x:-7.91,z:37.25}
function chooseStreet(total,avoid,used){
 const pool=shuffle(strips.map(strip=>({...strip,sites:shuffle(strip.sites.filter(p=>!avoid.has(p.key)))})))
 const selected=[],sectors=new Map()
 function add(p,sector){
  selected.push(p)
  sectors.set(sector,(sectors.get(sector)||0)+1)
  pool.splice(pool.findIndex(s=>s.zone===p.zone),1)
 }
 // Give new players a first find on one of the two nearby sidewalks.
 // Switching levels can exclude both closest options on each sidewalk.
 const nearby=pool.flatMap(s=>s.sites).filter(p=>p.x<0&&p.z<origin.z&&distance(p,origin)<19)
 const first=shuffle(nearby.filter(p=>distance(p,origin)<14))
 if(!first.length)first.push(nearby.sort((a,b)=>distance(a,origin)-distance(b,origin))[0])
 first.sort((a,b)=>Number(used.has(a.zone))-Number(used.has(b.zone)))
 add(first[0],'-1,1')
 while(selected.length<total){
  const score=s=>2*(sectors.get(s.sector)||0)+Number(used.has(s.zone))
  pool.sort((a,b)=>score(a)-score(b))
  const {sites,sector}=pool[0]
  add(sites[0],sector)
 }
 return selected
}
export function hidingPlaces(shops,level){
 const history=previousHunts()
 // Avoid both the most recent hunt and the last hunt on this difficulty.
 // At most two positions per strip or room can be excluded.
 const read=keys=>{
  if(!Array.isArray(keys)||keys.length>25)return []
  const seen=new Set()
  return keys.filter(k=>{
   if(typeof k!=='string'||!/^([sb]\d+)\.\d$/.test(k))return false
   const area=k.split('.')[0]
   if(seen.has(area))return false
   seen.add(area)
   return true
  })
 }
 const last=read(history.last),avoid=new Set([...last,...read(history[level])])
 const areas=prefix=>new Set(last.filter(k=>k.startsWith(prefix)).map(k=>Number(k.slice(1).split('.')[0])))
 const used=areas('s')
 const street=chooseStreet([6,11,16][level],avoid,used)
 const types=shuffle(street.map((_,i)=>i%2?'tree':'bush'))
 const places=street.map((p,i)=>({...p,kind:types[i],name:types[i]==='tree'?'palm':'flowering bush'}))
 const lastDoors=areas('b')
 const pick=(list,n)=>shuffle(list).sort((a,b)=>Number(lastDoors.has(a.id))-Number(lastDoors.has(b.id))).slice(0,n)
 const destinations=pick(doors.filter(d=>d.theme<7),[2,4,6][level])
 if(level===2)destinations.push(...pick(doors.filter(d=>d.theme===7&&Math.abs(d.wallX)<50&&Math.abs(d.wallZ)<50),2))
 destinations.push(shops[4])
 const visits=aisles.map(()=>0)
 for(const inside of destinations){
  const choices=aisles.map(([x,z],i)=>({x,z,i,key:'b'+inside.id+'.'+i}))
  const open=shuffle(choices.filter(p=>!avoid.has(p.key)))
  const {i,...position}=open.sort((a,b)=>visits[a.i]-visits[b.i])[0]
  visits[i]++
  places.push({...position,kind:'box',inside,name:'Treasure box'})
 }
 const keys=places.map(p=>p.key)
 memory={...history,last:keys,[level]:keys}
 try{localStorage.setItem(historyKey,JSON.stringify(memory))}catch{canSave=false}
 // Rebuild the guided route around the new stops. Collection is still
 // possible in any order, and each piece has its own independent tile.
 const ordered=[places.shift()],at=p=>p.inside||p
 while(places.length){
  const here=at(ordered[ordered.length-1])
  places.sort((a,b)=>distance(here,at(a))-distance(here,at(b)))
  ordered.push(places.shift())
 }
 const pieces=shuffle(ordered.map((_,i)=>i))
 return ordered.map((p,i)=>({...p,tile:pieces[i],action:search[p.kind]}))
}
