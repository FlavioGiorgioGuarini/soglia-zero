import {comic} from './comic'

// Only accept an unambiguous title or a leading track number. File order is
// unreliable after multiselection, especially on iOS.
function simplify(value:string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ')
    .trim().replace(/^caparezza /,'').replace(/^orbit orbit /,'')
}
export function identify(name:string){
  const base=simplify(name.replace(/\.[^.]*$/,''))
  const prefix=base.match(/^(?:track |traccia )?(0?[1-9]|1[0-5])(?: |$)/)
  const title=simplify(prefix?base.slice(prefix[0].length):base).replace(/ (official audio|video ufficiale)$/,'')
  const index=comic.findIndex(p=>simplify(p.song)===title||(p.song.startsWith('Spaventapasseri')&&/^(stre )?spaventapasseri$/.test(title)))+1
  if(prefix&&index&&Number(prefix[1])!==index)return 0
  return index||(!title?Number(prefix?.[1]||0):0)
}
export function mapAlbum<T extends {name:string}>(files:T[]){
  const tracks=new Map<number,T>()
  const repeated=new Set<number>()
  for(const file of files){
    const id=identify(file.name)
    if(!id)continue
    if(tracks.has(id))repeated.add(id)
    tracks.set(id,file)
  }
  for(const id of repeated)tracks.delete(id)
  return tracks
}
