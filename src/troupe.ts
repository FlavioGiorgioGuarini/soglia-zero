import {poseAt,tracks,type Emotion,type Acting} from './acting'
import {players,realId} from './ensemble'
import {raster} from './facekit'
import {facesA} from './facesA'
import {facesB} from './facesB'
import {facesC} from './facesC'
import {soloist} from './soloist'

export const expressions:Record<Emotion,string>={
 awe:'Meraviglia',joy:'Gioia',smirk:'Ironia',defiant:'Sfida',rage:'Rabbia',dread:'Paura',
 grief:'Dolore',tender:'Tenerezza',focus:'Concentrazione',doubt:'Dubbio',relief:'Sollievo',shock:'Sgomento',
 suspicion:'Sospetto',resolve:'Determinazione',elation:'Euforia',melancholy:'Malinconia',
 alarm:'Allarme',fury:'Furia',pride:'Orgoglio',compassion:'Empatia',surprise:'Sorpresa',
 curious:'Curiosità',fatigue:'Stanchezza',laughter:'Risata'
}
export const moods=Object.keys(expressions) as Emotion[]
type Reaction=readonly [Emotion,Emotion,Emotion,Emotion,Emotion,Emotion]
// A character's first instinct when the line expresses joy, conflict, fear,
// loss, affection or discovery. Gestures have their own phase and weight.
export const reactions:Record<string,Reaction>={
 manager:['pride','fury','alarm','fatigue','relief','suspicion'],
 edo:['relief','resolve','dread','compassion','tender','surprise'],
 band:['elation','defiant','doubt','melancholy','joy','awe'],
 idea:['laughter','resolve','doubt','compassion','tender','curious'],
 frog:['smirk','defiant','alarm','grief','pride','surprise'],
 yanuhk:['relief','focus','suspicion','melancholy','compassion','awe'],
 darktar:['relief','dread','shock','grief','tender','doubt'],
 pettinati:['pride','resolve','shock','compassion','relief','curious'],
 silvano:['smirk','rage','dread','melancholy','tender','doubt'],
 vanessa:['elation','pride','surprise','compassion','joy','awe'],
 captain:['pride','rage','resolve','fatigue','smirk','suspicion'],
 president:['smirk','defiant','alarm','fatigue','pride','doubt'],
 soldier:['joy','resolve','shock','compassion','relief','awe'],
 smalltar:['surprise','doubt','dread','grief','relief','curious'],
 fan:['elation','defiant','alarm','melancholy','joy','surprise'],
 carlo:['laughter','smirk','alarm','grief','compassion','awe'],
 friend:['joy','resolve','dread','compassion','tender','curious'],
 adept:['elation','rage','alarm','grief','pride','shock'],
 pater:['pride','fury','suspicion','doubt','relief','shock'],
 blond:['smirk','fury','suspicion','rage','pride','curious'],
 crew:['relief','resolve','alarm','fatigue','joy','focus'],
 tadpole:['elation','surprise','dread','melancholy','tender','awe'],
 infant:['laughter','suspicion','alarm','grief','joy','awe'],
 runner:['joy','resolve','alarm','melancholy','tender','curious'],
 debut:['pride','defiant','dread','grief','relief','surprise'],
 ward:['relief','focus','shock','fatigue','compassion','doubt'],
 guideorb:['awe','focus','compassion','tender','relief','curious'],
 ozmoroth:['smirk','fury','rage','grief','fatigue','suspicion'],
 responder:['relief','resolve','focus','compassion','tender','alarm'],
 castaway:['pride','defiant','dread','grief','relief','doubt'],
 empedocle:['elation','resolve','surprise','grief','joy','awe'],
 publisher:['smirk','focus','suspicion','melancholy','pride','curious'],
 household:['joy','resolve','dread','compassion','tender','surprise']
}
const groups:Record<Emotion,number>={
 joy:0,elation:0,smirk:0,laughter:0,pride:0,
 rage:1,defiant:1,fury:1,resolve:1,
 alarm:2,dread:2,shock:2,suspicion:2,
 grief:3,fatigue:3,melancholy:3,
 tender:4,relief:4,compassion:4,
 curious:5,awe:5,surprise:5,doubt:5,focus:5
}
// Specific responses take priority over a general temperament.
// Each tuple is a change of intention. Unison keeps the lead's mouth frame.
type Mark=readonly [number,Emotion]
const beats:Record<number,Record<string,Mark[]>>={
  1:{
    manager:[[74.44,'suspicion'],[82.24,'surprise'],[149.9,'pride'],[174.52,'resolve'],[188.7,'defiant'],[194.1,'doubt']],
    edo:[[74.44,'relief'],[82.24,'awe'],[149.9,'laughter'],[174.52,'curious'],[188.7,'alarm'],[194.1,'compassion']],
    band:[[74.44,'elation'],[82.24,'joy'],[149.9,'pride'],[174.52,'smirk'],[188.7,'pride'],[194.1,'suspicion']]
  },
  2:{idea:[[84.56,'alarm'],[158.6,'compassion']],frog:[[84.56,'resolve'],[158.6,'tender']],yanuhk:[[84.56,'suspicion'],[158.6,'awe']]},
  3:{idea:[[95.44,'pride'],[203.85,'curious'],[211.45,'elation']],frog:[[95.44,'surprise'],[211.45,'relief']],band:[[95.44,'joy'],[211.45,'pride']]},
  4:{frog:[[81.22,'resolve'],[146.8,'defiant'],[212.24,'compassion']],idea:[[81.22,'alarm'],[146.8,'shock'],[212.24,'grief']],pettinati:[[81.22,'suspicion'],[146.8,'dread'],[212.24,'melancholy']]},
  5:{silvano:[[57.44,'smirk'],[117.54,'pride'],[187.56,'tender']],vanessa:[[57.44,'elation'],[117.54,'laughter'],[187.56,'joy']],idea:[[57.44,'awe'],[117.54,'surprise'],[187.56,'relief']]},
  6:{captain:[[33.55,'defiant'],[118.65,'fury'],[195.92,'pride']],frog:[[33.55,'shock'],[118.65,'alarm'],[195.92,'defiant']],idea:[[33.55,'resolve'],[118.65,'doubt'],[195.92,'focus']]},
  7:{soldier:[[21.18,'resolve'],[82.48,'doubt']],smalltar:[[153.68,'dread'],[163.8,'relief']],idea:[[21.18,'awe'],[153.68,'compassion']],frog:[[21.18,'laughter'],[153.68,'resolve']]},
  8:{carlo:[[75.76,'awe']],friend:[[75.76,'surprise']],yanuhk:[[164.18,'doubt'],[264.42,'resolve']],idea:[[75.76,'curious'],[164.18,'elation'],[264.42,'awe']],frog:[[164.18,'pride'],[264.42,'relief']]},
  9:{yanuhk:[[0,'doubt'],[60.16,'compassion'],[140.16,'alarm'],[215.16,'melancholy']],idea:[[0,'awe'],[60.16,'tender'],[140.16,'shock'],[215.16,'compassion']],frog:[[0,'suspicion'],[60.16,'smirk'],[140.16,'resolve'],[215.16,'tender']]},
  10:{smalltar:[[72.72,'doubt'],[179.4,'pride'],[214.96,'relief']],idea:[[72.72,'joy'],[179.4,'awe'],[214.96,'compassion']],frog:[[72.72,'laughter'],[179.4,'smirk']],tadpole:[[214.96,'surprise'],[230.84,'elation']]},
  11:{runner:[[107.9,'curious']],guideorb:[[107.9,'compassion'],[172.44,'focus'],[198.04,'alarm']],debut:[[107.9,'relief'],[172.44,'awe'],[198.04,'dread']],ward:[[172.44,'fatigue'],[198.04,'shock']]},
  12:{edo:[[61.64,'dread'],[144.6,'compassion'],[268.44,'relief']],idea:[[61.64,'tender'],[144.6,'resolve'],[268.44,'joy']],smalltar:[[61.64,'grief'],[144.6,'alarm'],[268.44,'surprise']]},
  13:{castaway:[[107.6,'alarm'],[151.72,'fury'],[210.16,'resolve'],[271.8,'relief']],idea:[[107.6,'awe'],[151.72,'defiant'],[210.16,'compassion'],[271.8,'joy']],tadpole:[[107.6,'curious'],[151.72,'shock'],[210.16,'tender'],[271.8,'elation']]},
  14:{empedocle:[[68,'awe'],[146.3,'elation'],[210.08,'compassion'],[248.36,'joy']],responder:[[68,'relief']],band:[[68,'pride'],[146.3,'laughter']],publisher:[[146.3,'pride']],yanuhk:[[210.08,'melancholy'],[248.36,'relief']],household:[[210.08,'tender'],[248.36,'awe']]}
}
const order=Object.keys(players)
const cells=new Map<string,ReturnType<typeof raster>>()
const {min,max,round,sin,floor}=Math
export function respond(id:string,n:number,a:Acting,phase:number,voice:number,reduce:boolean){
  id=realId(id)
  if(id==='capa')return a
  const track=tracks[n],script=beats[n]?.[id]
  const role=reactions[id]
  if(!track||!role)return a
  let i=0
  while(i+1<track.length&&track[i+1][0]<=a.t)i++
  const prior=track[max(0,i-1)],cue=track[i]
  let start=cue[0],mood=role[groups[cue[1]]],prev=role[groups[prior[1]]]
  if(script)for(const [at,value] of script){
    if(at>a.t)break
    if(at>=start-.001){
      if(at>start+.001)prev=mood
      start=at;mood=value
    }else if(at>=prior[0])prev=value
  }
  const who=order.indexOf(id),ph=.39+who*1.41%3.1
  const part=poseAt(a.t,start,mood,prev,a.mode,n,phase,voice,a.pulse,reduce,a.mouth,a.jaw,ph)
  // Eye direction and movement are interpreted per actor, on a common clock.
  part.gazeX-=.7
  part.angle=part.angle*(.75+who%4*.13)+(reduce?0:1.75*sin(a.t*1.2+ph))
  part.bob*=.76+who%5*.1
  return part
}
type Pen=CanvasRenderingContext2D
export function portrait(c:Pen,id:string,x:number,y:number,width:number,a:Acting,reduce:boolean,flip=false,slot=-1){
  id=realId(id)
  if(id==='capa'){
    c.save();c.translate(round(x),round(y));c.scale((flip?-1:1)*width/151,width/151)
    soloist(c,0,0,a,reduce,slot);c.restore()
    return true
  }
  if(!players[id])return false
  // WebKit can defer compositing. Keep every tile's source stable until
  // the next paint, even if all 24 poses are requested within one frame.
  const key=slot<0?id:'tile'+slot
  let cell=cells.get(key)
  if(!cell){cell=raster();cells.set(key,cell)}
  const kit=cell.begin(a,reduce?0:round(sin(a.tick*5.7)))
  if(!facesA(id,kit)&&!facesB(id,kit)&&!facesC(id,kit))return false
  const panel=cell.finish(id,a)
  const w=round(width*(1+.02*a.pulse+.011*a.accent))
  c.save()
  c.translate(round(x),round(y+a.bob*w/106));c.rotate((flip?-1:1)*a.angle*Math.PI/180)
  if(flip)c.scale(-1,1)
  c.imageSmoothingEnabled=false
  c.drawImage(panel,-round(w/2),-round(w/2),w,w)
  c.restore()
  return true
}
// Silent comic shots use typography for articulation. A held player input or
// a finished line closes the mouth, without synthesising any dialogue.
export function comicAct(id:string,n:number,t:number,line:string,mode:string,reduce:boolean,rate=42,direction?:Emotion,listening=false){
  const k=realId(id),z=order.indexOf(k)
  const intent:Emotion=direction??(mode==='alarm'?'rage':mode==='ending'?'relief':mode==='outro'?'tender':
    mode==='intro'?(['dread','doubt','focus','alarm','melancholy','smirk','curious','awe','suspicion','tender','shock','compassion','fatigue','relief'] as Emotion[])[n-1]:
    (['dread','surprise','resolve','grief','joy','suspicion','compassion','pride','focus','relief','shock','melancholy','resolve','tender'] as Emotion[])[n-1])
  const pos=floor(t*rate)
  const syllable=line.slice(max(0,pos-1),pos+2).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const mouth=listening||pos>=line.length||reduce?0:/[mpb]/.test(syllable)?6:/[fv]/.test(syllable)?7:
    /[uo]/.test(syllable)?(syllable.includes('o')?4:5):/[ie]/.test(syllable)?(syllable.includes('i')?3:2):
    /a/.test(syllable)?1:/[sz]/.test(syllable)?9:/[tnld]/.test(syllable)?8:/r/.test(syllable)?11:/[gcq]/.test(syllable)?10:0
  const jaw=[0,6,5,3,5,4,0,1,3,2,3,3][mouth]
  const reply=reactions[k]?.[groups[intent]]??intent
  const end=max(.4,line.length/rate)
  const turn=min(2,floor(t/end*3))
  const plan:Emotion[]=listening?[reply,intent,reply]:[intent,reply,mode==='alarm'?'defiant':mode==='outro'?'relief':reply==='focus'?'doubt':intent]
  return poseAt(t,turn*end/3,plan[turn],plan[max(0,turn-1)],'speech',n,t%1,jaw/7,0,reduce,mouth,jaw,z*.27)
}
