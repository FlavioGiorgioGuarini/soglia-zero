import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const out=process.argv[2]||'.local/backup'
mkdirSync(out,{recursive:true})
const file=x=>readFileSync(resolve('dist',x),'utf8')
let html=file('index.html')
html=html.replace(/<script [^>]+src="([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+file(path).replaceAll('</script','<\\/script')+'</script>')
html=html.replace(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/,(_,path)=>'<style>'+file(path)+'</style>')
html=html.replace('</head>',()=> '<!--\n'+file('THREE-LICENSE.txt')+'\n-->\n</head>')
assert(!html.includes('src="./assets/'))
assert(html.includes('data:model/gltf-binary;base64,')||html.includes('data:application/octet-stream;base64,'))
writeFileSync(resolve(out,'Soglia Zero.html'),html)
console.log('Soglia Zero.html',Buffer.byteLength(html))
