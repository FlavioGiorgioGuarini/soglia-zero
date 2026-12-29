import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const out=process.argv[2]||'.local/backup'
mkdirSync(out,{recursive:true})
const file=x=>readFileSync(resolve('dist',x),'utf8')
let html=file('index.html')
html=html.replace(/<script [^>]+src="([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+file(path).replaceAll('</script','<\\/script')+'</script>')
html=html.replace(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/,(_,path)=>'<style>'+file(path)+'</style>')
assert(!html.includes('src="./assets/'))
writeFileSync(resolve(out,'Orbit Orbit.html'),html)
console.log('Orbit Orbit.html',Buffer.byteLength(html))
