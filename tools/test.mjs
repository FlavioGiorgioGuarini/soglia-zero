import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {blank,restore,chapters,stations,code,bosses} from '../src/story.ts'
import './check-puzzles.mjs'
assert.equal(new Set(chapters.map(c=>c[0])).size,14)
for(let i=1;i<=14;i++){
 const pts=stations(i)
 for(const [j,[x,z]] of pts.entries()){
   assert(Math.abs(x)<8&&Math.abs(z)<9)
   for(const [a,b] of pts.slice(j+1))assert(Math.hypot(x-a,z-b)>2)
 }
 const s=blank()
 s.last=i
 s.runs[i-1].mask=7
 s.runs[i-1].phase=bosses[i]?'sync':'gate'
 assert.deepEqual(restore(JSON.stringify(s)),s)
 if(bosses[i]){
   for(const round of [0,1])assert(code(i,round).every(d=>d>=1&&d<=3))
   assert.equal(new Set(code(i,1)).size,3)
 }
}
for(const text of ['null','{','{"last":99}','{"version":1,"last":3,"runs":[]}'])assert.deepEqual(restore(text),blank())
const receiver=readFileSync('src/receiver.glb')
assert.equal(receiver.toString('utf8',0,4),'glTF')
assert.equal(receiver.readUInt32LE(8),receiver.length)
assert.deepEqual(readdirSync('public'),['THREE-LICENSE.txt'])
console.log('PASS • 14 chapters, receiver, position bounds, save round trips, encounter codes')
