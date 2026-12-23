function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function ally(pt){return team.find(u=>distance(pt,u)<73)}
function onBoss(pt){return pt.y>54-pad*.55&&pt.y<280&&pt.x>26&&pt.x<391}
function intentTarget(){
 if(chosen<0)return null
 if(grab?.type==='card'&&grab.drag)return spells[chosen][1]?ally(grab):onBoss(grab)?'boss':null
 return spells[chosen][1]?team.find(u=>locked(u.slot))||team[0]:'boss'
}
function drawBoss(){
 const a=elapsed,charge=mode==='charge',hit=mode==='spell'&&hitDone&&skill.u==='boss'
 let x=222,y=168-pad*.32+sin(time*2.4)*2,index=0,w=212
 if(mode==='deal'&&turn===1){
  const arrive=ease(elapsed/.55)
  w*=.48+.52*arrive
  y-=44*(1-arrive)
  x-=22*(1-arrive)
  halo(x,y,140*(1-arrive)+28,'#fff29d')
 }
 if(time-heroTap<.3){index=1;y+=4}
 if(charge){
  const progress=clamp((a-.46)/.25),back=ease((a-.84)/.47),t=progress**2-back
  index=a<.46?1:a<.92?2:0
  x=mix(222,Math.min(289,(X[intent.slot]??135)+80),t)+(a<.46?sin(a*94)*2:0)
  y=mix(168-pad*.32,260,t)+(a<.46?12:0)
  w+=t*20
 }
 if(hit){
  const t=clamp((a-.4)/.39);index=t<.86?3:0
  x+=20*sin(Math.PI*t);y-=22*sin(Math.PI*t)
 }
 if(!hp&&mode!=='spell')return
 c.save()
 if(!hp)c.globalAlpha=clamp((.88-a)*3)
 oval(x,y+w*.4,w*.35,11,'#3b231976')
 if(intentTarget()==='boss')glow('#fff9ab',14)
 const r=[index%2*627,Math.floor(index/2)*627,627,627]
 c.drawImage(boss,...r,x-w/2,y-w*r[3]/r[2]/2,w,w*r[3]/r[2])
 c.restore()
}
function petSprite(u,x,y,scale=1){
 const age=time-u.jump,pain=time-u.hit
 if(age<.48)y-=32*sin(Math.PI*age/.48)
 const frame=[0,1,2,1][Math.floor(time*6)%4]
 const index=u.kind===0?(pain<.3||age<.08?2:intent&&locked(u.slot)&&u.life+u.shield<=powerOf(hero)?1:0):u.kind*3+frame
 const w=[128,145,164][u.kind]*scale
 c.save()
 if(pain<.13)glow('#ff5633')
 if(grab?.u===u)glow('#fffb98',12)
 if(u.life<=0)c.globalAlpha=clamp(1-pain*2)
 const float=u.kind?4*sin(time*5+u.kind):Math.max(0,sin(time*3))**3*4
 const [sx,sy,sw,sh]=[
  [30,55,342,325],[409,52,380,328],[833,66,412,314],
  [40,410,315,320],[364,412,475,318],[870,421,367,309],
  [13,750,337,426],[352,750,512,426],[865,750,380,426]
 ][index]
 const h=w*(u.kind===0?.69:u.kind===1?.62:.67)
 const width=sw*h/sh
 c.drawImage(pets,sx,sy,sw,sh,x-width/2,y-h/2-float,width,h)
 c.restore()
}
function drawTeam(state,forecast){
 const merge=mode==='fusion',a=elapsed
 for(const u of team){
  let x=u.x,y=u.y,scale=1
  if(merge&&a<.8){
   const sign=u.slot?-1:1
   const r=92*(1-clamp(a/.8)**3)
   x=mix(200,X[fuseSlot],clamp(a/.8)**3)-sign*r*cos(a*7);y=356-sign*r*.64*sin(a*7)-sin(a*3.92)*42
   scale=1-.42*clamp(a/.8)
  }else if(merge){scale=.4+.6*ease((a-.8)/.3)+.12*sin(Math.PI*clamp((a-.8)/.5))}
  else if(grab?.u===u&&grab.drag){x=grab.x;y=grab.y-15;scale=1.09}
  else if(mode==='swap')x=mix(400-u.x,u.x,ease(a/.34))
  if(time-u.hit<.4)y+=17*sin(Math.PI*(time-u.hit)/.4)
  if(u.life)oval(x,400,46,8,'#253c2366')
  if(!merge&&u.life){
   const projected=state.party.find(p=>p.kind===u.kind)
   const hit=forecast.hits.find(h=>h.slot===u.slot)
   const danger=hit.targeted&&['idle','deal','swap','detail'].includes(mode)
   meter(u.x,279,108,projected.life,u.max,danger?hit.damage:0)
   if(projected.shield)shield(projected,false)
   if(danger&&!hit.remaining)skull(u.x-68,286)
   if(danger)txt(hit.damage?'−'+hit.damage:'格挡',u.x+71,285,15,hit.damage?'#ff9393':ice)
   txt(ownStatus(projected),u.x,308,12)
  }
  petSprite(u,x,y,scale)
 }
}
function scene(){
 if(groupFight())return groupScene()
 world()
 if(mode==="fusion"){drawTeam();txt("冥龙觉醒",200,208,26,gold);return}
 const dest=intentTarget(),state=snapshot()
 if(dest&&energy)applyEffect(state,chosen,dest.slot)
 const forecast=resolve(state)
 if(mode!=='charge')drawBoss()
 drawTeam(state,forecast)
 if(mode==='charge')drawBoss()
 txt(foeName(),200,13-pad*.84,14,'#ffdf96')
 meter(200,25-pad*.84,206,hp,maxHP,hp-state.health)
 if(hp&&team.length&&!['win','loss'].includes(mode)){
  txt('第 '+turn+' 轮  ·  '+caption(state.enemy),200,55-pad*.78,16,attacks()?'#ffcfab':ice)
  txt(enemyStatus(state.enemy),200,76-pad*.72,14,'#ffc2ff')
  if(state.health&&['idle','deal','swap','detail'].includes(mode)){
   X.forEach((x,i)=>{
    if(!locked(i))return
    const h=forecast.hits.find(a=>a.slot===i)
    arrow(i?309:102,151-pad*.26,x,264,i?58:-58,h?.damage?'#ff3f35':'#20abc2',true)
    if(!h)txt('落空',x,285,16)
   })
  }
  if(dest){
   const from=grab?.drag?{x:grab.x,y:grab.y+25}:cardPos(chosen)
   arrow(from.x,from.y-(grab?.drag?0:75),dest==='boss'?220:dest.x,dest==='boss'?205-pad*.32:380,35,'#35edff',false)
  }
 }
 handDraw()
 if(mode==='spell')spellArt()
 if(mode==='fusion'&&elapsed<1.15)halo(X[fuseSlot],350,150*(1-Math.abs(elapsed-.8)), '#ffcb68')
 if(mode==='charge'&&elapsed>.55&&elapsed<.87){
  for(const h of plan.hits.filter(h=>h.targeted)){
   const x=X[h.slot]
   c.save();c.globalAlpha=sin(Math.PI*(elapsed-.55)/.32);glow('#ffbd38')
   poly([[x-27,387],[x+14,293],[x+154,139],[x+48,291]],'#ffdf63','#ffffe2',4)
   c.restore()
  }
 }
 if(mode==='ritual')txt(intent.type==='idle'?'Z z z':caption(hero),200,210,21,ice)
 if(mode==='retaliate')halo(220,350-190*clamp(elapsed/.28),60,'#f574ff')
 if(mode==='idle'){
  if(team.length===2)txt('⇄',200,354,29,cream)
  for(const u of team)txt(roster[u.kind][1]+(acted?'':' ✦'),u.x,415,14,acted?'#bbaac7':ice)
  const hint=chosen>=0?cardHint(chosen)+(spells[chosen][1]?' · 友方':' · 敌方'):toast?.until>time?toast.text:!energy?'法力耗尽 · 仍可换位'+(acted?'':'或放技能'):turn===1?'整备 · 拖魔物换位，点魔物放技能':'整备 · 点勇者看状态，点牌堆查卡'
  txt(hint,200,441+pad*.13,14)
  if(forecast.after<state.health)txt('轮末 −'+(state.health-forecast.after),200,238,15,'#ffcbfa')
 }
 if(mode==='detail')drawDetail()
 if(['win','loss'].includes(mode)){
  rect(0,-pad,400,720+2*pad,'#15162575')
  txt(mode==='win'?'勇者败退！':'魔王城陷落',200,296,38)
  txt(winText(),200,350,18)
 }
}
function spellArt(){
 const a=elapsed,t=clamp(a/.4),id=skill.id
 const x=mix(source.x,skill.u==='boss'?220:skill.u.x,t),y=mix(source.y,skill.u==='boss'?168-pad*.32:356,t)-48*sin(t*Math.PI)
 if(t<1){
  if(id===0){
   c.save();c.translate(x,y);c.rotate(-1.5+t*2.7)
   poly([[0,-65],[9,-36],[6,12],[-6,12],[-9,-36]],'#fffde3','#422936',2)
   rect(-16,10,32,7,'#ffd543');rect(-3,16,6,17,brown);c.restore()
  }else{
   const color=id===2?'#ff650b':ice
   halo(x,y,44,color);oval(x,y,id===2?17:11,id===2?17:11,color);oval(x,y,9,9,'#fffad9')
  }
 }else if(skill.u==='boss'&&a<.64){
  c.save();c.globalAlpha=clamp((.64-a)/.2)
  if(id===0){poly([[134,222],[207,145],[327,88],[231,170]],'#ffffcd','#ffca51',4)}
  else halo(220,168,140,'#ffc124')
  c.restore()
 }
}
function impact(){
 const {u,id}=skill
 const loss=hp-castAfter.health
 hp=castAfter.health;hero=castAfter.enemy;team=castAfter.party
 if(u==='boss'||loss){
  shake=5;blink=.06;rumble(20);sound(180,40,.35,.16,'triangle')
  burst(213,171,id===2?fire:gold,42,215)
  number(240,139,loss?'−'+loss:spells[id][0],'#fff4a5')
 }
 if(u!=='boss'){
  team.find(p=>p.kind===u.kind).jump=time
  burst(u.x,u.y,blue);chord([530,790,1050])
  number(u.x,u.y-44,id===12?roster[u.kind][1]:spells[id][0],ice)
 }
}
function chargeImpact(){
 for(const h of plan.hits.filter(h=>h.targeted)){
  const u=team.find(p=>p.slot===h.slot)
  u.life=h.remaining;u.hit=time;u.shield=0
  burst(u.x,330,h.damage?fire:blue,34);number(u.x,320,h.damage?'−'+h.damage:'格挡',ice)
 }
 shake=7;rumble(28);sound(158,36,.26,.15,'triangle')
}
function finish(win){
 phase(win?'win':'loss')
 if(win){chord([392,493,587,784]);burst(218,162,gold,90,225)}
 else chord([330,247,165])
}
function tick(dt){
 elapsed+=dt
 if(mode==='volley')return groupTick()
 if(mode==='deal'&&elapsed>.58)phase('idle')
 else if(mode==='spell'){
  if(!hitDone&&elapsed>=.4){hitDone=true;impact()}
  if(elapsed>.72){if(!hp)finish(true);else phase('idle')}
 }else if(mode==='swap'&&elapsed>.34)phase('idle')
 else if(mode==='fusion'){
  if(!hitDone&&elapsed>=.8){
   hitDone=true
   const [a,b]=team,d=unit(2,fuseSlot,a.life+b.life,a.max+b.max)
   for(const k of ['shield','riposte'])d[k]=a[k]+b[k]
   for(const k of ['armor','double','plus','curse','thorns'])d[k]=Math.max(a[k],b[k])
   team=[d];shake=7;blink=.16;burst(d.x,345,gold,78,256);chord([440,554,659,880])
  }
  if(elapsed>1.35)endRitual()
 }else if(mode==='charge'||mode==='ritual'){
  if(!hitDone&&elapsed>=.71){
   hitDone=true
   if(attacks())chargeImpact()
   else if(intent.type==='buff'&&!hero.seal){hero.boost=3;burst(220,145,gold);chord([440,660])}
   else if(intent.type==='debuff')for(const u of team){u.curse=4;burst(u.x,u.y,fire);sound(430,155)}
  }
  if(elapsed>1.25){
   team=team.filter(u=>u.life)
   if(!team.length)return finish(false)
   if(plan.counter+plan.poison)phase('retaliate')
   else nextRound()
  }
 }else if(mode==='retaliate'){
  if(!hitDone&&elapsed>=.28){
   hitDone=true;number(218,139,'−'+(hp-plan.after),ice);hp=plan.after;burst(215,162,gold);sound(780,200)
  }
  if(elapsed>.62){if(!hp)return finish(true);nextRound()}
 }
}
function frame(now){
 const dt=Math.min(.045,(now-last)/1000);last=now;time+=dt
 if(mode==="map"||mode==="walking"){mapFrame(dt);requestAnimationFrame(frame);return}
 tick(dt)
 if(mode==='spell'&&!hitDone)burst(mix(source.x,skill.u==='boss'?220:skill.u.x,elapsed/.4),mix(source.y,skill.u==='boss'?168:356,elapsed/.4)-48*sin(elapsed/.4*Math.PI),skill.id===2?fire:blue,2,36)
 shake=Math.max(0,shake-dt*37);blink=Math.max(0,blink-dt)
 c.setTransform(2,0,0,2,0,pad*2);c.imageSmoothingEnabled=false
 c.save()
 if(shake&&!tiny)c.translate(rnd(-shake,shake),rnd(-shake,shake))
 scene();effects(dt);c.restore()
 if(blink&&!tiny)rect(0,-pad,400,720+2*pad,'rgba(255,255,230,'+blink*3+')')
 requestAnimationFrame(frame)
}
