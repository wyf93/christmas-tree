const fs=require('node:fs'),path=require('node:path'),{buildSync}=require('esbuild'),{chromium}=require('playwright-core')
const js=buildSync({
 stdin:{resolveDir:path.resolve('src'),contents:`
 import * as T from 'three'
 import {setupLights,group,seed,v} from './art'
 import {gifts as f} from './friends'
 import {gifts as w} from './workshop'
 import {gifts as t} from './treasures'
 const items=[...f,...w,...t],rnd=seed(569)
 const surface=document.createElement('canvas')
 surface.width=3360;surface.height=5260
 const c=surface.getContext('2d')
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88
 renderer.setSize(500,500,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 setupLights(scene,renderer)
 scene.remove(scene.children.find(o=>o.isPointLight))
 const key=scene.children.find(o=>o.isDirectionalLight)
 key.position.set(-4,10,5)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-1.85,right:1.85,top:1.85,bottom:-1.85,near:3,far:20})
 key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024)
 key.shadow.normalBias=.004;key.shadow.bias=-.00012
 key.intensity=2.48
 const cam=new T.PerspectiveCamera(21.4,1,.1,48)
 cam.position.z=8
 const fill=c.createLinearGradient(0,0,0,5260)
 fill.addColorStop(0,'#031026');fill.addColorStop(.5,'#102537');fill.addColorStop(1,'#071627')
 c.fillStyle=fill;c.fillRect(0,0,3360,5260)
 function text(s,font,x,y,color='#f9d694',m=2850){
    c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(s,x,y,m)
 }
 for(let i=0;i<4800;i++){
    c.globalAlpha=rnd()*.68;c.fillStyle='#ffe4af'
    const x=rnd()*3360,y=rnd()*5260,r=1+4*rnd()**14
    c.fillRect(x-r*.5,y-.85,r,1.7);c.fillRect(x-.85,y-r*.5,1.7,r)
 }
 c.globalAlpha=1
 c.strokeStyle='#c29d60'
 for(let i of [28,38])c.strokeRect(i,i,3360-i*2,5260-i*2)
 const pad=i=>String(i).padStart(3,'0')
 function label(x,y,title){
    text(title,'50px Song',x,y)
    for(let d of [-1,1]){
      c.fillStyle='#d1ad78';c.fillRect(x+d*277,y-16,d*1100,1.8)
      c.save();c.translate(x+d*255,y-15);c.rotate(Math.PI*.25);c.fillRect(-7,-7,14,14);c.restore()
    }
 }
 window.run=async()=>{
   await document.fonts.load('120px Vibes');await document.fonts.load('30px Song','礼')
   text('Merry Christmas','163px Vibes',1680,208)
   text('圣 诞 奇 遇   ·   108 款 礼 物 图 鉴','45px Song',1680,306,'#fff2dc')
   for(let i=0;i<items.length;i++){
     const item=items[i],art=item.make(),root=group(scene)
     art.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
     art.position.sub(new T.Box3().setFromObject(art,true).getCenter(v()))
     root.add(art);root.rotation.set(.187,-.295,0)
     const b=new T.Box3().setFromObject(root,true),dim=b.getSize(v())
     root.scale.setScalar(Math.min(2.64/dim.x,2.5/dim.y,2.5/dim.z))
     root.position.copy(b.getCenter(v())).multiplyScalar(-root.scale.x)
     renderer.render(scene,cam)
     let cat=Math.floor(i/36)
     const x=240+i%9*360,y=612+cat*1580+Math.floor(i%36/9)*362
     if(i%36===0)label(1680,y-154,['冬 日 伙 伴','奇 妙 工 坊','节 日 珍 藏'][cat])
     const bg=c.createRadialGradient(x,y,35,x,y,168)
     bg.addColorStop(0,'#93b9d336');bg.addColorStop(1,'#93b9d300')
     c.fillStyle=bg;c.fillRect(x-170,y-170,340,340)
     c.drawImage(renderer.domElement,x-152,y-152,304,304)
     const n=item.name
     text(pad(i+1)+'   '+n,'30px Song',x,y+181,'#fff0d2',324)
     scene.remove(root)
     root.traverse(o=>{if(o.isMesh){o.material.dispose();o.geometry.dispose()}})
     if(i%12===11)await new Promise(requestAnimationFrame)
   }
   return surface.toDataURL('image/jpeg',.953)
 }`},bundle:true,write:false,minify:true}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const page=await b.newPage()
 page.on('pageerror',console.error);page.on('console',msg=>console.log(msg.text().slice(0,300)))
 const style=fs.readFileSync('noel.html','utf8').split('<style>')[1].split('#night{')[0]
 await page.setContent('<!doctype html><style>'+style+'</style><body><script>'+js+'</script></body>')
 const pic=await page.evaluate(()=>window.run())
 fs.writeFileSync('gallery.jpg',Buffer.from(pic.split(',')[1],'base64'))
 await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
