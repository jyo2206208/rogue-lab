const roster=[
 ['魔胶怪','凝胶壁','自身护盾 +10，反伤 +8','软体','每次受到攻击先减免 4 点'],
 ['赤焰幼龙','吐息','对勇者造成 12 点技能威力','猎咒','勇者有减益时，吐息额外 +8'],
 ['冥龙','深渊吐息','获得 6 盾，造成 18 点技能威力','逆鳞','被攻击且存活时反击 12 点']
]
// Name, ally target, short effect, rune
const spells=[
 ['魔刃',false,'伤害 16'],['寒盾',true,'本轮盾 +12'],['狱火',false,'伤害 24'],
 ['狂热',true,'技能威力 +8',13],['荆棘',true,'反伤 +10',8],['再生',true,'恢复 12 血',15],
 ['战意',true,'技能威力 ×2',12],['衰弱',false,'攻击 −7',3],['破绽',false,'受伤 ×1.5',19],
 ['封魔',false,'清强化 · 禁强化',17],['蚀骨',false,'轮末 12 毒',6],['坚甲',true,'减伤 +5',22]
]
const hands=[[1,3,7,0],[4,5,8,2],[9,6,10,11]]
const X=[108,292]
let intent,hero,acted,focus,plan,castAfter,fuseSlot
function intentAt(n){
 const i=(n-1)%6,bonus=2*Math.floor((n-1)/6)
 return [
  {type:'single',slot:1,power:16+bonus},
  {type:'all',power:10+bonus},
  {type:'buff'},
  {type:'single',slot:0,power:19+bonus},
  {type:'debuff'},
  {type:'idle'}
 ][i]
}
function unit(kind,slot,life,max){
 return {kind,slot,x:X[slot],y:356,life,max,shield:0,jump:-1,hit:-2,plus:0,thorns:0,double:0,armor:0,curse:0,riposte:0}
}
function snapshot(){return {party:team.map(u=>({...u})),enemy:{...hero},health:hp}}
function mult(e,n){return Math.floor(n*(e.open?1.5:1))}
function activeDamage(u,e){
 const base=u.kind===1?12+((e.weak||e.open||e.seal||e.poison)?8:0):u.kind===2?18:0
 return mult(e,(base+u.plus)*(u.double?2:1))
}
function applyEffect(state,id,slot){
 const e=state.enemy,u=state.party.find(x=>x.slot===slot)
 switch(id){
  case 0:case 2:state.health-=mult(e,id===0?16:24);break
  case 1:u.shield+=12;break
  case 3:u.plus=8;break
  case 4:u.thorns=10;break
  case 5:u.life=Math.min(u.max,u.life+12);break
  case 6:u.double=1;break
  case 7:e.weak=2;break
  case 8:e.open=2;break
  case 9:e.boost=0;e.seal=2;break
  case 10:e.poison=2;break
  case 11:u.armor=5;break
  case 12:
   if(!u.kind){u.shield+=10;u.riposte=(8+u.plus)*(u.double?2:1)}
   else{
    state.health-=activeDamage(u,e)
    if(u.kind===2)u.shield+=6
   }
 }
 state.health=Math.max(0,state.health)
 return state
}
function attacks(){return intent.type==='single'||intent.type==='all'}
function locked(slot){return intent.type==='all'||(intent.type==='single'&&intent.slot===slot)}
function powerOf(e){return Math.max(0,(intent.power||0)+(e.boost?8:0)-(e.weak?7:0))}
function caption(e){
 const n=powerOf(e)
 switch(intent.type){
  case 'single':return '圣剑斩 · '+(intent.slot?'右':'左')+'位 '+n
  case 'all':return '圣光横扫 · 全体 '+n
  case 'buff':return e.seal?'封魔 · 祈祷失效':'祈祷 · 攻击 +8 两轮'
  case 'debuff':return '圣印 · 全体易伤 +5 三轮'
  case 'idle':return '发呆 · 不行动'
 }
}
function resolve(state){
 const e=state.enemy
 let counter=0
 const hits=state.party.map(u=>{
  const targeted=state.health>0&&locked(u.slot)
  const raw=targeted?Math.max(0,powerOf(e)+(u.curse?5:0)-u.armor-(u.kind===0?4:0)):0
  const damage=Math.max(0,raw-u.shield),remaining=Math.max(0,u.life-damage)
  if(targeted&&remaining)counter+=mult(e,u.thorns+u.riposte+(u.kind===2?12:0))
  return {targeted,damage,remaining,slot:u.slot}
 })
 const poison=e.poison&&hits.some(h=>h.remaining)?mult(e,12):0
 return {hits,counter,poison,after:Math.max(0,state.health-counter-poison)}
}
function enemyStatus(e){
 return [e.boost&&'攻↑'+e.boost,e.weak&&'弱'+e.weak,e.open&&'破'+e.open,e.seal&&'封'+e.seal,e.poison&&'毒'+e.poison].filter(Boolean).join(' ')
}
function ownStatus(u){
 return [u.plus&&'攻+8',u.double&&'×2',(u.thorns+u.riposte)&&'刺'+(u.thorns+u.riposte),u.armor&&'甲5',u.curse&&'易伤'+u.curse].filter(Boolean).join(' ')
}
function swap(){
 if(team.length!==2)return
 for(const u of team){u.slot=1-u.slot;u.x=X[u.slot];u.jump=time}
 chosen=-1;toast=null;chord([410,615]);phase('swap')
}
function nextRound(){
 for(const u of team){u.shield=0;u.riposte=0;u.curse=Math.max(0,u.curse-1)}
 for(const k of Object.keys(hero))hero[k]=Math.max(0,hero[k]-1)
 turn++;deal()
}
function startEnemy(){
 chosen=-1;toast=null;plan=resolve(snapshot())
 phase(attacks()?'charge':'ritual')
 sound(160,52,.3)
}
const notes=['魔刃 · 造成 16 伤害','寒盾 · 本轮护盾 +12','狱火 · 造成 24 伤害','狂热 · 主动威力 +8，持续本战','荆棘 · 挨打后反伤 10，持续本战','再生 · 恢复 12 生命','战意 · 主动威力翻倍，持续本战','衰弱 · 勇者攻击 −7，持续两轮','破绽 · 勇者受伤 ×1.5，持续两轮','封魔 · 清攻击强化，禁强化两轮','蚀骨 · 轮末毒伤 12，持续两轮','坚甲 · 减伤 5，持续本战']
function cardHint(id){return notes[id]}
function detail(u){focus=u;chosen=-1;phase('detail')}
function drawDetail(){
 rect(0,-pad,400,720+2*pad,'#080516b0')
 const deck=focus==='deck'
 const y=deck?101:182
 rect(28,y,344,720-y*2,'#e0ae59');rect(30,y+2,340,716-y*2,'#22152eef')
 if(deck){
  txt('魔典 · 每轮四张，三轮循环',200,132,18)
  notes.forEach((n,i)=>txt(n,200,169+i*33,14,spells[i][1]?ice:cream))
  txt('同名增益不叠加 · 减益刷新持续时间',200,576,14)
 }else if(focus==='boss'){
  txt(caption(hero),200,216,20)
  const rows=['单体锁阵位，空位落空。全体攻击无法躲开。','祈祷强化攻击，圣印令魔物额外受伤。','圣印 · 受击 +5　数字代表剩余轮数',enemyStatus(hero)||'无','攻↑ 加攻 8　弱 减攻 7　破 受伤 ×1.5','封 禁强化　毒 轮末受伤 12','下轮 · '+['全体横扫','强化','左位斩击','全体圣印','发呆','右位斩击'][((turn-1)%6)]]
  rows.forEach((v,i)=>txt(v,200,260+i*36,14,i===3?ice:cream))
 }else{
  const u=focus,r=roster[u.kind],bonus=(8+u.plus)*(u.double?2:1)
  txt(r[0]+' · '+(u.slot?'右位':'左位'),200,210,21)
  txt('主动 · '+r[1],200,246,16,ice)
  txt(!u.kind?'自身 +10 盾，本轮反伤 '+bonus:(u.kind===2?'自身 +6 盾，':'')+'对勇者造成 '+activeDamage(u,hero)+' 伤害',200,272,15)
  txt('被动 · '+r[3],200,305,16,'#ffd680')
  txt(r[4],200,329,15)
  txt(ownStatus(u)||'无额外状态',200,354,14)
  rect(56,377,288,49,acted?'#54465d':'#285482')
  txt(acted?'本轮已指挥':'发动 '+r[1]+' · 全队每轮一次',200,401,16)
  if(team.length===2){
   rect(56,445,288,46,'#722d54')
   txt('融合冥龙 · 保留'+(u.slot?'右':'左')+'位',200,468,16)
   txt('合并生命与护盾，同名强化取较高值',200,511,13)
  }
 }
 txt('轻触空白收起',200,720-y-19+(deck?0:48),13)
}
function detailTap(p){
 const u=focus
 phase('idle')
 if(typeof u==='string'||p.x<56||p.x>344)return
 if(p.y>=377&&p.y<=426&&!acted){
  acted=true;use(12,u)
 }else if(team.length===2&&p.y>=445&&p.y<=491){
  fuseSlot=u.slot;phase('fusion');sound(180,1110,.81,.07,'triangle')
 }
}
