const cards=[
 ['⚔️','双重斩','每次再砍一刀，造成 60% 攻击伤害'],
 ['🧪','毒刃','每刀叠 4 毒，回合末按总层数扣血，不清空'],
 ['🌵','尖刺甲','每次挨打反伤 13，且少受 2 点伤害'],
 ['🗡️','磨刀石','每刀攻击 +6，连击同样生效'],
 ['⚡','雷鸣','每打满 3 刀，追加 36 点雷伤'],
 ['🩸','饮血','每刀恢复 2 生命，包括连击'],
 ['💥','暴击','每第三刀伤害再加 200%'],
 ['🛡️','铁壁','每次受击减伤 4，至少受到 1 点'],
 ['🔥','狂热','每过一回合，本场攻击再加 5'],
 ['🍄','毒爆','每回合末引爆现有毒层 2 倍伤害，另叠 2 毒'],
 ['💎','水晶心','抽到时恢复 12 生命'],
 ['🌙','伏击','本轮第一刀 +24 攻击'],
 ['🪓','处决','敌人半血以下时，每刀伤害 +150%'],
 ['🦇','噬魂','抽到时本场攻击永久叠加 5']
]
const monsters=[['🟢','苔球','普通攻击'],['🐺','灰狼','每回合两次撕咬'],['🦇','血蝠','吸取一半伤害回血'],['🗿','岩卫','每刀抵消 4 点伤害'],['🐍','赤蛇','每回合攻击再加 3'],['🐲','焰龙','喷火造成双倍伤害']]
const root=document.querySelector('main')
const slot='expedition-deck-1'
function fresh(){return {deck:Deck.start(),stage:1,hp:100,max:100,attack:12,ranks:cards.map(()=>0),offers:[0,1,2],gold:5,route:0,paths:[1,3],plan:[0,1,2],log:'选牌加入牌组，首战必抽新牌。每轮自动打出 3 张，仅本轮生效。',type:1}}
let state=fresh(),fast=false,busy=false,storage=true
try{state=JSON.parse(localStorage.getItem(slot))||state}catch{storage=false}
function save(){try{localStorage.setItem(slot,JSON.stringify(state))}catch{storage=false}}
function draft(){
 const pool=cards.map((card,index)=>index).filter(index=>state.deck.list.filter(card=>card.type===index).length<3)
 state.offers=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
}
const tactics=['猛攻','蓄力','格挡']
const patterns=[[1,1,1],[1,1.5,1],[1.8,1,1],[0,2.5,1],[1,1,1.5],[1,1,2]]
let piles=null
function label(card){return cards[card.type][1]+(card.level>1?' +'+(card.level-1):'')}
function manage(uid,operation){
 if(busy||state.end)return
 const cost=Deck.edit(state.deck,uid,operation,state.gold)
 if(cost===null)return
 state.gold-=cost
 save()
 draw()
 document.querySelector('#library').open=true
}
function starter(){
 if(state.stage!==1||state.started)return ''
 return `<details><summary>自选开局 · 从 14 种牌里挑 5 张</summary>
 <small>选 5 种不同的牌。战前仍可再拿一张或跳过。确认后本局不能重选。</small>
 <div class="grid">${cards.map(([icon,name,desc],index)=>`<label><input type="checkbox" name="start" value="${index}" onchange="countStarter()">${icon}${name}<br><small>${desc}</small></label>`).join('')}</div>
 <button id="applyStarter" class="wide" onclick="applyStarter()" disabled>已选 0 / 5</button></details>`
}
function countStarter(){
 const count=document.querySelectorAll('input[name=start]:checked').length
 const button=document.querySelector('#applyStarter')
 button.disabled=count!==5
 button.textContent=count===5?'确认初始牌组':'已选 '+count+' / 5'
}
function applyStarter(){
 const selected=Array.from(document.querySelectorAll('input[name=start]:checked'),input=>Number(input.value))
 if(state.stage!==1||state.started||selected.length!==5)return
 change(()=>{
  state.deck=Deck.start(selected)
  state.started=true
  state.log='初始牌组已确定。可在管理牌组中指定首抽。'
 })
}
function library(){
 const {list,lead}=state.deck
 return `<details id="library"><summary>📚 管理牌组 · ${list.length} 张 ｜ 首抽：${label(list.find(card=>card.uid===lead))}</summary>
 <small>每战洗牌，指定牌必在首轮。每轮抽 3 张自动打出，轮末弃掉；抽空时洗回弃牌。同名叠加，强化一次效果加一倍，最高三倍。最低保留 3 张。</small>
 ${list.map(card=>`<article><b>${cards[card.type][0]} ${label(card)}</b> · ${cards[card.type][2]}<div class="roads">${['首抽','升级 5金','移除 3金'].map((name,op)=>`<button onclick="manage(${card.uid},${op})" ${Deck.cost(state.deck,card.uid,op,state.gold)===null?'disabled':''}>${op===0&&lead===card.uid?'★ 已锁定':name}</button>`).join('')}</div></article>`).join('')}</details>`
}
let chosen=-1,swap=-1
function change(action){
 if(busy||state.end)return
 action()
 save()
 draw()
}
function arrange(pos){
 if(swap<0){swap=pos;return}
 const plan=state.plan
 ;[plan[pos],plan[swap]]=[plan[swap],plan[pos]]
 swap=-1
}
function shop(cost,action){
 if(state.gold<cost)return
 change(()=>{state.gold-=cost;action()})
}
function intent(enemy,pos){
 const value=patterns[state.type][pos]
 if(!value)return '蓄势'
 return Math.ceil((enemy.attack+(state.type===4?pos*3:0))*value)+(state.type===1?' ×2':'')+' 伤'
}
function prepare(enemy,deck){
 const {stage,paths,route,plan,gold,hp,max}=state
 return `<div class="roads">${paths.map((type,index)=>`<button class="${route===index?'on':''}" onclick="change(()=>{state.route=${index};state.type=${type}})">${type===5?'首领 · +35 血 / 6 金':(index?'精英 ':'安全 ')+monsters[type][1]+(index?' · 6 金':' · +8 血 / 2 金')}</button>`).join('')}</div>
 <div class="line">${state.log}</div>
 <b>敌方意图 ↓　点两格交换我方战术</b>
 <div class="roads">${plan.map((move,pos)=>`<button class="${swap===pos?'on':''}" onclick="change(()=>arrange(${pos}))"><small>${pos+1} · ${intent(enemy,pos)}</small><br>${tactics[move]}</button>`).join('')}</div>
 <small>三轮循环：猛攻伤害 ×1.6；蓄力打半伤，下轮攻击 ×2；格挡打半伤，受伤 −80%。仅影响刀伤。</small>
 <header><b>三选一 · 加入牌组</b><span>● ${gold} 金</span></header>
 ${starter()}${library()}<div class="cards">${deck}</div>
 <div class="roads"><button onclick="refresh()" ${gold<3?'disabled':''}>换牌 3金</button><button onclick="shop(4,()=>state.hp=Math.min(state.max,state.hp+30))" ${gold<4||hp===max?'disabled':''}>回血30 · 4金</button><button onclick="shop(8,()=>state.attack+=4)" ${gold<8?'disabled':''}>攻击+4 · 8金</button></div>
 <button class="wide" onclick="change(()=>chosen=-2)">跳过加牌 · 保持精简</button><div class="tray"><button class="primary" onclick="battle(chosen)" ${chosen===-1?'disabled':''}>${chosen===-1?'先选一张能力牌':chosen===-2?'跳过并开战':'带上「'+cards[chosen][1]+'」自动开战'}</button></div>`
}
function encounter(){
 const stage=state.stage,boss=stage%6===0
 const max=Math.round((38+stage*6+stage*stage*.65)*(boss?1.6:state.route?1.38:1))
 const attack=Math.ceil((6+stage*1.18)*(state.route?1.25:1)/(state.type===1?2:1))
 return {max,hp:max,attack,poison:0}
}
function draw(enemy=encounter(),message='',motion='',number=''){
 const {stage,hp,max,type,ranks,offers,end}=state
 const [icon,name,trait]=monsters[type]
 const palette=[['#513b73','#dfbaff'],['#185550','#87f0cf'],['#694135','#ffca8a']]
 const bar=(label,value,limit,style='')=>`<div class="${style}">${label} · ${value}/${limit}<progress value="${value}" max="${limit}"></progress></div>`
 const deck=offers.map((index,pos)=>{
  const [symbol,title,text]=cards[index]
  const [tone,edge]=palette[pos]
  return `<button style="--tone:${tone};--edge:${edge}" class="${chosen===index?'picked':''}" onclick="change(()=>chosen=${index})"><i>${symbol}</i><b>${title}</b>${text}<small>已有 ${state.deck.list.filter(card=>card.type===index).length} 张</small></button>`
 }).join('')
 root.innerHTML=`<header><a href="./index.html#hall">‹ 大厅</a><b>无尽远征 · ${stage}/30</b><button onclick="speed(this)">${fast?'3':'1'}×</button></header>
 <div class="bars">${bar('骑士',hp,max)}${bar(name,enemy.hp,enemy.max,'enemy')}</div>
 <div class="field" ${busy||end?'':'hidden'}><span class="sprite ${!hp?'dead':motion==='hit'?'hit':''}">🧝</span><span class="sprite ${!enemy.hp?'dead':motion==='back'?'back':''}">${icon}</span><span class="float" style="${motion==='back'?'left':'right'}:15%">${number}</span></div>
 <div class="line">攻击 ${state.attack+ranks[3]*6}　·　${type===5?'首领 ':''}${name} ⚔ ${enemy.attack}　${trait}</div>
 ${busy?`<article aria-live="polite">${message}<br>本轮：${piles.hand.map(label).join(" · ")}<br>抽牌 ${piles.draw.length} · 弃牌 ${piles.discard.length} · ☠ 毒层 ${enemy.poison} · 自动交战中</article>`:end?`<article><h1>${end}</h1>${state.log}</article><button class="primary" onclick="resetRun()">再来一局</button>`:
 prepare(enemy,deck)}
 <div class="kit">${ranks.map((rank,index)=>rank?cards[index][0]+cards[index][1]+' ×'+rank:'').filter(Boolean).join('　')||'牌库共 '+state.deck.list.length+' 张'} </div>
 ${busy?'':'<details><summary>战斗规则与重开</summary>每轮我方先手，安全路线恢复 8 生命，精英血量增加 38%、攻击提高 25%，不回血，首领战后恢复 35。每六关挑战首领。每胜一场基础攻击 +2。金币可跨关保留。中途退出会回到本战选牌前。<button class="wide" onclick="resetRun()">重新开局</button></details>'}
 ${storage?'':'无法保存，退出会丢失进度'}`
}
function speed(button){fast=!fast;button.textContent=fast?'3×':'1×'}
function resetRun(){if(!busy&&(state.end||confirm('放弃本次远征？'))){state=fresh();save();draw()}}
function refresh(){shop(3,()=>{chosen=-1;draft()})}
const pause=()=>new Promise(resolve=>setTimeout(resolve,fast?150:500))
async function battle(index){
 if(busy||state.end||(index!==-2&&!state.offers.includes(index)))return
 busy=true
 chosen=swap=-1
 window.scrollTo(0,0)
 const enemy=encounter(),rank=state.ranks,type=state.type
 if(index!==-2)Deck.add(state.deck,index,state.stage===1&&!state.started)
 piles=Deck.shuffle(state.deck)
 let soul=0
 let hits=0,round=0
 while(state.hp&&enemy.hp){
  round++
  Deck.next(piles)
  rank.fill(0)
  for(const card of piles.hand)rank[card.type]+=card.level
  soul+=rank[13]*5
  state.hp=Math.min(state.max,state.hp+12*rank[10])
  const pos=(round-1)%3,move=state.plan[pos]
  const charge=round>1&&state.plan[(pos+2)%3]===1
  const power=(state.attack+soul+6*rank[3]+5*rank[8]*(round-1))*(move===0?1.6:.5)*(charge?2:1)
  for(let blade=0;blade<=rank[0]&&enemy.hp;blade++){
   hits++
   const crit=hits%3===0?rank[6]:0,bolt=hits%3===0?36*rank[4]:0
   const execute=enemy.hp*2<=enemy.max?rank[12]:0
   const damage=Math.max(1,Math.round((power+(blade?0:24*rank[11]))*(blade?.6:1)*(1+2*crit)*(1+execute*1.5))-(type===3?4:0))+bolt
   enemy.hp=Math.max(0,enemy.hp-damage)
   enemy.poison+=rank[1]*4
   state.hp=Math.min(state.max,state.hp+rank[5]*2)
   draw(enemy,`第 ${round} 回合 · ${tactics[move]}${charge?" ×2":""} · ${blade?'连斩':'挥剑'} ${crit?'暴击！':''}${bolt?'⚡ 雷鸣 +'+bolt:''}${rank[5]?' 吸血':''}`,'hit','−'+damage)
   await pause()
  }
  if(enemy.hp&&(enemy.poison||rank[9])){
   enemy.poison+=rank[9]*2
   const damage=enemy.poison*(1+rank[9]*2)
   enemy.hp=Math.max(0,enemy.hp-damage)
   draw(enemy,rank[9]?'毒爆！':'毒素侵蚀','poison','☠ −'+damage)
   await pause()
  }
  for(let bite=0;patterns[type][pos]&&bite<(type===1?2:1)&&enemy.hp&&state.hp;bite++){
   const fire=type===5&&round%3===0
   const damage=Math.max(1,Math.ceil(Math.ceil(enemy.attack*patterns[type][pos])*(move===2?.2:1))-rank[2]*2-rank[7]*4)
   state.hp=Math.max(0,state.hp-damage)
   enemy.hp=Math.max(0,Math.min(enemy.max,enemy.hp+(type===2?Math.floor(damage/2):0))-rank[2]*13)
   draw(enemy,(fire?'烈焰吐息':'敌方攻击')+(rank[2]?' · 反伤 '+rank[2]*13:''),'back','−'+damage)
   await pause()
  }
  if(type===4)enemy.attack+=3
 }
 busy=false
 rank.fill(0)
 state.log=`${round} 回合${state.hp?'击败':'败给'}${monsters[type][1]} · 共出刀 ${hits} 次`
 if(!state.hp||state.stage===30)state.end=state.hp?'远征通关':'远征止步'
 else{
  const heal=Math.min(state.max-state.hp,type===5?35:state.route?0:8)
  state.hp+=heal;state.attack+=2;state.stage++
  state.log+=' · 恢复 '+heal+' 生命'
  const earned=type===5||state.route?6:2
  state.gold+=earned
  state.log+=' · +'+earned+' 金'
  const safe=1+Math.floor(Math.random()*4)
  state.paths=state.stage%6===0?[5]:[safe,1+(safe+Math.floor(Math.random()*3))%4]
  state.route=0
  state.type=state.paths[0]
  draft()
 }
 save();draw(state.end?enemy:encounter())
}
draw()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
