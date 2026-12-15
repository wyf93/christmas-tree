import * as T from 'three'
import {group,PI,TAU,sin,cos,canvas,v,mesh,round,tube,combine,pbr,ground,seed} from './art.js'
export function ribbon(parent,pts,mat,width,axis,twist,hem=null,cut=0){
 const path=new T.CatmullRomCurve3(pts)
 const pos=[],uv=[],faces=[],sides=[[],[]],n=36,m=8
 for(let i=0;i<=n;i++){
   const t=i/n,p=path.getPoint(t),d=path.getTangent(t)
   const edge=d.clone().cross(axis).normalize().cross(d).normalize().applyAxisAngle(d,twist(t))
   const normal=edge.clone().cross(d)
   const w=(typeof width==='function'?width(t):width)
   for(let j=0;j<=m;j++){
     const s=j/m-.5
     const q=p.clone().addScaledVector(edge,w*s).addScaledVector(normal,w*.075*cos(s*PI*1.35))
       .addScaledVector(d,-cut*(1-2*Math.abs(s))*t**16)
     pos.push(...q.toArray());uv.push(t,j/m)
     if(j===0||j===m)sides[j===0?0:1].push(q)
     let k=i*(m+1)+j
     if(i<n&&j<m)faces.push(k,k+1,k+m+1,k+m+1,k+1,k+m+2)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces);geo.computeVertexNormals()
 mesh(parent,geo,mat)
 if(hem)for(const side of sides)tube(parent,hem,side,.0038,36,4)
}
export function bow(parent,mat,edge,vertical=false){
 const g=group(parent)
 for(const d of [-1,1]){
  for(let i=0;i<2;i++){
   const f=1-i*.29
   const pts=[[.01,0,.015],[.14,.12,-.005],[.30,.175,-.05],[.387,.094,-.04],[.34,.028,.006],[.19,.014,.04],[.03,.029,.045]]
    .map(([x,y,z])=>v(d*x*f,(d<0?1.04:.93)*y*(1+.17*i),z+i*.091))
   ribbon(g,pts,mat,t=>.072+.067*sin(t*PI),v(0,0,1),t=>d*(.66*sin(t*PI*2)+.3),edge)
  }
  const pts=vertical?[[.02,0,.02],[.10,-.12,.01],[.14,-.24,.025],[.20,-.39,.05],[.232,-.45,0]]:
      [[.02,.015,.03],[.15,.028,.145],[.204,.013,.30],[.258,-.022,.49],[.29,-.17,.526],[.273,-.31+(d<0?.059:0),.506]]
  ribbon(g,pts.map(([x,y,z])=>v(x*d,y,z)),mat,t=>.105+.039*t,v(1,0,0),t=>d*(.43*sin(t*TAU)-.16),edge,.057)
 }
 round(g,mat,.136,.125,.18,.045,0,.05,.044)
 return g
}
function paper(col,pattern,ratio){
 const rnd=seed(479)
 const tex=canvas(512,512,(c,w,h)=>{
  c.fillStyle=col;c.fillRect(0,0,w,h)
  for(let i=0;i<47000;i++){
   c.fillStyle=rnd()>.5?'#fff1':'#17010d19'
   c.fillRect(rnd()*512,rnd()*512,1.5,1.5)
  }
  c.fillStyle=c.strokeStyle='#ffe1a1'
  c.globalAlpha=.73
  if(pattern===0){
   c.lineWidth=1.8
   for(let d of [-1,1])for(let i=-4;i<=8;i++){
     c.beginPath();c.moveTo(i*128-4,0);c.lineTo(i*128+512*d-4,512)
     c.moveTo(i*128+4,0);c.lineTo(i*128+512*d+4,512);c.stroke()
   }
  }
  if(pattern===3){
    c.lineWidth=10
    for(let i=-8;i<9;i++){
      c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+512,512);c.stroke()
    }
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   if((j+i)%2)continue
   c.save();c.translate(i*64+(pattern?32:0),j*64+(pattern?32:0))
   if(pattern===1){
     for(let k=0;k<4;k++){
       c.rotate(PI/2);c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-1,-1,0,-22)
       c.quadraticCurveTo(1,-1,6,0);c.fill()
     }
   }else if(pattern===2){
     c.lineWidth=2.75
     for(let k=0;k<6;k++){
      c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,25);c.moveTo(-8,18);c.lineTo(0,11);c.lineTo(8,18);c.stroke()
     }
   }else if(!pattern){
    c.beginPath();c.arc(0,0,5,0,TAU);c.fill()
   }
   c.restore()
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1.1,Math.max(.8,1.1*ratio))
 return pbr(0xffffff,.19,.39,{map:tex})
}
export const styles=[
 ['#ad091d',0xffbc43,0, .96,.72,.9],
 ['#f2cb91',0xbc0918,2, .67,.80,.66],
 ['#006052',0xffbd54,1, .88,.62,.76],
 ['#9f0b22',0xffc95b,2, .73,1,.73],
 ['#ead2a1',0xc41220,3, .8,.56,.74],
 ['#083967',0xf7c156,0, .76,.88,.71],
 ['#c11422',0xffce6a,1, .84,.57,.83],
 ['#0c6453',0xf6c577,2, .67,.83,.70],
 ['#d39a47',0xa80b18,0, .88,.59,.83],
 ['#8b0920',0xffc556,2, .75,.81,.75],
 ['#1c4967',0xffdd98,1, .74,.65,.74],
 ['#0d5649',0xf7c864,2, .80,.65,.76]
]
export function parcel(index){
 const [col,band,pattern,w,h,d]=styles[index]
 const g=group(),base=group(g),lid=group(g),paperMat=paper(col,pattern,h/w)
 const red=band<0xe00000
 const silk=pbr(band,red?.39:.63,.258,{side:T.DoubleSide})
 const edge=pbr(red?0xff8261:0xffdfa7,.55,.23)
 const lining=pbr(0x571920,.05,.6),gold=pbr(0xefab48,.64,.34)
 const stripe=w*.155
 function strips(parent,x,y,z,cy){
   for(let s of [-1,1]){
    round(parent,silk,stripe,y,.009,.004,0,cy,s*z/2)
    round(parent,silk,.009,y,stripe,.004,s*x/2,cy,0)
    for(let t of [-1,1]){
      round(parent,edge,.005,y,.003,.0015,t*(stripe/2-.011),cy,s*(z/2+.005))
      round(parent,edge,.003,y,.005,.0015,s*(x/2+.005),cy,t*(stripe/2-.011))
    }
   }
 }
 // Hollow paper shell, lined in satin and finished with a gilt lip.
 round(base,lining,w-.017,.05,d-.017,.01,0,.03,0)
 for(let s of [-1,1]){
   round(base,paperMat,w,h,.032,.008,0,h/2,s*(d/2-.016))
   round(base,paperMat,.032,h,d-.036,.007,s*(w/2-.016),h/2,0)
   round(base,gold,w,.011,.034,.004,0,h,s*(d/2-.016))
   round(base,gold,.034,.011,d,.004,s*(w/2-.016),h,0)
 }
 strips(base,w,h,d,h/2)
 const x=w+.046,z=d+.046,y=.136
 round(lid,pbr(col,.24,.37),x,y,z,.017)
 round(lid,gold,x+.002,.012,z+.002,.004,0,-.052,0)
 round(base,lining,w+.001,.01,d+.001,.004,0,h-.107,0)
 strips(lid,x,y,z,0)
 round(lid,silk,x,.01,stripe,.004,0,.068,0);round(lid,silk,stripe,.011,z,.004,0,.069,0)
 const b=bow(lid,silk,edge)
 b.scale.set(x,x,z);b.position.y=.092
 combine(base);combine(lid)
 lid.position.y=h-.035
 g.userData={lidY:h-.035,w,d,h}
 return g
}

