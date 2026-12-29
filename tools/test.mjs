import './check-puzzles.mjs'
import {comic} from '../src/comic.ts'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
assert.equal(comic.length,14)
assert.equal(new Set(comic.map(x=>x.title)).size,14)
assert.equal(new Set(comic.map(x=>x.song)).size,14)
assert.equal(comic.filter(x=>x.foe).length,4)
for(const page of comic)for(const k of ['title','song','intro','speech','outro','item','ally'])assert(page[k]?.length)
assert(readFileSync('index.html','utf8').includes('width="640" height="360"'))
console.log('PASS 14 chapters · 4 encounters · 42 scenes')
import {readdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
const tracks=JSON.parse(readFileSync('tools/album.json','utf8'))
assert.equal(tracks.length,14)
assert.equal(tracks[3].song,'Darktar')
assert.equal(tracks.at(-1).song,'Perlificat')
assert(!existsSync('release/audio'))
for(const [folder,ext] of [['album','.m4a'],['stems','.json']]){
  assert.deepEqual(readdirSync('release/'+folder).filter(f=>!f.startsWith('.')).sort(),tracks.map(t=>t.id+ext))
}
for(const [i,t] of tracks.entries()){
  assert.equal(t.id,String(i+1).padStart(2,'0'))
  assert.equal(t.song,comic[i].song)
  const file=readFileSync('release/album/'+t.id+'.m4a')
  assert.equal(createHash('sha256').update(file).digest('hex'),t.sha256,t.song)
  const data=JSON.parse(readFileSync('release/stems/'+t.id+'.json','utf8'))
  assert.equal(data.track,i+1)
  assert.equal(data.duration,t.duration)
  assert(data.beats.length>50&&data.sections.length>1)
  assert(data.cues.every(c=>c.start>=0&&c.end<=t.duration&&c.start<c.end))
}
console.log('PASS 14 verified sound files · 14 matching timelines')
