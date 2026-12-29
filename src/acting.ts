import {actingA} from './actingA'
import {actingB} from './actingB'
import {actingC} from './actingC'
import {phones} from './phones'

// Pose values in portrait pixels. Positive brow slope lifts the inner brow.
//                                   lift slope asym eyes gazeX gazeY smile tilt nod
export const faces={
  awe:     [ 3,  1, 0, 5,  1,-2, 1, -3,-3],
  joy:     [ 2,  0, 0, 2,  1, 0, 5, -4,-1],
  smirk:   [ 1, -1, 4, 2,  2,-1, 3,  6, 0],
  defiant: [ 0, -3, 1, 3, -1, 1, 1, -5,-3],
  rage:    [-2, -4, 0, 3,  1,-1,-2,  2, 2],
  dread:   [ 3,  3, 2, 5, -2, 1,-3,  5, 2],
  grief:   [-1,  4, 0, 2,  0, 2,-4,  5, 4],
  tender:  [ 0,  2, 1, 2,  1, 0, 2, -5, 2],
  focus:   [ 0, -1, 0, 3,  1, 0, 0,  0, 0],
  doubt:   [ 1,  1,-4, 3, -2,-1,-1, -7, 1],
  relief:  [ 1,  1, 0, 1,  0,-1, 3,  3,-2],
  shock:   [ 5,  0, 0, 6,  0, 0,-1, -2,-4],
  suspicion:[-1,-1, 4, 3, -3, 0,-2,  4, 2],
  resolve: [-1, -2, 0, 2,  0, 0, 0, -2, 1],
  elation: [ 4,  0, 1, 5,  0,-2, 6,  6,-4],
  melancholy:[0, 3,-2, 3, -2, 2,-2, -6, 4],
  alarm:   [ 3,  2,-3, 6,  2, 0,-4, -7,-1],
  fury:    [-2, -5, 1, 2, -2, 0,-5, -4, 3],
  pride:   [ 1, -2,-2, 3,  0,-2, 3,  4,-4],
  compassion:[1, 3, 2, 4,  0, 1, 1,  7, 2],
  surprise:[ 4,  1, 3, 5, -1, 0, 2, -6,-3],
  curious: [ 2,  0,-4, 4,  2,-2, 1,  6, 0],
  fatigue: [-3,  1, 2, 2, -1, 2,-2,  3, 5],
  laughter:[ 3, -1, 0, 1,  0,-2, 7, -7,-5]
} as const
export type Emotion=keyof typeof faces
export type Delivery='rap'|'sing'|'speech'|'rest'
type Cue=readonly [number,Emotion,Delivery,string]
export const tracks:Record<number,readonly Cue[]>={...actingA,...actingB,...actingC}
const {sin,cos,min,max,round,floor,PI}=Math
const TAU=2*PI
const decoded=new Map<number,Uint8Array>()
const fallback: Cue=[0,'focus','sing','Audio locale']
function signal(n:number){
  let frames=decoded.get(n)
  if(!frames){
    frames=Uint8Array.from(atob(phones[n]||''),c=>c.charCodeAt(0))
    decoded.set(n,frames)
  }
  return frames
}
export function performanceAt(n:number,t:number,phase:number,voice:number,beat:number,reduce:boolean){
  // Absolute positions keep the next expression correct after a pause or seek.
  const cues=tracks[n]
  let i=0
  if(cues)while(i+1<cues.length&&cues[i+1][0]<=t)i++
  const [start,mood,mode]=cues?.[i]??fallback
  const frame=n?signal(n)[floor(50*t)]:undefined
  const mouth=frame===undefined?(voice>.08?1:0):frame>>3
  const jaw=frame===undefined?min(7,round(voice*6)):frame&7
  return poseAt(t,start,mood,i?cues[i-1][1]:mood,mode,n,phase,voice,beat,reduce,mouth,jaw)
}
// Phase offsets change the gesture only. The jaw stays on the transport.
export function poseAt(t:number,start:number,mood:Emotion,previous:Emotion,mode:Delivery,
  n:number,phase:number,voice:number,beat:number,reduce:boolean,mouth:number,jaw:number,offset=0){
  const pose=faces[mood],last=faces[previous]
  const dt=t-start
  const speed=mode==='rap'?.125:mode==='speech'?.18:.26
  const f=reduce?1:min(1,max(0,dt/speed))
  const blend=f*f*(3-2*f)
  const [lift,slope,asym,eye,gazeX,gazeY,smile,tilt,nod]=pose.map((x,j)=>last[j]+(x-last[j])*blend)
  const singing=mode==='sing',rapping=mode==='rap'
  const k=reduce?0:t+offset*.17
  const p=reduce?0:beat
  const swing=reduce?0:sin(phase*TAU+offset*.18)
  const accent=reduce?0:Math.exp(-dt*5)*sin(dt*14)
  const width=sin(k*.57+n*.7+offset)
  const eyesShut=mood==='laughter'||(!reduce&&(t+.31*n+offset)%3.73<.105)
    ||(singing&&['relief','joy','tender','grief'].includes(mood)&&voice>.35&&(dt+offset)%4.5<1.17)
  const wink=!reduce&&mood==='smirk'&&dt%5.2>.14&&dt%5.2<.52
  const angle=tilt+(rapping?swing*1.25:singing?width*3:width)+1.2*accent
  const bob=nod+(rapping?p*4:singing?sin(k*2+offset)*2-p:sin(k*3.1)*.8)+2*accent
  return {t,mood,mode,lift,slope,asym,eye,gazeX,gazeY,smile,angle,bob,eyesShut,wink,
    mouth,jaw,accent,pulse:p,tick:k,shift:reduce?0:sin(k*1.2+offset)*.7+accent}
}
export type Acting=ReturnType<typeof performanceAt>
