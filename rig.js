import {T,shape,group,texture,image,PI,sin,cos,abs,max,min,hypot,clamp,box,panel} from './stage.js'
const {atan2,acos,sqrt}=Math
const art=await Promise.all(['nova','axel','walkers','staff'].map(async file=>{
 const im=await image(file+'.webp')
 const tex=texture(im.width,im.height,g=>g.drawImage(im,0,0),.41)
 tex.fabric=true
 // Expand colour at the silhouette to protect UV seams from white fringes.
 const pixels=tex.data, stride=tex.w
 const blank=c=>c>>>24<120||(stride===1254&&(c&255)>222&&(c>>8&255)>222&&(c>>16&255)>222)
 for(let j=0;j<tex.h;j++){
  let start=j*stride,stop=start+stride
  for(let i=start;i<stop;i++)if(blank(pixels[i])){
   const first=i
   while(i<stop&&blank(pixels[i]))i++
   if(i-first<=4&&j>690)continue
   const mid=(i+first)>>1
   if(first>start)pixels.fill(pixels[max(start,first-6)],first,min(first+43,mid))
   if(i<stop)pixels.fill(pixels[min(stop-1,i+5)],max(i-43,mid),i)
  }
 }
 if(stride===1254)for(let i=stride*665;i>=0;i--){
  if(blank(pixels[i])&&!blank(pixels[i+stride]))pixels[i]=pixels[i+stride]
 }
 return tex
}))
// Each ring specifies the height on the model sheet, centre, half-width,
// front/back radius and forward offset. The shoulders, wrists, knees, ankles
// and toe boxes have separate profiles. All measurements are in rig space.
const designs=[
 {
  front:256,rear:722,floor:1215,hip:551,knee:818,ankle:1113,shoulder:282,elbow:449,wrist:567,
  skull:[[50,0,7,7,-16],[59,0,39,41,-12],[73,0,53,64,-9],[92,0,60,72,-6],[115,0,64,71,-5],[131,0,60,68,-1],[144,0,56,63,2],[157,0,50,57,7],[174,0,43,48,14],[187,0,32,34,23],[199,0,14,15,34],[202,0,2,3,35]],
  profile:[[54,1107,23],[72,1110,54],[95,1118,72],[116,1120,72],[139,1127,61],[157,1136,52],[176,1152,35],[196,1166,15],[201,1166,6]],
  torso:[[204,0,47,42],[216,0,80,69],[241,0,101,89],[264,0,107,87],[302,0,96,89,6],[330,0,93,89,6],[366,0,83,74,3],[400,0,87,76],[429,0,91,74],[446,0,83,66],[467,0,85,68],[482,0,80,65],[503,0,96,66],[534,0,102,71,-3],[562,0,113,76,-9],[580,0,101,66,-9],[596,0,45,39],[601,0,9,18]],
  arms:[[245,94,4,8],[254,103,21,31],[284,111,31,46],[312,120,35,42],[331,127,34,41],[348,137,34,42],[374,144,34,42],[392,154,35,41],[404,163,39,42],[424,170,37,41],[443,176,39,42],[458,178,35,36],[474,182,27,30],[483,186,22,24],[511,196,19,21],[526,198,21,23],[549,204,20,23],[565,206,18,21],[583,207,18,23],[606,208,23,26],[622,209,21,24],[634,211,17,22],[652,210,12,16],[663,205,8,10],[670,199,2,4]],
  legs:[[518,51,34,47],[543,56,49,67],[572,61,56,73],[601,64,60,72],[634,67,62,68],[665,69,58,63],[692,70,55,60],[717,72,47,53],[746,75,45,48],[768,76,47,48],[791,78,40,46],[816,79,39,47],[843,80,37,42],[864,83,36,42],[893,90,41,49,-5],[925,94,41,50,-8],[956,99,38,46,-8],[983,103,34,41,-7],[1012,108,32,39,-4],[1035,111,34,41],[1056,113,27,34],[1083,115,26,32],[1110,117,25,30]],
  shoe:[[1056,114,21,28,12],[1079,117,33,40,10],[1095,117,35,44,8],[1116,118,33,49,8],[1140,119,33,60,19],[1160,120,35,75,31],[1179,121,40,91,47],[1194,122,44,94,47],[1208,123,43,90,47],[1213,123,35,84,47]],
  shoeSide:[[1056,1089,16],[1080,1084,40],[1114,1084,43],[1140,1093,55],[1160,1103,72],[1181,1116,92],[1198,1116,93],[1212,1116,83]]
 },
 {
  front:262,rear:719,floor:1232,hip:561,knee:836,ankle:1127,shoulder:266,elbow:430,wrist:568,
  skull:[[15,0,6,8,-7],[28,0,36,47,-3],[40,0,46,62,-5],[54,0,54,69,-6],[69,0,60,73,-5],[88,0,60,75,-4],[100,0,57,71,-2],[111,0,55,68,1],[126,0,48,57,7],[140,0,41,47,12],[152,0,31,23,24],[159,0,8,9,35]],
  profile:[[16,1144,5],[38,1125,54],[60,1133,68],[81,1130,67],[103,1129,60],[120,1131,60],[143,1150,41],[159,1160,16]],
  torso:[[163,0,59,50],[182,0,87,76],[205,0,106,91],[227,0,125,96],[257,0,121,93],[289,0,110,93,5],[329,0,98,86,3],[368,0,92,76],[411,0,93,77],[437,0,106,86],[464,0,112,91],[484,0,102,78],[504,0,105,76],[517,0,98,74],[537,0,103,77,-4],[560,0,107,81,-5],[584,0,112,81,-6],[607,0,96,63],[620,0,24,26]],
  arms:[[219,108,3,9],[229,115,20,36],[244,120,27,44],[261,125,31,49],[285,128,34,47],[309,131,36,45],[331,136,39,48],[346,140,42,49],[363,143,41,46],[380,146,43,49],[397,147,43,49],[413,150,34,37],[426,153,29,31],[451,160,31,35],[478,170,28,32],[503,182,23,26],[515,186,23,27],[535,193,23,25],[550,196,17,21],[563,199,23,26],[580,201,24,27],[602,202,28,31],[622,204,27,29],[641,205,22,27],[658,202,19,21],[671,191,10,12],[676,184,3,5]],
  legs:[[523,56,36,54],[552,58,50,71],[587,61,57,78],[621,64,59,75],[649,68,65,73],[676,69,65,71],[711,71,67,68],[743,73,64,63],[765,77,52,57],[791,80,48,49],[816,82,43,50],[842,84,42,51],[870,86,41,46],[898,89,44,50,-4],[926,92,45,53,-9],[951,96,44,52,-9],[981,101,37,45,-8],[1008,106,44,48,-6],[1039,111,36,43],[1052,112,26,37],[1082,115,24,29],[1106,115,23,29],[1127,116,21,28]],
  shoe:[[1085,115,19,28,8],[1094,116,29,38,6],[1111,117,36,43,6],[1132,117,34,52,12],[1152,119,36,64,24],[1175,120,37,82,36],[1191,122,42,93,46],[1212,123,46,98,46],[1227,125,46,95,46],[1231,125,33,83,46]],
  shoeSide:[[1085,1083,18],[1106,1080,36],[1131,1087,42],[1154,1098,53],[1174,1110,76],[1199,1126,94],[1218,1126,94],[1230,1125,80]]
 }
]
function pair(rows,y){
 let n=1
 while(n<rows.length-1&&rows[n][0]<y)n++
 const a=rows[n-1],b=rows[n],u=clamp((y-a[0])/(b[0]-a[0]))
 return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
}
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
const chart=[
 [[172,4,489,170,504,1001],[419,13,489,417,515,1000],[660,7,489,654,504,1000],[896,25,488,896,527,999],[1136,5,489,1137,504,1000],[1383,7,489,1383,504,1001]],
 [[167,11,498,164,513,1010],[405,9,498,404,516,1011],[650,10,498,650,516,1010],[896,11,498,895,520,1011],[1137,19,498,1136,525,1010],[1376,8,498,1377,516,1010]]]
