import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const P=Math.PI, tau=2*P, sn=Math.sin, cs=Math.cos
const gold=0xffbf54, light=0xffdf96, brass=0xc78232, red=0xbf132c, berry=0xef334e, pink=0xff93b2,
  blush=0xffcad5, ivory=0xffefcc, cream=0xfff7ed, pine=0x056848, mint=0x7edfc4, sky=0x82cbf6,
  blue=0x1f4b9e, navy=0x192455, ice=0xdaf6ff, plum=0x653a83, lilac=0xc7a2f9, honey=0xf5a341,
  biscuit=0xd57d36, cake=0xffcc84, cocoa=0x5e241c, dark=0x371723, jade=0x0d9184, ink=0x161326,
  glass=0xe1faff, fire=0xffda56, ember=0xff710e
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i,i*tau/n))
const xy=(r,a,y=0,z=0)=>[r*sn(a),y+r*cs(a),z]
const ring=(r,a,y=0)=>[r*sn(a),y,r*cs(a)]

export const gifts=[]
function sculpt(active){
  const root=new T.Group(), materials=new Map(), geometries=new Map()
  let parent=root
  function put(o,x,y,z,rz=0){
    parent.add(o); o.position.set(x,y,z); o.rotation.z=rz; return o
  }
  function at(x,y,z,f,angle=0,scale=1,tilt=0,rx=0){
    const save=parent, g=put(new T.Group(),x,y,z,tilt)
    parent=g; g.rotation.order='YXZ'; g.rotation.y=angle; g.rotation.x=rx; g.scale.setScalar(scale)
    f(); parent=save; return g
  }
  const around=(n,r,y,f,phase=0)=>range(n,(i,a)=>at(...ring(r,a+phase,y),()=>f(i,a),a+phase))
  function mesh(c,geo,x,y,z,rz){
    if(!materials.has(c)){
      const metal=[gold,light,brass].includes(c)
      const m=new T.MeshStandardMaterial({
        color:c, roughness:metal?.228:c===glass?.12:.38, metalness:metal?.79:.05,
        ...(c===glass?{transparent:true,opacity:.155,depthWrite:false,side:T.DoubleSide}:{}),
        ...(c===fire?{emissive:0xff8c21,emissiveIntensity:1.25}:{}),
        ...(c===ember?{emissive:0xff4a00,emissiveIntensity:1.58}:{})
      })
      // A transparent shell should become more visible near its grazing angles.
      if(c===glass)m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float rim=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.3);
          diffuseColor.a=.039+.48*rim;
          outgoingLight+=vec3(.2,.41,.69)*rim;
          #include <opaque_fragment>
        `)
      }
      materials.set(c,m)
    }
    return put(new T.Mesh(geo,materials.get(c)),x,y,z,rz)
  }
  function geo(key,create){
    if(!geometries.has(key)) geometries.set(key,create())
    return geometries.get(key)
  }
  function ball(c,x,y,z,a,b=a,d=a,rz=0){
    const n=a>.4?36:a>.14?22:a>.061?14:11
    const m=mesh(c,geo('s'+n,()=>new T.SphereGeometry(1,n,n*.68|0)),x,y,z,rz)
    m.scale.set(a,b,d); return m
  }
  function box(c,x,y,z,w,h,d,b=.04,rz=0){
    return mesh(c,geo(['b',w,h,d,b].join(),()=>b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d)),x,y,z,rz)
  }
  function cyl(c,x,y,z,r,h,t=r,n=40){
    return mesh(c,geo(['c',r,h,t,n].join(),()=>new T.CylinderGeometry(t,r,h,n)),x,y,z)
  }
  function hoop(c,x,y,z,r,w=.025,vertical=false){
    const m=mesh(c,geo(['h',r,w].join(),()=>new T.TorusGeometry(r,w,10,r>.35?56:32)),x,y,z)
    if(!vertical)m.rotation.x=P/2
    return m
  }
  function tube(c,points,r=.025,loop=false){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),loop)
    return mesh(c,new T.TubeGeometry(curve,Math.max(10,points.length*3),r,8,loop),0,0,0)
  }
  function lathe(c,x,y,z,profile,n=48){
    return mesh(c,new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),n),x,y,z)
  }
  function relief(c,x,y,z,pts,d=.08,b=.012,angle=0){
    const shape=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v)))
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3})
    g.translate(0,0,-d/2)
    return mesh(c,g,x,y,z,angle)
  }
  function star(c,x,y,z,r,n=5,angle=0){
    return relief(c,x,y,z,range(n*2,(i,a)=>xy(r*(i%2?.48:1),a)),r*.28,.06*r,angle)
  }
  function drop(c,x,y,z,r){
    const m=mesh(c,geo('d',()=>new T.OctahedronGeometry(1)),x,y,z)
    m.scale.set(r,r*1.45,r); return m
  }
  function gem(c,x,y,z,r){
    hoop(gold,x,y,z,r,r*.145,true)
    const m=mesh(c,geo('j',()=>new T.DodecahedronGeometry(1)),x,y,z)
    m.scale.set(r*1.06,r*1.06,r*.8);return m
  }
  function bow(c,x,y,z,s=1){
    at(x,y,z,()=>{
      for(const side of [-1,1]){
        const u=v=>side*v
        tube(c,[[0,0,0],[u(.32),.25,-.04],[u(.46),.09,-.07],[u(.29),-.06,-.05],[0,0,0]],.074)
        relief(c,0,0,-.075,[[0,.02],[u(.12),0],[u(.39),-.45],[u(.24),-.39],[u(.19),-.53]],.055,.01)
      }
      box(c,0,.01,.038,.22,.235,.19,.07)
      ball(light,0,.01,.134,.05)
    },0,s)
  }
  function base(c,r=1,y=0){
    cyl(c,0,y,0,r,.22,r*.96)
    hoop(gold,0,y+.109,0,r*.96,.038)
    hoop(gold,0,y-.089,0,r,.036)
    around(30,r*.98,y,i=>ball(i%3?light:ivory,0,0,0,i%3?.023:.049))
  }
  function pineTree(x,y,z,s=1){
    at(x,y,z,()=>{
      cyl(cocoa,0,.15,0,.09,.3)
      range(4,i=>{
        const r=.51-.093*i,h=.3+i*.24
        cyl(i%2?pine:jade,0,h+.23,0,r,.59,.014,13)
        cyl(cream,0,h+.306,0,r*.82,.53,.01,13)
        around(9,r*.92,h+.012,j=>ball((i+j)%2?red:gold,0,0,0,.049),i)
      })
      star(gold,0,1.62,0,.177)
    },0,s)
  }
  function rose(c,x,y,z,s,rx=0){
    at(x,y,z,()=>{
      ball(c,0,.015,0,.28,.37,.28)
      range(4,i=>around(i+3,.13+i*.175,.1-i*.072,()=>{
        const petal=mesh(c,geo('petal'+(s>.22),()=>new T.SphereGeometry(1,s>.22?20:12,s>.22?13:8)),0,0,0)
        petal.scale.set(.32+i*.032,.41,.15)
        petal.rotation.order='YXZ';petal.rotation.x=.12+i*.33;petal.rotation.y=.52
      },i*1.8))
    },0,s,0,rx)
  }
  function leaf(c,x,y,z,s,a,rx=0){
    at(x,y,z,()=>{
      ball(c,0,.5,0,.256,.54,.101)
      tube(0xa3cd73,[[0,0,.036],[0,.5,.097],[0,.85,.075]],.016)
    },0,s,a,rx)
  }
  function fruit(x,y,z,s=1){
    at(x,y,z,()=>{
      ball(berry,0,0,0,.18,.242,.18)
      range(3,i=>around(7,i===1?.178:.149,(i-1)*.131,()=>ball(light,0,0,0,.01,.017,.01),i))
      around(5,.084,-.182,()=>ball(pine,0,0,0,.054,.042,.112))
    },0,s)
  }
  function flame(x,y,z,s=1){
    at(x,y,z,()=>{
      cyl(ink,0,.052,0,.018,.104)
      ball(ember,0,.184,0,.089,.133,.089,-.14)
      cyl(ember,.025,.301,0,.081,.203,.001).rotation.z=-.229
      ball(fire,0,.165,.066,.05,.096,.035)
    },0,s)
  }
  function gift(n,name,wish,build){
    if(!active)gifts.push({id:'t'+String(n).padStart(2,'0'),name,wish,make:()=>sculpt(n)})
    if(n===active)build()
  }


  gift(1,'初雪水晶球','愿你遇见今年最温柔的一场雪。',()=>{
    base(red,.796)
    cyl(brass,0,.19,0,.729,.18,.69)
    hoop(light,0,.228,0,.717,.034)
    ball(cream,0,.278,0,.717,.13,.717)
    pineTree(-.12,.326,.025,.89)
    pineTree(.34,.33,-.16,.536)
    range(46,i=>{
      const u=(i+.5)/23-1, a=i*2.39996
      ball(cream,...ring(.93*Math.sqrt(1-u*u),a,1.025+.8*u),i%3?.023:.036)
    })
    ball(glass,0,1.038,0,1.055)
    tube(cream,range(9,(i)=>[.81*sn(-.9),1.038+.69*sn(.16+i*.063),.81*cs(.9)]).map(([x,y,z])=>{
      const r=Math.sqrt(1.055**2-(y-1.038)**2)/.81;return [x*r,y,z*r]
    }),.019)
    bow(red,0,.132,.864,.547)
  })

  gift(2,'糖霜姜饼屋','愿每次回家，都有灯光和烤饼干的香气。',()=>{
    base(cocoa,1.156)
    ball(cream,0,.133,0,1.147,.132,1.147)
    relief(biscuit,0,.205,0,[[-.75,0],[.75,0],[.75,.94],[0,1.62],[-.75,.94]],1.23,.026)
    box(cocoa,.43,1.65,-.29,.28,.66,.31)
    box(cream,.43,1.964,-.29,.35,.147,.38)
    for(const side of [-1,1]){
      box(cocoa,side*.419,1.488,0,1.266,.154,1.543,.04,-side*.734)
      box(cream,side*.42,1.559,0,1.288,.143,1.59,.067,-side*.734)
      range(8,i=>ball(cream,side*.906,1.135,-.679+i*.194,.083,.101+.055*cs(i*3),.119))
      range(6,i=>{
        ball(i%2?red:cream,side*.736,.301+.14*i,.625,.075)
        ball(i%2?mint:berry,side*(.112+.145*i),1.813-.13*i,.785,.064)
      })
      box(cocoa,side*.461,.774,.631,.367,.437,.087,.046)
      box(fire,side*.461,.774,.672,.297,.351,.044)
      box(ivory,side*.461,.774,.71,.034,.336,.038)
      box(ivory,side*.461,.774,.71,.31,.035,.038)
      box(cream,side*.461,.553,.673,.399,.079,.131)
      for(const z of [-.34,.31]){
        box(fire,side*.778,.74,z,.043,.378,.31)
        box(ivory,side*.8,.74,z,.034,.36,.038)
        box(ivory,side*.8,.74,z,.034,.037,.31)
      }
    }
    box(red,0,.504,.681,.37,.562,.101,.046)
    ball(red,0,.773,.681,.186,.17,.05)
    tube(ivory,[[-.21,.211,.728],[-.21,.777,.728],[0,.97,.728],[.21,.777,.728],[.21,.211,.728]],.034)
    ball(gold,.101,.531,.753,.045)
    hoop(pine,0,1.324,.664,.161,.055,true)
    bow(red,0,1.429,.758,.271)
    for(const x of [-.422,.422]){
      box(cocoa,x,.758,-.638,.467,.49,.083)
      box(fire,x,.758,-.681,.39,.412,.046)
      box(ivory,x,.758,-.711,.038,.429,.032)
      box(ivory,x,.758,-.711,.419,.038,.032)
      box(cream,x,.493,-.68,.503,.071,.117)
    }
    range(6,i=>ball([berry,jade,cake][i%3],0,2,-.67+.265*i,.108))
  })

  gift(3,'胡桃夹子卫兵','愿你一直拥有守护所爱之人的勇气。',()=>{
    base(pine,.69)
    for(const side of [-1,1]){
      const x=side*.197
      cyl(blue,x,.83,0,.146,.781,.182)
      cyl(ink,x,.459,0,.138,.589,.161)
      hoop(gold,x,.73,0,.168,.032)
      ball(ink,x,.219,.081,.175,.123,.26)
      ball(gold,x,.166,.301,.121,.039,.062)
      cyl(red,side*.499,1.614,0,.118,.801,.165)
      ball(gold,side*.499,1.999,0,.197,.112,.206)
      cyl(gold,side*.499,1.943,0,.202,.07)
      cyl(ink,side*.499,1.303,0,.152,.166)
      hoop(light,side*.499,1.377,0,.151)
      ball(ivory,side*.499,1.17,0,.139,.153,.139)
      ball(cream,side*.376,2.359,0,.144,.369,.245)
    }
    cyl(red,0,1.591,0,.378,.941,.401)
    cyl(ink,0,1.318,0,.395,.154)
    box(light,0,1.318,.387,.196,.145,.046,.023)
    box(ink,0,1.318,.419,.115,.074,.019,.009)
    range(3,i=>{
      const y=1.53+i*.157
      tube(light,[[-.234,y,.31],[0,y-.057,.408],[.234,y,.31]],.021)
      for(const s of [-1,1])ball(gold,s*.231,y,.335,.051)
    })
    cyl(ivory,0,2.381,0,.388,.676,.431)
    hoop(gold,0,2.053,0,.391,.059)
    box(cream,0,2.078,.385,.243,.34,.096)
    box(red,0,2.136,.429,.242,.094,.044)
    range(6,i=>box(cream,-.101+.04*i,2.157,.457,.034,.055,.022,.006))
    for(const s of [-1,1]){
      ball(ink,s*.158,2.487,.394,.05,.063,.036)
      ball(cream,s*.145,2.508,.426,.013)
      box(ink,s*.15,2.588,.389,.191,.038,.052,.019,s*.157)
      ball(pink,s*.254,2.346,.326,.077,.068,.046)
      tube(ink,[[0,2.297,.437],[s*.158,2.261,.43],[s*.292,2.269,.373],[s*.311,2.34,.34]],.044)
    }
    ball(cake,0,2.373,.429,.067,.125,.092)
    cyl(navy,0,3.021,0,.443,.68,.49)
    cyl(red,0,2.78,0,.46,.139)
    for(const y of [2.706,2.85,3.37])hoop(gold,0,y,0,y>3?.483:.45,.033)
    star(gold,0,3.093,.474,.187)
    ball(berry,0,3.093,.539,.066)
    ball(gold,0,3.44,0,.112)
    for(const s of [-1,0,1])ball(s?berry:cream,s*.126,3.646,0,.087,.221,.061,-s*.38)
  })

  gift(4,'星光旋转乐园','愿童年的快乐，转个弯又回到你身边。',()=>{
    base(plum,.96)
    cyl(lilac,0,.177,0,.896,.134)
    hoop(gold,0,.235,0,.884,.039)
    cyl(gold,0,.914,0,.09,1.39)
    ball(pink,0,.88,0,.219,.588,.219)
    for(const y of [.412,1.339])hoop(gold,0,y,0,.157,.035)
    around(7,.674,.876,i=>{
      cyl(light,0,0,0,.021,1.284)
      at(0,.071*cs(i*3),0,()=>{
        star(gold,0,0,0,.232,5,.061)
        star(i%2?sky:pink,0,0,.043,.184,5,.061)
        ball(cream,0,0,.081,.063)
        drop(i%2?pink:sky,0,-.309,0,.051)
        hoop(gold,0,.264,0,.061,.015,true)
      })
    })
    cyl(plum,0,1.541,0,1.014,.197)
    for(const y of [1.469,1.644])hoop(light,0,y,0,1.021,.036)
    around(14,.981,1.49,i=>{
      ball(i%2?pink:lilac,0,0,0,.228,.162,.058)
      ball(cream,0,-.072,.05,.046)
      const g=new T.CylinderGeometry(.046,1.068,.618,6,1,true,-P/14,tau/14)
      mesh(i%2?pink:ivory,g,0,.471,-.981)
      tube(gold,[[-.236,.16,.057],[-.114,.47,-.426],[-.01,.78,-.935]],.012)
    })
    ball(gold,0,2.261,0,.12)
    star(light,0,2.481,0,.198)
  })

  gift(5,'极光冰堡','愿藏在心里的小小王国，永远有光。',()=>{
    base(blue,1.115)
    ball(ice,0,.171,0,1.093,.194,1.093)
    function tower(x,z,h,r,c){
      cyl(ice,x,.13+h/2,z,r,h)
      for(const y of [.31,h-.125,h+.117])hoop(light,x,y,z,r,.023)
      cyl(c,x,h+.15+r*.995,z,r*1.29,r*2.05,.017,10)
      ball(gold,x,h+.172+r*2, z,.049)
      at(x,h-.24,z,()=>around(6,r,0,()=>{
        box(blue,0,0,0,.108,.209,.036,.017)
        ball(fire,0,.042,.021,.036,.091,.021)
      }))
      aroundBattlements(x,h+.18,z,r)
    }
    function aroundBattlements(x,y,z,r){
      at(x,y,z,()=>around(10,r*1.11,0,()=>ball(cream,0,0,0,.091,.057,.066)))
    }
    tower(0,-.246,1.859,.421,blue)
    tower(-.548,-.24,1.254,.274,lilac)
    tower(.555,-.245,1.413,.294,sky)
    box(ice,0,.719,.18,1.109,1.016,.718)
    box(lilac,0,1.229,.18,1.174,.132,.755)
    for(const s of [-1,1])tower(s*.613,.441,1.039,.243,blue)
    box(navy,0,.516,.561,.393,.535,.081)
    ball(navy,0,.789,.561,.198,.196,.049)
    tube(gold,[[-.221,.26,.611],[-.221,.768,.611],[0,1.012,.611],[.221,.768,.611],[.221,.26,.611]],.033)
    star(gold,0,.646,.62,.129)
    range(3,i=>box(cream,0,.282-.048*i,.651+.135*i,.557+i*.074,.088,.199))
    cyl(gold,0,2.983,-.246,.013,.328)
    relief(red,0,3.075,-.246,[[0,.063],[.337,0],[0,-.08]],.011)
  })

  gift(6,'满载心愿的圣诞袜','愿你醒来，昨天许下的心愿就有了回音。',()=>{
    at(0,0,0,()=>{
      relief(red,0,0,0,[[-.468,1],[.468,1],[.477,-.295],[.427,-.611],[.284,-.794],[-.845,-.947],[-1.097,-.828],[-1.223,-.585],[-1.095,-.341],[-.468,-.208]],.394,.116)
      relief(cream,0,0,0,[[-1.108,-.303],[-.903,-.356],[-.762,-.553],[-.719,-.871],[-.842,-.986],[-1.14,-.866],[-1.264,-.581]],.454,.098)
      relief(cream,0,0,0,[[.516,-.329],[.47,-.63],[.309,-.831],[.033,-.848],[.104,-.553],[.29,-.392]],.463,.093)
      for(const s of [-1,1])range(6,i=>{
        ball(red,-.96+.262*sn(i*.318),-.326-i*.116,s*.328,.025)
        ball(red,.042+i*.077,-.821+.518*sn(i*.28),s*.328,.024)
      })
      range(9,i=>box(cream,-.578+i*.145,1,0,.209,.427,.792,.101))
      hoop(gold,.467,1.368,-.075,.221,.047,true)
      for(const s of [-1,1]){
        star(ivory,-.012,.163,s*.317,.331)
        ball(gold,0,.163,s*.368,.108)
        range(6,i=>drop(light,-.456+i*.183,.585,s*.316,.051))
      }
      at(-.272,1.16,0,()=>{
        const arc=t=>t<1?[0,t*.591,0]:[-.21+.21*cs((t-1)*P),.591+.21*sn((t-1)*P),0]
        tube(cream,range(24,i=>arc(2*i/23)),.08)
        range(12,i=>tube(berry,[arc(i/6),arc(i/6+.041),arc(i/6+.081)],.083))
      },0,1,.227)
      at(.108,1.438,0,()=>{
        box(jade,0,0,0,.481,.49,.442)
        box(light,0,0,0,.098,.514,.467)
        box(light,0,.04,0,.489,.092,.46)
        bow(red,0,.275,0,.454)
      },-.105,1,-.192)
    },0,1,-.24)
  })

  gift(7,'冬夜提灯','愿你走过的每一段夜路，都有人为你留灯。',()=>{
    base(pine,.737)
    cyl(red,0,.193,0,.669,.166,.587,8)
    cyl(glass,0,.914,0,.55,1.421,.61,8)
    around(8,.583,.916,()=>{
      cyl(brass,0,0,0,.029,1.367)
      ball(gold,0,.487,0,.055)
      tube(gold,[[0,.364,0],[.051,.574,-.03],[.219,.652,-.077]],.026)
    },P/8)
    cyl(ivory,0,.589,0,.273,.674)
    around(12,.249,.885,i=>ball(cream,0,-.049,0,.065,.104+.047*(i%3),.047))
    flame(0,.985,0,1.263)
    cyl(pine,0,1.738,0,.788,.369,.352,8)
    for(const [r,y] of [[.718,1.558],[.36,1.923],[.284,2.049]])hoop(light,0,y,0,r)
    cyl(red,0,1.988,0,.326,.145,.294)
    ball(gold,0,2.091,0,.156,.083,.156)
    hoop(gold,0,2.369,0,.279,.043,true)
    bow(red,0,1.764,.609,.763)
  })

  gift(8,'松香花环','愿团聚的时刻，比挂在门上的花环更圆满。',()=>{
    hoop(pine,0,0,0,.845,.192,true)
    range(27,(i,a)=>at(...xy(.855,a),()=>{
      for(let side of [-1,0,1]){
        ball([pine,0x15784a,jade][(i+side+1)%3],side*.157,0,.12,.097,.285,.084,side*.597-1.56)
        ball([jade,pine,0x15784a][(i+side+1)%3],side*.137,0,-.145,.118,.247,.093,side*.617-1.59)
      }
      if(i%3===0){
        ball(gold,-.069,.02,.217,.115)
        ball(red,.053,.097,.259,.089)
        ball(berry,.109,-.051,.253,.094)
      } else ball(ivory,.019,0,.225,.038)
    },0,1,-a))
    bow(red,0,.884,.331,.963)
    tube(light,[[0,.779,.126],[0,.539,.126],[0,.243,.126]],.017)
    star(gold,0,.038,.116,.343)
    gem(red,0,.038,.195,.112)
  })

  gift(9,'深蓝星夜彩球','把一整片星空，挂在你的窗前。',()=>{
    ball(navy,0,0,0,1)
    for(let sign of [-1,1]){
      for(const h of [.344,.399,.759])hoop(gold,0,h*sign,0,Math.sqrt(1-h*h),h===.344?.03:.013)
      tube(light,range(80,(i,a)=>{const h=sign*(.505+.163*sn(8*a));return ring(Math.sqrt(1-h*h),a,h)}),.019,true)
      around(8,.794,.611*sign,()=>ball(light,0,0,0,.046),P/5)
    }
    around(10,1,0,i=>{
      star(i%2?ice:light,0,0,0,.224,i%2?6:5)
      gem(i%2?sky:red,0,0,.062,.062)
    })
    cyl(gold,0,1.03,0,.261,.209,.214)
    around(18,.226,1.027,()=>ball(light,0,0,0,.026,.095,.03))
    hoop(gold,0,1.309,0,.201,.037,true)
    bow(red,0,1.025,.256,.852)
  })


  gift(10,'烟囱上的圣诞帽','愿你相信的美好，都在今夜悄悄抵达。',()=>{
    range(4,i=>{
      const y=.15+i*.272
      box(cocoa,0,y,0,1.195,.276,1.164)
      range(4,(j,a)=>at(0,y,0,()=>{
        if(i%2)for(const s of [-1,1])box(j%2?0x9e422b:0xbe5435,.31*s,0,.553,.596,.246,.156)
        else for(const s of [-1,0,1])box(s===1?0x9e422b:0xc15139,s*.477,0,.553,s?.278:.628,.246,.156)
      },a))
    })
    box(0x8c392c,0,1.134,0,1.533,.225,1.533)
    box(cream,0,1.272,0,1.58,.168,1.58,.08)
    around(4,0,1.236,()=>range(6,i=>ball(cream,-.63+i*.25,0,.742,.138,.159+.087*cs(i*7),.103)))
    cyl(red,0,1.764,0,.662,.854,.298)
    ball(red,.108,2.11,0,.338,.312,.339)
    tube(red,[[.099,2.19,0],[.286,2.21,0],[.569,2.082,0],[.69,1.933,0]],.186)
    ball(cream,.728,1.823,0,.238)
    around(17,.579,1.489,()=>ball(cream,0,0,0,.178,.214,.151))
    for(const side of [-1,1])leaf(pine,0,1.419,.715,.326,side*.85,.3)
    for(const x of [-.084,0,.084])ball(berry,x,1.457+.054*cs(x*34),.799,.067)
    bow(pine,0,.618,.666,.762)
  })

  gift(11,'盛宴三枝烛台','愿家人围坐的每个晚上，都像节日一样明亮。',()=>{
    lathe(gold,0,0,0,[[0,0],[.441,0],[.487,.044],[.468,.126],[.298,.153],[.174,.262],[.114,.403],[.098,.687],[.146,.774],[.106,.861],[.056,1.458],[.12,1.553],[0,1.553]])
    hoop(light,0,.106,0,.472)
    hoop(brass,0,.151,0,.333)
    ball(red,0,.582,0,.182,.266,.182)
    for(const s of [-1,1]){
      tube(gold,[[0,.79,0],[s*.253,.83,0],[s*.511,.568,0],[s*.81,.616,0],[s*.894,.91,0],[s*.731,1.195,0]],.054)
      tube(light,[[0,.928,0],[s*.353,1.202,0],[s*.701,1.136,0],[s*.729,.897,0],[s*.537,.901,0],[s*.582,1.018,0]],.028)
      drop(s>0?jade:red,s*.716,.304,0,.103)
      hoop(light,s*.716,.497,0,.062,.014,true)
    }
    for(const s of [-1,0,1])at(.731*s,s?1.191:1.538,0,()=>{
      lathe(gold,0,0,0,[[0,0],[.113,0],[.195,.087],[.23,.146],[0,.146]])
      hoop(light,0,.136,0,.235)
      cyl(ivory,0,.518,0,.123,.788)
      hoop(gold,0,.225,0,.127)
      around(7,.113,.857,i=>ball(cream,0,-.037,0,.053,.094+.028*(i%3),.03))
      flame(0,.953,0,.897)
    })
  })

  gift(12,'羽毛笔与魔法书','愿你在下一页，写下自己喜欢的故事。',()=>{
    range(3,i=>{
      const c=[red,jade,navy][i]
      at(0,.153+.301*i,0,()=>{
        box(ivory,0,0,0,1.816,.22,1.132)
        for(const y of [-.131,.131])box(c,0,y,0,1.936,.056,1.231,.024)
        box(c,0,0,.55,1.943,.297,.243,.087)
        for(const x of [-.84,-.736,.736,.84])box(gold,x,0,.559,.045,.308,.249,.02)
        box(brass,0,0,.677,.927,.202,.023,.011)
        box(c,0,0,.691,.883,.161,.02,.01)
        for(const x of [-.223,0,.223])star(light,x,0,.71,x?.054:.078,4)
        for(const x of [-.909,.909])range(4,j=>box(cake,x,-.075+j*.051,0,.007,.009,1.067,0))
      },[-.11,.166,-.021][i])
    })
    at(-.17,.921,.062,()=>{
      ball(jade,0,.207,0,.342,.253,.337)
      cyl(brass,0,.429,0,.187,.114,.172)
      hoop(gold,0,.491,0,.176,.031)
      cyl(ink,0,.489,0,.161,.016)
      gem(lilac,0,.244,.337,.115)
      at(0,.431,0,()=>{
        tube(gold,[[0,0,0],[0,.553,0],[.097,1.126,0],[.269,1.69,0]],.023)
        range(12,i=>{
          const y=.487+.087*i, x=.24*(i/11)**1.93, s=.198*(1-.61*(i/11)**2)
          for(const side of [-1,1])ball(i%3?ice:sky,x+side*s*.592,y+.11,-.028,s*.438,s*1.284,.036,-.27-side*.621)
        })
      },0,1,-.461)
    })
  })

  function plate(c,r=1){
    lathe(c,0,0,0,[[0,0],[.399,0],[.49,.022],[.844,.086],[.99,.165],[.946,.176],[.826,.131],[.581,.087],[0,.087]].map(([x,y])=>[x*r,y]))
    hoop(gold,0,.164,0,r*.971,.024)
    hoop(gold,0,.099,0,r*.652,.013)
  }
  function whipped(x,y,z,s=1){
    at(x,y,z,()=>{
      cyl(cream,0,.151,0,.188,.298,.022)
      tube(cream,range(27,(i,a)=>ring(.179-i*.00677,a*2.49,.061+i*.0095)),.077)
      ball(cream,.018,.307,0,.062,.093,.059,-.317)
    },0,s)
  }

  gift(13,'壁炉边的热可可','双手捧杯，愿一整天的疲惫都慢慢融化。',()=>{
    plate(ivory,1.096)
    lathe(red,0,.093,0,[[0,0],[.453,0],[.49,.044],[.529,.139],[.596,.537],[.631,1.012],[.555,1.012],[.551,.898],[0,.899]])
    hoop(cream,0,1.101,0,.594,.047)
    hoop(gold,0,.145,0,.492)
    hoop(gold,0,.99,0,.632,.019)
    cyl(cocoa,0,1.056,0,.551,.039)
    tube(red,[[.581,.942,0],[.854,.989,0],[1.047,.771,0],[.977,.492,0],[.537,.328,0]],.093)
    around(8,.589,.622,i=>{
      star(i%2?ivory:light,0,0,0,.157,6)
      ball(i%2?berry:jade,0,0,.043,.057)
      drop(light,.218,.204,-.018,.042);drop(light,.209,-.225,-.07,.042)
    })
    around(7,.347,1.1,i=>box(i%2?ivory:blush,0,.051*sn(i*7),0,.223,.199,.201,.064,.218*cs(i*5)))
    whipped(-.022,1.08,0,1.387)
    at(-.275,1.028,-.203,()=>{
      cyl(biscuit,0,.372,0,.076,.743)
      tube(cocoa,range(36,(i,a)=>ring(.076,a*5,.026+i*.02)),.017)
      cyl(cocoa,0,.746,0,.046,.012)
    },0,1,.459)
  })

  gift(14,'红莓庆典蛋糕','值得庆祝的事，愿你每一天都能发现。',()=>{
    plate(pink,1.158)
    for(let i=0;i<2;i++){
      const r=i?.516:.898
      at(0,.121+.533*i,0,()=>{
        cyl(cake,0,.253,0,r,.496)
        cyl(cream,0,.219,0,r+.016,.136)
        cyl(berry,0,.304,0,r+.018,.043)
        cyl(blush,0,.479,0,r+.016,.135)
        around(i?13:21,r-.049,.451,j=>ball(blush,0,0,0,.147,.104+.083*(j%2),.085))
        around(i?15:27,r,.034,j=>ball(j%2?blush:cream,0,0,0,.112,.079,.083))
        around(i?7:12,r-.149,.542,j=>{
          if(j%2)whipped(0,0,0,.727)
          else fruit(0,.145,0,.781)
        })
      })
    }
    cyl(gold,0,1.422,0,.014,.614)
    star(light,0,1.752,0,.187)
    star(berry,0,1.752,.044,.132)
  })

  gift(15,'马卡龙甜心塔','愿生活像这一盒糖色点心，口口都有惊喜。',()=>{
    plate(lilac,.991)
    ;[pink,mint,cake,lilac].forEach((c,i)=>{
      at(.091*sn(i*4),.341+i*.386,.045*cs(i*2),()=>{
        cyl(cream,0,0,0,.488,.117)
        hoop(ivory,0,0,0,.475,.061)
        for(let side of [-1,1]){
          ball(c,0,side*.115,0,.603,.122,.603)
          hoop(c,0,side*.075,0,.525,.055)
          around(29,.562,side*.079,j=>ball(c,0,0,0,.063,.044,.038+.015*cs(j*8)))
        }
      },0,1,.076*sn(i*3.87))
    })
    bow(red,.027,1.835,.139,.84)
    at(-.103,1.731,0,()=>{leaf(pine,0,0,0,.374,.99);leaf(jade,0,0,0,.399,-.92)})
    tube(red,[[0,.13,.32],[0,.282,.649],[.045,.751,.606],[-.026,1.07,.586],[-.026,1.51,.636],[.011,1.718,.539],[.027,1.835,.139],[0,1.702,-.474],[0,1.365,-.621],[0,.382,-.576],[0,.144,-.371]],.055)
  })

  gift(16,'蓝莓奶油小蛋糕','愿你忙里偷闲，给自己留一份甜。',()=>{
    cyl(lilac,0,.286,0,.481,.593,.651)
    around(29,.552,.297,()=>{
      const b=ball(plum,0,0,0,.045,.316,.034);b.rotation.x=.276
    })
    hoop(gold,0,.057,0,.491,.019)
    hoop(gold,0,.567,0,.631)
    ball(biscuit,0,.608,0,.684,.234,.684)
    tube(cream,range(83,(i,a)=>ring(.553-i*.00645,a*3.665+P,.746+i*.0097)),.15)
    ball(cream,0,.746,-.553,.15)
    bow(pink,0,.384,.612,.589)
    around(7,.47,1.037,i=>{
      ball(blue,0,.066*sn(i*3),0,.098)
      star(navy,0,.072*sn(i*3),.097,.039)
    })
    ball(blue,.005,1.649,0,.183)
    star(navy,.033,1.712,.168,.052)
    for(const s of [-1,1])leaf(jade,.02,1.49,0,.429,s*.913)
    range(38,(i,a)=>{
      const t=i/37
      ball([pink,gold,blue,mint][i%4],...ring(.651-.502*t,a*3.52+P,.801+.738*t),.024,.056,.019,sn(i*2))
    })
  })

  gift(17,'三球冰淇淋','愿你随时都能尝到夏天的味道。',()=>{
    cyl(biscuit,0,.603,0,.071,1.211,.445)
    for(const side of [-1,1])range(11,(i,a)=>{
      tube(cake,range(31,j=>ring(.069+j*.0125,a+side*j*.085,j*.04)),.014)
    })
    hoop(cake,0,1.213,0,.435,.049)
    for(const [x,y,c] of [[-.269,1.44,mint],[.303,1.456,pink],[0,1.95,ivory]]){
      at(x,y,0,()=>{
        ball(c,0,0,0,.384,.362,.386)
        around(11,.293,-.144,i=>ball(c,0,.041*sn(i*9),0,.114,.105,.129))
        range(14,(i,a)=>ball([berry,sky,cocoa,honey][i%4],...ring(.377*cs(i*.07),a*5,.351*sn(i*.07)),.019,.051,.02,cs(i*4)))
      })
    }
    ball(berry,0,2.329,0,.149)
    tube(pine,[[0,2.441,0],[.044,2.589,0],[.163,2.717,0]],.018)
    at(.406,1.765,-.082,()=>{
      box(cake,0,0,0,.303,.713,.128,.03)
      range(5,i=>box(cocoa,0,-.27+i*.134,.069,.278,.026,.015,.007))
    },0,1,-.526)
  })

  gift(18,'心形巧克力礼盒','这一颗留给你，下一颗留给想念的人。',()=>{
    const heart=range(54,(i,t)=>[.06*16*sn(t)**3,.06*(13*cs(t)-5*cs(2*t)-2*cs(3*t)-cs(4*t))])
    at(0,0,0,()=>{
      relief(red,0,0,0,heart,.266,.049)
      relief(gold,0,0,.142,heart,.049,.013)
      relief(dark,0,0,.17,heart.map(([x,y])=>[x*.942,y*.942]),.074,.006)
      const rows=[[.392,[-.548,-.228,.228,.548]],[.094,[-.622,-.312,0,.312,.622]],[-.194,[-.462,-.15,.15,.462]],[-.475,[-.164,.164]],[-.73,[0]]]
      rows.forEach(([y,xs],j)=>xs.forEach((x,k)=>at(x,y,.241,()=>{
        const c=[biscuit,cocoa,blush,ivory][(j+k)%4]
        hoop(brass,0,0,0,.145,.013,true)
        if((k+j)%2){
          ball(c,0,0,.041,.127,.127,.103)
          ball(berry,0,0,.142,.043)
        } else {
          box(c,0,0,.069,.224,.217,.162,.052)
          for(let t of [-1,0,1])box(c===ivory?cocoa:ivory,.056*t,0,.153,.018,.157,.014,.007,-.357)
        }
      })))
      bow(light,0,.652,.227,.461)
    },0,1,0,-.453)
  })

  gift(19,'蔷薇瓷茶壶','愿茶香留得久一点，好朋友聊得晚一点。',()=>{
    lathe(ivory,0,0,0,[[0,0],[.42,0],[.46,.039],[.43,.139],[.634,.247],[.758,.445],[.744,.673],[.631,.85],[.41,.989],[.422,1.051],[0,1.051]])
    hoop(gold,0,.053,0,.452)
    hoop(gold,0,.169,0,.487)
    ball(mint,0,1.079,0,.483,.142,.483)
    hoop(gold,0,1.059,0,.49,.031)
    ball(gold,0,1.269,0,.112,.092,.112)
    tube(mint,[[.561,.718,0],[.942,1.012,0],[1.23,.833,0],[1.085,.489,0],[.648,.268,0]],.081)
    tube(gold,[[.568,.718,.075],[.942,1.012,.075],[1.23,.833,.075],[1.085,.489,.075],[.648,.268,.075]],.019)
    tube(ivory,[[-.533,.339,0],[-.901,.515,0],[-1.13,.906,0],[-1.294,1.004,0]],.143)
    ball(ivory,-.701,.438,0,.278,.195,.254,.499)
    at(-1.301,1.009,0,()=>{
      hoop(gold,0,0,0,.141,.026)
      cyl(cocoa,0,.016,0,.119,.01)
    },0,1,.808)
    around(7,.748,.552,i=>{
      for(const s of [-1,1])leaf(jade,0,0,-.032,.292,s*1.101)
      rose(i%2?berry:pink,0,0,.013,.181,P/2)
    })
  })


  gift(20,'彩虹果冻圣代','愿雨过之后，你总能先看见彩虹。',()=>{
    lathe(glass,0,0,0,[[0,0],[.432,0],[.469,.042],[.112,.113],[.068,.217],[.068,.466],[.143,.559],[.401,.708],[.496,.964],[.652,1.737],[0,1.737]])
    for(const [y,r] of [[.022,.452],[.19,.077],[.427,.075],[.54,.148],[.731,.417],[1.736,.653]])hoop(gold,0,y,0,r,.019)
    ball(pink,0,.321,0,.083,.121,.083)
    cyl(gold,0,.305,0,.026,.584)
    ball(ivory,0,.799,0,.36,.212,.36)
    const radii=[.364,.436,.481,.505,.539,.565,.606]
    ;[plum,blue,mint,cake,honey,berry].forEach((c,i)=>{
      cyl(c,0,.826+.16*i,0,radii[i],.162,radii[i+1])
      around(13,radii[i]+.006,.835+.16*i,j=>ball(ivory,0,0,0,j%2?.03:.017))
    })
    around(9,.472,1.731,i=>{
      if(i%3===0)fruit(0,.142,0,.861)
      else whipped(0,0,0,.697)
    })
    whipped(0,1.74,0,1.291)
    ball(berry,0,2.188,0,.109)
    tube(pine,[[0,2.24,0],[.068,2.401,0],[.175,2.464,0]],.014)
    at(-.325,1.755,-.308,()=>{
      cyl(ivory,0,.334,0,.053,.698)
      tube(berry,range(48,(i,a)=>ring(.05,a*6,i*.0142)),.019)
    },0,1,.331)
  })

  gift(21,'雪糖甜甜圈','愿烦心事都从中间的小圆洞溜走。',()=>{
    plate(mint,1.054)
    function donut(c){
      hoop(biscuit,0,0,0,.466,.259)
      hoop(c,0,.073,0,.466,.247)
      around(21,.682,.084,i=>ball(c,0,0,0,.108,.071+.071*sn(i*8)**2,.056))
      range(61,(i,a)=>{
        const phi=1.062*sn(i*2.399)
        ball([ivory,cake,berry,sky,mint][i%5],...ring(.466+.247*sn(phi),a*27,.071+.25*cs(phi)),.024,.019,.069).rotation.y=i
      })
    }
    at(-.155,.379,.053,()=>donut(cocoa))
    at(.252,.947,.02,()=>donut(pink),-.277,1,-.212,.636)
  })

  gift(22,'焦糖布丁','给忙碌按个暂停，让这份甜慢慢化开。',()=>{
    plate(ice,1.114)
    cyl(0xa84415,0,.116,0,.799,.041)
    cyl(0xffdf8e,0,.494,0,.642,.756,.46)
    around(16,.523,.491,()=>{
      const b=ball(0xffdc8d,0,0,0,.137,.407,.115); b.rotation.x=-.231
    })
    ball(0xbb501e,0,.86,0,.549,.112,.546)
    around(16,.444,.85,i=>ball(0xbb501e,0,0,0,.116,.059+.106*(.5+.5*sn(i*7)),.12))
    whipped(.023,.941,.019,1.063)
    ball(red,-.031,1.298,0,.145)
    tube(pine,[[-.03,1.434,0],[.063,1.593,0],[.154,1.633,0]],.014)
    leaf(jade,.069,1.551,0,.242,-1.286)
    for(const s of [-1,1]){
      ball(blue,s*.702,.21,.402,.124)
      ball(berry,s*.584,.208,.54,.083)
    }
    at(.742,.238,-.149,()=>{
      ball(gold,0,.096,0,.186,.268,.064)
      ball(brass,0,.103,.041,.139,.221,.027)
      box(gold,0,.77,0,.084,.981,.043,.02)
      ball(light,0,1.239,0,.095,.172,.034)
      gem(mint,0,1.255,.026,.052)
    },.327,1,-.358)
  })

  gift(23,'薄荷糖花束','把小小的好心情，分给每个与你相遇的人。',()=>{
    cyl(jade,0,.366,0,.206,.738,.481,10)
    hoop(gold,0,.017,0,.196,.02)
    hoop(light,0,.737,0,.463,.031)
    hoop(red,0,.452,0,.368,.069)
    bow(red,0,.462,.419,.73)
    around(10,.422,.754,i=>ball(i%2?mint:jade,0,0,0,.131,.076,.084))
    for(const [c,angle,h,depth] of [[pink,.61,1.359,-.179],[mint,-.628,1.382,-.108],[red,0,1.689,-.125],[sky,.278,1.039,.209],[lilac,-.296,1.067,.218]]){
      at(0,.403,depth,()=>{
        cyl(ivory,0,h/2,0,.03,h)
        ball(cream,0,h,0,.379,.379,.094)
        for(const side of [-1,1]){
          tube(c,range(78,(i,a)=>xy(.035+.00435*i,a*2.825,h,.053*side)),.044)
        }
        hoop(c,0,h,0,.373,.03,true)
        bow(c,0,h-.41,.055,.236)
      },0,1,angle)
    }
  })

  gift(24,'圣诞树桩卷','愿每一圈年轮里，都有值得记住的甜。',()=>{
    at(0,0,0,()=>{
      box(ivory,0,.021,0,2.281,.134,1.368,.066)
      box(gold,0,-.042,0,2.245,.055,1.351,.027)
      at(0,.636,0,()=>{
        cyl(cocoa,0,0,0,.543,1.947)
        around(22,.526,0,i=>{
          tube(i%3?cocoa:dark,range(10,j=>[.02*sn(i*2+j),-.93+j*.206,.021*cs(i+2*j)]),.052)
        })
        for(const s of [-1,1]){
          cyl(biscuit,0,s*.971,0,.487,.042)
          tube(ivory,range(88,(i,a)=>ring(.025+i*.00487,a*3.121,s*.992)),.035)
        }
      },0,1,P/2)
      for(const x of [-.633,0,.633]){
        whipped(x,1.159,0,1.021)
        ball(berry,x,1.491,0,.096)
      }
      for(const s of [-1,1])leaf(jade,0,1.188,.184,.497,s*1.173,.316)
      for(const x of [-.107,0,.107])ball(red,x,1.281+.063*cs(x*31),.279,.077)
      range(43,i=>ball(cream,-.917+1.853*(i/43),.636+.568*cs(.587*sn(i*5)),.568*sn(.587*sn(i*5)),.036))
    },-.349)
  })

  gift(25,'蓝宝石王冠','愿你有底气，做自己世界的主人。',()=>{
    const band=mesh(gold,new T.CylinderGeometry(.867,.846,.238,64,1,true),0,.126,0)
    band.material=band.material.clone()
    band.material.side=T.DoubleSide
    hoop(light,0,.023,0,.851,.053)
    hoop(light,0,.237,0,.873,.041)
    around(10,.867,.248,i=>{
      relief(gold,0,0,0,[[-.275,0],[-.273,.149],[-.184,.184],[0,.528],[.184,.184],[.273,.149],[.275,0]],.05,.012)
      ball(light,0,.541,0,.079)
      gem(i%2?jade:blue,0,.228,.045,.131)
      ball(ivory,-.191,.068,.066,.042)
      ball(ivory,.191,.068,.066,.042)
      drop(i%2?red:blue,0,-.118,.036,.056)
      if(i%2===0){
        const path=[[0,.332,-.068],[0,.655,-.108],[0,.896,-.338],[0,.964,-.866]]
        tube(gold,path,.047)
        const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
        range(8,i=>{ const p=curve.getPoint(.258+.084*i);ball(cream,0,p.y+.035,p.z+.035,.035) })
      }
    })
    ball(blue,0,1.035,0,.181)
    hoop(gold,0,1.035,0,.179,.021)
    star(light,0,1.33,0,.147)
  })

  gift(26,'晨星钻戒','愿你珍视的人，也珍视每一个真实的你。',()=>{
    box(red,0,.156,0,1.561,.458,1.393,.145)
    box(gold,0,.347,0,1.554,.086,1.386,.04)
    box(0x6a0d2b,0,.415,0,1.47,.124,1.298,.061)
    for(const s of [-1,1])box(0x8a1530,0,.487,s*.291,1.392,.169,.566,.083)
    at(0,.351,-.626,()=>{
      box(red,0,.645,0,1.565,1.416,.289,.137)
      box(light,0,.645,.124,1.505,1.341,.091,.044)
      box(0x670f25,0,.645,.161,1.453,1.283,.142,.071)
      box(0x781632,0,.645,.222,1.335,1.169,.104,.051)
      star(gold,0,1.011,.29,.143,4)
      for(const s of [-1,1])star(light,s*.221,1.022,.29,.068,4)
    },0,1,0,-.337)
    box(gold,0,.299,.717,.257,.127,.051,.025)
    gem(berry,0,.301,.742,.05)
    hoop(gold,0,.728,.104,.382,.055,true)
    for(const s of [-1,1])range(5,i=>{
      const a=s*(.481+.213*i)
      ball(ice,...xy(.393,a,.728,.15),.039)
    })
    at(0,1.131,.104,()=>{
      const facet=(r,h,t,y,c)=>{
        const m=cyl(c,0,y,0,r,h,t,10)
        m.material=m.material.clone()
        m.material.flatShading=true;m.material.roughness=.14;m.material.metalness=.28
      }
      facet(.026,.19,.224,.067,sky)
      facet(.224,.085,.128,.204,0x96d9fa)
      const facets=[ice,sky].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.11,metalness:.49}))
      range(10,(i,a)=>{
        const q=ring(.225,a,.161),r=ring(.225,a+tau/10,.161),t=ring(.131,a+P/10,.244)
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute([...q,...r,...t],3))
        g.computeVertexNormals()
        parent.add(new T.Mesh(g,facets[i%2]))
      })
      around(5,.143,.065,()=>ball(gold,0,0,0,.023,.135,.023).rotation.x=.614)
      hoop(light,0,.011,0,.122,.022)
    },0,1,0,.31)
  })

  gift(27,'秘境之钥','愿你轻轻一转，就推开一扇向往已久的门。',()=>{
    at(0,0,0,()=>{
      cyl(gold,0,-.428,0,.091,1.487)
      for(const y of [-1.191,-1.093,-.613,.068,.222])hoop(light,0,y,0,.107,.035)
      ball(gold,0,-1.21,0,.114)
      relief(brass,0,-.71,0,[[0,0],[.478,0],[.478,-.141],[.379,-.141],[.379,-.234],[.478,-.234],[.478,-.342],[.22,-.342],[.22,-.176],[.157,-.176],[.157,-.342],[0,-.342]],.122,.023)
      range(4,(i,a)=>at(...xy(.289,a,.699),()=>{
        hoop(gold,0,0,0,.246,.045,true)
        ball(cream,0,.226,0,.07)
        drop(light,0,.11,0,.043)
      },0,1,-a))
      gem(jade,0,.699,.073,.203)
      gem(jade,0,.699,-.073,.203)
      bow(red,0,.117,.119,.605)
      hoop(gold,0,1.338,0,.125,.036,true)
    },0,1,-.485)
  })

  gift(28,'玫瑰琥珀香水','愿喜欢的气息，替你留住今天的好心情。',()=>{
    ball(pink,0,.668,0,.761,.66,.45)
    ball(glass,0,.684,0,.848,.713,.515)
    cyl(gold,0,.061,0,.413,.113,.457,12)
    around(12,.409,.062,i=>ball(cream,0,0,0,.029))
    for(const s of [-1,1]){
      tube(light,range(29,(i,a)=>[.78*sn(a),.681+.683*cs(a),s*.162]),.032,true)
      hoop(gold,0,.671,.432*s,.317,.033,true)
      ball(ivory,0,.671,.46*s,.32,.32,.055)
      at(0,.705,.509*s,()=>{
        for(const t of [-1,1])leaf(jade,0,-.101,0,.194,t*1.141)
        rose(red,0,.03,0,.153,P/2)
        star(light,0,-.215,0,.051,4)
      },s<0?P:0)
    }
    cyl(gold,0,1.403,0,.226,.223,.201)
    for(const y of [1.299,1.457])hoop(light,0,y,0,.232,.024)
    cyl(pink,0,1.666,0,.123,.301,.396,10)
    cyl(blush,0,1.889,0,.396,.145,.277,10)
    hoop(light,0,1.813,0,.388,.023)
    bow(red,0,1.363,.291,.731)
  })


  gift(29,'永恒玫瑰','愿有人懂你的温柔，也珍惜你的锋芒。',()=>{
    base(navy,.779)
    cyl(brass,0,.159,0,.693,.101)
    cyl(pine,0,.206,0,.637,.065)
    lathe(glass,0,.166,0,[[.686,0],[.683,1.311],[.653,1.54],[.524,1.757],[.312,1.929],[.128,1.978],[0,1.981]])
    hoop(gold,0,.211,0,.681,.025)
    ball(gold,0,2.214,0,.092)
    tube(cream,[[-.523,.688,.44],[-.519,1.282,.444],[-.491,1.649,.438],[-.363,1.91,.391]],.016)
    tube(pine,[[0,.21,0],[.089,.69,.025],[-.092,1.129,0],[-.131,1.42,0]],.044)
    leaf(jade,.086,.743,0,.488,-.979,.227)
    leaf(pine,.037,.932,0,.54,1.241,.319)
    leaf(jade,.078,.593,0,.403,1.436,-.599)
    rose(red,-.115,1.522,0,.462,.602)
    around(11,.373,.244,i=>ball(i%2?berry:red,0,.017*sn(i*7),0,.09,.021,.155,.02).rotation.y=i)
    range(13,(i,a)=>ball(light,...ring(.578,a,.336+1.142*(i/13)),i%2?.019:.027))
  })

  gift(30,'琉光圣杯','愿杯中盛满喜悦，举杯时身边都是想见的人。',()=>{
    lathe(gold,0,0,0,[[0,0],[.472,0],[.516,.089],[.43,.144],[.219,.197],[.128,.297],[.076,.396],[.071,.791],[.117,.851],[.342,.915],[.521,1.091],[.606,1.33],[.642,1.746],[.604,1.746],[.565,1.35],[.473,1.136],[.287,1.01],[0,.954]])
    for(const [r,y] of [[.507,.061],[.459,.132],[.124,.327],[.127,.756],[.117,.816],[.491,1.058],[.609,1.368],[.639,1.68],[.649,1.752]])hoop(light,0,y,0,r,.025)
    ball(jade,0,.562,0,.179,.218,.179)
    hoop(gold,0,.562,0,.177,.027)
    around(14,.627,1.517,i=>{
      gem(i%2?red:jade,0,0,0,.092)
      ball(cream,.134,0,-.009,.032)
      drop(i%2?jade:red,0,-.304,-.069,.064)
    })
    around(12,.368,.151,i=>ball(i%2?red:jade,0,0,0,.052))
    for(const s of [-1,1]){
      tube(gold,[[s*.595,1.407,0],[s*.841,1.54,0],[s*1.012,1.324,0],[s*.783,1.019,0],[s*.357,.929,0]],.059)
      tube(light,[[s*.745,1.067,0],[s*.803,1.262,0],[s*.728,1.339,0],[s*.691,1.264,0]],.026)
      ball(red,s*.921,1.456,0,.083)
    }
  })

  gift(31,'月牙捕梦网','愿好梦穿过星光，轻轻落在你的枕边。',()=>{
    const moon=range(39,i=>xy(.938,.68-i*(P+1.36)/38))
    const end=moon.at(-1),start=moon[0],cx=.313,cy=0
    const a=Math.atan2(end[0]-cx,end[1]-cy)-tau,b=Math.atan2(start[0]-cx,start[1]-cy)
    const ra=Math.hypot(end[0]-cx,end[1]-cy),rb=Math.hypot(start[0]-cx,start[1]-cy)
    for(let i=1;i<38;i++){
      let t=i/38,u=a+(b-a)*t,r=ra+(rb-ra)*t
      moon.push([cx+r*sn(u),cy+r*cs(u)])
    }
    relief(gold,0,0,0,moon,.11,.021)
    hoop(light,0,0,0,.962,.029,true)
    range(25,i=>ball(i%2?ivory:ice,...xy(.922,-.663-i*.151,0,.059),.035))
    range(8,(i,a)=>tube(light,[xy(.942,a),[.549*sn(a+.741),.549*cs(a+.741),-.034],xy(.942,a+1.522)],.014))
    tube(light,[[.13,.921,0],[.13,.533,0],[.13,.391,0]],.016)
    star(gold,.13,.122,0,.371)
    gem(blue,.13,.122,.068,.143)
    for(let i=-2;i<=2;i++){
      const x=i*.334,y=-Math.sqrt(.94**2-x*x),h=.468-.082*Math.abs(i)
      tube(gold,[[x,y,0],[x,y-h/2,0],[x,y-h,0]],.013)
      ball(ivory,x,y-.118,0,.049)
      drop(i%2?sky:lilac,x,y-h-.099,0,.097)
    }
    hoop(gold,0,1.068,0,.117,.026,true)
  })

  gift(32,'六芒雪晶胸针','愿你在人群中，依然保有独一无二的光。',()=>{
    hoop(gold,0,0,0,.474,.026,true)
    hoop(light,0,0,0,.529,.019,true)
    range(6,(i,a)=>at(0,0,0,()=>{
      relief(ice,0,0,0,[[-.047,.109],[-.047,.821],[-.116,.907],[0,1.123],[.116,.907],[.047,.821],[.047,.109]],.089,.019)
      for(const s of [-1,1]){
        tube(light,[[0,.613,.048],[s*.146,.697,.048],[s*.249,.85,.048]],.036)
        tube(ice,[[0,.421,0],[s*.121,.46,0],[s*.199,.603,0]],.031)
        ball(cream,s*.249,.85,.048,.056)
        gem(s>0?sky:lilac,s*.199,.606,.031,.046)
      }
      gem(blue,0,.924,.049,.073)
      drop(sky,0,.627,.067,.063)
      gem(sky,0,.377,.089,.072)
      gem(ice,.251,.432,.055,.061)
    },0,1,-a))
    star(gold,0,0,.074,.379,6)
    gem(blue,0,0,.178,.229)
    range(13,(i,a)=>ball(ivory,...xy(.244,a,0,.221),.034))
    box(gold,0,0,-.111,1.163,.051,.054,.023)
    for(const s of [-1,1])box(brass,.519*s,0,-.068,.117,.126,.13)
  })

  gift(33,'向日葵盆栽','愿你每天醒来，都能找到阳光的方向。',()=>{
    cyl(0xc66237,0,.376,0,.42,.747,.578)
    cyl(0xe58046,0,.689,0,.598,.19)
    hoop(cake,0,.593,0,.588,.031)
    hoop(gold,0,.784,0,.579,.032)
    cyl(cocoa,0,.786,0,.534,.014)
    around(10,.51,.406,i=>star(i%2?ivory:light,0,0,0,.086,5))
    tube(pine,[[0,.786,0],[-.075,1.19,.053],[.093,1.687,0],[.071,1.931,0]],.053)
    leaf(jade,-.063,1.132,.042,.59,-1.332,.145)
    leaf(pine,.014,1.422,0,.641,1.236,.1)
    leaf(jade,-.041,1.117,0,.441,1.476,-.22)
    at(.061,2.003,0,()=>{
      ball(pine,0,0,-.065,.381,.381,.15)
      for(let j of [0,1])range(14,(i,a)=>{
        const rad=.49-.042*j
        ball(j?0xffcc39:honey,...xy(rad,a+j*.222,0,j*.087),.127,.287,.065,-a-j*.222)
      })
      ball(cocoa,0,0,.121,.328,.329,.163)
      range(88,i=>{
        const t=Math.sqrt((i+.5)/88)
        ball(i%4?biscuit:dark,...xy(.31*t,i*2.4,0,.121+.16*Math.sqrt(1-(.94*t)**2)),.026)
      })
    },.112,1,-.173,-.141)
  })

  gift(34,'铃兰与青瓷瓶','愿微小的幸福，也能轻轻摇响你的心。',()=>{
    lathe(mint,0,0,0,[[0,0],[.341,0],[.377,.068],[.462,.279],[.475,.542],[.406,.747],[.23,.895],[.147,1.121],[.181,1.221],[.134,1.221],[.104,1.096],[0,1.03]])
    for(const [y,r] of [[.069,.374],[.292,.466],[.677,.437],[1.203,.186]])hoop(gold,0,y,0,r,.024)
    around(9,.47,.491,()=>{
      star(cream,0,0,0,.116,6)
      ball(gold,0,0,.042,.037)
    })
    for(const side of [-1,1]){
      leaf(pine,0,1.17,-.063,1.057,side*.529,-.296)
      leaf(jade,0,1.174,.057,.845,side*.907,.235)
    }
    for(const [s,h,d] of [[-1,.93,.151],[1,1.205,-.073]]){
      const path=[[0,1.161,0],[s*.062,1.315+h*.53,d*.5],[s*.476,1.351+h,d],[s*.831,1.284+h,d]]
      tube(pine,path,.023)
      const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
      range(5,i=>{
        const p=curve.getPoint(.434+.137*i)
        at(p.x,p.y,p.z,()=>{
          tube(jade,[[0,0,0],[s*.082,-.046,.103],[s*.097,-.121,.144]],.012)
          at(s*.097,-.129,.144,()=>{
            lathe(cream,0,0,0,[[.131,-.154],[.092,-.11],[.1,-.065],[.067,-.015],[0,.004]])
            around(6,.112,-.154,()=>ball(cream,0,0,0,.059,.034,.041))
            ball(honey,0,-.154,0,.049,.068,.049)
          },0,1-i*.05,s*.136,-.294)
        })
      })
    }
    bow(light,0,1.037,.174,.582)
  })

  gift(35,'郁金香花篮','送你一篮提前到来的春天。',()=>{
    cyl(biscuit,0,.341,0,.661,.691,.919,28)
    range(8,i=>{
      const r=.668+i*.035
      tube(i%2?cake:honey,range(56,(j,a)=>ring(r+.024*cs(28*a+i*P),a,.041+i*.084)),.044,true)
    })
    around(28,.789,.346,()=>ball(0xac571f,0,0,0,.035,.372,.042).rotation.x=.35)
    hoop(cake,0,.703,0,.911,.073)
    hoop(honey,0,.067,0,.691,.047)
    cyl(pine,0,.696,0,.881,.031)
    tube(biscuit,range(25,i=>[.917*cs(P*i/24),.693+1.419*sn(P*i/24),-.099]),.073)
    tube(cake,range(25,i=>[.917*cs(P*i/24),.693+1.419*sn(P*i/24),-.026]),.019)
    function tulip(c,h,angle){
      cyl(pine,0,h*.5,0,.024,h)
      leaf(jade,0,0,0,.496,angle,.498)
      at(0,h,0,()=>{
        ball(c,0,0,0,.148,.244,.148)
        around(5,.104,0,i=>ball(c,0,.029*cs(i*2),0,.122,.249,.084).rotation.x=.151)
        ball(honey,0,.179,0,.078)
      },0,1,.172*cs(h*10),.152)
    }
    around(9,.653,.698,i=>tulip([pink,red,ivory][i%3],.389+.077*sn(i*7),i*.117))
    around(5,.355,.698,i=>tulip([berry,honey,blush][i%3],.71+.104*cs(i*9),-.549),.422)
    at(0,.701,0,()=>tulip(red,.951,.746))
    bow(red,0,.639,.981,.723)
  })

  gift(36,'林间许愿井','愿你悄悄许下的愿望，在某个清晨成真。',()=>{
    base(pine,1.041)
    cyl(jade,0,.148,0,.976,.059)
    range(4,i=>{
      around(13,.662,.257+.165*i,j=>{
        box([ivory,0xc5c4c3,0x93acb9][(i+j)%3],0,0,0,.334,.158,.206,.033)
      },i*.219)
    })
    around(13,.664,.936,()=>box(cream,0,0,0,.341,.103,.266,.027))
    cyl(blue,0,.696,0,.592,.061)
    hoop(sky,0,.735,0,.384,.018)
    for(const s of [-1,1]){
      box(cocoa,s*.711,1.36,0,.146,1.626,.154)
      tube(pine,range(33,(i,a)=>[s*.711+.109*sn(a*3),.937+.028*i,.114*cs(a*3)]),.026)
      for(let i of [0,1,2])rose(i%2?red:pink,s*.717,1.041+.292*i,.131,.105,P/2)
      box(cocoa,0,2.011,s*.319,1.932,.121,.854).rotation.x=s*.712
      range(10,i=>box(i%2?red:0x9b1834,-.893+i*.2,2.069,s*.359,.205,.086,.916,.03).rotation.x=s*.712)
    }
    box(brass,0,2.377,0,1.991,.133,.141)
    cyl(biscuit,0,1.558,0,.057,1.883).rotation.z=P/2
    range(7,i=>hoop(cake,-.124+.042*i,1.558,0,.085,.022).rotation.z=P/2)
    cyl(cake,0,1.309,.071,.018,.458)
    hoop(gold,0,1.009,.071,.15,.019,true)
    cyl(biscuit,0,.838,.071,.128,.237,.176)
    for(const [r,y] of [[.134,.743],[.176,.925]])hoop(gold,0,y,.071,r,.018)
    box(cocoa,.922,1.426,0,.069,.342,.077)
    cyl(gold,1.02,1.294,0,.037,.22).rotation.z=P/2
    around(14,.871,.204,i=>{
      leaf(pine,0,0,0,.197,-.691)
      star(i%2?pink:ivory,0,.067,.039,.065)
      ball(honey,0,.067,.052,.026)
    })
  })

  if(!active)return
  // Bake the decorative parts in material batches. Keep clear shells independently sorted.
  root.updateMatrixWorld(true)
  const out=new T.Group(), bundles=new Map()
  root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
    if(o.material.transparent){ out.add(new T.Mesh(g,o.material));return }
    if(!bundles.has(o.material))bundles.set(o.material,[])
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    bundles.get(o.material).push(g)
  })
  for(const [m,parts] of bundles)out.add(new T.Mesh(mergeGeometries(parts),m))
  return out
}
sculpt(0)

