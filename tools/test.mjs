import './check-puzzles.mjs'
import {comic} from '../src/comic.ts'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
assert.equal(comic.length,15)
assert.equal(new Set(comic.map(x=>x.title)).size,15)
assert.equal(new Set(comic.map(x=>x.song)).size,15)
assert.equal(comic.filter(x=>x.foe).length,4)
for(const page of comic)for(const k of ['title','song','intro','speech','outro','item','ally'])assert(page[k]?.length)
assert(readFileSync('index.html','utf8').includes('width="640" height="360"'))
console.log('PASS 15 chapters · 4 encounters · 45 scenes')
