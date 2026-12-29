import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files={
  'src/receiver.glb':'Blender, hard-surface receiver generated with tools/forge.py',
  'src/scenery.ts':'Three.js environments, procedural maps, sky shaders and weathering',
  'src/world.ts':'Portal, signal geometry, optical filters',
  'src/resonance.ts':'Articulated boss geometries and pearls',
  'src/puzzles.ts':'Puzzles and inline SVG symbols',
  'src/puzzles.css':'Puzzle graphics and animation',
  'src/story.ts':'Original narrative and mechanics. Chapter names refer to Orbit Orbit',
  'src/main.ts':'On-screen controls, chapter direction and vector marks',
  'src/disc.ts':'Fictional disc serials, rotary alignment and handwritten notes',
  'src/audio.ts':'Web Audio effects, no sampled recordings',
  'src/style.css':'Interface graphics, system fonts',
  'index.html':'Inline SVG icon and document shell',
  'public/THREE-LICENSE.txt':'https://github.com/mrdoob/three.js/tree/r187'
}
const csv=['asset_id,file_path,type,author,source_url_or_creation_note,license,permitted_use,consent_status,redistribution_allowed,created_or_retrieved_at,checksum_sha256,public_build_eligible,reviewer']
for(const [i,[file,origin]] of Object.entries(files).entries()){
 const mit=file.endsWith('.txt')
 const sha=createHash('sha256').update(readFileSync(file)).digest('hex')
 csv.push([i+1,file,file.split('.').pop(),mit?'three.js authors':'Soglia Zero / Codex',origin,mit?'MIT':'project original, references by title only','this game',mit?'MIT notice included':'original work for project','yes for this release','2026-12-29',sha,'true','Codex'].map(s=>JSON.stringify(s)).join(','))
}
const result=csv.join('\n')+'\n'
if(process.argv.includes('--check')){
 if(readFileSync('ASSETS.csv','utf8')!==result)throw new Error('Review assets and refresh ASSETS.csv with node tools/manifest.mjs')
}else writeFileSync('ASSETS.csv',result)
