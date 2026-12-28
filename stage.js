import {accelerator} from './accelerate.js?v=cast3d-01'
import {RoundedBoxGeometry} from './round.js?v=cast3d-01'
import * as T from './three.js?v=cast3d-01'
export {T}
export const {sin,cos,PI,abs,min,max,hypot,sqrt}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x))
export function group(parent,x=0,y=0,z=0){
 const o=new T.Group()
 if(parent)parent.add(o)
 o.position.set(x,y,z)
 return o
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7),rock=new T.IcosahedronGeometry(1,0),plane=new T.PlaneGeometry(),tubes=new Map()
let gpu=null
try{gpu=accelerator()}catch{}
export const accelerated=()=>!!gpu
const lowSphere=new T.SphereGeometry(1,6,4)
const base=new T.MeshBasicMaterial()
export function shape(p,g,color,x,y,z,w=1,h=1,d=1){
 let o=new T.Mesh(g,base);o.position.set(x,y,z);o.scale.set(w,h,d)
 o.paint=color;p.add(o)
 return o
}
const bevels=new Map()
export function rounded(parent,color,x,y,z,w,h,d,r){
 const key=[w,h,d,r].join()
 if(!bevels.has(key))bevels.set(key,new RoundedBoxGeometry(w,h,d,1,r))
 return shape(parent,bevels.get(key),color,x,y,z)
}
export const box=(p,c,x,y,z,w,h,d)=>shape(p,cube,c,x,y,z,w,h,d)
export const oval=(p,c,x,y,z,w,h=w,d=w)=>shape(p,sphere,c,x,y,z,w,h,d)
export const gem=(p,c,x,y,z,w,h=w,d=w)=>shape(p,rock,c,x,y,z,w,h,d)
export function cyl(p,c,x,y,z,r,h,top=r,n=10){
 const key=top/r+'-'+n
 if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(top/r,1,1,n))
 return shape(p,tubes.get(key),c,x,y,z,r,h,r)
}
export function panel(p,c,x,y,z,w,h,rot=0){
 const o=shape(p,plane,c,x,y,z,w,h,1)
 o.rotation.y=rot
 return o
}
export function texture(w,h,draw,glow=0){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const ctx=el.getContext('2d')
 draw(ctx,w,h)
 return {w,h,data:new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer),glow,source:!gpu&&w>=360&&w<1536?el:null}
}
export function image(src){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
const {floor,ceil,round}=Math
// A perspective-correct, depth-buffered scanline renderer. Both paths use the
// same scene graph and geometry, including browsers with GPU acceleration off.
let W,H,F,half,mid,out,pix,zbuf,night,indoor,sceneCanvas,cachedColor,cachedDepth,viewKey,background
const view=new T.Matrix4(),mv=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
const projected=Array.from({length:16384},()=>new Float64Array(9))
const clipped=Array.from({length:3},()=>new Float64Array(9))
let near=.12,center=0
function project(v){
 const k=1/v[2]
 v[6]=center+v[0]*k*F;v[7]=mid-v[1]*k*F;v[8]=k
 return v
}
export function point(x,y,z){
 v.set(x,y,z).applyMatrix4(view)
 return [center+F*v.x/max(near,-v.z),mid-F*v.y/max(near,-v.z),-v.z]
}
function cut(a,b,i){
 let p=clipped[i],t=(near-a[2])/(b[2]-a[2])
 for(let j=0;j<6;j++)p[j]=a[j]+t*(b[j]-a[j])
 p[2]=near
 return project(p)
}
function clip(a,b,c){
 if(a[2]>=near){
  if(b[2]>=near){
   let q=cut(b,c,0);tri(a,b,q);tri(a,q,cut(c,a,1))
  }else if(c[2]>=near){
   let q=cut(a,b,0);tri(a,q,c);tri(q,cut(b,c,1),c)
  }else tri(a,cut(a,b,0),cut(c,a,1))
 }else if(b[2]>=near)clip(b,c,a)
 else if(c[2]>=near)clip(c,a,b)
}
let red,green,blue,fr,fg,fb,tex,tw,th,shade,emissive,two
function tri(a,b,c){
 let x=a[6],y=a[7],x1=b[6],y1=b[7],x2=c[6],y2=c[7]
 const det=(x1-x)*(y2-y)-(y1-y)*(x2-x)
 if((!two&&det>=0)||abs(det)<.06||max(x,x1,x2)<0||min(x,x1,x2)>W)return
 if(y>y1){let p=a;a=b;b=p}
 if(a[7]>y2){let p=a;a=c;c=p}
 if(b[7]>c[7]){let p=b;b=c;c=p}
 x=a[6];y=a[7];x1=b[6];y1=b[7];x2=c[6];y2=c[7]
 let lo=max(0,ceil(y-.5)),hi=min(H,ceil(y2-.5))
 if(lo>=hi)return
 const dy=y2-y,dx=(x2-x)/dy,dy1=y1-y,dx1=dy1?(x1-x)/dy1:0,dx2=y2!==y1?(x2-x1)/(y2-y1):0,span=x1-x-dx*dy1
 if(abs(span)<.00001)return
 const z=a[8],dz=(c[8]-z)/dy,zx=(b[8]-z-dz*dy1)/span
 const s=a[3],ds=(c[3]-s)/dy,sx=(b[3]-s-ds*dy1)/span
 let u=0,du=0,ux=0,r=0,dr=0,rx=0
 if(tex){
  u=a[4]*z;du=(c[4]*c[8]-u)/dy;ux=(b[4]*b[8]-u-du*dy1)/span
  r=a[5]*z;dr=(c[5]*c[8]-r)/dy;rx=(b[5]*b[8]-r-dr*dy1)/span
 }
 for(let line=lo;line<hi;line++){
  const t=line+.5-y,l=x+dx*t,j=t<dy1?x+dx1*t:x1+dx2*(t-dy1)
  const start=max(0,ceil(min(l,j)-.5)),stop=min(W,ceil(max(l,j)-.5))
  if(start>=stop)continue
  const f=start+.5-l,end=line*W+stop
  let i=line*W+start,k=z+dz*t+zx*f,g=s+ds*t+sx*f
  if(!tex){
   for(;i<end;i++,k+=zx,g+=sx)if(k>zbuf[i]){
    zbuf[i]=k
    pix[i]=0xff000000|min(255,red*g+fr)|(min(255,green*g+fg)<<8)|(min(255,blue*g+fb)<<16)
   }
  }else{
   let U=u+du*t+ux*f,V=r+dr*t+rx*f
   for(;i<end;i++,k+=zx,g+=sx,U+=ux,V+=rx)if(k>zbuf[i]){
    const inv=1/k,X=U*inv,Y=V*inv,ix=X|0,iy=Y|0,at=ix+iy*tw
    let col=tex[at],alpha=col>>>24
    if(!alpha)continue
    if(filtering){
     const fx=(X-ix)*256|0,fy=(Y-iy)*256|0
     col=blend(blend(col,tex[at+1],fx),blend(tex[at+tw],tex[at+tw+1],fx),fy)
    }
    if(shade){
     const b=pix[i],w=256-alpha
     pix[i]=0xff000000|((((b&16711935)*w+(col&16711935)*alpha)>>>8)&16711935)|((((b&65280)*w+(col&65280)*alpha)>>>8)&65280)
     continue
    }
    zbuf[i]=k
    const luma=faceLight?g:1
    pix[i]=0xff000000|min(255,(col&255)*red*luma+fr)|(min(255,((col>>8)&255)*green*luma+fg)<<8)|(min(255,((col>>16)&255)*blue*luma+fb)<<16)
   }
  }
 }
}
// Half-size copies suppress shimmer on distant lettering and window grids.
function levelFor(p,index){
 if(!index||!p.source)return p
 const levels=p.levels||(p.levels=[p])
 while(levels.length<=index){
  const last=levels[levels.length-1],w=last.w>>1,h=last.h>>1
  if(w<12||h<8)return last
  const source=document.createElement('canvas');source.width=w;source.height=h
  const c=source.getContext('2d')
  c.drawImage(last.source,0,0,w,h)
  levels.push({w,h,data:new Uint32Array(c.getImageData(0,0,w,h).data.buffer),source})
 }
 return levels[index]
}
function oblique(p,density){
 // Foreshortened storefronts need extra filtering along the street axis.
 while(density>2&&p.w>64){
  if(!p.halfWidth){
   const w=p.w>>1,h=p.h,source=document.createElement('canvas')
   source.width=w;source.height=h
   const c=source.getContext('2d')
   c.drawImage(p.source,0,0,w,h)
   p.halfWidth={w,h,source,data:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)}
  }
  p=p.halfWidth
  density*=.5
 }
 return p
}
function blend(a,b,t){
 const u=256-t
 return (((a&16711935)*u+(b&16711935)*t)>>>8&16711935)|(((a&65280)*u+(b&65280)*t)>>>8&65280)
}
let filtering,faceLight
const decals=[]
function draw(o){
 let g=o.geometry,m=o.matrixWorld
 mv.multiplyMatrices(view,m)
 const e=mv.elements,z=-e[14],x=e[12],y=e[13]
 if(!g.boundingSphere)g.computeBoundingSphere()
 const r=g.boundingSphere.radius*m.getMaxScaleOnAxis()
 const c=g.boundingSphere.center
 const X=x+c.x*e[0]+c.y*e[4]+c.z*e[8],Y=y+c.x*e[1]+c.y*e[5]+c.z*e[9],Z=z-c.x*e[2]-c.y*e[6]-c.z*e[10]
 if(Z+r<near||Z>155+r||abs(X)>(half+abs(center-half))/F*Z+side*r||abs(Y)>mid/F*Z+top*r||r*F<Z*1.05)return
 if(z>24&&z>F*r*.36)return
 if(z>14&&g.type==="RoundedBoxGeometry"&&r*F<z*8)return
 if(g===sphere&&z>8){if(r*F<z*2.9)return;g=lowSphere}
 const paint=o.paint,lit=o.glow||paint.glow||0,fog=indoor?0:min(.93,max(0,(z-5)*.009))*(1-.56*lit)
 const n=night*(1-lit)*(paint.fabric?.52:.69),w=1-fog
 fr=(164-95*night)*fog;fg=(216-136*night)*fog;fb=(255-130*night)*fog
 faceLight=!!paint.resident;tex=paint.data;shade=o.shadow;two=o.both
 if(tex){
  let src=paint
  if(g===plane&&!shade&&paint.source&&z>0){
   const density=min(paint.w/hypot(e[0],e[1],e[2]),paint.h/hypot(e[4],e[5],e[6]))*z/F
   if(density>1.8)src=levelFor(paint,floor(Math.log2(density*1.12)))
   if(abs(e[2])>abs(e[0])*.55&&abs(e[4])<.001){
    const width=F*abs(e[0]*z+x*e[2])/(z*z)
    if(width>1&&width<src.w*.5)src=oblique(src,src.w/width)
   }
  }
  tex=src.data;tw=src.w;th=src.h
  filtering=!shade&&(paint.fabric||paint.w>=360)
  red=w*(1-.66*n);green=w*(1-.55*n);blue=w*(1-.26*n)
 }else{
  red=(paint>>16)*w*(1-.61*n)
  green=((paint>>8)&255)*w*(1-.5*n)
  blue=(paint&255)*w*(1-.21*n)
 }
 const pos=g.attributes.position.array,norm=g.attributes.normal.array,uv=g.attributes.uv?.array
 let M=nm.getNormalMatrix(m).elements
 const lx=M[0]*.51+M[1]*.78+M[2]*.36,ly=M[3]*.51+M[4]*.78+M[5]*.36,lz=M[6]*.51+M[7]*.78+M[8]*.36
 for(let i=0,j=0;j<pos.length;i++,j+=3){
  const a=pos[j],b=pos[j+1],c=pos[j+2],p=projected[i]
  p[0]=e[0]*a+e[4]*b+e[8]*c+x;p[1]=e[1]*a+e[5]*b+e[9]*c+y;p[2]=z-e[2]*a-e[6]*b-e[10]*c
  if(tex){p[4]=.001+uv[i*2]*(tw-1.002);p[5]=.001+(1-uv[i*2+1])*(th-1.002)
   if(faceLight){
    const a=norm[j],b=norm[j+1],c=norm[j+2]
    const X=M[0]*a+M[3]*b+M[6]*c,Y=M[1]*a+M[4]*b+M[7]*c,Z=M[2]*a+M[5]*b+M[8]*c
    const inv=1/max(1e-8,sqrt(X*X+Y*Y+Z*Z))
    const key=max(0,(-.38*X+.50*Y+.77*Z)*inv)
    p[3]=paint.sculpt?.70+.33*key+.105*Y*inv+.26*max(0,(X-Z*.45)*inv):.865+.19*key+.066*Y*inv+.105*max(0,(X-Z*.4)*inv)
   }
  }
  else{
   let a=norm[j],b=norm[j+1],c=norm[j+2]
   const L=(a*lx+b*ly+c*lz)/sqrt((M[0]*a+M[3]*b+M[6]*c)**2+(M[1]*a+M[4]*b+M[7]*c)**2+(M[2]*a+M[5]*b+M[8]*c)**2)
   p[3]=lit+(1-lit)*(.795+.14*L+.265*max(0,L)+.12*max(0,L-.83)*5)
  }
  if(p[2]>=near)project(p)
 }
 let ix=g.index?.array
 const len=ix?ix.length:pos.length/3
 for(let i=0;i<len;i+=3){
  let a=projected[ix?ix[i]:i],b=projected[ix?ix[i+1]:i+1],c=projected[ix?ix[i+2]:i+2]
  if(min(a[2],b[2],c[2])<near)clip(a,b,c)
  else tri(a,b,c)
 }
}
let side,top
function visit(o){
 if(!o.visible||o===background)return
 if(o.reach){
  const e=mv.multiplyMatrices(view,o.matrixWorld).elements,d=-e[14]
  if(d+o.reach<near||abs(e[12])>(half+abs(center-half))/F*d+side*o.reach||d>o.range)return
 }
 if(o.isMesh){if(o.shadow)decals.push(o);else draw(o)}
 else for(const ch of o.children)visit(ch)
}
export function paint(ctx,camera,scene,dark,inside){
 const w=ctx.canvas.width,h=ctx.canvas.height
 near=camera.near;center=w*.5*(1-camera.projectionMatrix.elements[8])
 camera.updateMatrixWorld();view.copy(camera.matrixWorldInverse)
 scene.updateMatrixWorld()
 if(gpu){
  half=w/2;mid=h/2;F=mid/Math.tan(camera.fov*PI/360)
  try{gpu(ctx,camera,scene,dark,inside);return}catch{gpu=null}
 }
 if(w!==W||h!==H){
  W=w;H=h;half=w/2;mid=h/2;out=new ImageData(W,H);pix=new Uint32Array(out.data.buffer);zbuf=new Float32Array(W*H)
  sceneCanvas=document.createElement('canvas');sceneCanvas.width=w;sceneCanvas.height=h
 }else{pix.fill(0);zbuf.fill(0)}
 night=dark;indoor=inside;F=mid/Math.tan(camera.fov*PI/360)
 side=hypot(1,half/F);top=hypot(1,mid/F)
 // A stationary camera reuses the depth-tested buildings and ground. Walkers,
 // traffic, signals, trees, particles and the player remain live in front.
 const layer=scene.children.find(o=>o.fixed||o.children[0]?.fixed)
 const scenery=layer?.fixed?layer:layer?.children[0]
 if(scenery){
  const key=[scenery.id,W,H,center,F.toFixed(1),near.toFixed(3),Math.round(dark*36),...view.elements.map(n=>Math.round(n*5000))].join(',')
  if(key===viewKey){
   pix.set(cachedColor);zbuf.set(cachedDepth)
  }else{
   background=null;visit(scenery)
   if(cachedColor?.length!==pix.length){
    cachedColor=new Uint32Array(pix.length);cachedDepth=new Float32Array(pix.length)
   }
   cachedColor.set(pix);cachedDepth.set(zbuf);viewKey=key
  }
  background=scenery
 }
 visit(scene)
 for(const o of decals)draw(o)
 decals.length=0
 sceneCanvas.getContext('2d').putImageData(out,0,0)
 ctx.drawImage(sceneCanvas,0,0)
}
export function pool(parent,tex,x,z,w,h,y=.016){
 let o=panel(parent,tex,x,y,z,w,h);o.rotation.x=-PI/2;o.shadow=true
 return o
}
