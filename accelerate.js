import * as T from './three.js?v=cast3d-01'
// Batch repeated architecture and articulated parts by geometry, not by character.
// A single draw can contain every painted window ledge, wheel spoke or shoe.
export function accelerator(){
 const el=document.createElement('canvas')
 const options={alpha:true,antialias:true,powerPreference:'high-performance'}
 const gl=el.getContext('webgl2',options)
 if(!gl)return null
 const renderer=new T.WebGLRenderer({...options,canvas:el,context:gl})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.setClearColor(0x000000,0)
 const world=new T.Scene(),key=new T.DirectionalLight(0xffe8bf,2.3)
 const sky=new T.HemisphereLight(0xfffaff,0xcfcbff,1.92)
 const edge=new T.DirectionalLight(0x9fdcff,1.05)
 edge.position.set(-8,4,-10)
 key.castShadow=true
 key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:1,far:145})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.032;key.shadow.bias=-.00014
 world.fog=new T.Fog(0xb0daff,11,112)
 world.add(sky,key,edge,key.target)
 const batches=new Map(),matrix=new T.Matrix4(),frustum=new T.Frustum(),ball=new T.Sphere()
 const color=new T.Color(),sunlit=new T.Color(0xffefdb),moonlit=new T.Color(0xa4c9ff)
 const daySky=new T.Color(0xb4dcff),nightSky=new T.Color(0x3c437e)
 const maps=new WeakMap()
 let serial=0
 function material(p,unlit,both,decal){
  let map=null
  if(p.data){
   if(!maps.has(p)){
    const img=new T.DataTexture(new Uint8Array(p.data.buffer),p.w,p.h,T.RGBAFormat)
    img.flipY=true;img.colorSpace=T.SRGBColorSpace
    img.magFilter=T.LinearFilter;img.minFilter=T.LinearMipmapLinearFilter
    img.generateMipmaps=true;img.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy())
    img.needsUpdate=true;maps.set(p,img)
   }
   map=maps.get(p)
  }
  const settings={map,side:both?T.DoubleSide:T.FrontSide,transparent:!!decal,depthWrite:!decal}
  if(p.glow===1)return new T.MeshBasicMaterial({...settings,alphaTest:.5})
  if(unlit||decal)return new T.MeshBasicMaterial(settings)
  if(p.sculpt){
   const skin=new T.MeshStandardMaterial({...settings,color:0xcccccc,roughness:.69,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.19})
   skin.userData.sculpt=true
   return skin
  }
  if(p.fabric)return new T.MeshLambertMaterial({...settings,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.39,color:0xbebebe})
  if(map)return new T.MeshLambertMaterial({...settings,emissive:0xffffff,emissiveMap:map,emissiveIntensity:p.glow})
  return new T.MeshStandardMaterial({...settings,roughness:.71,metalness:.018})
 }
 function geometry(o){
  const g=o.geometry,p=o.paint,lit=o.glow>.49,tex=!!p.data
  if(!g.boundingSphere)g.computeBoundingSphere()
  ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
  if(!frustum.intersectsSphere(ball)&&(!!p.data||ball.center.distanceToSquared(key.target.position)>225))return
  if(tex&&!p.mapID)p.mapID=++serial
  const id=g.id+':'+(p.mapID||0)+':'+(lit?1:0)+':'+(o.both?1:0)+':'+(o.shadow?1:0)
  let b=batches.get(id)
  if(!b||b.count===b.instanceMatrix.count){
   const next=new T.InstancedMesh(g,b?.material||material(p,lit,o.both,o.shadow),b?2*b.count:tex?8:256)
   next.count=b?.count||0;next.frustumCulled=false
   next.castShadow=!lit&&!o.shadow&&(!tex||!!p.fabric)
   next.receiveShadow=!lit&&!o.shadow
   next.instanceMatrix.setUsage(T.DynamicDrawUsage)
   if(b){
    next.instanceMatrix.array.set(b.instanceMatrix.array)
    if(b.instanceColor){
     next.setColorAt(0,color)
     next.instanceColor.array.set(b.instanceColor.array)
    }
    world.remove(b);b.dispose()
   }
   world.add(next);batches.set(id,next);b=next
  }
  b.setMatrixAt(b.count,o.matrixWorld)
  if(!tex)b.setColorAt(b.count,color.setHex(p))
  b.count++
 }
 function collect(o){
  if(!o.visible)return
  if(o.isMesh)geometry(o)
  else for(let child of o.children)collect(child)
 }
 return function draw(ctx,camera,scene,n,inside){
  if(gl.isContextLost())throw Error('Graphics context lost')
  const w=ctx.canvas.width,h=ctx.canvas.height
  if(w!==el.width||h!==el.height)renderer.setSize(w,h,false)
  world.fog.color.copy(daySky).lerp(nightSky,n)
  key.position.set(Math.round(camera.position.x)+27,51,Math.round(camera.position.z)+16)
  key.target.position.set(Math.round(camera.position.x),0,Math.round(camera.position.z))
  key.castShadow=!inside
  key.intensity=inside?1.71:2.42-n*.92
  key.color.copy(sunlit).lerp(moonlit,n)
  sky.intensity=(inside?2.44:1.94)-n*.69
  sky.color.setRGB(1-n*.42,1-n*.27,1)
  edge.intensity=1.2-.37*n
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const b of batches.values())b.count=0
  collect(scene)
  for(const b of batches.values()){
   b.visible=b.count>0
   if(b.material.emissiveMap&&b.castShadow)b.material.emissiveIntensity=b.material.userData.sculpt?.19+.155*n:.39+.16*n
   if(!b.visible)continue
   b.instanceMatrix.needsUpdate=true
   if(b.instanceColor)b.instanceColor.needsUpdate=true
  }
  renderer.render(world,camera)
  ctx.drawImage(el,0,0)
 }
}
