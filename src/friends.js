import * as T from 'three'

// Small-batch ornaments. Coordinates are in doll units, with the nose along +Z.
const W='#fff6df', snow='#fffcf6', blush='#f6908a', red='#ce2440', ruby='#8f1936',
  pine='#086153', mint='#62cbb2', teal='#148fa0', navy='#233753', ink='!24161d',
  gold='*ffbe40', lemon='#ffc43d', orange='#ed762b', wheat='#d69052', cocoa='#683b2d',
  latte='#f8c994', rose='#f37097', violet='#9771d5', ice='#97d7f4', silver='*ffe7ab'
const sides=[-1,1], pi=Math.PI, tau=2*pi
function workshop(number){
  const root=new T.Group(), mats=new Map(), balls=new Map()
  function put(g,mesh,x=0,y=0,z=0,rz=0,rx=0,ry=0){
    g.add(mesh)
    mesh.position.set(x,y,z)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    return mesh
  }
  const group=(g,...a)=>put(g,new T.Group(),...a)
  function material(c){
    if(!mats.has(c)){
      const metal=c[0]==='*', gloss=c[0]==='!'
      mats.set(c,new T.MeshStandardMaterial({color:'#'+c.slice(1),metalness:metal?.72:0,roughness:metal?.245:gloss?.19:.71}))
    }
    return mats.get(c)
  }
  function mesh(g,c,geo,...a){
    return put(g,new T.Mesh(geo,material(c)),...a)
  }
  function b(g,c,x,y,z,s,u=s,v=s,...a){
    const n=Math.max(s,u,v)>.45?36:s>.085?24:14
    if(!balls.has(n))balls.set(n,new T.SphereGeometry(1,n,Math.floor(.67*n)))
    const ball=mesh(g,c,balls.get(n),x,y,z,...a)
    ball.scale.set(s,u,v)
    return ball
  }
  const cyl=(g,c,x,y,z,r,h,base=r,...a)=>mesh(g,c,new T.CylinderGeometry(r,base,h,40),x,y,z,...a)
  function ring(g,c,x,y,z,r,w,h=1,...a){
    const tor=mesh(g,c,new T.TorusGeometry(r,w,12,48),x,y,z,...a)
    tor.scale.y=h
    return tor
  }
  // Tapered sweeps for ears, locks of hair, tails and soft fabric.
  function sweep(g,c,p,width,closed=false,caps=true){
    const pts=p.map(pt=>new T.Vector3(...pt))
    const crv=new T.CatmullRomCurve3(pts,closed)
    const n=Math.max(12,p.length*5), r=Array.isArray(width)?width:[width]
    const geo=new T.TubeGeometry(crv,n,1,12,closed)
    const pos=geo.getAttribute('position'),norm=geo.getAttribute('normal')
    for(let i=0;i<=n;i++){
      const pt=crv.getPointAt(i/n),f=i/n*(r.length-1), j=Math.floor(f)
      const a=T.MathUtils.lerp(r[j],r[j+1]??r[j],f-j)
      for(let k=0;k<=12;k++){
        const idx=i*13+k
        pos.setXYZ(idx,pt.x+a*norm.getX(idx),pt.y+a*norm.getY(idx),pt.z+a*norm.getZ(idx))
      }
    }
    if(!closed&&caps){
      b(g,c,...p[0],r[0])
      b(g,c,...p[p.length-1],r[r.length-1])
    }
    return mesh(g,c,geo)
  }
  function badge(g,c,x,y,z,size,heart=false,angle=0){
    const sh=new T.Shape()
    if(heart){
      sh.moveTo(0,-.98)
      sh.bezierCurveTo(-2.02,.39,-.66,1.46,0,.56)
      sh.bezierCurveTo(.66,1.46,2.02,.39,0,-.98)
    }else{
      for(let i=0;i<10;i++){
        const a=i*pi/5, r=i%2?.51:1
        sh[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
      }
      sh.closePath()
    }
    const geo=new T.ExtrudeGeometry(sh,{depth:.25,bevelSize:.075,bevelThickness:.11,bevelSegments:3,curveSegments:12})
    const m=mesh(g,c,geo,x,y,z,angle)
    m.scale.setScalar(size)
    return m
  }
  function bow(g,c,x,y,z,s=1,a=0){
    const h=group(g,x,y,z,a)
    h.scale.setScalar(s)
    for(const i of sides){
      b(h,c,.145*i,0,0,.16,.14,.083,.26*i)
      b(h,c,.084*i,-.125,-.027,.071,.138,.042,.42*i)
      b(h,gold,.113*i,-.006,.079,.047,.011,.011,.21*i)
    }
    b(h,c,0,0,.059,.093,.093,.086)
    b(h,gold,0,0,.125,.046)
  }
  function floret(g,x,y,z,c,s=1){
    const h=group(g,x,y,z)
    h.scale.setScalar(s)
    for(let j=0;j<6;j++){
      const a=j*pi/3
      b(h,c,.122*Math.cos(a),.122*Math.sin(a),0,.108,.07,.047,a)
    }
    b(h,lemon,0,0,.04,.082,.082,.052)
  }
  function holly(g,x,y,z,a=0,s=1){
    const h=group(g,x,y,z,a)
    h.scale.setScalar(s)
    for(const i of sides){
      b(h,pine,.115*i,.075,0,.08,.186,.04,-i*.87)
      sweep(h,mint,[[.01*i,0,.038],[.164*i,.119,.033],[.209*i,.145,.026]],.008)
      b(h,'!d62238',.056*i,-.044,.062,.068)
    }
    b(h,'!f6423c',0,.038,.085,.061)
  }
  function bead(g,x,y,z,r=.086){
    b(g,ink,x,y,z,r,r*1.14,r*.58)
    b(g,snow,x-r*.24,y+r*.37,z+r*.53,r*.237)
    b(g,W,x+r*.32,y-r*.28,z+r*.536,r*.105)
  }
  function face(g,x=.296,y=.012,z=.613,c=blush,r=.086,cheek=.525){
    for(const i of sides){
      bead(g,i*x,y,z,r)
      if(c)b(g,c,i*.457,y-.135,cheek,.127,.073,.036,0,-.17,.50*i)
    }
  }
  function smile(g,x,y,z,w=.068,c=ink){
    sweep(g,c,[[x-w,y,z-.007],[x,y-w*.41,z],[x+w,y,z-.007]],.012)
  }
  function snout(g,c=W,n=ink,w=1,y=-.138){
    const h=group(g,0,y,.627)
    h.scale.setScalar(w)
    b(h,c,0,0,0,.273,.187,.136)
    b(h,n,0,.048,.125,.094,.062,.047)
    for(const i of sides)sweep(h,ink,[[0,.015,.137],[0,-.022,.137],[.055*i,-.055,.125],[.114*i,-.03,.114]],.011)
  }
  function ears(g,c,u,Wd=.219,Ht=.216,X=.548,Y=.446,R=-.4,Z=-.03){
    for(const i of sides){
      const h=group(g,i*X,Y,Z,R*i,0,.15*i)
      b(h,c,0,0,0,Wd,Ht,.164)
      b(h,u,0,.012,.102,Wd*.66,Ht*.72,.076)
    }
  }
  function points(g,c,u=blush){
    for(const i of sides){
      const h=group(g,.493*i,.457,.006,-.378*i)
      for(const inner of [0,1]){
        const m=group(h,0,0,inner?.116:0)
        if(inner)m.scale.set(.62,.722,.47)
        m.scale.z*=.708
        sweep(m,inner?u:c,[[0,-.16,0],[0,.03,0],[0,.215,0],[0,.365,0]],[.277,.227,.14,.033])
      }
    }
  }
  function scarf(c,a){
    const h=group(root,0,.912,0,.047)
    for(let j=0;j<2;j++) ring(h,c,0,.07*j,0,.533,.112,.911,0,pi/2)
    for(const i of [0,1]){
      const m=group(h,.212+.12*i,0,.522-.089*i,.125+i*.38)
      const y=i?-.322:-.463
      b(m,c,0,y*.5,0,.112,-y*.68,.067)
      for(const dy of [.034,.089])b(m,a,0,y+dy,0,.104,.02,.075)
      for(let k=-2;k<=2;k++)b(m,a,k*.037,y-.044,.002,.019,.06,.031)
    }
    b(h,c,.21,.013,.528,.154,.133,.109)
  }
  function bell(g,x,y,z,r=.119){
    const h=group(g,x,y,z)
    h.scale.setScalar(r)
    b(h,gold,0,0,0,1)
    ring(h,silver,0,0,0,1,.073,1,0,pi/2)
    b(h,ink,0,-.32,.951,.119,.119,.051)
    sweep(h,ink,[[0,-.32,.942],[0,-.602,.81],[0,-.885,.48]],.039)
  }
  function santaHat(g,c=red){
    const h=group(g,0,.483,0,-.169)
    sweep(h,c,[[0,-.062,0],[0,.178,.02],[.188,.49,.008],[.512,.551,0],[.794,.226,.079]],[.566,.49,.32,.177,.04],false,false)
    ring(h,snow,0,0,0,.566,.11,.946,0,pi/2)
    for(let j=0;j<22;j++){
      const a=tau*j/22
      b(h,snow,Math.sin(a)*.57,0,Math.cos(a)*.54,.11,.118,.11)
    }
    b(h,snow,.801,.19,.095,.176)
    holly(h,-.206,.058,.617,.31,.688)
  }
  function crown(g,x,y,z,s=1){
    const h=group(g,x,y,z,.15)
    h.scale.setScalar(s)
    cyl(h,gold,0,.071,0,.28,.155,.24)
    ring(h,silver,0,0,0,.245,.024,1,0,pi/2)
    for(let j=0;j<8;j++){
      const a=tau*j/8, n=group(h,Math.sin(a)*.23,.146,Math.cos(a)*.23,0,0,a)
      cyl(n,gold,0,.064,0,.015,.181,.114,0,.36)
      b(n,gold,0,.164,.038,.047)
      b(n,'!b81847',0,-.063,.044,.035,.044,.03)
    }
  }
  function body(c,u=W,feet=c,paws=c,legs=true){
    const cuddling=[1,5,7,9,10,12,15,18,19,20,21,28,30].includes(number)
    b(root,c,0,.569,0,.59,.61,.515)
    if(u)b(root,u,0,.514,.254,.42,.473,.295)
    for(const i of sides){
      if(legs){
        const foot=group(root,.37*i,.181,.327,.23*i,-.24,.239*i)
        b(foot,feet,0,0,0,.218,.213,.256)
        b(foot,u||W,0,-.039,.227,.095,.074,.026)
        for(let j=-1;j<=1;j++)b(foot,u||W,j*.069,.051+(1-Math.abs(j))*.032,.228,.029)
      }
      if(paws && cuddling){
        sweep(root,c,[[.455*i,.761,.074],[.534*i,.558,.295],[.374*i,.543,.486]],[.171,.178,.137])
        b(root,paws,.303*i,.543,.556,.151,.149,.158)
      }else if(paws){
        b(root,c,.529*i,.639,.206,.167,.319,.193,.172*i,.012,-.349*i)
        b(root,paws,.431*i,.509,.389,.164,.171,.165)
      }
    }
  }
  function head(c,tilt=.055){
    const h=group(root,0,1.491,0,tilt)
    b(h,c,0,0,0,.775,.67,.671)
    return h
  }
  function pal(c,u=W,feet=c,paws=c,tilt=.055){
    body(c,u,feet,paws)
    return head(c,tilt)
  }
  function leaf(g,x,y,z,c=teal,a=.83,s=1){
    const h=group(g,x,y,z,a)
    h.scale.setScalar(s)
    b(h,c,0,.157,0,.085,.187,.034)
    sweep(h,W,[[0,0,.02],[0,.165,.034],[0,.287,.022]],.006)
  }
  const held=(c,r=.31)=>b(root,c,0,.577,.564,r)
  function spiralHorn(g,x,y,z,s,c=gold,a=0,rx=.13){
    const h=group(g,x,y,z,a,rx)
    h.scale.setScalar(s)
    cyl(h,c,0,.379,0,.013,.758,.151)
    const path=[]
    for(let j=0;j<=45;j++){
      const r=.144*(1-j/46)
      path.push([r*Math.sin(.617*j),.016*j,r*Math.cos(.617*j)])
    }
    sweep(h,silver,path,[.033,.017,.006])
    b(h,c,0,.759,0,.021)
    ring(h,gold,0,0,0,.151,.025,1,0,pi/2)
  }
  function cloud(g,x,y,z,s){
    const h=group(g,x,y,z)
    h.scale.setScalar(s)
    b(h,snow,0,0,0,.994,.202,.696)
    for(let k=0;k<12;k++){
      const a=k*pi/6,r=k%3===0?.268:.19
      b(h,k%3===0?snow:'#daebff',.778*Math.cos(a),.045,.447*Math.sin(a),r+.041,r,r)
    }
    return h
  }
  function dress(g,c,trim,r=.665,y=.762){
    cyl(g,c,0,y,0,.221,.406,r)
    for(let j=0;j<26;j++){
      const a=tau*j/26
      const n=group(g,0,y,0,0,0,a)
      b(n,c,0,0,(r+.237)*.5,.087,.326,.058,0,-.837)
      b(n,trim,0,-.19,r,.093,.054,.072)
      if(!(j%2))b(n,gold,0,-.119,r-.015,.023)
    }
    ring(g,gold,0,y+.172,0,.284,.024,1,0,pi/2)
  }
  function doll(skin,hair,style){
    const h=group(root,0,1.806,0,-.074)
    b(h,skin,0,0,.016,.592,.6,.559)
    b(h,hair,0,.103,-.127,.655,.642,.586)
    for(const i of sides){
      b(h,skin,.535*i,-.075,.032,.104,.128,.107)
      b(h,gold,.585*i,-.184,.075,.044,.054,.043)
      b(h,blush,.351*i,-.079,.45,.105,.056,.026,0,0,.58*i)
      if(style==='sleep')sweep(h,cocoa,[[.147*i,0,.564],[.237*i,-.028,.535],[.331*i,.007,.476]],.014)
      else{
        bead(h,.218*i,0,.533,.064)
        sweep(h,cocoa,[[.248*i,.014,.563],[.286*i,.028,.546],[.308*i,.056,.516]],.012)
      }
      b(h,hair,.241*i,.407+i*.046,.301,.372,.182,.225,-i*.536)
      b(h,hair,.546*i,.169,.071,.109,.302,.195,.233*i)
    }
    smile(h,0,-.154,.561,.068,cocoa)
    b(root,skin,0,1.217,0,.132,.135,.121)
    return h
  }
  switch(number){
    case 1: { // North Star polar bear
      const h=pal(snow,W)
      face(h)
      ears(h,snow,latte,.19,.2,.605,.403)
      snout(h,W)
      santaHat(h)
      badge(root,gold,0,.545,.621,.368,false,.125)
      badge(root,lemon,0,.545,.713,.255,false,.125)
      bow(root,pine,0,.881,.574,.591)
      break
    }
    case 2: { // Bell-carrying reindeer
      const h=pal(wheat,W,cocoa,cocoa,-.074)
      ears(h,wheat,blush,.164,.311,.677,.326,-1.081)
      face(h)
      for(const i of sides){
        const a=group(h,.362*i,.441,-.06,-.22*i)
        sweep(a,cocoa,[[0,0,0],[.01*i,.254,0],[.24*i,.40,0],[.319*i,.623,0]],[.106,.081,.076,.059])
        sweep(a,cocoa,[[.013*i,.259,0],[-.046*i,.422,.006],[-.079*i,.553,.024]],[.078,.06,.05])
        sweep(a,cocoa,[[.203*i,.376,0],[.356*i,.352,.03],[.484*i,.403,.04]],[.079,.06,.052])
        for(let j=0;j<3;j++)b(h,W,i*(.088+j*.103),.386-j*.069,.535,.028,.051,.03,-.43*i)
      }
      snout(h,latte,cocoa,1.11)
      b(h,'!e01537',0,-.057,.792,.142,.117,.114)
      ring(root,red,0,.95,0,.53,.078,.907,0,pi/2)
      bell(root,0,.813,.596,.148)
      holly(h,.488,.509,.346,-.53,.733)
      break
    }
    case 3: { // A snowman dressed for the theatre
      b(root,snow,0,.696,0,.835,.768,.769)
      const h=head(snow,-.109)
      h.position.y=1.682
      h.scale.setScalar(.908)
      face(h)
      for(let j=-2;j<=2;j++)b(h,ink,j*.083,-.241+.017*j*j,.623,.021)
      for(const i of sides){
        const k=group(root,.69*i,.803,0,-.71*i)
        sweep(k,cocoa,[[0,0,0],[0,.322,.02],[-.06*i,.483,.042]],[.066,.059,.047])
        sweep(k,cocoa,[[0,.245,.02],[.129*i,.307,.013],[.189*i,.394,.01]],.036)
      }
      for(let j=0;j<3;j++) b(root,navy,0,.877-.235*j,.758-j*.017,.069)
      for(let j=0;j<5;j++)cyl(h,orange,-j*.021,-.04,.697+.071*j,.098-.019*j,.082,.122-.019*j,0,1.565,-.278)
      cyl(h,navy,0,.827,0,.52,.631,.47)
      cyl(h,navy,0,.479,0,.757,.079)
      cyl(h,ruby,0,.626,0,.499,.184)
      ring(h,gold,0,.721,0,.498,.015,1,0,pi/2)
      holly(h,.263,.684,.436,-.46,.8)
      const j=root.children.length
      scarf(red,pine)
      const m=root.children[j]
      m.position.y+=.255
      m.scale.set(1.161,1.228,1.459)
      break
    }
    case 4: { // Snowflake penguin with padded earphones
      const h=pal(navy,snow,orange,null,-.111)
      for(const i of sides){
        b(h,snow,i*.255,-.089,.408,.362,.463,.285,-i*.225,.113,i*.295)
        b(root,navy,.652*i,.57,.12,.178,.457,.214,.437*i)
      }
      face(h,.256,-.016,.688,blush,.077,.65)
      b(h,orange,0,-.182,.654,.147,.079,.152)
      b(h,lemon,0,-.139,.67,.177,.068,.15)
      sweep(h,teal,[[-.757,.094,0],[-.597,.493,0],[0,.723,0],[.597,.493,0],[.757,.094,0]],.065)
      for(const i of sides){
        b(h,mint,.736*i,.052,.006,.166,.295,.285)
        b(h,teal,.834*i,.052,.029,.114,.224,.22)
        const patch=group(h,.936*i,.052,.051,0,0,i*1.347)
        badge(patch,snow,0,0,0,.128)
      }
      scarf(rose,W)
      break
    }
    case 5: { // Marshmallow rabbit
      const h=pal('#ffe8e4',snow)
      ears(h,'#ffe8e4','#efa2b4',.201,.579,.339,.834,-.181,-.084)
      b(root,snow,-.422,.321,-.408,.194)
      face(h)
      snout(h,snow,rose,.676,-.12)
      bow(h,red,-.379,.548,.388,.927,.419)
      badge(root,'!e73054',0,.523,.627,.352,true)
      b(root,'!ff9879',-.166,.723,.748,.066,.023,.016,.367)
      break
    }
    case 6: { // Forest fox
      const h=pal('#e46a30',W,cocoa,cocoa,-.075)
      points(h,orange,cocoa)
      for(const i of sides){
        b(h,W,.338*i,-.232,.392,.417,.219,.219,.31*i,.141,.359*i)
        b(h,W,i*.294,.183,.596,.083,.032,.037,-i*.211)
      }
      face(h,.285,.026,.621,null)
      snout(h,W,ink,.912,-.163)
      scarf(pine,lemon)
      const brush=sweep(root,orange,[[0,.322,-.36],[.754,.364,-.422],[1.066,.615,-.355],[1.152,.942,-.339],[1.124,1.154,-.318],[1.251,1.408,-.296]],[.174,.203,.25,.289,.237,.166,.002],false,false)
      const split=22*12*6
      const tip=mesh(root,W,brush.geometry.clone())
      brush.geometry.setDrawRange(0,split)
      tip.geometry.setDrawRange(split,tip.geometry.index.count-split)
      holly(h,.431,.443,.364,-.52,.743)
      break
    }
    case 7: { // Formal black cat
      const fur='#35303c',h=pal(fur,W,W,W)
      points(h,fur)
      for(const i of sides){
        b(h,'#d5db7b',.295*i,.027,.603,.132,.144,.056,0,0,i*.222)
        for(let k=-1;k<=1;k++)sweep(h,W,[[.293*i,-.166+.04*k,.629],[.515*i,-.149+.054*k,.614],[.742*i,-.129+.104*k,.574]],.009)
      }
      face(h,.295,.027,.645,blush,.081,.547)
      snout(h,snow,blush,.879)
      bow(root,ruby,0,.889,.517,.917)
      sweep(root,fur,[[0,.241,-.41],[-.607,.215,-.39],[-.89,.473,-.277],[-.943,.812,-.123],[-.841,.899,-.072]],.084)
      const fish=group(root,0,.557,.641,.212)
      b(fish,gold,-.053,0,0,.258,.114,.077)
      for(const i of sides)b(fish,gold,.204,.042*i,0,.123,.059,.054,.541*i)
      bead(fish,-.161,.021,.072,.024)
      break
    }
    case 8: { // Corgi
      const h=pal('#e19548',W,W,W)
      ears(h,'#e19548','#e88677',.253,.364,.526,.484,-.497)
      for(const i of sides){
        b(h,W,i*.26,-.232,.446,.394,.279,.203,.291*i,.221,.294*i)
        b(h,W,i*.324,.219,.554,.084,.039,.04,-.178*i)
      }
      b(h,W,0,.096,.603,.118,.385,.084)
      face(h,.318,.015,.628,null)
      b(h,cocoa,0,-.233,.676,.171,.135,.048)
      b(h,rose,0,-.328,.712,.094,.124,.039)
      sweep(h,ruby,[[0,-.285,.751],[0,-.302,.753],[0,-.362,.749]],.007)
      for(const i of sides)b(h,W,.101*i,-.144,.672,.142,.121,.117)
      b(h,ink,0,-.089,.765,.116,.082,.062)
      ring(root,teal,0,.915,0,.54,.099,.924,0,pi/2)
      badge(root,gold,0,.789,.594,.144)
      b(root,W,0,.349,-.491,.157)
      break
    }
    case 9: { // Panda and bamboo
      const fur='#282738'
      body(fur,snow,fur,fur)
      const h=head(snow,-.066)
      ears(h,fur,'#433745',.235,.24,.539,.474)
      for(const i of sides)b(h,fur,.311*i,.005,.567,.176,.243,.086,.517*i,0,.371*i)
      face(h,.285,.025,.65,blush,.074,.553)
      snout(h,snow,ink,.732)
      const cane=group(root,.092,.618,.611,-.974)
      for(let j=-2;j<=2;j++){
        cyl(cane,'#80af34',0,.262*j,0,.053,.262,.065)
        cyl(cane,pine,0,.262*j-.121,0,.069,.031)
      }
      leaf(cane,0,.637,0,pine,.763,1.23)
      leaf(cane,0,.578,0,'#77bf43',-.499,1.054)
      leaf(cane,0,.352,0,pine,-1.03,.765)
      break
    }
    case 10: { // Sleepy koala
      const fur='#aab6cd', h=pal(fur,W,fur,fur,-.172)
      ears(h,fur,'#f8bcc0',.326,.332,.659,.284)
      for(const i of sides){
        for(let j=0;j<9;j++){
          const angle=(j-4)*.473
          b(h,fur,(.668+.26*Math.cos(angle))*i,.29+.25*Math.sin(angle),0,.104,.113,.103)
        }
        sweep(h,ink,[[.205*i,.012,.656],[.311*i,-.035,.627],[.397*i,.012,.58]],.021)
        b(h,blush,i*.434,-.109,.546,.117,.066,.035,0,0,i*.469)
      }
      b(h,'!45323c',0,-.014,.653,.133,.183,.101)
      smile(h,0,-.203,.643)
      const twig=group(root,.039,.631,.612,-1.037)
      sweep(twig,cocoa,[[0,-.53,0],[0,-.034,0],[-.061,.647,0]],.021)
      for(let j=0;j<4;j++)leaf(twig,-.009*j,.177+j*.148,.003,j%2?pine:mint,j%2?.718:-.918,1.054)
      bow(twig,lemon,0,0,0,.571)
      break
    }
    case 11: { // A red panda in a felt beret
      const c='#bc4e2a',u='#4d2a2d'
      body(u,null,u,u)
      const h=head(c)
      points(h,W,u)
      for(const i of sides){
        b(h,u,.293*i,.011,.584,.141,.197,.068,-.432*i,.13,.372*i)
        b(h,W,.486*i,-.155,.41,.123,.275,.097,-.679*i,-.08,.685*i)
        b(h,W,.29*i,.225,.578,.122,.053,.047,.173*i,0,.24*i)
      }
      face(h,.281,.017,.659,blush,.078,.567)
      snout(h,W,u)
      const beret=group(h,-.019,.586,.097,.247)
      b(beret,teal,0,.046,0,.505,.132,.408)
      b(beret,pine,0,.143,0,.059,.087,.059)
      badge(beret,gold,.09,.081,.408,.074)
      for(let j=0;j<9;j++){
        const a=.293*j
        b(root,j%2?c:'#ef8745',.32+.679*Math.sin(a),.231+.418*(1-Math.cos(a)),-.424,.224,.211,.215)
      }
      bow(root,teal,0,.866,.536,.929)
      break
    }
    case 12: { // Fromagerie mouse
      const h=pal('#b0a2ae',W,blush,blush)
      ears(h,'#b0a2ae','#f99d9d',.355,.361,.582,.49)
      face(h)
      snout(h,W,'!e26b72',.891)
      for(const i of sides)for(const a of [-.18,.18])b(h,cocoa,.305*i,-.14,.694,.154,.006,.008,a*i)
      sweep(root,blush,[[0,.241,-.451],[.874,.182,-.346],[.959,.391,-.167],[.78,.514,-.136]],[.05,.041,.026,.015])
      bow(h,rose,.508,.476,.246,.789,-.586)
      const cheese=group(root,0,.557,.578,.131)
      const wedge=mesh(cheese,lemon,new T.CylinderGeometry(.407,.407,.297,3),0,0,0,0,0,pi)
      wedge.scale.z=1.132
      for(const [x,y,r] of [[-.207,-.021,.055],[-.062,.067,.041],[.06,-.039,.069],[.243,.037,.033]])b(cheese,'#e48a1c',x,y,.228,r,r,.011)
      break
    }
    case 13: { // Tawny owl, just graduated
      const feather='#92503e'
      body(feather,W,lemon,null,false)
      const h=head(feather)
      h.position.y=1.369
      for(const i of sides){
        b(h,W,.321*i,.015,.511,.367,.366,.161,0,0,.248*i)
        b(h,wheat,.312*i,.013,.621,.271,.256,.091)
        b(h,lemon,.312*i,.016,.675,.204,.209,.079)
        bead(h,.302*i,.02,.738,.14)
        ring(h,gold,.314*i,.014,.742,.255,.018)
        b(root,feather,.531*i,.551,.238,.182,.424,.197,.277*i)
        for(let k=-1;k<=1;k++)b(root,orange,(.268+.101*k)*i,.111,.298,.059,.086,.166)
      }
      for(let j=0;j<3;j++)for(let k=0;k<=j;k++){
        const x=(k-j*.5)*.214,y=.345+j*.165,z=.55-x*x*.96
        sweep(root,wheat,[[x-.056,y+.032,z-.003],[x,y,z],[x+.056,y+.032,z-.003]],.018)
      }
      sweep(h,gold,[[-.069,.049,.749],[0,.081,.762],[.069,.049,.749]],.017)
      b(h,orange,0,-.186,.682,.107,.138,.103)
      const hat=group(h,0,.529,.004,.083)
      cyl(h,navy,0,.566,0,.47,.224)
      mesh(hat,navy,new T.BoxGeometry(1.14,.075,1.14),0,.108,0,0,0,.648)
      b(hat,lemon,0,.153,0,.065,.025,.065)
      sweep(hat,gold,[[0,.164,0],[.654,.167,.127],[.753,.021,.123],[.767,-.211,.121]],.018)
      cyl(hat,lemon,.769,-.284,.124,.03,.175,.068)
      b(hat,gold,.767,-.192,.12,.051)
      break
    }
    case 14: { // Harbour seal
      const c='#e4edf5',h=group(root,-.337,.874,0,.094)
      b(root,c,.082,.507,-.06,1.044,.509,.566,.03,-.18,.389)
      b(root,snow,.063,.433,.095,.951,.417,.487,.029,-.125,.345)
      b(h,c,0,0,0,.637,.591,.643)
      face(h,.277,.027,.578,blush,.086,.407)
      snout(h,snow,ink,.931,-.098)
      for(const i of sides){
        for(let k=-1;k<=1;k++)sweep(h,cocoa,[[.117*i,-.128+.034*k,.733],[.257*i,-.108+.057*k,.713],[.381*i,-.121+.093*k,.687]],.006)
        b(root,c,1.044,.714,i*.169-.431,.38,.118,.178,.677,.171,-i*.547)
        b(root,c,.054,.291,.579*i-.02,.307,.107,.229,.148,.195,i*.304)
      }
      const hat=group(h,0,.485,.008,-.079)
      cyl(hat,navy,0,.063,0,.383,.137,.337)
      b(hat,snow,0,.156,0,.453,.113,.447)
      badge(hat,gold,0,.082,.386,.082)
      bow(root,red,-.318,.412,.682,.781,-.029)
      break
    }
    case 15: { // Daisies and fleece
      const h=pal('#f1ba8d',W,'#96604e','#96604e')
      ears(h,latte,blush,.139,.277,.69,.096,-1.763,.184)
      for(let j=0;j<19;j++){
        const a=tau*j/19
        b(h,snow,.617*Math.sin(a),.509*Math.cos(a)+.094,.092,.217,.235,.427)
      }
      for(let j=-2;j<=2;j++)b(h,snow,.198*j,.443-.023*j*j,.426,.152,.14,.158)
      face(h,.253,.021,.639,blush,.078,.539)
      snout(h,W,'!773e31',.744)
      floret(h,-.453,.414,.588,snow,.948)
      floret(h,-.624,.314,.533,rose,.564)
      bow(root,rose,0,.871,.551,.873)
      for(let j=-1;j<=1;j++){
        sweep(root,pine,[[0,.361,.592],[.05*j,.515,.599],[.161*j,.644-.067*Math.abs(j),.607]],.013)
        floret(root,.17*j,.674-.096*Math.abs(j),.625-.021*Math.abs(j),j===0?snow:rose,.603)
      }
      break
    }
    case 16: { // Duckling under a water lily
      const c='#ffdb65'
      body(c,W,orange,null,false)
      const h=head(c,-.139)
      h.position.y=1.395
      face(h,.306,.012,.612,blush,.083,.541)
      b(h,orange,0,-.172,.682,.222,.074,.165)
      b(h,'#ff9728',0,-.118,.688,.267,.079,.189)
      for(const i of sides){
        b(root,c,.579*i,.687,.222,.241,.416,.181,-.88*i)
        b(root,orange,.304*i,.087,.148,.224,.098,.318,0,0,.126*i)
        b(h,'#b75a24',.063*i,-.059,.792,.012,.009,.019)
      }
      const pad=group(h,0,.569,.015,.207)
      b(pad,'#47a46f',0,0,0,.693,.063,.561)
      for(let j=0;j<7;j++){
        const a=j*tau/7
        b(pad,'#ffd1df',.166*Math.sin(a),.131,.166*Math.cos(a),.081,.172,.079,0,.993,a)
        b(pad,rose,.091*Math.sin(a),.187,.091*Math.cos(a),.06,.118,.066,0,.379,a)
      }
      b(pad,lemon,0,.239,0,.082)
      bow(root,teal,0,.855,.531,.811)
      b(root,c,0,.771,-.473,.209,.179,.337,0,.444)
      break
    }
    case 17: { // Apple hedgehog
      b(root,cocoa,0,.917,-.086,.839,.959,.774)
      for(let j=0;j<5;j++)for(let k=0;k<19;k++){
        const a=tau*(k+.5*(j%2))/19,t=.217+j*.414
        const spike=group(root,.697*Math.sin(a)*Math.sin(t),.948+.782*Math.cos(a)*Math.sin(t),-.065-.677*Math.cos(t),-a,t-pi/2)
        spike.rotation.order='ZXY'
        cyl(spike,(k+j)%2?'#995847':'#754031',0,.168,0,.039,.344,.189)
        b(spike,wheat,0,.338,0,.043)
      }
      b(root,W,0,.816,.315,.696,.806,.417)
      const h=group(root,0,1.091,.312,-.043)
      b(h,latte,0,0,0,.691,.573,.483)
      ears(h,wheat,blush,.131,.14,.508,.394,-.393,.158)
      face(h,.31,.04,.436,blush,.071,.346)
      sweep(h,latte,[[0,.06,.22],[0,-.033,.432],[0,-.03,.665]],[.319,.229,.082])
      b(h,ink,0,-.041,.686,.119,.094,.086)
      smile(h,0,-.206,.541)
      for(const i of sides){
        b(root,wheat,.318*i,.217,.56,.176,.193,.186)
        b(root,latte,.312*i,.622,.709,.153,.14,.13)
        b(root,'!cf1e3d',.093*i,.639,.782,.201,.235,.203,-.203*i)
      }
      sweep(root,cocoa,[[0,.784,.799],[0,.865,.815],[.037,.946,.83]],.023)
      leaf(root,0,.866,.845,pine,.939,.702)
      break
    }
    case 18: { // Peppermint raccoon
      const fur='#8b92a6', soot='#353242',h=pal(fur,W,soot,soot)
      ears(h,fur,soot,.202,.239,.573,.463,-.6)
      for(const i of sides){
        b(h,W,i*.336,.056,.504,.348,.244,.104,.284*i,0,.527*i)
        b(h,soot,i*.337,.01,.534,.351,.209,.099,.17*i,0,.527*i)
        b(h,W,.328*i,.206,.598,.083,.021,.033,.176*i)
      }
      face(h,.29,.002,.643,blush,.078,.603)
      snout(h,W,ink,.789)
      for(let j=0;j<8;j++){
        const a=.32*j
        b(root,j%2?soot:fur,-.304-.746*Math.sin(a),.251+.431*(1-Math.cos(a)),-.396,.204,.222,.211)
      }
      const candy=group(root,0,.578,.64,-.432)
      cyl(candy,red,0,0,0,.289,.093,.289,0,pi/2)
      ring(candy,W,0,0,.035,.267,.033)
      for(let k=0;k<7;k++){
        const m=group(candy,0,0,.046,tau*k/7)
        sweep(m,W,[[0,0,0],[.131,.05,0],[.172,.167,0]],[.015,.035,.057])
      }
      for(const i of sides)cyl(candy,red,.364*i,0,0,.139,.157,.029,-pi/2*i)
      break
    }
    case 19: { // Otter with a pearl shell
      const h=pal('#a56543',latte,cocoa,cocoa,-.083)
      ears(h,'#a56543',cocoa,.138,.139,.667,.252)
      b(h,latte,0,-.115,.368,.695,.455,.316)
      face(h,.308,.024,.639,blush,.074,.601)
      snout(h,W,cocoa,.912,-.114)
      for(const i of sides)for(const [x,y] of [[.094,0],[.151,-.021],[.12,-.053]])b(h,cocoa,x*i,y-.11,.731,.014)
      sweep(root,cocoa,[[0,.426,-.25],[.526,.157,-.498],[.883,.133,-.147],[1.011,.153,.292]],[.215,.155,.124,.023])
      for(let j=-3;j<=3;j++){
        const a=j*.342
        b(root,j%2?'#f89184':'#ffb7af',.162*Math.sin(a),.438+.162*Math.cos(a),.618,.079,.209,.066,-a)
      }
      b(root,rose,0,.444,.698,.259,.051,.167)
      b(root,'!fff8d9',0,.551,.771,.09)
      break
    }
    case 20: { // Chipmunk
      const c='#bd652d', h=pal(c,latte,c,c)
      ears(h,c,blush,.167,.229,.531,.47,-.313)
      for(const i of sides){
        b(h,latte,.352*i,-.149,.417,.344,.254,.198,.155*i,.166,.285*i)
        b(h,W,.043*i,-.231,.703,.042,.066,.025)
        b(h,cocoa,.217*i,.407,.454,.047,.237,.068,-.258*i,.702,.116*i)
      }
      face(h,.276,.033,.627,blush,.08,.605)
      snout(h,latte,ink,.753,-.104)
      const curve=[[0,.29,-.31],[.776,.418,-.397],[1.066,.987,-.533],[.94,1.587,-.562],[.636,1.636,-.558],[.532,1.295,-.398]]
      sweep(root,c,curve,[.184,.263,.312,.302,.199,.041])
      sweep(root,latte,curve.map(([x,y,z])=>[x+.019,y,z+.178]),[.103,.176,.208,.209,.117,.026])
      held(wheat,.264)
      b(root,cocoa,0,.671,.582,.283,.143,.281)
      for(let k=-3;k<=3;k++){
        const a=k*.408
        b(root,'#91553d',.247*Math.sin(a),.641,.582+.247*Math.cos(a),.058,.051,.057)
      }
      b(root,cocoa,-.039,.836,.616,.034,.095,.034,.459)
      leaf(root,-.051,.826,.647,pine,-1.26,.628)
      break
    }
    case 21: { // Baker piglet
      const c='#ffa7ac',d='#e8777f',h=pal(c,'#ffdccf',d,c,-.102)
      ears(h,c,d,.167,.257,.59,.337,-.888)
      face(h,.314,.039,.605,'#fa727d',.079,.545)
      b(h,d,0,-.104,.678,.217,.149,.098)
      for(const i of sides)b(h,cocoa,i*.084,-.102,.765,.032,.047,.02)
      smile(h,0,-.282,.614,.113)
      const hat=group(h,0,.546,0,.197)
      cyl(hat,snow,0,.075,0,.452,.251,.477)
      cyl(hat,red,0,.004,0,.475,.044)
      for(let k=0;k<7;k++)b(hat,snow,.317*Math.sin(k*tau/7),.292,.308*Math.cos(k*tau/7),.227,.208,.219)
      b(hat,snow,0,.401,0,.36,.205,.334)
      badge(hat,red,0,.095,.477,.068,true)
      bow(root,red,0,.872,.554,.629)
      const biscuit=group(root,0,.54,.654,.275)
      cyl(biscuit,wheat,0,0,0,.264,.086,.25,0,pi/2)
      ring(biscuit,W,0,0,.043,.218,.011)
      for(const [x,y] of [[.018,.151],[-.111,.065],[.098,.033],[-.043,-.036],[.033,-.139],[-.111,-.112],[.162,-.075]])b(biscuit,cocoa,x,y,.049,.03,.031,.016)
      break
    }
    case 22: { // Sunflower hamster
      const c='#efa74f'
      b(root,c,0,.999,0,.862,.96,.702)
      b(root,W,0,.853,.218,.807,.853,.544)
      const h=group(root,0,1.368,0,-.086)
      b(h,c,0,0,0,.817,.68,.689)
      ears(h,c,blush,.181,.173,.569,.472)
      for(const i of sides){
        b(h,W,.361*i,-.187,.379,.439,.342,.314,.218*i,.112,.228*i)
        b(root,blush,.304*i,.12,.319,.151,.096,.136)
        b(root,blush,.229*i,.777,.749,.114,.109,.085)
      }
      b(h,W,0,.05,.649,.119,.324,.058)
      face(h,.302,.043,.682,blush,.074,.674)
      snout(h,W,blush,.718,-.119)
      sweep(root,pine,[[0,.431,.772],[-.031,.548,.835],[0,.693,.837]],.023)
      leaf(root,-.015,.534,.817,mint,-1.13,.671)
      floret(root,0,.775,.864,lemon,1.132)
      floret(root,0,.775,.889,lemon,1.019)
      b(root,cocoa,0,.775,.938,.122,.121,.051)
      for(let j=0;j<8;j++)b(root,wheat,.078*Math.cos(j*pi/4),.775+.078*Math.sin(j*pi/4),.979,.014)
      break
    }
    case 23: { // Frog prince
      const c='#78c884'
      body(c,W,c,c,false)
      const h=head(c,-.039)
      h.position.y=1.381
      h.scale.set(1.046,.823,1)
      b(h,W,0,-.245,.315,.672,.387,.369)
      for(const i of sides){
        b(h,c,.437*i,.413,.112,.287,.336,.273)
        b(h,W,.437*i,.462,.255,.219,.237,.173)
        bead(h,.42*i,.461,.417,.122)
        b(h,blush,.494*i,-.024,.529,.113,.059,.041)
        b(root,c,.515*i,.304,0,.235,.304,.278,-.418*i)
        for(let k=-1;k<=1;k++)b(root,c,.403*i+.131*k,.087,.272,.097,.099,.175)
      }
      smile(h,0,-.12,.686,.178)
      for(const i of sides)b(h,'#227457',.048*i,.022,.669,.015,.025,.015)
      crown(h,0,.61,.136,.828)
      bow(root,ruby,0,.835,.546,.978)
      badge(root,gold,0,.574,.54,.111,true)
      break
    }
    case 24: { // Capybara with a mandarin
      const c='#c48a54',h=pal(c,'#dea772',cocoa,cocoa,-.03)
      ears(h,cocoa,wheat,.117,.127,.585,.392)
      b(h,'#966144',0,-.142,.528,.427,.346,.226)
      for(const i of sides){
        b(h,ink,.424*i,.069,.563,.076,.019,.018,-.032*i,0,i*.55)
        b(h,blush,.508*i,-.037,.506,.084,.044,.032,0,0,.629*i)
        b(h,cocoa,.067*i,-.012,.732,.017,.049,.018,-.361*i)
        sweep(h,ink,[[0,-.079,.754],[0,-.167,.757],[i*.097,-.211,.746]],.012)
      }
      b(h,orange,0,.864,0,.295,.257,.282)
      for(let j=0;j<9;j++)b(h,orange,.129*Math.sin(j*tau/9),.862,.129*Math.cos(j*tau/9),.172,.241,.171)
      leaf(h,0,1.094,0,pine,-1.15,.886)
      cyl(h,cocoa,0,1.121,0,.021,.088)
      scarf('#76b3cd',W)
      break
    }
    case 25: { // Narwhal in the northern lights
      const c='#7ab5f1'
      b(root,c,-.161,1.034,0,1.016,.763,.733,-.167,.119,.259)
      b(root,'#ecfbff',-.171,.827,.043,.969,.573,.724,-.171,.111,.254)
      sweep(root,c,[[.197,.998,-.22],[.827,1.007,-.349],[1.172,1.259,-.44],[1.287,1.575,-.521]],[.544,.263,.18,.113])
      const fins=group(root,1.271,1.586,-.51,-.199,.149,.412)
      for(const i of sides){
        b(fins,c,.202*i,.093,0,.29,.148,.108,.618*i)
        b(root,c,i*.763-.215,.772,.367,.18,.332,.157,-.726*i,-.611)
      }
      const faceplate=group(root,-.451,1.094,.076,.061,0,-.218)
      for(const i of sides){
        bead(faceplate,.363*i,.024,.633,.109)
        b(faceplate,blush,.513*i,-.118,.567,.122,.064,.033,0,0,.447*i)
      }
      smile(faceplate,0,-.131,.695,.107)
      spiralHorn(faceplate,-.061,.557,.204,1.036,gold,.193,.271)
      for(const [x,y,z,s] of [[.369,.348,.542,.084],[.694,.228,.465,.051],[.537,.453,.405,.063]])badge(faceplate,W,x,y,z,s)
      cloud(root,-.086,.217,0,1.102)
      badge(root,gold,.459,.257,.717,.142,false,-.252)
      break
    }
    case 26: { // Captain octopus
      const c='#ed7b84',d='#b93855',h=group(root,0,1.03,0,-.116)
      b(h,c,0,0,0,.788,.767,.718)
      face(h,.34,.013,.66,'#e84b61',.097,.581)
      ring(h,d,0,-.147,.716,.092,.04,1.119)
      b(h,cocoa,0,-.146,.71,.077,.089,.022)
      for(let k=0;k<8;k++){
        const n=group(root,0,.339,0,0,0,(k+.56)*pi/4)
        const d=k%3===1?.194:.081
        sweep(n,c,[[0,.178,.123],[0,-.053,.457],[.037,-.077,.808],[.024,d,.934],[-.136,d+.079,.838]],[.262,.215,.163,.099,.049])
        for(let j=0;j<3;j++)b(n,'#ffd0b1',.081-.044*j,-.132+.119*j,.961+.066*Math.sin(j),.042,.039,.027)
      }
      for(const i of sides)for(let j=0;j<3;j++)b(h,'#ffaba0',i*(.379+.066*j),.336-.049*j,.532-.019*j,.032)
      const hat=group(h,-.077,.636,.025,.2)
      cyl(hat,navy,0,.105,0,.55,.248,.483)
      cyl(hat,gold,0,.071,0,.513,.031)
      b(hat,snow,0,.283,0,.647,.178,.576)
      b(hat,navy,0,-.007,.353,.454,.043,.324)
      ring(hat,gold,0,.259,.57,.047,.014)
      sweep(hat,gold,[[0,.23,.569],[0,.178,.569],[0,.108,.569]],.019)
      sweep(hat,gold,[[-.116,.166,.566],[0,.108,.57],[.116,.166,.566]],.016)
      break
    }
    case 27: { // Sky unicorn
      const h=pal('#fff9f1',W,violet,violet)
      ears(h,snow,'#f3a5b0',.121,.247,.519,.486,-.562)
      face(h,.298,.022,.624,blush,.097,.539)
      b(h,'#fed8dc',0,-.171,.604,.323,.201,.202)
      for(const i of sides){
        b(h,'#d67184',.129*i,-.124,.784,.029,.022,.016,0,0,.261*i)
        for(let k=0;k<2;k++)sweep(h,ink,[[.353*i,.052+k*.032,.647],[.39*i,.064+k*.035,.645],[.426*i,.078+k*.041,.634]],.01)
      }
      smile(h,0,-.228,.801,.091)
      spiralHorn(h,.033,.621,.213,.878)
      const colors=[rose,'#f4adcb',violet,ice,mint]
      for(let j=0;j<5;j++){
        const m=group(h,-.24+.116*j,.537,.251,.334-.153*j)
        sweep(m,colors[j],[[.073,.045,-.334],[0,.059,.01],[-.036,-.061,.224],[-.146,-.201,.333]],[.1,.132,.111,.014])
        sweep(root,colors[j],[[0,.626,-.419],[.719,.744,-.524],[.844+j*.081,.396,-.528],[.723+j*.118,.133,-.154],[.854+j*.102,.273,.029]],[.106,.108,.088,.122,.009])
      }
      for(const i of sides){
        const wing=group(root,.525*i,.8,-.237,.148*i)
        for(let j=0;j<3;j++)b(wing,['#f8caef','#eeedff',snow][j],.293*i,.141*j,.034*j,.412,.116,.119,(.341+j*.169)*i)
      }
      ring(root,violet,0,.89,0,.526,.04,.99,0,pi/2)
      badge(root,gold,0,.816,.594,.113,true)
      break
    }
    case 28: { // Lucky dragon
      const c='#d5273c',h=pal(c,'#fcd484',gold,c,-.09)
      for(const i of sides){
        for(let k=0;k<5;k++){
          const a=.281*k+.63
          b(h,k%2?orange:'#fd9338',i*.658*Math.sin(a),.569*Math.cos(a),.008,.344,.145,.233,i*(pi/2-a+.115))
        }
        const antler=group(h,i*.412,.426,0,-i*.371)
        sweep(antler,gold,[[0,0,0],[.012*i,.28,0],[-.04*i,.456,0],[.033*i,.623,0]],[.119,.078,.064,.027])
        sweep(antler,gold,[[.012*i,.281,0],[.138*i,.362,0],[.177*i,.469,0]],[.071,.06,.026])
        b(h,lemon,i*.311,.203,.569,.199,.077,.077,.181*i,0,.276*i)
        b(h,W,.32*i,.033,.584,.157,.179,.074,0,0,i*.34)
        b(h,latte,i*.096,-.186,.618,.221,.163,.171)
        b(h,cocoa,i*.106,-.143,.782,.03,.022,.022)
        sweep(h,gold,[[.171*i,-.226,.744],[.424*i,-.296,.706],[.731*i,-.178,.558],[.882*i,-.235,.512],[.802*i,-.322,.472]],[.032,.031,.023,.021,.01])
      }
      face(h,.295,.03,.652,null,.107)
      badge(h,gold,0,.395,.548,.101,false)
      held('!ffde70',.267)
      ring(root,gold,0,.586,.563,.273,.019,1,0,pi/2)
      badge(root,red,0,.568,.831,.095,true)
      break
    }
    case 29: { // Newborn dinosaur
      const c='#61be93'
      body(c,W,c,c,false)
      const h=head(c,.113)
      for(let k=-2;k<=1;k++)b(h,pine,0,.569-.117*k*k,.283*k-.067,.115,.272,.154,0,k*.432)
      face(h)
      b(h,'#9addaa',0,-.159,.54,.394,.198,.269)
      for(const i of sides){
        b(h,pine,.147*i,-.086,.775,.033,.027,.028)
        b(h,W,.097*i,-.284,.744,.04,.062,.027)
        for(let k=0;k<3;k++)b(h,lemon,.417*i+.083*k*i,.196-k*.046,.496-.03*k,.022)
      }
      smile(h,0,-.231,.788,.114)
      b(root,W,0,.331,0,.765,.395,.732)
      cyl(root,W,0,.509,0,.763,.269,.743)
      for(let k=0;k<14;k++){
        const a=tau*k/14,r=k%2?.104:.061
        const m=group(root,0,.636,0,0,0,a)
        const tooth=mesh(m,W,new T.CylinderGeometry(.011,.192,.188+k%2*.083,4),0,.048,.698,0,.18)
        tooth.scale.z=.457
        b(m,k%2?ice:mint,0,-.23,.742,r,r,.024)
      }
      for(const i of sides)b(root,c,i*.414,.704,.644,.149,.121,.118)
      break
    }
    case 30: { // Honey bee
      const c='#ffca39',d='#624234'
      body(c,null,d,d,false)
      for(const y of [.272,.573,.894])b(root,d,0,y,0,y===.573?.616:.536,.122,y===.573?.556:.468)
      const h=head(c,-.081)
      b(h,'#ffe4b0',0,-.021,.288,.656,.542,.419)
      face(h,.265,-.009,.668,blush,.087,.585)
      smile(h,0,-.147,.69,.074)
      for(const i of sides){
        sweep(h,d,[[.198*i,.493,0],[.217*i,.734,.016],[.391*i,.906,.083]],.03)
        b(h,d,.391*i,.906,.083,.084)
        b(root,'#c5f5ff',.697*i,.955,-.327,.321,.613,.122,-.737*i)
        b(root,'#8bd6e5',.643*i,.575,-.341,.193,.433,.105,-1.178*i)
        b(root,d,.216*i,.141,.12,.109,.168,.151)
      }
      floret(h,.422,.466,.353,W,.903)
      const sprig=group(root,.293,.544,.598,-.791)
      cyl(sprig,pine,0,.026,0,.025,.99)
      floret(sprig,0,.578,0,'#ff8b84',1.131)
      leaf(sprig,0,.263,0,mint,-1.139,.71)
      break
    }
    case 31: { // Gingerbread
      const c='#be6c37'
      const biscuit=group(root,0,1.374,0,.102)
      b(biscuit,c,0,0,0,.65,.635,.241)
      ring(biscuit,W,0,0,.144,.526,.023,.971)
      for(const i of sides){
        bead(biscuit,i*.213,.026,.223,.066)
        b(biscuit,'!f06b71',.327*i,-.089,.211,.093,.078,.023)
        const arm=group(root,i*.284,.794,0,-1.183*i)
        sweep(arm,c,[[0,0,0],[0,.316,0],[0,.566,0]],[.207,.191,.164])
        const leg=group(root,i*.191,.564,0,.346*i)
        sweep(leg,c,[[0,0,0],[0,-.233,0],[0,-.436,0]],[.23,.193,.189])
        for(const [m,y,w] of [[arm,.448,.178],[leg,-.327,.194]]){
          const icing=[]
          for(let j=0;j<32;j++){
            const a=tau*j/32
            icing.push([Math.sin(a)*w,y+.031*Math.cos(5*a),Math.cos(a)*w])
          }
          sweep(m,snow,icing,.022,true)
        }
      }
      smile(biscuit,0,-.109,.231,.175,snow)
      b(root,c,0,.573,0,.394,.411,.21)
      for(let j=0;j<3;j++)b(root,[red,pine,red][j],0,.637-.155*j,.204-j*j*.008,.057,.058,.044)
      bow(root,pine,0,.831,.23,.769,.089)
      holly(biscuit,-.327,.427,.189,.577,.713)
      break
    }
    case 32: { // Music-box ballerina
      const skin='#f8bd93',hair='#78412a'
      const h=doll(skin,hair,'dance')
      b(h,hair,.124,.673,-.188,.321,.295,.326)
      ring(h,gold,.09,.615,-.16,.305,.045,1,0,pi/2)
      crown(h,0,.54,.296,.638)
      floret(h,-.383,.458,.385,rose,.557)
      b(root,rose,0,1.033,0,.285,.283,.241)
      badge(root,gold,0,1.091,.241,.087,true)
      dress(root,'#ffb8cf',snow,.687,.831)
      for(const i of sides){
        const p=i===1?[[.215,1.121,0],[.582,1.181,0],[.802,1.414,.084],[.811,1.679,.163]]:[[-.215,1.139,0],[-.459,.99,.013],[-.713,.963,.111],[-.92,1.046,.154]]
        sweep(root,skin,p,[.084,.067,.056,.058])
        b(root,rose,.254*i,1.114,0,.119,.113,.116)
      }
      sweep(root,W,[[0,.753,0],[.039,.462,.012],[.02,.219,.047]],[.116,.09,.071])
      sweep(root,W,[[-.18,.763,.01],[-.347,.469,.082],[-.121,.329,.122]],[.104,.091,.073])
      for(const i of [0,1]){
        const shoe=group(root,.019-i*.147,.208+i*.119,.067+i*.053,i*.774)
        b(shoe,rose,0,0,0,.084,.135,.091)
        bow(shoe,rose,0,.079,.082,.208)
      }
      cyl(root,ruby,0,.044,0,.79,.116,.801)
      ring(root,gold,0,.099,0,.786,.024,1,0,pi/2)
      ring(root,gold,0,-.008,0,.8,.022,1,0,pi/2)
      for(let j=0;j<18;j++)b(root,gold,.798*Math.sin(tau*j/18),.047,.797*Math.cos(tau*j/18),.023)
      break
    }
    case 33: { // Santa
      const skin='#f4ac87'
      const h=group(root,0,1.457,0,-.118)
      b(h,snow,0,0,-.087,.665,.655,.613)
      b(h,skin,0,.018,.102,.596,.547,.543)
      b(h,snow,0,-.332,.274,.604,.427,.412)
      for(const i of sides){
        for(let j=0;j<5;j++){
          const a=.378*j
          b(h,snow,.538*i*Math.cos(a),-.102-.477*Math.sin(a),.239,.163,.214,.294)
        }
        b(h,blush,i*.371,.028,.514,.128,.082,.043,0,0,i*.581)
        b(h,snow,i*.224,.233,.563,.134,.041,.054,-.159*i)
        bead(h,.217*i,.116,.604,.071)
        ring(h,gold,.229*i,.053,.674,.153,.016)
        b(h,snow,i*.159,-.117,.651,.222,.113,.124,-.245*i)
      }
      sweep(h,gold,[[-.082,.078,.679],[0,.113,.683],[.082,.078,.679]],.015)
      b(h,'#e98674',0,-.024,.676,.119,.092,.084)
      b(h,ruby,0,-.226,.681,.062,.049,.021)
      santaHat(h)
      b(root,red,0,.611,0,.662,.609,.544)
      ring(root,snow,0,.292,0,.517,.086,.874,0,pi/2)
      b(root,ink,0,.542,0,.674,.124,.557)
      mesh(root,gold,new T.BoxGeometry(.207,.15,.054),0,.546,.556)
      mesh(root,cocoa,new T.BoxGeometry(.121,.084,.056),0,.546,.56)
      for(const i of sides){
        b(root,ink,.289*i,.153,.133,.176,.161,.251)
        const m=group(root,.507*i,.884,.04,(i===1?1.927:-.48))
        b(m,red,0,-.217,0,.159,.284,.174)
        ring(m,snow,0,-.389,0,.142,.051,1,0,pi/2)
        b(m,pine,0,-.531,0,.15,.169,.158)
        b(m,pine,-.123,-.509,.034,.077,.098,.099)
      }
      break
    }
    case 34: { // A garden gnome and lantern
      b(root,pine,0,.742,0,.668,.698,.587)
      for(const i of sides){
        b(root,cocoa,.301*i,.149,.188,.267,.142,.325)
        b(root,pine,.587*i,.817,.127,.149,.334,.189,.331*i)
        b(root,red,.634*i,.597,.338,.152,.16,.18)
      }
      b(root,snow,0,.883,.295,.538,.654,.395)
      for(let k=-4;k<=4;k++){
        const x=k*.102,y=.36+.017*k*k
        sweep(root,k%2?W:snow,[[x,1.079,.427],[x,.786,.579-x*x*.518],[x*.86,y+.161,.594-x*x*.414],[x*.671,y,.483]],[.142,.129,.114,.016])
      }
      const hat=group(root,0,1.233,0,.073)
      sweep(hat,red,[[0,-.037,0],[0,.363,-.026],[-.094,.819,.037],[-.401,1.116,.084],[-.717,1.106,.113],[-.85,.893,.121]],[.637,.509,.349,.21,.128,.036],false,false)
      ring(hat,ruby,0,0,0,.629,.078,.99,0,pi/2)
      ring(hat,gold,0,.049,0,.638,.034,.99,0,pi/2)
      b(hat,'#f6b594',0,-.052,.633,.189,.142,.167)
      holly(hat,.292,.208,.561,-.458,.948)
      bell(hat,-.862,.826,.149,.136)
      const lamp=group(root,.725,.309,.523,-.121)
      ring(lamp,gold,0,.222,0,.099,.015)
      cyl(lamp,'!ffb327',0,0,0,.123,.22).material.emissive.setHex(0xf86a19)
      cyl(lamp,gold,0,.131,0,.023,.109,.159)
      cyl(lamp,gold,0,-.136,0,.132,.05,.148)
      for(const i of sides)for(const j of sides)cyl(lamp,cocoa,.089*i,0,.089*j,.011,.224)
      break
    }
    case 35: { // Angel on a cloud
      const skin='#ffd3aa',hair='#d7914a',h=doll(skin,hair,'sleep')
      for(const i of sides){
        for(let k=0;k<4;k++)b(h,hair,.539*i,-.266+k*.144,.071,.157,.154,.175)
        for(let k=0;k<4;k++){
          b(root,k%2?W:snow,(.539+.067*k)*i,.766+.143*k,-.164,.388,.144,.115,i*(.303+.135*k))
        }
        sweep(root,skin,[[.199*i,1.129,0],[.361*i,.971,.179],[.227*i,.927,.327]],.083)
        b(root,ice,.251*i,1.093,.062,.127,.119,.116)
      }
      ring(h,gold,0,.819,-.091,.407,.034,.991,0,1.327)
      b(root,ice,0,1.032,0,.263,.297,.247)
      dress(root,'#c3ebff',W,.549,.694)
      badge(root,gold,0,.937,.411,.23,false,.087)
      cloud(root,0,.271,0,1.147)
      for(const i of sides)badge(root,gold,.455*i,.289,.743,.113,false,.373*i)
      break
    }
    case 36: { // Carousel pony
      const c='#fff1ce',mane='#a04834'
      const frame=group(root,0,0,0,0,0,-.384)
      b(frame,c,0,.916,0,.771,.375,.33,.037)
      b(frame,c,.476,1.239,0,.258,.534,.272,-.498)
      const h=group(frame,.737,1.559,0,-.133,0,-.289)
      b(h,c,0,0,0,.429,.302,.279,-.279)
      b(h,c,.272,-.139,0,.321,.213,.22,-.417)
      b(h,'#d79c71',.417,-.211,0,.203,.158,.202,-.333)
      const bridle=group(h,.294,-.15,0,-.393)
      ring(bridle,ruby,0,0,0,.222,.032,.982,0,0,pi/2)
      ring(h,ruby,-.089,-.043,0,.294,.023,1,0,0,pi/2)
      for(const i of sides){
        b(h,c,-.163,.246,.133*i,.073,.181,.068,.339)
        b(h,blush,-.119,.284,.169*i,.035,.109,.026,.356)
        bead(h,.112,.034,.264*i,.053)
        b(h,cocoa,.493,-.177,.161*i,.022,.033,.021)
        b(h,gold,.263,-.142,.221*i,.042)
        sweep(frame,ruby,[[.998,1.386,.216*i],[.452,1.022,.361*i],[.094,1.096,.226*i]],.02)
        sweep(frame,ruby,[[-1.188,.369,.279*i],[-.726,.162,.279*i],[0,.082,.279*i],[.726,.162,.279*i],[1.188,.369,.279*i]],.085)
        sweep(frame,gold,[[-1.188,.369,.352*i],[-.726,.162,.352*i],[0,.082,.352*i],[.726,.162,.352*i],[1.188,.369,.352*i]],.021)
        for(const j of sides){
          const leg=group(frame,.432*j,.828,.208*i,.21*j)
          b(leg,c,0,-.264,0,.125,.463,.115)
          cyl(leg,mane,0,-.624,0,.094,.114,.11)
          cyl(leg,gold,0,-.561,0,.104,.046)
        }
      }
      for(let j=0;j<6;j++)b(frame,mane,.247+.079*j,1.321+.085*j,0,.131,.149,.134,.142*j)
      b(h,mane,.044,.198,0,.226,.14,.204,-.457)
      sweep(frame,mane,[[-.541,.994,0],[-.836,.933,.038],[-.983,.641,.079],[-1.167,.499,.118]],[.105,.174,.117,.014])
      b(frame,red,-.113,1.112,0,.301,.205,.347)
      b(frame,pine,-.113,1.228,0,.305,.129,.357)
      for(const i of sides)badge(frame,gold,-.126,1.077,.342*i,.125)
      break
    }
    default: throw new RangeError('Unknown ornament '+number)
  }
  return root
}

const collection=[
  ['捧星北极熊','把最亮的那颗星，留给晚归的你。'],
  ['铃铛小驯鹿','听见铃声的时候，好消息也在路上。'],
  ['礼帽雪先生','愿第一场雪，恰好落在相聚那天。'],
  ['耳机企鹅','愿总有一首歌，陪你走过漫长的冬夜。'],
  ['棉花糖兔','给你一个比棉花糖还柔软的拥抱。'],
  ['冬青小狐狸','愿每条林间小路，都通往温暖的灯火。'],
  ['金鱼与黑猫','祝你小有口福，也常有意外的惊喜。'],
  ['星牌柯基','愿你推开家门，总有人欢喜地奔向你。'],
  ['青竹熊猫','愿你有大口吃饭、安心午睡的好时光。'],
  ['桉叶考拉','忙碌了一年，今晚就做个香甜的梦吧。'],
  ['画家小熊猫','愿你的每一天，都有自己喜欢的颜色。'],
  ['奶酪小鼠','愿生活的小确幸，像奶酪一样越攒越多。'],
  ['猫头鹰博士','愿那些挑灯苦读的夜晚，终有回响。'],
  ['水手小海豹','祝你一路顺风，也留点时间看看浪花。'],
  ['雏菊绵羊','把一小束春天，提前送给冬天的你。'],
  ['荷叶小鸭','就算遇上下雨天，也有一把刚好的伞。'],
  ['平安果刺猬','愿你惦念的人，岁岁平安。'],
  ['薄荷糖浣熊','愿每个寻常的早晨，都有一点清甜。'],
  ['珍珠海獭','愿你从细碎的日常里，捡到闪亮的珍珠。'],
  ['橡果花栗鼠','冬天慢慢过，喜欢的东西留着慢慢享用。'],
  ['曲奇小厨猪','愿你和喜欢的人，分到刚出炉的饼干。'],
  ['向日葵仓鼠','愿你的窗前，总有一方暖洋洋的阳光。'],
  ['青蛙小王子','愿你有勇气，跳向心里那片更大的池塘。'],
  ['橘子水豚','祝你大吉大利，偶尔也能悠闲地发发呆。'],
  ['云海独角鲸','愿你带着好奇心，游向未曾见过的风景。'],
  ['章鱼船长','愿你掌好自己的舵，也遇见同路的朋友。'],
  ['彩虹独角兽','愿你小时候许过的愿，再悄悄实现一个。'],
  ['福珠小金龙','愿新的一年，福气常在，心愿圆满。'],
  ['破壳小恐龙','愿你跨出第一步时，世界温柔地迎接你。'],
  ['采花小蜜蜂','愿你辛苦酿下的甜，也留一勺给自己。'],
  ['冬青姜饼人','愿厨房飘着肉桂香，餐桌旁坐满想见的人。'],
  ['芭蕾八音盒','愿你跟着心里的节拍，自在地跳一支舞。'],
  ['圣诞老人','今年也辛苦啦，你值得一整个口袋的快乐。'],
  ['提灯小地精','夜路再长，也有一盏小灯为你亮着。'],
  ['云端小天使','愿今晚的风，把你的祝福带到远方。'],
  ['鎏金摇摇马','愿长大以后的你，也能随时找回童心。']
]
export const gifts=collection.map(([name,wish],index)=>({
  id:'f'+String(index+1).padStart(2,'0'),name,wish,make:()=>workshop(index+1)
}))
