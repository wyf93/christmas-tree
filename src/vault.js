import {gifts as friends} from './friends.js'
import {gifts as workshop} from './workshop.js'
import {gifts as treasures} from './treasures.js'

export const catalog=[...friends,...workshop,...treasures]
export const lookup=record=>catalog.find(item=>item.id===record?.id)
const key='noel.snow-village.gift.v1'
const channel=(()=>{try{return new BroadcastChannel(key)}catch{return null}})()
const store='keepsake'
const database=new Promise(resolve=>{
 try{
   const request=indexedDB.open(key,1)
   request.onupgradeneeded=()=>request.result.createObjectStore(store)
   request.onsuccess=()=>resolve(request.result)
   request.onblocked=request.onerror=()=>resolve(null)
 }catch{resolve(null)}
})
function check(record){
 if(record!=null && (!lookup(record)||!Number.isInteger(record.box)||record.box<0||record.box>=12||!Number.isFinite(record.when)))throw Error('record')
 return record
}
function backup(){
 let text
 try{text=localStorage.getItem(key)}catch{return null}
 return text===null?null:check(JSON.parse(text))
}
function saveLocal(record){
 localStorage.setItem(key,JSON.stringify(record))
 if(backup()?.id!==record.id)throw Error('save')
}
function draw(box){
 // Rejection sampling keeps each entry equally likely.
 const r=new Uint32Array(1),limit=Math.floor(2**32/catalog.length)*catalog.length
 do{crypto.getRandomValues(r)}while(r[0]>=limit)
 return {id:catalog[r[0]%catalog.length].id,box,when:Date.now()}
}
async function transact(box){
 const db=await database
 if(!db){
   const record=backup()
   if(record||box==null)return record
   const fresh=draw(box)
   saveLocal(fresh)
   return fresh
 }
 // A single read/write transaction serializes concurrent opens across tabs.
 return new Promise((resolve,reject)=>{
   const transaction=db.transaction(store,'readwrite')
   const table=transaction.objectStore(store)
   let record
   transaction.oncomplete=()=>{
     if(record)try{saveLocal(record)}catch{}
     resolve(record)
   }
   transaction.onabort=()=>reject(Error('storage'))
   const q=table.get('only')
   q.onsuccess=()=>{
     try{
       record=check(q.result) || backup()
       if(!record&&box!=null)record=draw(box)
       if(!q.result&&record)table.add(record,'only')
     }catch{transaction.abort()}
   }
 })
}
export const read=()=>transact(null)
export async function claim(box){
 const result=navigator.locks?await navigator.locks.request(key,()=>transact(box)):await transact(box)
 channel?.postMessage(result)
 return result
}
export function listen(cb){
 const receive=record=>{try{cb(check(record))}catch{}}
 if(channel)channel.onmessage=e=>receive(e.data)
 addEventListener('storage',e=>{
   if(e.key===key&&e.newValue)read().then(receive).catch(()=>{})
 })
 addEventListener('pageshow',e=>{if(e.persisted)read().then(receive).catch(()=>{})})
}

