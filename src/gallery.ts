import {poseAt,type Emotion} from './acting'
import {moods,portrait,expressions} from './troupe'
import {players} from './ensemble'
import './gallery.css'

const ids=Object.keys(players)
const serial=(i:number)=>String(i+1).padStart(2,'0')
const options=ids.map(id=>'<option value="'+id+'">'+players[id]+'</option>').join('')
export const galleryMarkup=`<section class="atlas" aria-label="Volti del fumetto">
  <header>
    <div><small>ORBIT ORBIT　✦</small><h2>Volti del fumetto</h2></div>
    <div class="picker">
      <button data-act="actorLeft" aria-label="Personaggio precedente">◀</button>
      <select aria-label="Personaggio" id="actorChoice">${options}</select>
      <button data-act="actorRight" aria-label="Personaggio successivo">▶</button>
    </div>
    <button data-act="menu" class="exitAtlas">◀ Menu</button>
  </header>
  <div class="poseGrid">${moods.map((m,i)=>'<button data-act="pose'+i+'" data-emotion="'+m+'" aria-pressed="false"><canvas width="132" height="116"></canvas><span>'+expressions[m]+'</span></button>').join('')}</div>
  <footer><span id="castNumber"></span><span id="previewLine"></span></footer>
</section>`

export class Gallery{
  private index=0
  private active=-1
  private started=0
  private last=-1
  private tiles:HTMLButtonElement[]=[]
  private picker!:HTMLSelectElement
  private draw(j:number,m:Emotion,t:number,animated=false){
    const c=this.tiles[j].querySelector('canvas')!.getContext('2d',{willReadFrequently:true})!
    c.clearRect(0,0,132,116)
    c.imageSmoothingEnabled=false
    const id=ids[this.index]
    const mouth=animated?[6,1,1,8,2,7,3,9,4,11,5,10,0][Math.floor(t*8)%13]:
      m==='laughter'||m==='elation'?1:m==='surprise'||m==='shock' ||m==='dread'?4:m==='defiant'||m==='fury'?9:0
    const jaw=[0,6,5,3,5,4,0,1,3,2,3,3][mouth]
    const a=poseAt(t+.4,0,m,m,'speech',this.index+1,t*1.6%1,0,0,!animated,mouth,jaw)
    portrait(c,id,66,57,id==='capa'?117:106,a,!animated,false,j)
  }
  show(root:HTMLElement,reduced:boolean){
    this.tiles=Array.from(root.querySelectorAll<HTMLButtonElement>('.poseGrid button'))
    this.picker=root.querySelector<HTMLSelectElement>('#actorChoice')!
    this.picker.onchange=()=>this.choose(this.picker.selectedIndex)
    root.querySelector('#previewLine')!.textContent=reduced?'24 espressioni':'Tocca un volto per animarlo'
    this.choose(this.index)
  }
  private choose(i:number){
    this.index=(i+ids.length)%ids.length
    this.picker.selectedIndex=this.index
    this.active=-1
    this.tiles.forEach((b,j)=>{
      b.setAttribute('aria-pressed','false')
      this.draw(j,moods[j],0)
    })
    document.getElementById('castNumber')!.textContent=serial(this.index)+' / '+ids.length+'　✦　24 espressioni'
  }
  step(n:number){this.choose(this.index+n)}
  pick(i:number,t:number,reduced:boolean){
    const on=this.active!==i
    if(this.active>=0){
      this.draw(this.active,moods[this.active],0)
      this.tiles[this.active].setAttribute('aria-pressed','false')
    }
    this.active=on?i:-1
    this.started=t
    this.tiles[i].setAttribute('aria-pressed',String(on))
    if(reduced&&on)this.draw(i,moods[i],.25,true)
  }
  frame(t:number,reduced:boolean){
    if(this.active<0||reduced||t-this.last<1/24)return
    this.last=t
    this.draw(this.active,moods[this.active],t-this.started,true)
  }
}
