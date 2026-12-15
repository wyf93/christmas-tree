import assert from 'node:assert/strict'
import {Box3} from 'three'
import {gifts as f} from './src/friends.js'
import {gifts as w} from './src/workshop.js'
import {gifts as t} from './src/treasures.js'
import {styles} from './src/boxes.js'
const catalog=[...f,...w,...t]
assert.equal(styles.length,12)
assert.equal(catalog.length,108)
for(const field of ['id','name','wish']){
  assert.ok(catalog.every(g=>g[field]?.length))
  assert.equal(new Set(catalog.map(g=>g[field])).size,108)
}
let total=0
for(const item of catalog){
 const model=item.make()
 assert.ok(model.isGroup,item.name)
 const box=new Box3().setFromObject(model,true)
 assert.ok(!box.isEmpty(),item.name)
 assert.ok([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),item.name)
 let triangles=0
 model.traverse(node=>{
   if(!node.isMesh)return
   const {attributes,index}=node.geometry
   for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite),item.name)
   if(index)assert.ok(index.array.every(i=>i<attributes.position.count),item.name)
   triangles+=(index?.count??attributes.position.count)/3
 })
 assert.ok(triangles>0,item.name)
 total+=triangles
}
console.log('Verified 12 parcels, 108 gifts, unique names, wishes, bounds and mesh data.',total,'triangles.')

