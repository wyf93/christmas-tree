import * as T from 'three'
import {seed,PI,TAU} from './art.js'

// Render the gift again at print resolution so the postcard is crisp even on small screens.
export async function saveCard(renderer,scene,camera,treasure,restore,item,number){
 const surface=document.createElement('canvas')
 surface.width=1200;surface.height=1600
 const ctx=surface.getContext('2d'),rnd=seed(233)
 const fill=ctx.createRadialGradient(600,762,28,600,780,999)
 fill.addColorStop(0,'#767372');fill.addColorStop(.3,'#29425a');fill.addColorStop(.7,'#0b2239');fill.addColorStop(1,'#041125')
 ctx.fillStyle=fill;ctx.fillRect(0,0,1200,1600)
 function star(x,y,r){
   ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,-r)
   for(let i=0;i<4;i++){ctx.quadraticCurveTo(.13*r,-.13*r,r,0);ctx.rotate(PI/2)}
   ctx.fillStyle='#ffe6ac';ctx.fill();ctx.restore()
 }
 for(let j=0;j<430;j++){
    ctx.globalAlpha=rnd()*.72+.14
    const x=rnd()*1200,y=rnd()*1600,r=rnd()**7*14+1
    if(x<120||x>1080||y<100||y>1530||y>346&&y<1100)star(x,y,r)
 }
 ctx.globalAlpha=1;ctx.strokeStyle='#d5ae72';ctx.lineWidth=2
 for(let d of [36,46])ctx.strokeRect(d,d,1200-d*2,1600-d*2)
 for(let x of [41,1159])for(let y of [41,1559])star(x,y,28)
 const original=renderer.getSize(new T.Vector2()),dpr=renderer.getPixelRatio()
 const old=treasure.parent,modelScale=treasure.scale.clone(),angle=treasure.rotation.clone()
 const cameraCopy=camera.clone()
 const still=new T.Scene()
 for(const el of scene.children)if(el.isLight&&!el.isPointLight)still.add(el.clone())
 still.environment=scene.environment;still.environmentIntensity=scene.environmentIntensity
 try{
   still.add(treasure)
   treasure.scale.setScalar(1);treasure.rotation.set(.18,-.29,0)
   const bounds=new T.Box3().setFromObject(treasure,true).getSize(new T.Vector3())
   treasure.scale.setScalar(Math.min(2.86/bounds.x,2.56/bounds.y,3/bounds.z))
   cameraCopy.aspect=1;cameraCopy.updateProjectionMatrix()
   renderer.setPixelRatio(1);renderer.setSize(1400,1400,false)
   renderer.render(still,cameraCopy)
   ctx.drawImage(renderer.domElement,55,177,1090,1090)
 }finally{
   old.add(treasure);treasure.scale.copy(modelScale);treasure.rotation.copy(angle)
   renderer.setPixelRatio(dpr);renderer.setSize(original.x,original.y,false);restore()
 }
 function text(content,font,y,color='#ffe5ad',maxWidth=1000){
    ctx.textAlign='center';ctx.font=font;ctx.fillStyle=color
    ctx.fillText(content,600,y,maxWidth)
 }
 text('Merry Christmas','132px Vibes',236)
 text('圣  诞  奇  遇','35px Song',323)
 star(422,309,15);star(778,309,15)
 text(item.name,'68px Song',1206)
 text(item.wish,'38px Song',1304,'#fff4dc',1008)
 ctx.beginPath();ctx.moveTo(340,1390);ctx.lineTo(538,1390);ctx.moveTo(662,1390);ctx.lineTo(860,1390);ctx.stroke()
 star(600,1390,24)
 text('C H R I S T M A S    ·    N°  '+number,'26px Georgia',1488)
 const file=await new Promise(resolve=>surface.toBlob(resolve,'image/png'))
 const a=document.createElement('a')
 a.download='圣诞奇遇 · '+item.name+'.png';a.href=URL.createObjectURL(file)
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
