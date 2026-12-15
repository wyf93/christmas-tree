import * as T from 'three'
import {seed,cos,sin,abs,pow,max,min,TAU,PI,v,polar,canvas,mesh,group,pbr,lights,tube,ground,combine} from './art.js'
import {bow,ribbon} from './boxes.js'
import {radius,pine} from './pine.js'

function batches(parent){
 const batches=new Map()
 const dummy=new T.Object3D()
 function add(geo,mat,p,width,height=width,angle=0,tilt=0){
   if(!batches.has(geo))batches.set(geo,new Map())
   const geos=batches.get(geo)
   if(!geos.has(mat))geos.set(mat,[])
   dummy.position.copy(p);dummy.rotation.set(tilt,angle,0,'YXZ')
   dummy.scale.set(width,height,width);dummy.updateMatrix()
   geos.get(mat).push(dummy.matrix.clone())
 }
 function finish(){
   for(const [geo,map] of batches)for(const [mat,items] of map){
     const m=new T.InstancedMesh(geo,mat,items.length)
     items.forEach((matrix,i)=>m.setMatrixAt(i,matrix))
     parent.add(m)
   }
 }
 return {add,finish}
}
function starGeometry(){
 const pos=[],colors=[]
 for(let s of [-1,1])for(let i=0;i<10;i++){
    const pt=k=>{let r=k%2?.445:1;return [r*sin(k*PI/5),r*cos(k*PI/5),0]}
    pos.push(0,0,.34*s,...pt(i),...pt(i+1))
    const c=new T.Color(i%2?0xffac21:0xfff8a7)
    colors.push(1,.83,.37,...c.toArray(),...c.toArray())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}
function topper(g,starGeo){
 const glows=[]
 const p=v(0,6.42,0)
 const jewel=group(g);jewel.position.copy(p)
 const gold=pbr(0xffc752,.67,.2,{side:T.DoubleSide,vertexColors:true,emissive:0xffb216,emissiveIntensity:.54})
 const trim=new T.MeshBasicMaterial({color:0xfff2ab,toneMapped:false})
 const star=mesh(jewel,starGeo,gold);star.scale.setScalar(.461)
 let last
 for(let i=0;i<=10;i++){
   const a=PI*i/5,r=i%2?.211:.474
   const pt=v(sin(a)*r,cos(a)*r,0)
   if(last)tube(jewel,trim,[last,pt],.009,3)
   last=pt
 }
 glows.push([v(0,.01,.22),2.96,0xff9222,2,4],[v(0,.01,.22),1.36,0xffbd49,2,5],[v(0,.01,.27),1.34,0xfffdd6,1,1])
 for(let j=0;j<5;j++){
    const a=j*TAU/5
    glows.push([v(.46*sin(a),.46*cos(a),.02),.29,0xffc967,0,j*3])
 }
 mesh(g,new T.CylinderGeometry(.033,.071,.25,12),gold.clone(),0,6.03,0).material.vertexColors=false
 combine(jewel)
 const glow=lights(jewel,glows)
 return t=>{glow(t);jewel.rotation.y=-g.parent.rotation.y+.11*sin(t*.85)}
}
function enamel(base,style){
 const rnd=seed(359)
 const tex=canvas(512,256,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h)
   c.fillStyle='#ffe191';c.strokeStyle='#ffedbb'
   if(style===1){
    for(let i=-5;i<10;i++){
     c.lineWidth=20;c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+188,256);c.stroke()
     c.lineWidth=4;c.beginPath();c.moveTo(i*64+22,0);c.lineTo(i*64+210,256);c.stroke()
    }
   }else if(style===2){
    for(let d of [-1,1]){
     c.fillRect(0,128+d*36,512,5);c.fillRect(0,128+d*46,512,2)
    }
    c.lineWidth=3
    for(let j=0;j<12;j++){
     c.save();c.translate((j+.5)*512/12,128)
     for(let i=0;i<6;i++){
       c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,20);c.moveTo(-6,13);c.lineTo(0,9);c.lineTo(6,13);c.stroke()
     }
     c.restore()
    }
   }
   for(let i=0;i<17500;i++){c.fillStyle=rnd()>.5?'#fff4':'#17041d21'; c.fillRect(rnd()*512,rnd()*256,1,1)}
 })
 return pbr(0xffffff,.47,.258,{map:tex})
}
export function decorate(g){
 const rnd=seed(853), batch=batches(g),glows=[],lamps=[]
 const brass=pbr(0xffbd48,.77,.224,{emissive:0x391703})
 const gold=pbr(0xffcf65,.64,.20,{emissive:0x562506}),pearl=pbr(0xffebc5,.34,.21)
 const ruby=pbr(0xe4091b,.45,.17,{emissive:0x2f0000})
 const crimson=pbr(0xb3051a,.31,.3,{side:T.DoubleSide})
 const caps=new T.CylinderGeometry(.77,1,1.3,10),sphere=new T.SphereGeometry(1,28,18),bead=new T.SphereGeometry(1,9,7)
 const starGeo=starGeometry(),starMat=pbr(0xffcd54,.63,.24,{vertexColors:true,side:T.DoubleSide,emissive:0xab5f0c,emissiveIntensity:.49})
 // Winding copper wires carry two staggered sets of bulbs through the branches.
 for(let j=0;j<2;j++){
   const pts=[]
   for(let t=0;t<1;){
     const y=.855+5.12*t
     const a=TAU*(t*8.4+j*.5)
     const h=y+.09*sin(4*a+.9)+.047*sin(2*a)
     const rad=radius(h)+.018+.061*sin(7*a+4*t)+.036*cos(a*3)
     const p=polar(a,h,rad)
     pts.push(p)
     const tint=[0xffb032,0xffd172,0xff8d16,0xffc851,0xffe69f][Math.floor(rnd()*5)]
     const size=(.28+.19*rnd())*(1.04-t*.24)
     const lamp=[p,size,tint,0,20*rnd()]
     lamps.push(lamp);glows.push(lamp)
     if(rnd()<.064)glows.push([p,size*1.36,0xffefae,1,15*rnd()])
     t+=(.145+rnd()*.09)/(52*max(rad,.12)+4.3)
   }
   tube(g,pbr(0x64521b,.6,.55),pts,.0055,pts.length*2,4)
 }
 pine(g,lamps)
 // Delicate scalloped gold swags with a second row of pearls.
 const loops=group(g)
 const trim=pbr(0xffc04e,.68,.31,{side:T.DoubleSide,emissive:0x411900})
 for(let j=0;j<5;j++){
   let height=1.35+j*.91
   let count=9-j,offset=(j%2)*.49-.21
   for(let k=0;k<count;k++){
     const shape=t=>{
       const a=offset+TAU*(k+t)/count
       const h=height+.07*cos(a*2)-(.47-.054*j)*sin(t*PI)
       return polar(a,h,radius(h)+.074+.021*sin(7*a))
     }
     const points=Array.from({length:17},(_,i)=>shape(i/16))
     tube(loops,brass,points,.009,24,4)
     const n=Math.ceil(6.7*radius(height)*TAU/count)
     for(let b=0;b<n;b++){
       const t=b/n,p=shape(t)
       batch.add(bead,b%3?gold:pearl,p,.024)
       const q=p.clone();q.y-=.084*sin(t*PI);q.multiplyScalar(1.007)
       batch.add(bead,brass,q,.014)
     }
   }
 }
 combine(loops)
 const balls=[ruby,ruby,crimson,gold,gold,pearl,enamel('#b4071a',2),enamel('#b90814',1),enamel('#c58c2a',2)]
 const decorations=[]
 const fixtures=group(g)
 const tied=group()
 bow(tied,crimson,gold,true)
 combine(tied)
 for(let j=0;j<12;j++){
   const h=.94+j*.434,n=Math.round(2+5.71*radius(h))
   const shift=rnd()*TAU
   for(let i=0;i<n;i++){
    const a=shift+(i+(rnd()-.5)*.42)*TAU/n
    const y=h+(rnd()-.5)*.253
    const size=(.097+.068*rnd())*(1.06-.28*j/12)
    const p=polar(a,y,radius(y)+size*.86)
    if(rnd()<.11&&j<10){
      const scale=.61+rnd()*.18
      for(const m of tied.children)batch.add(m.geometry,m.material,p,scale,scale,a,-.13)
    }else if(rnd()<.12){
       batch.add(starGeo,starMat,p,size*1.36,size*1.36,a,-.11)
       glows.push([p.clone().add(polar(a,0,.08)),.63,0xffb824,2,rnd()*10])
    }else{
       const b=balls[Math.floor(rnd()*balls.length)]
       const length=rnd()<.16?size*1.42:size
       batch.add(sphere,b,p,size,length,a)
       const cap=p.clone().add(v(0,length+.006,0))
       batch.add(caps,brass,cap,size*.24,size*.19)
       tube(fixtures,brass,[cap,cap.clone().add(v(0,.042,0)),polar(a,cap.y+.113,radius(cap.y+.113)-.08)],.005,7,4)
    }
    decorations.push([p,size])
   }
 }
 for(let i=0;i<360;i++){
   const y=.91+rnd()**1.64*4.99,a=rnd()*TAU
   const p=polar(a,y,radius(y)+rnd()*.083)
   if(decorations.some(([q,r])=>p.distanceToSquared(q)<(r+.086)**2))continue
   batch.add(bead,[ruby,pearl,brass,gold][i%4],p,.035+rnd()*.042)
 }
 combine(fixtures)
 batch.finish()
 const tip=topper(g,starGeo)
 const twinkle=lights(g,glows)
 ground(g.parent,0,0,9.3,7.35,0xffad57,.74,true,-12)
 ground(g.parent,0,0,5.56,4.4,0x18172c,.83,false,-10)
 ground(g.parent,0,.2,4.8,3.9,0x100a16,.75,false,-9)
 return t=>{twinkle(t);tip(t)}
}

