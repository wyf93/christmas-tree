import * as T from 'three'
import {group,setupLights,ground,PI,TAU,cos,sin,seed,polar,v,min,max} from './art.js'
import {parcel,styles} from './boxes.js'
import {decorate} from './tree.js'
import {stage} from './stage.js'
import {claim,read,listen,lookup} from './vault.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const $=s=>document.getElementById(s)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.08,72)
const canvas=$('tree'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=.88
setupLights(scene,renderer)
const world=group(scene),spruce=group(world)
scene.environmentIntensity=.69
const keyLight=scene.children.find(o=>o.isDirectionalLight)
keyLight.position.set(-4,10,5)
keyLight.target.position.y=2.7
keyLight.castShadow=true
Object.assign(keyLight.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.5,far:21})
keyLight.shadow.camera.updateProjectionMatrix()
keyLight.shadow.mapSize.set(1024,1024)
keyLight.shadow.bias=-.00023
keyLight.shadow.normalBias=.012
scene.add(keyLight.target)
spruce.position.y=.27
spruce.scale.set(1.025,.957,1.025)
const sparkle=decorate(spruce)
spruce.traverse(o=>{if(o.isMesh&&!o.material.transparent){
  o.castShadow=true
  o.receiveShadow=o.material.isMeshStandardMaterial
}})
let angle=0,zoom=1,targetZoom=1,hover=-1,dim=1
const boxes=styles.map((style,i)=>{
 const a=TAU*i/styles.length
 const place=group(world),model=parcel(i)
 const rad=[2.22,2.10,2.26,2.37,2.16,2.17,2.14,2.16,2.2,2.37,2.23,2.14][i]
 place.position.copy(polar(a,0,rad))
 place.rotation.y=a+[.25,-.27,.15,.24,-.26,.075][i%6]
 model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 place.add(model)
 const {w,d}=model.userData
 const glow=ground(place,0,0,w*2.8,d*2.8,0xffad57,.5,true,-8)
 ground(place,0,0,w*1.93,d*2.04,0x0d1328,.72,false,-5)
 ground(place,0,0,w*1.55,d*1.65,0x040613,.98,false,-4)
 return {place,model,glow,hover:0,a}
})
function resize(){
 const w=innerWidth,h=innerHeight,ratio=w/h
 renderer.setPixelRatio(min(2,max(1,Math.sqrt(2970000/(w*h))),max(1.35,devicePixelRatio)))
 renderer.setSize(w,h,false);camera.aspect=ratio
 dim=min(1,ratio/.73)
 const squeeze=.78+dim*.22
 world.scale.set(squeeze,.935,squeeze)
 const tall=max(9.07,5.74*squeeze/ratio,9.07*min(1.2,1+(1-dim)*.46))
 camera.fov=Math.atan(tall/26)*360/PI
 camera.position.set(0,3.09,13)
 camera.lookAt(0,2.33+(1-dim)*.72,0)
 camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',resize)
const snow=$('snow'),ctx=snow.getContext('2d')
const rand=seed(11111)
const flakes=Array.from({length:540},()=>[rand(),rand(),rand()**3,rand()*TAU])
function snowfall(t){
 const dpr=min(devicePixelRatio,2)
 if(snow.width!==Math.round(innerWidth*dpr)||snow.height!==Math.round(innerHeight*dpr)){
   snow.width=Math.round(innerWidth*dpr);snow.height=Math.round(innerHeight*dpr)
   ctx.scale(dpr,dpr)
 }
 const w=innerWidth,h=innerHeight
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#e3f1ff'
 const count=min(flakes.length,Math.ceil(w*h/2050))
 for(let i=0;i<count;i++){
   const [u,b,z,s]=flakes[i]
   const x=(u*w+sin(t*.34+s)*26+.67*t*(4+z*16)+w+9)%(w+14)-7
   const y=(b*h+t*(10+z*35))%(h+10)-5
   ctx.globalAlpha=(.40+.28*sin(t*.63+s))*(z>.85?.47:1)
   ctx.beginPath();ctx.arc(x,y,.55+z*z*2.5,0,TAU);ctx.fill()
 }
}
const detail=stage(renderer,scene,camera,boxes,reduced)
const rules=$('rules'),status=$('status')
let record,ready=false,rotation=0,speed=0,last=0,dragX=0,dragY=0,tilt=0,aimTilt=0
function remember(data){
 if(!data||record)return
 record=data
 $('pick').querySelector('span').innerText='查看我的礼物'
 $('hint').innerText='已珍藏 · '+lookup(record).name
 const lid=boxes[record.box].model.children[1]
 lid.rotation.z=.13;lid.position.y+=.083
 if(detail.mode==='preview')detail.receive(record)
}
listen(remember)
function pick(i){
 if(!ready)return
 hover=-1;speed=0;canvas.style.cursor='grab'
 if(record)detail.receive(record)
 else detail.select(i)
}
$('pick').onclick=()=>{
 const idx=Math.round(-angle*boxes.length/TAU)
 pick((idx%boxes.length+boxes.length)%boxes.length)
}
$('unwrap').onclick=async()=>{
 if(detail.mode!=='preview'||record)return
 detail.lock()
 try{
   const saved=await claim(detail.index)
   remember(saved)
   if(saved.box===detail.index)detail.open(saved)
   else detail.receive(saved)
 }catch(e){detail.fail()}
}
$('info').onclick=()=>rules.showModal()
$('got').onclick=$('closeInfo').onclick=()=>rules.close()
rules.onclick=e=>{if(e.target===rules)rules.close()}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{$('full').hidden=true}
}
document.addEventListener('fullscreenchange',()=>{
 const full=document.fullscreenElement
 $('full').querySelector('use').setAttribute('href',full?'#shrink':'#expand')
 $('full').title=$('full').ariaLabel=full?'退出全屏':'全屏'
})
// Use tight local bounds for the wrappers, excluding the large transparent snow shadows.
const ray=new T.Raycaster()
const mouse=new T.Vector2()
const hitBoxes=boxes.map(({model})=>{
 const {w,d,h}=model.userData
 return new T.Box3(v(-w/2-.045,0,-d/2-.045),v(w/2+.045,h+.18,d/2+.045))
})
function hit(x,y){
 mouse.set(x/innerWidth*2-1,1-y/innerHeight*2)
 ray.setFromCamera(mouse,camera)
 let id=-1,best=Infinity
 const inv=new T.Matrix4()
 for(let i=0;i<boxes.length;i++){
   const matrix=boxes[i].model.matrixWorld
   const pt=v().setFromMatrixPosition(matrix)
   if(pt.z<-.82)continue
   inv.copy(matrix).invert()
   const p=ray.ray.clone().applyMatrix4(inv).intersectBox(hitBoxes[i],v())
   if(!p)continue
   const range=p.applyMatrix4(matrix).distanceTo(camera.position)
   if(range<best){best=range;id=i}
 }
 return id
}
const pointers=new Map()
let moved=false,dist=0,downAt=0
const separation=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function magnify(f){
 if(detail.active)detail.scale(f)
 else targetZoom=max(.81,min(2.5,targetZoom*f))
}
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-Math.sign(e.deltaY)*.106))}
canvas.onpointerdown=e=>{
 if(e.button!==0||!ready)return
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 dragX=e.clientX;dragY=e.clientY;downAt=performance.now();speed=0;moved=pointers.size>1
 if(moved)dist=separation()
}
canvas.onpointermove=e=>{
 const x=e.clientX,y=e.clientY
 const old=pointers.get(e.pointerId)
 if(!old){
   if(!detail.active&&ready){
     hover=hit(x,y);canvas.style.cursor=hover<0?'grab':'pointer'
   }
   return
 }
 pointers.set(e.pointerId,{x,y})
 if(pointers.size>=2){
   const d=separation()
   if(dist>1&&d>1)magnify(d/dist)
   dist=d;moved=true;return
 }
 if(!moved&&Math.hypot(x-dragX,y-dragY)<5)return
 moved=true;hover=-1
 const dx=x-old.x,dy=y-old.y
 if(detail.active)detail.move(dx,dy)
 else{
   const increment=dx*min(.013,7/innerWidth)
   speed=max(-.1,min(.1,increment))
   rotation+=increment
   aimTilt=min(.66,max(-.48,aimTilt+dy*.003))
 }
}
function release(e){
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(!pointers.size){
   if(performance.now()-downAt>540)speed=0
   detail.release()
   if(e.pointerType!=='mouse')hover=-1
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
// Wait for the native click before inserting controls over a tapped parcel.
// Touch browsers may synthesize this click after pointerup at the same position.
canvas.onclick=e=>{
 if(moved||detail.active||pointers.size||!ready)return
 const i=hit(e.clientX,e.clientY)
 if(i>=0)pick(i)
}
canvas.onpointerleave=()=>{hover=-1}
addEventListener('keydown',e=>{
 if(!ready||rules.open||e.altKey||e.metaKey||e.ctrlKey)return
 const key=e.key
 if(key==='Escape'&&detail.active){detail.exit();return}
 if(key==='ArrowLeft'||key==='ArrowRight'){
    const d=key==='ArrowLeft'?-1:1
    if(detail.mode==='preview')detail.select(detail.index+d)
    else if(detail.active){detail.move(d*19,0);detail.release()}
    else rotation+=d*TAU/boxes.length
    e.preventDefault()
 }
 if(key==='+'||key==='=')magnify(1.1)
 if(key==='-')magnify(.91)
 if(key==='0'){targetZoom=1;aimTilt=0;rotation=0;speed=0}
})
let time=0
function frame(ms){
 const dt=min(55,ms-last);last=ms
 if(!reduced)time+=dt*.001
 const rate=reduced?1:1-Math.exp(-dt*.016)
 if(detail.active){
   detail.frame(ms,time)
 }else{
   if(!pointers.size){
     if(Math.abs(speed)>.00012&&!reduced){
       speed*=Math.exp(-dt*.015);rotation+=min(1.6,dt/16.67)*speed*.62
     }else speed=0
   }
   angle+=(rotation-angle)*rate
   tilt+=(aimTilt-tilt)*rate
   zoom+=(targetZoom-zoom)*rate
   world.rotation.y=angle
   sparkle(time)
   const cy=2.33+(1-dim)*.72
   camera.position.set(0,cy+.754,12.98)
   camera.lookAt(0,cy+tilt*(.63+max(0,zoom-1)*3.38),0);camera.zoom=zoom;camera.updateProjectionMatrix()
   boxes.forEach((entry,i)=>{
     entry.hover+=((hover===i?1:0)-entry.hover)*rate
     const lift=entry.hover
     entry.model.position.y=lift*(.134+.024*sin(time*4.7))
     entry.model.rotation.z=lift*.045*sin(time*3.6)
     entry.glow.material.opacity=.50+lift*.48
   })
   renderer.render(scene,camera)
 }
 snowfall(time)
 requestAnimationFrame(frame)
}

read().then(data=>{
 remember(data);ready=true
 status.hidden=true;$('home').hidden=false
 requestAnimationFrame(frame)
}).catch(()=>{
 status.innerText='无法读取已保存的礼物。请检查浏览器的本地存储权限。'
 renderer.render(scene,camera)
})

