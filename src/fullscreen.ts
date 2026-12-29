const doc=document as Document & {
  webkitFullscreenElement?:Element
  webkitExitFullscreen?:()=>Promise<void>|void
}
const root=doc.documentElement as HTMLElement & {webkitRequestFullscreen?:()=>Promise<void>|void}
export const isFull=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement)

function icon(active:boolean){
  return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="'+
    (active?'M1 6H6V1M12 1V6H17M17 12H12V17M6 17V12H1':'M2 7V2H7M11 2H16V7M16 11V16H11M7 16H2V11')+'"/></svg>'
}
export function fullButton(compact=false){
  const on=isFull(),label=on?'Esci da schermo intero':'Schermo intero'
  const text=compact?'':'<span>'+(on?'In finestra':label)+'</span>'
  return '<button class="key expand'+(compact?' tiny':'')+'" data-act="full" aria-keyshortcuts="F" aria-label="'+label+'" title="'+label+' (F)">'+text+icon(on)+'</button>'
}
export function syncFull(){
  const on=isFull(),label=on?'Esci da schermo intero':'Schermo intero'
  for(const button of document.querySelectorAll<HTMLButtonElement>('[data-act="full"]')){
    button.setAttribute('aria-label',label)
    button.title=label+' (F)'
    const text=button.querySelector('span')
    if(text)text.textContent=on?'In finestra':label
    button.querySelector('svg')!.outerHTML=icon(on)
  }
}
export async function toggleFull(notice:(text:string)=>void){
  try{
    if(isFull()){
      if(doc.exitFullscreen)await doc.exitFullscreen()
      else await doc.webkitExitFullscreen?.()
    }else if(root.requestFullscreen)await root.requestFullscreen()
    else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen()
    else notice('Usa Schermo intero dal menu del browser')
  }catch{
    notice('Apri il gioco in una scheda e usa Schermo intero del browser')
  }
}
