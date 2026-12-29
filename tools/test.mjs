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
assert.deepEqual(readdirSync('release/menu').filter(f=>!f.startsWith('.')),['fluttuo-orbito.m4a'])
const menuAudio=readFileSync('release/menu/fluttuo-orbito.m4a')
assert.equal(createHash('sha256').update(menuAudio).digest('hex'),'0f97dbfa9b1400bc9eabdd78235eb19e6685eb218cecffa750eac3ebde3bff71')
console.log('PASS separate instrumental for the menu')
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
import {actingA} from '../src/actingA.ts'
import {actingB} from '../src/actingB.ts'
import {actingC} from '../src/actingC.ts'
import {phones} from '../src/phones.ts'
const cues={...actingA,...actingB,...actingC}
assert.equal(Object.keys(cues).length,14)
assert.equal(Object.keys(phones).length,14)
let directions=0,frames=0
for(const [i,t] of tracks.entries()){
  const seq=cues[i+1], data=JSON.parse(readFileSync('release/stems/'+t.id+'.json','utf8'))
  const bounds=new Set(lyrics[i+1].flatMap(([a,b])=>[a,b]))
  assert.equal(seq[0][0],0)
  assert(new Set(seq.map(c=>c[1])).size>=4,t.song)
  for(const [j,[sec,,mode,note]] of seq.entries()){
    assert(!j||(sec>seq[j-1][0]&&sec<=t.duration&&bounds.has(sec)),t.song+' '+sec)
    assert(['rap','sing','speech','rest'].includes(mode)&&note.trim())
  }
  directions+=seq.length
  const samples=Buffer.from(phones[i+1],'base64')
  assert.equal(samples.length,Buffer.from(data.lead,'base64').length,t.song)
  const shapes=new Set()
  for(const value of samples){
    const type=value>>3, jaw=value&7
    assert(type<12)
    assert.equal(jaw===0,type===0||type===6,t.song)
    shapes.add(type)
  }
  assert.equal(shapes.size,12,t.song)
  frames+=samples.length
}
console.log('PASS 14 performances · '+directions+' directions · '+frames+' frames · 12 mouth shapes per track')
import {choir,players,realId,lineups} from '../src/ensemble.ts'
import {panelMood} from '../src/panelActing.ts'
assert.equal(new Set(Object.values(cues).flat().map(x=>x[1])).size,24)
assert.equal(panelMood.length,14)
assert(panelMood.every(row=>row.length===8))
for(const id of Object.values(cameos).flat())assert(players[realId(id)],id)
assert.deepEqual(lineups(1,191).slice(2),['manager','edo','band'])
for(const [i,t] of tracks.entries()){
  let last=0
  for(const [a,b,...trio] of choir[i+1]){
    assert(a>=last&&b>a&&b<=t.duration,t.song)
    assert.equal(new Set(trio).size,3)
    assert(trio.every(id=>players[id]&&!['capa','ozmoroth','pater','blond','enemy','adept'].includes(id)))
    assert.equal(lineups(i+1,a)?.[0],a)
    assert.notEqual(lineups(i+1,b)?.[0],a)
    last=b
  }
  assert(last>0)
}
console.log('PASS '+Object.values(choir).flat().length+' choir windows · '+Object.keys(players).length+' portraits · 24 expressions · 112 comic directions')
