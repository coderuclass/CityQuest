import {group,oval,rounded,box,cyl,PI,pool,shape,T,abs} from './stage.js?v=cast3d-01'
import {shadow,logo} from './district.js?v=cast3d-01'
const tire=0x171831,navy=0x222a49,steel=0xa0b9d1,rim=0xc9e7ff,red=0xff3631
const colors=[0xfc4235,0x12a8e5,0xffaa13,0x734af1,0xff7732,0x22d2a7,0xf25285]
const ring=new T.TorusGeometry(.303,.092,6,16)
export function vehicle(scene,p,i){
 const bike=p.bike,suv=p.index===1,color=colors[i%7]
 const g=group(scene),wheels=[],lights=[]
 g.reach=3;g.range=65
 pool(g,shadow,0,0,bike?1.54:3.34,bike?3.36:5.94)
 for(const s of [-1,1]){
  for(const side of bike?[0]:[-1,1]){
   const hub=group(g,side*.933,.392,s*(bike?.819:1.39)),w=group(hub)
   wheels.push({hub,w,front:s===-1})
   if(bike)shape(w,ring,tire,0,0,0).rotation.y=PI/2
   else{
    cyl(w,tire,0,0,0,.403,.268,.403,16).rotation.z=PI/2
    cyl(w,rim,side*.139,0,0,.278,.029,.278,16).rotation.z=PI/2
    cyl(w,navy,side*.16,0,0,.239,.032).rotation.z=PI/2
   }
   for(let a=0;a<5;a++)box(w,steel,side*.182,0,0,.023,bike?.555:.471,.037).rotation.x=a*PI/5
   cyl(w,color,side*.193,0,0,.073,.203).rotation.z=PI/2
  }
  if(bike){
   cyl(g,steel,s*.13,.758,-.691,.042,.865).rotation.x=.311
   box(g,navy,s*.12,.469,.554,.074,.079,.658).rotation.x=.224
   box(g,tire,s*.36,1.235,-.484,.26,.076,.097)
  }else{
   rounded(g,navy,0,.443,s*2.069,1.959,.216,.22,.071)
   rounded(g,color,0,.719,s*1.963,1.96,.519,.422,.141)
   for(let side of [-1,1]){
    rounded(g,navy,.661*side,.788,s*2.173,.555,.201,.054,.022)
    let l=rounded(g,s===1?red:0xfff6af,.658*side,.804,s*2.204,.47,.096,.051,.024)
    box(g,0xd7e7ff,.655*side,.727,s*2.201,.366,.027,.025)
    if(s>0)lights.push(l)
    else l.glow=.94
   }
   box(g,ink,s*.969,.415,0,.055,.19,1.913)
   box(g,color,s*1.032,1.11,-.501,.228,.138,.193)
   box(g,rim,s*.989,.883,.25,.028,.04,.295)
  }
 }
 if(bike){
  box(g,navy,0,.676,0,.47,.54,.76)
  oval(g,color,0,.94,-.226,.326,.29,.388)
  box(g,navy,0,.923,.371,.45,.146,.802)
  box(g,color,0,.861,.515,.474,.112,.677)
  box(g,steel,0,1.211,-.49,.867,.055,.074)
  oval(g,0xffe7b2,0,1.097,-.691,.168,.145,.08).glow=1
  lights.push(box(g,red,0,.92,.861,.284,.086,.075))
 }else{
  box(g,navy,0,.574,0,1.857,.604,3.935)
  rounded(g,color,0,.772,0,2.019,.534,4.251,.189)
  let h=suv?.624:.494
  box(g,0x284b76,0,1+.5*h,.23,1.729,h,suv?2.542:1.927)
  box(g,0x4285ac,0,1+.51*h,suv?-1.04:-.864,1.696,h*1.345,.134).rotation.x=.708
  box(g,0x2e5b88,0,1+.494*h,suv?1.489:1.297,1.674,h*1.29,.129).rotation.x=-.705
  for(let s of [-1,1]){
   box(g,ink,.863*s,1+h*.5,.243,.096,h,.109)
   box(g,color,.839*s,1+.51*h,suv?-1.04:-.864,.103,h*1.394,.153).rotation.x=.708
   box(g,color,.839*s,1+.494*h,suv?1.489:1.297,.115,h*1.343,.164).rotation.x=-.705
  }
  rounded(g,color,0,1+h,.216,1.754,.142,suv?2.167:1.861,.064)
  box(g,tire,0,.612,-2.172,.865,.218,.051)
  if(!suv){
   for(let s of [-1,1])box(g,ink,.64*s,1.099,1.932,.078,.246,.11)
   box(g,ink,0,1.219,1.932,1.92,.062,.225)
  }
  box(g,logo,0,.642,2.181,.564,.189,.022)
 }
 return {root:g,step(p){
  g.position.set(p.x,0,p.z);g.rotation.y=-p.a
  for(let {w,hub,front} of wheels){w.rotation.x=-(p.metres||0)/.394;if(front)hub.rotation.y=-(p.steer||0)*.4}
  for(let l of lights){l.glow=p.brake?1:.59;l.paint=p.brake?0xff6759:red}
 }}
}
const ink=0x202341
