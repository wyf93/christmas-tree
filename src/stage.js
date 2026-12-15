import * as T from 'three'
import {group,v,PI,TAU,sin,cos,min,max,seed,lights,mesh,radial} from './art.js'
import {lookup,catalog} from './vault.js'
import {chime} from './music.js'
import {saveCard} from './card.js'
const $=id=>document.getElementById(id)
const clamp=x=>min(1,max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const pop=x=>1+2.25*(clamp(x)-1)**3+1.25*(clamp(x)-1)**2
const format=(n,l=2)=>String(n).padStart(l,'0')
export function stage(renderer,source,camera,boxes,reduced){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(2*Math.atan(.25)*180/PI,1,.05,50)
 cam.position.z=8
 scene.environment=source.environment
 scene.environmentIntensity=1.12
 const pivot=group(scene),wrap=group(pivot),treasure=group(pivot)
 for(const child of source.children)if(child.isLight&&!child.isPointLight)scene.add(child.clone())
 const key=scene.children.find(o=>o.isDirectionalLight)
 Object.assign(key.shadow.camera,{left:-1.85,right:1.85,top:1.85,bottom:-1.85,near:3,far:20})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.004;key.shadow.bias=-.00012
 key.intensity=2.48
 const flare=new T.PointLight(0xffcd5c,0,5,2)
 scene.add(flare);flare.position.set(0,.35,.38)
 const glory=mesh(scene,new T.PlaneGeometry(6,6),new T.MeshBasicMaterial({color:0xffcd69,transparent:true,depthWrite:false,map:radial([[0,1],[.15,.62],[.44,.21],[1,0]]),blending:T.AdditiveBlending,toneMapped:false}),0,.12,1.3)
 const rnd=seed(220),motes=[]
 for(let i=0;i<136;i++){
   const a=rnd()*TAU,r=.95+rnd()*2.4
   motes.push([v(r*cos(a),r*sin(a),-.65-rnd()),rnd()*.21+.08,0xffce79,i%3?1:0,rnd()*TAU])
 }
 const flicker=lights(scene,motes)
 const shadow=mesh(scene,new T.PlaneGeometry(2.8,.32),new T.MeshBasicMaterial({map:radial([[0,1],[.38,.68],[.68,.31],[1,0]]),color:0x000718,opacity:.66,transparent:true,depthWrite:false}),0,-.86,0)
 const confetti=[]
 const splashes=[0xffce65,0xffedb9,0xd62938,0xf49a3e,0x48b998]
 const foil=new T.InstancedMesh(new T.PlaneGeometry(.041,.113),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,toneMapped:false}),144)
 foil.frustumCulled=false
 scene.add(foil)
 for(let i=0;i<foil.count;i++){
  const a=rnd()*TAU
  confetti.push([cos(a)*(1+rnd()*3.5),1.9+rnd()*3.5,rnd()*2+.5,rnd()+.4,rnd()*TAU])
  foil.setColorAt(i,new T.Color(splashes[i%5]))
 }
 const temp=new T.Object3D()
 function burst(dt){
  foil.visible=dt>=0&&dt<2.25&&!reduced
  if(!foil.visible)return
  foil.material.opacity=1-smooth(dt-.95)
  confetti.forEach(([x,y,z,s,a],i)=>{
    temp.position.set(x*dt+.16*sin(a+dt*4),.1+y*dt-3.9*dt**2,z*dt)
    temp.rotation.set(a+dt*10,dt*5,a+dt*3)
    temp.scale.setScalar(s);temp.updateMatrix()
    foil.setMatrixAt(i,temp.matrix)
  })
  foil.instanceMatrix.needsUpdate=true
 }
 let current=0,pack,art,bounds,record,mode='home',start=0,tilt=.21,yaw=-.39,zoom=1,still=0,drag=false,changing=false
 let transition=0,unlockTimer=0
 function show(){
   if(mode!=='home')return
   renderer.render(source,camera)
   const still=$('still'),canvas=renderer.domElement
   still.width=canvas.width;still.height=canvas.height
   still.getContext('2d').drawImage(canvas,0,0)
   document.body.classList.add('detail')
   $('home').hidden=true
   $('status').hidden=true
   for(const el of ['detail','still','veil'])$(el).hidden=false
   $('back').focus({preventScroll:true})
 }
 function exit(){
   if(mode==='opening'||mode==='saving')return
   mode='home';drag=false
   document.body.classList.remove('detail')
   for(const el of ['detail','still','veil'])$(el).hidden=true
   $('home').hidden=false
   $('pick').focus({preventScroll:true});$('pick').blur()
 }
 function select(index){
   if(mode==='saving'||mode==='opening')return
   current=(index+boxes.length)%boxes.length
   show()
   mode='preview'
   wrap.clear()
   pack=boxes[current].model.clone()
   pack.position.set(0,-(pack.userData.h+.2)/2,0)
   pack.rotation.set(0,0,0)
   wrap.add(pack)
   tilt=.225;yaw=-.39;zoom=1
   $('choice').hidden=$('arrows').hidden=$('back').hidden=false
   $('received').hidden=true
   $('headline').innerText='挑选你的礼盒'
   $('intro').innerText='A Christmas Gift'
   $('index').innerHTML=format(current+1)+'<small> / '+boxes.length+'</small>'
   $('once').innerText='每人仅有一次机会'
   // Swallow the second tap of an accidental double-tap during the preview entrance.
   clearTimeout(unlockTimer)
   $('unwrap').disabled=true
   unlockTimer=setTimeout(()=>{if(mode==='preview')$('unwrap').disabled=false},380)
   transition=performance.now()
 }
 function build(data){
   record=data
   if(art)return
   art=lookup(record).make()
   art.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
   const box=new T.Box3().setFromObject(art,true)
   bounds=box.getSize(v())
   art.position.sub(box.getCenter(v()))
   treasure.add(art)
 }
 function receive(data){
   show()
   build(data)
   mode='received'
   tilt=.176;yaw=-.28;zoom=1;still=performance.now()+1600
   $('choice').hidden=$('arrows').hidden=true
   $('back').hidden=$('received').hidden=false
   $('intro').innerText='Merry Christmas'
   $('headline').innerText='你的圣诞礼物'
   $('name').innerText=lookup(data).name
   $('wish').innerText=lookup(data).wish
   $('return').focus({preventScroll:true});$('return').blur()
 }
 function open(data){
   build(data)
   mode='opening';start=performance.now()
   $('choice').hidden=$('arrows').hidden=$('back').hidden=true
   $('headline').innerText='圣诞惊喜正在降临'
   chime()
 }
 function move(dx,dy){
   if(mode!=='received'&&mode!=='preview')return
   yaw+=dx*.012;tilt=max(-1.22,min(1.28,tilt+dy*.009));still=Infinity;drag=true
 }
 function frame(ms,t){
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   const elapsed=reduced?3.5:(ms-start)*.001
   if(mode==='opening'&&elapsed>2.28)receive(record)
   const opening=mode==='opening',done=mode==='received'
   const unbox=opening?smooth((elapsed-.47)*1.36):0
   const emerge=opening?pop((elapsed-.83)*.81):done?1:0
   const pulse=opening?sin(PI*smooth((elapsed-.46)*.86)):0
   const appear=reduced||opening?1:pop((ms-transition)/550)
   const float=reduced?0:sin(t*1.76)*.035
   pivot.position.set(0,.17+float,0)
   pivot.rotation.set(0,0,0)
   const size=min(1,cam.aspect*(done||opening?1.59:1.29))
   wrap.visible=!done&&unbox<1
   if(wrap.visible){
     const {w,h,d,lidY}=pack.userData
     const s=min(1.42/max(w,d),1.53/(h+.23))
     wrap.scale.setScalar(s*min(1,cam.aspect*1.29)*appear*(1-.17*unbox))
     wrap.rotation.set(tilt+(reduced?0:.03*sin(t)),yaw+(reduced?0:.084*sin(t*.81)),opening?.051*sin(elapsed*47)*(1-unbox):0,'XYZ')
     wrap.position.y=-3.7*unbox
     const lid=pack.children[1]
     lid.position.set(-1.9*unbox,lidY+unbox*5.84,-.9*unbox)
     lid.rotation.set(-unbox*1.3,.4*unbox,unbox*1.42)
   }
   treasure.visible=emerge>0
   if(treasure.visible){
     if(!drag&&ms>still&&!reduced)yaw+=.00325*min(3,(ms-(changing||ms))/16.667)
     changing=ms
     const s=min(1.59/bounds.y,1.95/max(bounds.x,bounds.z))
     treasure.scale.setScalar(s*size*emerge*zoom)
     treasure.position.y=-(1-emerge)*1.17
     treasure.rotation.set(done?tilt:.176,done?yaw:-.28-(1-emerge)*TAU,0,'XYZ')
   }
   shadow.position.y=.17-size*(done?.99:.94)
   shadow.scale.x=size;shadow.material.opacity=.58*(1-pulse)
   flare.intensity=12*pulse
   glory.material.opacity=1.22*pulse;glory.visible=pulse>.001
   flicker(t);burst(opening?elapsed-.59:done&&start>0?elapsed-.59:-1)
   renderer.render(scene,cam)
 }
 $('prev').onclick=()=>select(current-1)
 $('next').onclick=()=>select(current+1)
 $('return').onclick=$('back').onclick=exit
 $('card').onclick=async()=>{
   const button=$('card')
   button.disabled=true
   try{
     await document.fonts.ready
     const id=catalog.indexOf(lookup(record))+1
     await saveCard(renderer,scene,cam,treasure,()=>frame(performance.now(),0),lookup(record),format(id,3))
   }finally{button.disabled=false}
 }
 return {
   get active(){return mode!=='home'},get mode(){return mode},get index(){return current},
   frame,receive,select,exit,move,open,
   lock(){mode='saving';$('unwrap').disabled=true},
   fail(){mode='preview';$('unwrap').disabled=false;$('once').innerText='浏览器无法保存记录，请允许本地存储后重试'},
   scale(f){if(mode==='received')zoom=min(1.42,max(.7,zoom*f))},
   release(){if(drag){drag=false;still=performance.now()+4400}}
 }
}
