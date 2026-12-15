import * as T from 'three'
import {seed,cos,sin,abs,max,min,TAU,PI,v,polar,canvas,mesh,group,pbr} from './art.js'

export const radius=y=>.07+Math.pow(max(0,(6.12-y)/5.32),.81)*2.17

// Draw individual needles on a transparent spruce spray. Each fan is then bent
// along a curved stem in space. The crossed sprays keep their volume in profile.
function sprig(){
 const rnd=seed(7703)
 return canvas(512,768,(c,w,h)=>{
   c.lineCap='round'
   function line(x,y,a,b,width,col){
     c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
   }
   function twig(x,y,angle,len,scale,bright){
     const ux=sin(angle),uy=-cos(angle)
     line(x,y,x+len*ux,y+len*uy,5.2*scale,'#55442b')
     for(let j=0;j<3;j++)for(let s=0;s<len;s+=scale*(1.05+2.5*rnd())){
       const sign=rnd()>.5?1:-1
       const a=angle+sign*(.21+.96*rnd())*(1-.52*(s/len)**4)
       const l=(24+35*rnd())*scale
       let luminance=(.32+j*.13+rnd()*.75)*bright*(.76+.34*s/len)
       let b=s/len>.77?9:0
       if(rnd()>.89)luminance*=1.45
       const x0=x+ux*s,y0=y+uy*s
       const col='rgb('+[(46+b)*luminance,93*luminance,69*luminance].join(',')+')'
       line(x0,y0,x0+sin(a)*l,y0-cos(a)*l,scale*(1.6+2.9*rnd()),col)
     }
   }
   line(256,768,256,115,9,'#66583f')
   for(let i=0;i<11;i++){
     for(let sign of [-1,1]){
       const a=sign*(.56+rnd()*.45-.026*i)
       const len=(214-8*i)*(.74+rnd()*.32)
       const y=726-i*49-rnd()*43
       twig(256,y,a,len,.92,.74+rnd()*.42)
     }
   }
   for(let i=0;i<7;i++)twig(256,700-i*77,(rnd()-.5)*.75,154,1,.83+rnd()*.34)
   twig(256,249,.025,181,1.05,1.1)
 })
}
export function pine(parent,lamps){
 const rnd=seed(127215),pos=[],col=[],uv=[],idx=[]
 const bark=pbr(0x543418,0,.9)
 mesh(parent,new T.CylinderGeometry(.025,.175,5.95,12),bark,0,2.98,0)
 const lampBins=Array.from({length:35},()=>[])
 for(const [p] of lamps)lampBins[Math.floor(p.y*5)]?.push(p)
 function shade(p,b){
   let warm=0
   const h=Math.floor(p.y*5)
   for(let k=max(0,h-2);k<=min(34,h+2);k++){
     for(const lamp of lampBins[k]){
       const d=lamp.distanceToSquared(p)
       if(d<.205)warm+=(1-d/.205)**3
     }
   }
   const rim=max(0,Math.hypot(p.x,p.z)-radius(p.y)+.34)
   b*=.4+min(1.13,1.7*rim)
   const hot=.39*warm
   return [b*(.43+hot*3.8),b*(.67+hot*.83),b*(.98+.24*rim+hot*.11)]
 }
 function spray(o,end,side,wide,bend,brightness){
    let n=pos.length/3
    for(let i=0;i<=3;i++){
      let f=i/3,pt=o.clone().lerp(end,f)
      pt.y+=bend*(f*f-f)
      const c=shade(pt,brightness*(.44+.72*f))
      for(let j=0;j<=1;j++){
        const q=pt.clone().addScaledVector(side,(j-.5)*wide*(1-.17*f))
        pos.push(q.x,q.y,q.z);uv.push(j,f);col.push(...c)
      }
      if(i<3){idx.push(n,n+1,n+2,n+2,n+1,n+3);n+=2}
    }
 }
 const axis=v(0,1,0)
 for(let row=0;row<23;row++){
   const h= .87+row*.227
   const w=radius(h)
   const count=Math.round(6+9.4*w)
   const offset=rnd()*TAU
   for(let k=0;k<count;k++){
     const a=offset+(k+(rnd()-.5)*.58)*TAU/count
     const y=h+(rnd()-.5)*.2
     const r=w*(.94+rnd()*.145)
     const dir=polar(a,0,1),side=polar(a+PI/2,0,1)
     const droop=(.24+rnd()*.46)*min(1,w)
     const rise=(.10+.11*rnd())*min(1,w)+max(0,.58-w)*.52
     function branch(t){
       return polar(a,y+droop*(1-t)-.13*sin(PI*t)+rise*t**4,t*r)
     }
     const color=.66+.47*rnd()
     const sw=Math.min(.38+.16*rnd(),w*.78+.10)
     for(let i=0;i<3;i++){
      const start=branch(.03+i*.29),end=branch(.43+i*.29)
      spray(start,end,side,sw,.08,color*.84)
      spray(start,end,axis,sw*.74,.06,color*.82)
     }
     const n=Math.floor(3+r*1.45)
     for(let j=0;j<n;j++){
       for(let d of [-1,1]){
         const t=.19+.64*(j+rnd()*.47)/n
         const root=branch(t)
         const amp=(.73+rnd()*.36)*sw
         const stem=dir.clone().multiplyScalar(.39+rnd()*.48).addScaledVector(side,d*(.42+rnd()*.46))
         stem.y=(rnd()-.48)*.80-droop*.27+(1-w/2.4)*.44
         const tip=root.clone().addScaledVector(stem,amp)
         const u=stem.clone().cross(axis).normalize()
         const up=u.clone().cross(stem).normalize()
         const tilt=rnd()*2
         const right=u.clone().multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt))
         const norm=right.clone().cross(stem).normalize()
         spray(root,tip,right,amp*.86,.20,color*(.78+rnd()*.5))
         spray(root,tip,norm,amp*.67,.125,color)
       }
     }
     const root=branch(.74)
     const tip=branch(1.078)
     spray(root,tip,axis,sw*.75,.18,color*1.2)
     spray(root,tip,side,sw,.12,color*1.12)
   }
 }
 const geo=new T.BufferGeometry()
 for(const [k,a,d] of [['position',pos,3],['uv',uv,2],['color',col,3]])geo.setAttribute(k,new T.Float32BufferAttribute(a,d))
 geo.setIndex(idx)
 const mat=new T.MeshBasicMaterial({map:sprig(),alphaTest:.36,side:T.DoubleSide,vertexColors:true,toneMapped:false})
 mesh(parent,geo,mat)
}

