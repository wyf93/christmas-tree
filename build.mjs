import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const out=process.argv[2] || 'noel.html'
const result=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2020',minify:true,write:false,legalComments:'inline'})
const embed=p=>fs.readFileSync(p).toString('base64')
const html=fs.readFileSync('src/index.html','utf8')
.replace('__NIGHT__',embed('src/night.webp'))
.replace('__SCRIPT__',embed('node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2'))
.replace('__SERIF__',embed('node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-600-normal.woff2'))
.replace('/* STYLE */',()=>fs.readFileSync('src/style.css','utf8'))
.replace('/* CODE */',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
const licenses=['three','@fontsource/great-vibes','@fontsource/noto-serif-sc'].map(p=>p+'\n'+fs.readFileSync('node_modules/'+p+'/LICENSE','utf8')).join('\n\n')
fs.mkdirSync(path.dirname(out),{recursive:true})
fs.writeFileSync(out,html+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->')
console.log(out, (fs.statSync(out).size/1048576).toFixed(2)+' MiB')

