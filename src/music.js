// A hand-scored music-box waltz with a short stereo echo.
let ac,master,clock,timer,beat=0
const music=document.getElementById('music')
const treble=[
 [76,79,84,83,79,76],[74,79,81,79,74,71],[72,76,81,84,83,79],[76,74,72,71,67,69],
 [69,72,77,81,79,77],[76,79,84,88,86,84],[83,79,76,74,79,83],[84,0,79,76,0,79],
 [81,84,88,86,84,83],[79,83,86,84,83,79],[76,81,84,83,81,76],[74,79,83,86,84,79],
 [77,81,84,89,88,86],[84,79,76,79,84,88],[86,83,79,77,74,71],[72,76,79,84,0,0]
]
const bass=[[48,55,64],[47,55,62],[45,52,60],[40,52,59],[41,48,60],[40,48,55],[43,50,59],[48,55,64],
 [41,53,60],[43,50,59],[45,52,60],[47,55,62],[41,48,57],[40,48,55],[43,53,59],[48,55,60]]
function bell(note,time,level,decay=1.25){
 if(!note)return
 for(const [mul,gain,life] of [[1,1,1],[2.003,.32,.65],[3.01,.095,.38],[5.4,.05,.17]]){
   const o=ac.createOscillator(),e=ac.createGain(),len=decay*life
   o.frequency.value=440*Math.pow(2,(note-69)/12)*mul
   e.gain.setValueAtTime(0,time)
   e.gain.linearRampToValueAtTime(level*gain,time+.012)
   e.gain.exponentialRampToValueAtTime(.00008,time+len)
   o.connect(e).connect(master);o.start(time);o.stop(time+len+.045)
 }
}
function tick(){
 if(clock<ac.currentTime)clock=ac.currentTime+.025
 while(clock<ac.currentTime+.38){
   const bar=Math.floor(beat/6)%16,i=beat%6
   bell(treble[bar][i],clock,i%2?.043:.059)
   if(i%2===0)bell(bass[bar][i/2],clock,i?.037:.068,1.85)
   if(i===0)bell(treble[bar][0]+12,clock,.013,1.7)
   beat++;clock+=.324
 }
}
music.onclick=async()=>{
 try{
   if(!ac){
     ac=new AudioContext()
     master=ac.createGain()
     master.gain.value=0;master.connect(ac.destination)
     const delay=ac.createDelay(),echo=ac.createGain()
     delay.delayTime.value=.24;echo.gain.value=.24
     master.connect(delay).connect(echo).connect(ac.destination);echo.connect(delay)
   }
   await ac.resume()
   const play=!timer
   master.gain.setTargetAtTime(play?.72:0,ac.currentTime,.055)
   if(play){beat=0;clock=ac.currentTime+.07;tick();timer=setInterval(tick,115)}
   else{clearInterval(timer);timer=null}
   music.setAttribute('aria-pressed',String(play))
   music.title=music.ariaLabel=play?'关闭音乐':'播放音乐'
 }catch{music.title='当前浏览器不支持音乐'}
}
export function chime(){
 if(timer) [72,76,79,84,88,91,96].forEach((n,i)=>bell(n,ac.currentTime+.52+i*.09,.062,1.9))
}

