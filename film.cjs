const fs=require('node:fs'),path=require('node:path'),{buildSync}=require('esbuild'),{chromium}=require('playwright-core')
const frameRate=25, seconds=12, width=1440,height=900
const raw=fs.readFileSync('src/main.js','utf8').replaceAll('requestAnimationFrame(frame)','').replace("import {claim","import {claim")
const scene=raw+`
window.demo=(s,f)=>{
 window.previewTime=2000+s*1000
 const ease=x=>.5-.5*Math.cos(Math.min(1,Math.max(0,x))*Math.PI)
 time=2.2+s
 rotation=angle=-1.570796*ease((s-.26)/3.87)
 targetZoom=zoom=1+.019*ease((s-.32)/3.6)
 aimTilt=tilt=-.02*ease((s-.32)/3.6)
 if(s>=4.2&&s<4.72)hover=3
 if(f===118)pick(3)
 if(f===169)detail.open({id:'f01',box:3,when:Date.now()})
 if(f>229){
    detail.move(3.9*Math.sin((s-9.16)*2.265),0)
 }
 frame(window.previewTime)
}
`
let js=buildSync({stdin:{resolveDir:path.resolve('src'),contents:scene},write:false,bundle:true}).outputFiles[0].text.replaceAll('performance.now()', 'window.previewTime')
let html=fs.readFileSync('noel.html','utf8').split('<script>')[0]+'<style>*{animation:none!important;transition:none!important}</style><script>window.previewTime=2000;'+js+'</script></body></html>'
fs.writeFileSync('../film.html',html)
let notes=fs.readFileSync('src/music.js','utf8').split('music.onclick')[0].replace('ac.currentTime+.38','12.02')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const pg=await b.newPage({viewport:{width,height}})
 pg.on('pageerror',console.log)
 pg.on('console',m=>console.log(m.text().slice(0,400)))
 await pg.goto(require('node:url').pathToFileURL(path.resolve('../film.html')).toString())
 await pg.waitForSelector('#pick')
 await pg.evaluate(()=>document.fonts.ready)
 const sound=await pg.evaluate(`(async()=>{`+notes+`
    ac=new OfflineAudioContext(1,44100*12,44100)
    master=ac.createGain();master.gain.value=1.9;master.connect(ac.destination)
    const delay=ac.createDelay(),echo=ac.createGain()
    delay.delayTime.value=.24;echo.gain.value=.23
    master.connect(delay).connect(echo).connect(ac.destination);echo.connect(delay)
    clock=.08;tick()
    ;[72,76,79,84,88,91,96].forEach((n,i)=>bell(n,7.28+i*.09,.07,1.9))
    const arr=(await ac.startRendering()).getChannelData(0)
    const view=new Uint8Array(arr.buffer)
    let out=''
    for(let i=0;i<view.length;i+=16384)out+=String.fromCharCode(...view.subarray(i,i+16384))
    return btoa(out)
 })()`)
 fs.writeFileSync('../score.f32',Buffer.from(sound,'base64'))
 fs.mkdirSync('../frames',{recursive:true})
 for(let i=0;i<frameRate*seconds;i++){
    await pg.evaluate(({s,i})=>window.demo(s,i),{s:i/frameRate,i})
    await pg.screenshot({type:'jpeg',quality:95,path:'../frames/'+String(i).padStart(4,'0')+'.jpg'})
    if(i%50===0)console.log(i+' frames')
 }
 await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