// Sample only the interior of each chart. Padding also keeps texture filtering
// near a sleeve edge from picking up the white background of a turnaround.
function uvAt(tex,x,y){
 const X=Math.round(x),Y=Math.round(y)
 let inside=dx=>{
  const col=tex.data[Y*tex.w+X+dx]
  return col>>>24>156&&!(tex.fabric&&tex.w===1254&&(col&255)>241&&(col>>8&255)>241&&(col>>16&255)>241)
 }
 if(!inside(0)){
  for(let i=1;i<60;i++)if(inside(i)||inside(-i)){
   x=X+(inside(i)?1:-1)*(i+3)
   break
  }
 }
 return [x/tex.w,1-y/tex.h]
}

export function character(parent,kind,index=0,bag=false,logo=null){
 const player=kind<2,nova=kind===0,style=player?kind:([0,3,4].includes(index)&&kind===3||index%2&&kind===2?0:1)
 const d=designs[style],tex=art[kind],F=d.floor
 const root=group(parent),skeleton=group(),bones=[],positions=[],uvs=[],indices=[],weights=[]
 root.reach=2.5;root.range=38
 const factor=(player?(nova?1.98:2.01):1.72+.056*(index%3))/F
 root.scale.setScalar(factor)
 // Bone transforms are relative to the bind pose. Rows straddling a joint
 // interpolate the adjacent transforms so the cloth stays connected.
 function bone(parent,y,x=0,z=0){
  const o=group(parent||skeleton,x-(parent?.bx||0),(parent?.by??F)-y,z-(parent?.bz||0))
  Object.assign(o,{bx:x,by:y,bz:z,skin:new T.Matrix4(),bind:new T.Matrix4().makeTranslation(-x,y-F,-z)})
  bones.push(o)
  return o
 }
 const hip=bone(null,d.hip),spine=bone(hip,488),neck=bone(spine,nova?192:154),legs=[],arms=[]
 const uvNPC=(back,y,x,part,side,l)=>{
  const [mid,top,bottom]=chart[kind-2][index].slice(back?3:0)
  let height=bottom-top
  if(part==='head')y=(y-(style?15:50))/(style?145:152)*143+7
  if(part==='torso'&&y<233)y=174+(y-170)*1.15
  if(part==='arm'){
   const a=pair([[232,119,12],[280,135,33],[366,154,29],[426,161,26],[534,198,20],[590,212,18],[670,207,15]],y)
   x=side*a[0]+l*a[1]*.81
  }
  return uvAt(tex,mid+x*(back?-1:1)*height/F,top+clamp(y/F,.019,.994)*height)
 }
 function loft(rows,part,b,side=0,profile=null,power=1){
  const N=player?16:8
  // Split at chart borders so no triangle interpolates across the atlas.
  const sections=profile&&player?[[-3,3,0],[3,5,2],[5,11,1],[11,13,2]]:[[-N/4,N/4,0],[N/4,3*N/4,1]]
  for(const [start,end,face] of sections){
   const count=end-start+1
   for(let j=0;j<rows.length;j++){
    let [y,offset,r,depth,z=0,ty=y,ux=offset,ur=r]=rows[j]
    if(!player&&part==='arm'){const a=pair([[222,108,6],[272,126,33],[445,154,29],[577,194,21],[631,207,22],[672,200,4]],y);offset=a[0];r=min(r,a[1]);depth=r*1.18}
    let index=0
    while(index<b.length-1&&y>b[index+1].by)index++
    const a=b[index],k=b[min(index+1,b.length-1)]
    let m=a,u=k,t=0
    if(b.length>1){
     const next=index>0&&y-b[index].by<52?index:min(index+1,b.length-1)
     m=b[next-1];u=b[next]
     const range=part==='arm'?39:50
     t=part==='torso'?ease((y-416)/117):ease(.5+(y-u.by)/(2*range))
    }
    for(let i=start;i<=end;i++){
     const angle=i*2*PI/N,v=positions.length/3
     const wave=n=>Math.sign(n)*abs(n)**power
     const l=wave(sin(angle)),f=wave(cos(angle)),x=side*offset+r*l
     let Z=z+f*depth
     if(part==='head'&&f>0)Z+=8*max(0,1-abs(y-(style?116:155))/18)*f**26
     positions.push(x,F-y,Z)
     weights.push([m.skin.elements,u.skin.elements,t])
     let uv
     if(!player)uv=uvNPC(face,ty,x,part,side,l)
     else if(face===2){
      const [cx,w]=pair(profile,ty)
      uv=uvAt(tex,cx+w*f,ty)
     }else{
      const rear=face===1||part==='bag'||part==='brim'
      let c=rear?d.rear:d.front
      let sx=side*ux+ur*l*(part==='head'?.989:part==='arm'?.76:part==='leg'?.84:.926)
      if(rear&&part==='arm')sx*=style?.963:.949
      if(rear&&part==='head'&&style)c+=4
      if(!rear&&part==='shoe')sx+=2
      uv=uvAt(tex,c+(rear?-sx:sx),ty)
     }
     uvs.push(...uv)
     if(j&&i>start)indices.push(v-count-1,v-1,v,v-count-1,v,v-count)
    }
   }
  }
 }
 loft(d.torso,'torso',[spine,hip],0,null,.79)
 loft([[style?115:156,0,27,29],[style?159:196,0,32,35],[229,0,34,36]],'neck',[spine])
 loft(d.skull,'head',[neck],0,d.profile)
 if(player&&nova){
  // Hair gathered behind the crown.
  loft([[9,0,6,6,-61],[17,0,28,22,-69],[29,0,47,42,-79],[46,0,57,56,-85],[60,0,60,58,-89],[76,0,53,55,-93],[95,0,45,50,-93],[113,0,27,38,-89],[124,0,7,11,-86]],'crest',[neck])
 }else if(player){
  loft([[98,0,47,13,-55,106],[110,0,56,23,-71,112],[120,0,57,30,-86,124],[132,0,51,32,-100,131],[140,0,36,28,-109,135],[145,0,12,11,-114,136]],'brim',[neck])
 }
 if(player){
  const start=style?258:282,end=style?463:449,w=style?74:65
  loft([[start,0,w-23,12,-77],[start+9,0,w-6,27,-93],[start+23,0,w,39,-104],[start+63,0,w,42,-104],[end-65,0,w,44,-103],[end-15,0,w-2,43,-100],[end-4,0,w-8,31,-98],[end,0,w-23,14,-89]],'bag',[spine],0,null,.48)
 }
 for(const s of [-1,1]){
  const upper=bone(spine,d.shoulder,s*(style?120:106)),elbow=bone(upper,d.elbow,s*(style?155:177)),wrist=bone(elbow,d.wrist,s*202)
  const thigh=bone(hip,d.hip,s*56),calf=bone(thigh,d.knee,s*81),foot=bone(calf,d.ankle,s*117)
  const armBase=atan2(abs(elbow.bx-upper.bx),elbow.by-upper.by)
  arms.push({upper,elbow,wrist,s,armBase})
  legs.push({thigh,calf,foot,s,L1:d.knee-d.hip,L2:d.ankle-d.knee})
  loft(d.arms,'arm',[upper,elbow,wrist],s)
  loft(d.legs,'leg',[thigh,calf,foot],s)
  loft([...d.shoe,[F,120,.1,.1,44,F-7]],'shoe',[foot],s,d.shoeSide,.74)
 }
 const geo=new T.BufferGeometry()
 const rest=new Float32Array(positions),out=new Float32Array(positions.length)
 geo.setAttribute('position',new T.BufferAttribute(out,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices)
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,F*.49,0),F*.76)
 const mesh=shape(root,geo,tex,0,0,0)
 const patch=logo&&panel(root,logo,0,0,0,94,31,PI)
 let tote
 if(bag){
  tote=group(root)
  for(let i of [-1,1])box(tote,0x2a2743,0,-39,i*27,9,90,10).rotation.x=-i*.69
  box(tote,[0xff7975,0x00b295,0xffce38][index%3],0,-159,0,114,202,189)
  box(tote,0xfff9df,0,-87,0,117,13,191)
 }
 function deform(){
  skeleton.updateMatrixWorld(true)
  for(const b of bones)b.skin.multiplyMatrices(b.matrixWorld,b.bind)
  for(let i=0,j=0;i<weights.length;i++,j+=3){
   const a=weights[i][0],b=weights[i][1],t=weights[i][2],x=rest[j],y=rest[j+1],z=rest[j+2]
   for(let k=0;k<3;k++){
    const v=x*a[k]+y*a[k+4]+z*a[k+8]+a[k+12]
    out[j+k]=v+t*(x*b[k]+y*b[k+4]+z*b[k+8]+b[k+12]-v)
   }
  }
  geo.attributes.position.needsUpdate=true
  if(patch){
   patch.position.set(0,F-(nova?408:413),-151).applyMatrix4(spine.skin)
   patch.quaternion.setFromRotationMatrix(spine.skin)
   patch.rotateY(PI)
  }
  geo.computeVertexNormals()
  if(tote){
   const wrist=arms[1].wrist
   tote.position.set(6,-51,0).applyMatrix4(wrist.matrixWorld)
  }
 }
 let previous=0,bank=0,lastA=0
 function pose(p,time,ride=false,search=0){
  const dt=clamp(time-previous,0,.1),moving=ride?0:p.walk||0,phase=(p.phase||0)%1,beat=phase*2*PI
  const jog=player?clamp((p.speedNow||0)/4.7):0,sprint=p.run||0,jump=ease((p.jump||0)/.59)
  const air=ease((p.jump||0)/.92),weight=jump?1-.76*jump:1
  const walk=moving*weight,breath=sin(2.44*time+.81*index)
  const turn=dt&&time>previous?atan2(sin(p.a-lastA),cos(p.a-lastA))/dt:0
  bank+=(clamp(turn*.022,-.17,.17)*walk-bank)*(1-Math.exp(-dt*10));lastA=p.a;previous=time
  root.position.set(p.x,p.jump||0,p.z)
  root.rotation.y=PI-p.a
  // Solve each foot from its stance and recovery phases. The sole travels
  // backwards at ground speed while planted. Knees fold during recovery.
  const stance=.588-jog*.227-sprint*.068
  const stride=player?(p.stride||2.9):1.34+.032*index
  const swing=cos(beat-PI*stance+PI*.5)
  const load=cos((phase-stance*.5)*4*PI)
  const sink=walk*((14+13*jog)+(11+22*jog)*load)
  hip.position.y=F-d.hip-(ride?76:5+sink+search*83+jump*45)
  hip.position.x=walk*15*sin(beat)-4*sin(time*1.6)
  hip.rotation.y=-swing*walk*.123
  hip.rotation.z=walk*.032*sin(beat)+.008*breath
  spine.rotation.order='YXZ'
  spine.rotation.x=ride?.48:.028+.113*jog+.147*sprint+search*.72+.105*jump+.011*breath
  spine.rotation.y=.37*swing*walk+.047*sin(time*1.07)
  spine.rotation.z=-.052*walk*sin(beat)+bank+.014*sin(time*1.5)
  neck.rotation.x=-spine.rotation.x*.81+.025*sin(time*1.8)+search*.42
  neck.rotation.y=-(p.head||0)-spine.rotation.y*.68+.096*sin(time*1.05)
  neck.rotation.z=-spine.rotation.z*.52
  for(const {thigh,calf,foot,s,L1,L2} of legs){
   const ph=(phase+(s===1?0:.5))%1
   const k=clamp((ph-stance)/(1-stance)),sweep=sin(k*PI)
   const reach=min(234,stride*stance*.5/factor)
   let forward=ph<stance?reach*(1-2*ph/stance):-reach*cos(PI*k)-(58+53*jog)*sin(2*PI*k)
   let lift=sweep*sweep*(91+jog*122+sprint*51)*(1+.42*cos(k*PI))
   forward=forward*walk+20*s*(1-walk)
   const toe=walk*(.22+.63*jog)*sweep*(1+cos(k*PI))
   let down=hip.position.y-(F-d.ankle)-lift*walk-36*toe
   if(ride){down=303;forward=212}
   else if(jump){forward=mix(forward,s===1?155:-192,jump);down=mix(down,s===1?219:408,jump)}
   const length=clamp(hypot(forward,down),abs(L1-L2)+1,L1+L2-1)
   const knee=acos(clamp((length*length-L1*L1-L2*L2)/(2*L1*L2),-1,1))
   const angle=-atan2(forward,down)-atan2(L2*sin(knee),L1+L2*cos(knee))
   thigh.rotation.order='ZXY'
   thigh.rotation.x=angle;thigh.rotation.z=s*(ride?.31:-.045-.049*walk)-hip.rotation.z*.86
   calf.rotation.x=knee
   foot.rotation.x=toe-angle-knee+.17*jump
   foot.rotation.y=s*(.125-.09*walk)
  }
  for(const {s,upper,elbow,wrist,armBase} of arms){
   const effort=walk*(.5+.32*jog+.13*sprint),pump=s*effort*swing
   upper.rotation.order='ZXY'
   upper.rotation.z=s*(.155-armBase+.024*breath+.056*walk+.59*jump)
   upper.rotation.x=ride?-1.23:.165+pump+walk*.28-search*1.13-.53*jump
   elbow.rotation.x=ride?-.27:-.224-.177*walk-.96*jog-.19*sprint-.26*jump+min(0,pump)*.32
   elbow.rotation.z=-s*(.095+.26*jog)
   wrist.rotation.x=.054+.11*walk
   if(tote&&s===1){upper.rotation.x*=.35;upper.rotation.z+=.205;elbow.rotation.x=-.135}
  }
  deform()
 }
 return {root,pose}
}
