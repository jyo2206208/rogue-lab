function threatLabel(route){
 const twist=stats({...run,route}).twist
 return twist?'<small>◆ '+twists[twist].split(' · ')[0]+'</small>':''
}
const enemies=[
 'M3 25V15H7V7L12 13H17L22 7V16H25V24H22V30H18V25H12V30H8V24ZM25 17L30 11V20L25 22Z',
 'M3 24V11H8V6H22V11H27V24H23V17H21V30H15V23H13V30H7V17H6V24Z',
 'M5 15V7H19V17H14V21H25V15H28V26H24V29H5V26H20V24H9V16Z',
 'M1 19V7H5V10H10V6L14 11H17L21 6V10H26V7H31V20L26 16L23 22L20 18L18 25H12L10 18L6 22L5 16Z',
 'M1 18V13H6V7H10L12 2L15 7H18V14L23 6H31L28 19L24 15L21 22H27V19H31V26H24V29H17V25H14V30H9V24H12V18Z'
]
function sprite(hero,type){
 const color=hero?roles[run.role||0][3]:['#adaaef','#f3a561','#aee661','#e68adf','#ff664a'][type]
 const eye=[9,10,7,12,7][type]
 const figure=hero?`<path d="M6 26L3 27L8 14H17V25Z" fill="#d8505b"/>
 <path d="M9 24H13V30H7V28H9ZM16 24H20V28H22V30H16Z" fill="#8876bc"/>
 <path d="M9 16H21V25H9ZM8 6H11V4H19V6H22V16H8Z" fill="${color}"/>
 <path d="M9 9V6H13V5H18V7H13V9ZM11 17H17V19H11Z" fill="white"/>
 <path d="M13 10H23V14H13ZM9 21H20V23H9Z" fill="#191b38"/>
 <path d="M17 11H19V13H17ZM25 18V7L27 4L29 7V18Z" fill="#fff2af"/>
 <path d="M22 17H31V19H22ZM26 19H28V23H26ZM6 16H14V24L10 27L6 24Z" fill="#ffc664"/>
 <path d="M8 18H12V23L10 25L8 23Z" fill="#704984"/>`:
 `<path fill="${color}" d="${enemies[type]}"/>
 <path d="M${eye-2} 12h11v4h-11Z" fill="#3b223b"/><path d="M${eye} 13h2v2h-2Zm5 0h2v2h-2Z" fill="#fff68d"/>
 <path d="M${eye} 16h2v3h-2Zm5 0h2v3h-2Z" fill="white"/>`
 return `<svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">${figure}</svg>`
}
let audioBus
function soundReady(){
 if(!historyBook.sound)return
 try{
  audioBus??=new (window.AudioContext||window.webkitAudioContext)()
  if(audioBus.state==='suspended')audioBus.resume().catch(()=>{})
 }catch{}
}
function tone(frequency,end,length=.13,shape='triangle'){
 if(!historyBook.sound||!audioBus)return
 const osc=audioBus.createOscillator(),volume=audioBus.createGain(),now=audioBus.currentTime
 osc.type=shape
 osc.frequency.setValueAtTime(frequency,now)
 osc.frequency.exponentialRampToValueAtTime(end,now+length)
 volume.gain.setValueAtTime(.0001,now)
 volume.gain.exponentialRampToValueAtTime(.065,now+.008)
 volume.gain.exponentialRampToValueAtTime(.0001,now+length)
 osc.connect(volume).connect(audioBus.destination)
 osc.start(now);osc.stop(now+length)
}
function toggleSound(){
 historyBook.sound=!historyBook.sound
 saveBook();soundReady();tone(440,880)
 render()
}
function arena(enemy){
 const poison=frame.title==='毒发',strike=frame.slot!==-1,back=frame.title.startsWith('敌袭')||frame.title.startsWith('猎隙')
 const effect=poison?'toxin':back?'impact':frame.loss>0?'cut':'ward'
 return `<div class="field arena ${effect}" style="background-image:linear-gradient(#15172f40,#17192f80),url(${[3,0,4,2,6][enemy.type]}.png)">
 <div class="fighter ${!frame.hp?'dead':strike?'rush':back?'hurt':''}">${sprite(true,enemy.type)}${frame.shield?'<i></i>':''}</div>
 <div class="fighter ${!frame.left?'dead':back?'rushLeft':frame.loss?'hurt':''}">${sprite(false,enemy.type)}</div>
 <span class="spark"></span><strong>${frame.title}</strong>
 </div><div class="line">第 ${frame.round} 轮 · 护盾 ${frame.shield} · 毒 ${frame.poison} · ${frame.hits} 刀</div>`+roster(run.deck,'deck')+
 '<div class="roads">'+button(fast?'3× 速度':'1× 速度','fast=!fast;render()')+button(historyBook.sound?'音效开':'音效关','toggleSound()')+button('跳过演出','skipShow=true')+'</div>'
}
