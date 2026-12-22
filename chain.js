const skills=[
 ['🗡️','斩击','打 1 倍攻击'],
 ['🛡️','架盾','叠 8 盾，跨轮保留'],
 ['🪶','疾风','下张牌额外发动一次'],
 ['🐍','淬毒','每次刀伤附加 5 毒，本战叠加'],
 ['🔩','盾锤','打 1 倍攻击，额外打当前盾值，不耗盾'],
 ['⚔️','飞刃','连砍 3 刀，每刀 45% 攻击'],
 ['🍄','菌群','施加 7 毒，再使毒增幅 50%'],
 ['🧪','蒸馏','引爆 3 倍毒伤，保留半数毒'],
 ['🌵','荆棘','叠 5 盾，永久反伤 +7（本战）'],
 ['🧲','磁场','本战每刀产 2 盾，可叠加'],
 ['🔥','熔甲','耗尽护盾，打 2.2 倍盾值 + 10'],
 ['💥','碎星','每累积一次刀伤，打 10 伤，不清计数'],
 ['⚡','雷印','本战每第三刀追加 42 伤，可叠加'],
 ['🩸','血祭','失 5 血，本战攻击 +9，可致死'],
 ['🌙','月食','砍一刀，若敌已半血则打 3 倍'],
 ['🕯️','回春','首次发动恢复 9 血，之后叠 6 盾'],
 ['🌀','回响','重放上一张普通牌，跳过疾风和回响'],
 ['🧊','霜环','本轮敌人每段少打 8，叠 4 盾'],
 ['🕸️','蛛丝','本战每次挨打给敌方 8 毒，可叠加'],
 ['🏹','破阵','打 1.4 倍攻击，本战后续每刀 +4 伤']
]
const relics=['尖牙 · 每次刀伤 +4','龟甲 · 开场 18 盾','毒瓶 · 开场 12 毒','怀表 · 每战首张再发动一次','血杯 · 每胜恢复 9','金秤 · 每胜多 3 金']
const foes=[['🐺','灰狼','双击'],['🗿','岩卫','每刀减伤 5'],['🐍','火蛇','每轮攻击 +3'],['🦇','血蝠','吸取一半实伤'],['🐲','焰龙','第三轮喷火']]
function expedition(){
 return {stage:1,hp:100,gold:4,deck:[0,1,0,1,0,1],bag:[],relics:[],offers:[2,3,4],paths:[0,1],route:0,phase:'draft',log:'点一张牌，换入战阵。左到右自动施放，前后三张交替循环。'}
}
function sample(list,count){
 const pool=list.slice()
 return Array.from({length:count},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
}
const twists=[
 '',
 '镜甲 · 每轮第 4–8 刀各反弹 2 点，可用盾抵挡。先叠盾或改用毒伤。',
 '逆阵 · 本战下排先手。把启动牌调到第 4 格。',
 '铁幕 · 每轮前两刀前的伤害减半，第 2 刀破幕。先出多段攻击。',
 '猎隙 · 每轮若你没有护盾，敌人首击额外打 10。把盾留到轮末。'
]
function stats(run){
 const {stage,paths,route}=run
 const type=paths[route],boss=type===4
 const tier=run.tier||0
 const twist=stage<4||boss&&stage===6?0:boss?[0,0,2,4,3,1][stage/6]:route||stage%3===1?1+(stage+route*2)%4:0
 const max=Math.ceil((35+stage*6+stage**2*.54)*(boss?1.5:route?1.25:1)*(1+tier*.08))
 const attack=Math.ceil((6+stage*.8)*(route?1.22:1)*(1+tier*.07))
 return {type,max,attack,base:10+stage,twist}
}
function intent(enemy,turn){
 const {attack,type}=enemy
 const factor=[[1,1.4,1],[0,2.1,1],[1,1,1],[1.4,1,1],[1,1,2]][type][turn%3]
 return [Math.ceil((attack+(type===2?turn*3:0))*factor/(type===0?2:1)),type===0?2:1]
}
function simulate(run){
 const enemy=stats(run),events=[],has=index=>run.relics.includes(index)
 let hp=run.hp,left=enemy.max,shield=has(1)?18:0,poison=has(2)?12:0,power=enemy.base
 let hits=0,venom=0,thorns=0,armor=0,bolt=0,web=0,pierce=has(0)?4:0,slow=0
 let repeat=has(3)?2:1,previous=-1,round=0,healed=false
 function record(title,slot=-1){
  events.push({title,slot,hp,left,shield,poison,hits,round:round+1})
 }
 let floor=0,roundHits=0,reflected=0
 function damage(value){left=Math.max(floor,left-Math.round(value*(enemy.twist===3&&roundHits<2?.5:1)))}
 function strike(scale){
  hits++
  roundHits++
  damage(Math.max(1,power*scale+pierce-(enemy.type===1?5:0))+(hits%3?0:Math.min(bolt,80)))
  poison+=venom
  shield+=armor+(hits%3?0:stormGuard)
  if(enemy.twist===1&&roundHits>=4&&roundHits<=8){
   const loss=Math.max(0,2-shield)
   reflected+=loss
   hp=Math.max(0,hp-loss)
   shield=Math.max(0,shield-2)
  }
 }
 const used=new Set()
 function drain(id,value){
  if(hp&&!used.has(id))hp=Math.min(100,hp+value)
  used.add(id)
 }
 function combo(count,scale){
  for(let step=0;step<count&&left&&hp;step++)strike(scale)
 }
 let toxicGuard=0,stormGuard=0,leech=0
 const actions=[
  ()=>strike(1),()=>shield+=8,()=>repeat++,()=>venom+=5,
  ()=>{strike(1);damage(shield)},
  ()=>combo(3,.45),
  ()=>poison=Math.ceil((poison+7)*1.5),
  ()=>{damage(poison*3);poison=Math.floor(poison/2)},
  ()=>{shield+=5;thorns+=7},()=>armor+=2,
  ()=>{damage(shield*2.2+10);shield=0},()=>damage(hits*10),
  ()=>bolt+=42,()=>{hp=Math.max(0,hp-5);power+=9},
  ()=>strike(left*2<=enemy.max?3:1),
  ()=>{if(healed)shield+=6;else hp=Math.min(100,hp+9);healed=true},
  ()=>{if(previous>=0)actions[previous]()},
  ()=>{slow+=8;shield+=4},()=>web+=8,
  ()=>{strike(1.4);pierce+=4},
  ()=>combo(2,.85),()=>{strike(1.3);drain(21,8)},
  ()=>shield=Math.floor((shield+16)*1.25),()=>{shield+=10;thorns+=10},
  ()=>{venom+=6;poison+=9},()=>{web+=15;damage(poison)},
  ()=>combo(5,.36),()=>{combo(2,.9);pierce+=5},
  ()=>{thorns+=14;shield+=9},()=>{thorns+=6;damage(thorns*2)},
  ()=>repeat+=2,()=>{shield+=12;repeat++},
  ()=>{bolt+=22;combo(3,.5)},()=>{venom+=5;combo(3,.5)},
  ()=>{shield+=18;thorns+=12},()=>{actions[16]();repeat++},
  ()=>{poison=Math.ceil((poison+12)*1.5);damage(poison*2)},
  ()=>{armor+=4;actions[4]()},()=>{power+=10;drain(38,12)},
  ()=>{shield+=16;thorns+=8;web+=10},()=>{strike(1.3);repeat++},
  ()=>{bolt+=40;damage(hits*12)},()=>{bolt+=36;combo(5,.45);repeat++},
  ()=>{venom+=7;combo(3,.5);poison=Math.ceil(poison*1.5);damage(poison)},
  ()=>{shield+=35;thorns+=25;damage(shield*2.5)},()=>{venom+=6;combo(5,.45)},
  ()=>{shield+=24;damage(shield*3);shield=Math.floor(shield/2)},
  ()=>{bolt+=48;combo(2,.9)},()=>{power+=19;combo(2,1.5);drain(48,15)},
  ()=>{poison+=8;toxicGuard+=1;shield+=8},
  ()=>{bolt+=18;stormGuard+=6;combo(2,.6)},
  ()=>{leech+=2;thorns+=8;shield+=10},
  ()=>{poison+=6;damage(poison*2);drain(52,Math.min(poison,15))},
  ()=>{damage(hits*6);shield+=Math.min(30,hits*3+6)},
  ()=>{strike(1.1);poison+=Math.min(40,Math.ceil((100-hp)/2)+5)},
  ()=>{poison+=15;toxicGuard+=2;web+=12;damage(shield+poison)},
  ()=>{bolt+=30;stormGuard+=10;combo(4,.65);damage(shield)},
  ()=>{shield+=12;damage(Math.min(65,shield))},
  ()=>{poison+=8;strike(1);damage(poison)},
  ()=>{combo(2,.75);repeat++}
 ]
 for(;hp&&left&&round<12;round++){
  slow=0
  roundHits=0
  floor=enemy.type===4&&run.stage>=18&&round===0?Math.ceil(enemy.max*.6):0
  if(enemy.type===4&&run.stage>=24&&round===1)floor=Math.ceil(enemy.max*.3)
  const support=run.support?.turn===round+1
  for(let pos=support?-1:0;pos<3&&left&&hp;pos++){
   const slot=pos<0?-2:(round+Number(enemy.twist===2))%2*3+pos,card=pos<0?run.support.card:run.deck[slot],copies=repeat
   reflected=0
   repeat=1
   for(let count=0;count<copies&&hp&&left;count++)actions[card]()
   record((pos<0?'援军 · ':'')+skills[card][1]+(copies>1?' ×'+copies:'')+(card===16?(previous<0?' · 无目标':' → '+skills[previous][1]):'')+(reflected?' 反弹 −'+reflected:''),slot)
   if(![2,16,30,31,35,40,42,59].includes(card))previous=card
   repeat=Math.min(repeat,8)
  }
  if(!left||!hp)break
  if(enemy.type===4&&run.stage>=18)poison=Math.floor(poison*.65)
  if(poison){damage(poison);shield+=Math.min(24,Math.ceil(poison*toxicGuard/3));record('毒发')}
  if(floor&&left===floor)record('龙鳞锁血 · 换排破阵')
  const [value,times]=intent(enemy,round)
  for(let count=0;count<times&&hp&&left;count++){
   const exposed=enemy.twist===4&&!count&&!shield&&value>0
   const raw=Math.max(0,value+(exposed?10:0)-slow),loss=Math.max(0,raw-shield)
   shield=Math.max(0,shield-raw)
   hp=Math.max(0,hp-loss)
   if(enemy.type===3)left=Math.min(enemy.max,left+Math.floor(loss/2))
   damage(thorns)
   if(hp&&thorns&&leech)hp=Math.min(100,hp+Math.min(6,leech))
   poison+=web
   record(value?(exposed?'猎隙 −':'敌袭 −')+loss:'敌方蓄势')
  }
 }
 return {events,hp,left,win:hp>0&&!left}
}
function reward(run,result){
 delete run.support
 delete run.forgeUndo
 delete run.redraw
 run.hp=result.hp
 run.log=result.events.at(-1).round+' 轮 · '+foes[stats(run).type][1]
 if(!result.win){run.phase='loss';run.log+=run.hp?' · 12 轮超时':' · 生命耗尽';return}
 if(run.stage===30){run.phase='win';return}
 const boss=run.stage%6===0
 const heal=Math.min(100-run.hp,(boss?30:run.route?0:6)+(run.relics.includes(4)?9:0))
 const gold=(boss||run.route?6:2)+(run.relics.includes(5)?3:0)
 run.hp+=heal;run.gold+=gold
 run.log+=' · 回血 '+heal+' · 金币 +'+gold
 run.stage++;run.route=0
 run.paths=run.stage%6===0?[4]:sample([0,1,2,3],2)
 run.stationUsed=false
 if(boss){
  run.phase='relic'
  run.offers=sample(relics.map((item,index)=>index).filter(index=>!run.relics.includes(index)),2)
 }else if(run.stage%3===1)crossroads(run)
 else{
  run.phase=run.stage%3===2?'event':'draft'
  run.offers=draftCards(run)
 }
}
function draftCards(run){
 const local=sample(regions[run.road.region][2],2)
 const pool=Array.from({length:18},(_,index)=>index+2).filter(card=>!local.includes(card))
 return [...local,...sample(pool,1)]
}
