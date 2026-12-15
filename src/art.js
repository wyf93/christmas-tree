import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const {PI,sin,cos,pow,max,min,sqrt,abs}=Math, TAU=2*PI
export const v=(x,y,z)=>new T.Vector3(x,y,z), polar=(a,y,r)=>v(r*sin(a),y,r*cos(a))
export function seed(s) {return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
export function group(parent) {const g=new T.Group(); if(parent)parent.add(g);return g}
export const pbr=(color,metalness=.1,roughness=.42,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
export function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
export function round(parent,mat,w,h,d,r,x=0,y=0,z=0) {
 return mesh(parent,new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z)
}
export function tube(parent,mat,pts,r,n=24,k=6){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,k,false),mat)
}
export function combine(g){
 g.updateMatrixWorld(true)
 const inv=g.matrixWorld.clone().invert(), blocks=new Map()
 g.traverse(m=>{
   if(!m.isMesh)return
   let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
   if(!blocks.has(m.material))blocks.set(m.material,[])
   blocks.get(m.material).push(geo)
 })
 g.clear()
 for (const [mat,geos] of blocks)mesh(g,mergeGeometries(geos),mat)
 return g
}
export function canvas(w,h,paint,srgb=true){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d',{willReadFrequently:true}),w,h)
 const t=new T.CanvasTexture(c)
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.anisotropy=4;return t
}
export function setupLights(scene,renderer){
 const rnd=seed(4483)
 const map=canvas(1024,512,(c,w,h)=>{
  let grad=c.createLinearGradient(0,0,0,h)
  ;[[0,'#8aa8c8'],[.28,'#486585'],[.48,'#131724'],[.54,'#34241f'],[.57,'#d4bd9d'],[.75,'#8393ad'],[1,'#273552']].forEach(([p,col])=>grad.addColorStop(p,col))
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle='#fff7e7'; c.fillRect(639,98,80,86);c.fillRect(728,98,34,86)
  c.fillStyle='#c2dafd';c.fillRect(830,139,66,42);c.fillRect(343,91,146,110)
  for(let i=0;i<550;i++){
   const x=rnd()*w,y=120+rnd()*167,r=1+rnd()**3*10
   c.shadowBlur=r*1.4;c.shadowColor='#ff9c2b';c.fillStyle=i%5?'#ffdaa1':'#fffce9'
   c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
  }
 })
 map.mapping=T.EquirectangularReflectionMapping
 const gen=new T.PMREMGenerator(renderer), env=gen.fromEquirectangular(map)
 gen.dispose();map.dispose();scene.environment=env.texture;scene.environmentIntensity=1.05
 scene.add(new T.HemisphereLight(0xfff2df,0x98b5ef,.85))
 for(const [x,y,z,col,i] of [[-4,8,5,0xffe5bc,2.15],[4,5,-3,0xb0d3ff,3.1],[4,1,4,0xffc483,.85]]){
  const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l)
 }
 const lamp=new T.PointLight(0xffa334,6,4.8,2)
 lamp.position.set(.4,1.25,1.35);scene.add(lamp)
}
export function radial(stops){
 return canvas(256,256,c=>{
  const gr=c.createRadialGradient(128,128,0,128,128,128)
  for(const [r,k] of stops)gr.addColorStop(r,'rgba(255,255,255,'+k+')')
  c.fillStyle=gr;c.fillRect(0,0,256,256)
 },false)
}
export function ground(parent,x,z,w,d,col,opacity,add=false,order=0){
 const map=radial(add?[[0,1],[.2,.85],[.54,.42],[.86,.08],[1,0]]:[[0,1],[.38,.96],[.63,.78],[.8,.35],[.93,.05],[1,0]])
 const m=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,color:col,opacity,transparent:true,depthWrite:false,toneMapped:false,blending:add?T.AdditiveBlending:T.NormalBlending}),x,.001,z)
 m.rotation.x=-PI/2;m.renderOrder=order;return m
}
// Camera-facing particles with soft haloes, hot filaments and a few fine diffraction spikes.
export function lights(parent,points){
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const pos=[],par=[],col=[]
 for(const [p,r,tint,kind=0,phase=0] of points){
  pos.push(...p.toArray());par.push(r,phase,kind);col.push(...new T.Color(tint).toArray())
 }
 for(const [k,a] of Object.entries({origin:pos,params:par,tint:col}))geo.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),3))
 geo.instanceCount=points.length
 const mat=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,premultipliedAlpha:true,depthWrite:false,toneMapped:false,
  uniforms:{time:{value:0}},
  vertexShader:`
   attribute vec3 origin,params,tint;
   uniform float time;
   varying vec2 q;
   varying vec3 col;
   varying float kind;
   varying float power;
   void main(){
     vec4 center=modelViewMatrix*vec4(origin,1.);
     q=uv*2.-1.;kind=params.z;col=tint;
     power=.84+.16*sin(params.y+time*(1.4+fract(params.y)*1.7));
     if(kind==1.)power=pow(.5+.5*sin(params.y+time*2.),5.);
     center.xy+=position.xy*params.x*(.86+.14*power);
     center.z+=.025;
     gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   varying vec2 q;
   varying vec3 col;
   varying float kind,power;
   void main(){
     float d=length(q);
     if(d>=1.)discard;
     float a=pow(1.-d,3.);
     vec3 c=col*a*.32;
     if(kind==0.){
       c+=col*exp(-11.*d)*1.75 + vec3(1.,.92,.67)*(1.-smoothstep(.044,.098,d))*1.55;
     }else if(kind==1.){
       vec2 xy=abs(q);
       c=col*(exp(-42.*sqrt(xy.x*xy.y))*pow(1.-d,1.8)*3.+exp(-d*12.));
     }else if(kind==2.){
       c=col*a*.74;
     }else{
       c=col*(1.-smoothstep(.14,1.,d));
     }
     gl_FragColor=vec4(c*power,max(c.r,max(c.g,c.b))*power);
   }`
 })
 const m=mesh(parent,geo,mat);m.renderOrder=8;m.frustumCulled=false
 return time=>{mat.uniforms.time.value=time}
}

