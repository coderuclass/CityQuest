// The last card of each deck is the next preview. A preview is only
// used up when the player starts, even if they try several difficulties.
export const library=[
 ['Panda Dash','Honey Flight','Coral Leap','Moon Kitten','Lily Hopper','Dawn Owl','Rocket Pup','Meadow Bunny','Ice Slide','Orbit'],
 ['Reef Diver','Sprout','Island Flyer','Fire Crew','Snow Sprint','Canyon Rover','Treasure Tide','Aurora Rider','Peak Patrol','Jungle Zip'],
 ['Lunar Knight','Solar Dragon','Sky Surfer','Sun Phoenix','Crystal Scout','Star Repair','Moon Serpent','Nova Tiger','Comet Racer','Prism Wings']
]
export function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export function makeDeck(level){
 const key='city-quest-deck-v1-'+level
 let queue=[],last=-1
 try{
  const state=JSON.parse(localStorage.getItem(key))
  if(state&&Array.isArray(state.queue)&&state.queue.every(i=>Number.isInteger(i)&&library[level][i])&&new Set(state.queue).size===state.queue.length){
   queue=state.queue;last=state.last
  }
 }catch{}
 function preview(){
  if(!queue.length){
   queue=shuffle(library[level].map((_,i)=>i))
   if(queue.at(-1)===last)queue.unshift(queue.pop())
  }
  return queue.at(-1)
 }
 function draw(){
  last=preview();queue.pop()
  try{localStorage.setItem(key,JSON.stringify({last,queue}))}catch{}
  return last
 }
 return {preview,draw}
}
export async function loadPictures(){
 const sheets=await Promise.all(['easy','med','hard','duo'].map(src=>new Promise((resolve,reject)=>{
  const im=new Image()
  im.onload=()=>resolve(im);im.onerror=reject;im.src='pictures/'+src+'.webp'
 })))
 return (level,index)=>{
  const name=library[level][index],n=level+3,count=n*n
  const canvas=document.createElement('canvas')
  const extra=index===9
  let sheet=extra?sheets[3]:sheets[level]
  const length=sheet.width/(extra?2:3),row=extra?0:Math.floor(index/3),col=extra?level-1:index%3
  if(extra&&!level)return {name,n,count,url:'orbit.png',image:null}
  // Sample inside each sprite so the neighbouring image never bleeds through.
  const size=length-8
  canvas.width=canvas.height=size
  canvas.getContext('2d').drawImage(sheet,col*length+4,row*length+4,size,size,0,0,size,size)
  return {name,n,count,url:canvas.toDataURL('image/webp',.96),image:canvas}
 }
}
