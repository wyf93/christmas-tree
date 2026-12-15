const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({reducedMotion:'reduce'});p.on('pageerror',console.error);
const response=await p.goto('https://christmas-gift-tree.pages.dev/',{timeout:45000})
console.log(response.status(),await p.title(),(await response.body()).equals(fs.readFileSync('../pages/index.html')))
await p.click('#pick');await p.click('#unwrap');await p.waitForSelector('#received');const gift=await p.innerText('#name');console.log('gift',gift)
await p.reload();await p.click('#pick');await p.waitForSelector('#received');assert.equal(await p.innerText('#name'),gift);console.log('reload verified')
}finally{await b.close()}
})()

