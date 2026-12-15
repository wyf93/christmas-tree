const {chromium}=require('playwright-core'),path=require('path'),{buildSync}=require('esbuild'),fs=require('fs');
let h=fs.readFileSync('src/index.html','utf8').replace('/* STYLE */',()=>fs.readFileSync('src/style.css','utf8')).replace('__NIGHT__',()=>fs.readFileSync('src/night.webp').toString('base64'))
let src=fs.readFileSync('src/main.js','utf8');
for(let key of ['const scene','setupLights(scene','const sparkle','const boxes','function resize','function frame',' renderer.render','requestAnimationFrame(frame)'])src=src.replace(key,"console.log('"+key+"',Math.floor(performance.now()));\n"+key)
let js=buildSync({stdin:{contents:src,resolveDir:path.resolve('src')},write:false,bundle:true}).outputFiles[0].text
h=h.replace('/* CODE */',()=>js)
fs.writeFileSync('../profile.html',h)
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1024,height:768}})
p.on('console',m=>console.log(m.text(),Date.now()%100000))
p.on('pageerror',e=>console.log(e))
await p.goto('file:///'+path.resolve('../profile.html').split('\\').join('/'))
console.log(await p.evaluate(()=>{const gl=document.getElementById('tree').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
await p.waitForTimeout(3000)
await b.close()
})()
