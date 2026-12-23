function point(e){
 const r=cv.getBoundingClientRect()
 return {x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*(720+2*pad)/r.height-pad}
}
function use(id,u){
 if(!u)return
 if(id!==12){
  if(!energy||!hand.includes(id))return
  handBefore=[];for(const i of hand)handBefore[i]=cardPos(i)
  source=cardPos(id);energy--;hand.splice(hand.indexOf(id),1)
 }else{source={x:u.x,y:u.y};handBefore=[]}
 skill={id,u};chosen=-1;toast=null
 castAfter=applyEffect(snapshot(),id,u.slot)
 phase('spell');sound(270,880,.25,.045,'triangle')
}
function unlock(){
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}
}
cv.onpointerdown=e=>{
 if(!e.isPrimary||grab)return
 const p=point(e)
 unlock()
 if(mode==='map')return mapTap(p)
 if(mode==='walking'||mode==='fusion')return
 if(mode==='win'||mode==='loss')return battleExit(mode==='win')
 if(p.y<59-pad*.65&&p.x>333){if(mode==='idle')battleMenu();return}
 if(p.y<59-pad*.65&&p.x<67){muted=!muted;sound(600,880);return}

 if(mode==='detail')return detailTap(p)
 if(mode!=='idle')return
 if(groupFight())return squadDown(e,p)
 const u=ally(p)
 if(chosen!==-1){
  if(spells[chosen][1]&&u)return use(chosen,u)
  if(!spells[chosen][1]&&onBoss(p))return use(chosen,'boss')
 }
 const id=hand.find(n=>Math.abs(p.x-cardPos(n).x)<47&&Math.abs(p.y-cardPos(n).y+(chosen===n?22:0))<76)
 const down={...p,start:p,pointer:e.pointerId,drag:false,tilt:0}
 if(id!==undefined){
  if(!energy){say('魔力耗尽 · 可换位或结算');return}
  grab={...down,type:'card',id,old:chosen};chosen=id;returning=null
  sound(410,595,.1)
 }else if(team.length===2&&Math.abs(p.x-200)<30&&Math.abs(p.y-354)<30)return swap()
 else if(u){
  chosen=-1;grab={...down,type:'pet',u}
  sound(340,500,.12)
 }else{
  chosen=-1
  if(onBoss(p))return detail('boss')
  if(p.y>615+pad*.7&&p.x>280)return startEnemy()
  if(p.y>620+pad*.7&&p.x<112)return detail('deck')
 }
 if(grab)cv.setPointerCapture(e.pointerId)
}
function overOther(){return grab?.drag&&team.some(u=>u!==grab.u&&distance(grab,u)<85)}
function move(e){
 if(!grab||grab.pointer!==e.pointerId)return
 const p=point(e)
 if(distance(grab.start,p)>8)grab.drag=true
 grab.tilt=.66*grab.tilt+.34*Math.max(-.25,Math.min(.25,(p.x-grab.x)*.03))
 if(groupFight()){Object.assign(grab,p);return}
 const was=grab.type==='card'?intentTarget():overOther()
 Object.assign(grab,p)
 const now=grab.type==='card'?intentTarget():overOther()
 if(now&&!was){sound(730,910,.065,.04);rumble(9)}
}
cv.onpointermove=move
cv.onpointerup=e=>{
 if(!grab||grab.pointer!==e.pointerId)return
 move(e)
 const g=grab
 if(groupFight()){grab=null;return squadUp(g,point(e))}
 if(g.type==='card'){
  if(g.drag){
   const target=intentTarget()
   if(target)use(g.id,target)
   else{chosen=-1;returning={id:g.id,x:g.x,y:g.y+63,t:time};sound(490,195)}
  }else if(g.id===g.old)use(g.id,intentTarget())
 }else if(overOther())swap()
 else if(!g.drag)detail(g.u)
 grab=null
}
function cancel(){grab=null;chosen=-1}
cv.onpointercancel=cancel
cv.onlostpointercapture=()=>{if(grab)cancel()}
window.addEventListener('blur',cancel)
Promise.all([field,boss,pets,cards,runes].map(i=>i.decode())).then(()=>{
 document.querySelector('#load').remove();resume();requestAnimationFrame(frame)
}).catch(()=>{document.querySelector('#load').textContent='素材未载入，请打开单文件版'})
