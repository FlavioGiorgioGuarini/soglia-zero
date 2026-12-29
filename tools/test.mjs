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
import {storyA} from '../src/storyA.ts'
import {storyB} from '../src/storyB.ts'
import {storyC} from '../src/storyC.ts'
import {cameos} from '../src/cameos.ts'
const story=[...storyA,...storyB,...storyC]
assert.equal(story.length,comic.length)
for(const scenes of story)assert.equal(scenes.length,8)
const panels=story.flat()
assert.equal(new Set(panels.map(p=>p[3])).size,112)
assert.equal(new Set(panels.map(p=>p[2])).size,12)
for(const [i,[page,actor,motif,line,action]] of panels.entries()){
  assert.equal(page,7+2*i)
  for(const field of [actor,motif,line,action])assert(field.trim())
  assert(line.length<=90&&action.length<=25,'Check the speech bubble at page '+page)
}
for(const [key,figures] of Object.entries(cameos)){
  assert(panels.some(p=>p[0]===Number(key)))
  assert(figures.length>0&&figures.length<=2)
}
console.log('PASS 112 interactive comic spreads · '+Object.keys(cameos).length+' with secondary figures')
import {lyrics} from '../src/lyrics.ts'
assert.equal(Object.keys(lyrics).length,14)
let lines=0,words=0
for(const [i,t] of tracks.entries()){
  const song=lyrics[i+1]
  assert(song.length>0,t.song)
  let last=0
  for(const [a,b,text,marks] of song){
    assert(a>=last&&b>a&&b<=t.duration+.02,t.song+' '+a)
    assert(text.length>0&&text.length<=29&&!/[\[\]<>]/.test(text))
    assert.equal(text.split(' ').length,marks.length)
    assert.equal(marks[0],a)
    assert(marks.every((x,j)=>x<b&&(!j||x>marks[j-1])))
    last=b;lines++;words+=marks.length
  }
}
console.log('PASS 14 lyric timelines · '+lines+' phrases · '+words+' word markers')
