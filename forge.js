const recipes=[
 [0,null,'⚔️','双牙','两刀，每刀 85% 攻击'],
 [0,null,'🩸','饮月','打 1.3 倍攻击，首次发动吸 8 血'],
 [1,null,'🏰','壁垒','叠 16 盾，现有盾再增幅 25%'],
 [1,null,'🪨','刺墙','叠 10 盾，本战反伤 +10'],
 [3,null,'🧬','孢子','每刀额外叠 6 毒，立即加 9 毒'],
 [3,null,'🕷️','毒血','受击叠 15 毒，立即结算一次毒伤'],
 [5,null,'🪭','风轮','五刀，每刀 36% 攻击'],
 [5,null,'🗡️','穿心','两刀各 90%，本战后续每刀 +5'],
 [8,null,'🌹','血棘','反伤 +14，叠 9 盾'],
 [8,null,'🪴','绞藤','反伤 +6，并打出总反伤的两倍伤害'],
 [2,null,'🌪️','风眼','下一张额外施放两次'],
 [2,null,'🪽','护风','叠 12 盾，下一张额外发动一次'],
 [5,12,'🌩️','雷刃','本战每第三刀追加 22 伤，连砍三刀'],
 [3,5,'🦂','蝎尾','每刀叠 5 毒，连砍三刀'],
 [1,8,'🌲','铁荆棘','叠 18 盾，反伤 +12'],
 [2,16,'⌛','双子钟','重放前一普通牌，下一张额外发动一次'],
 [6,7,'🦠','瘟疫','加 12 毒，增幅 50%，再打两倍毒伤'],
 [4,9,'⚙️','磁锤','每刀产 4 盾，砍一刀再打盾值伤害'],
 [13,15,'🫀','血契','本战攻击 +10，首次发动恢复 12 血'],
 [3,8,'🌿','毒甲','叠 16 盾，受击时反伤 +8、施毒 +10'],
 [2,0,'🌀','旋斩','打 1.3 倍攻击，下张额外发动一次'],
 [12,11,'🌠','星火','每第三刀追加 40 伤，立即打刀数 ×12'],
 [32,35,'⚡','万雷天引','五刀各 45%，每第三刀追加 36 伤，下一张再发动一次'],
 [33,36,'🐉','万蛊归巢','每刀叠 7 毒，三连斩，毒增幅 50%并立即结算'],
 [34,37,'🗻','不动山','叠 35 盾，反伤 +25，打 2.5 倍盾值伤害'],
 [24,26,'🐝','蜂群','每刀叠 6 毒，五刀各 45% 攻击'],
 [22,10,'☄️','天坠','叠 24 盾，打三倍盾值，保留一半盾'],
 [20,12,'✨','电弧','每第三刀追加 48 伤，连砍两刀各 90%'],
 [38,21,'🌑','永夜血刃','本战攻击 +19，斩两刀，每刀 1.5 倍，首次发动吸 15 血'],
 [6,9,'🌱','孢子甲','加 8 毒、8 盾。毒发时按毒量的 1/3 叠盾，最多 24'],
 [12,4,'⚡','引雷锤','连砍两刀。每第三刀追加 18 雷伤、6 盾'],
 [8,15,'🩸','血荆棘','加 10 盾、8 反伤。每次存活反伤吸 2 血，上限 6'],
 [7,13,'🍷','腐血酒','加 6 毒，打两倍毒伤。首次按毒量回血，最多 15'],
 [11,17,'❄️','霜星','每次累计刀伤打 6 伤，并获 6 + 刀数 ×3 盾，最高 30'],
 [14,3,'🌘','蚀月','砍一刀，按已损生命一半加 5 施毒，上限 40'],
 [49,39,'🪷','不朽毒莲','加 15 毒，毒发转 2/3 盾，挨打叠 12 毒。打盾值加毒量伤害'],
 [50,37,'⛈️','雷霆要塞','每第三刀追加 30 雷伤、10 盾，连砍四刀再打盾值伤害']
].map(([first,second,icon,name,text],index)=>{
 const result=skills.push([icon,name,text])-1
 return {first,second,result,kind:second===null?0:1,legend:result>=42&&result<=48||result>=55}
})
skills.push(['🔱','潮汐盾','叠 12 盾，打当前盾值的伤害，最多 65'],['🪷','毒莲刺','施 8 毒，砍一刀并立即结算毒量伤害'],['🪃','逐风','两刀各 75%，下一张额外施放一次'])
const regions=[
 ['⚡ 雷鸣高塔','连击 · 刀数',[5,12,11,2,19]],
 ['☠ 腐烂沼泽','施毒 · 引爆',[3,6,7,18,5]],
 ['🛡 钢铁堡垒','叠盾 · 反伤',[8,4,9,10,17]],
 ['🩸 赤月圣堂','血量 · 重放',[13,15,14,16,2]]
]
const incidents=[
 ['流浪商队','花 3 金买一张指定牌','领取 2 金'],
 ['镜中祭坛','付 12 血复制一张自选基础牌','恢复 12 血'],
 ['铸币井','付 10 血换 6 金','获得 2 金'],
 ['流亡铁匠','花 5 金，选一张进化牌入包','接受修补 · 恢复 16 血'],
 ['异乡渡口','从其他地区带回一张基础牌','留下做向导 · 获得 4 金'],
 ['旧王宝库','付 18 血换一张跨流派融合牌','本关免费换牌两次'],
 ['星图残页','从三种异乡材料中带回一张','获得 3 金并恢复 8 血']
]
function crossroads(run){
 const regionsHere=sample([0,1,2,3],2)
 const first=sample([0,1],1)[0]
 const events=sample(run.stage<7?[0,1,2,3,4]:[0,1,2,3,4,5,6],2)
 run.roads=regionsHere.map((region,index)=>{
  const event=events[index]
  const local=regions[region][2]
  const foreign=Array.from({length:18},(_,pos)=>pos+2).filter(card=>!local.includes(card))
  const pool=event===3?recipes.filter(entry=>!entry.kind).map(entry=>entry.result):
   event===5?[49,50,51,52,53,54]:event===6?[2,16,3,9,4,15,8,6].filter(card=>!local.includes(card)):event===4?foreign:local
  return {region,station:index?1-first:first,event,stock:sample(pool,3)}
 })
 run.phase='map'
 run.offers=[]
}
function newRun(){
 const run=expedition()
 crossroads(run)
 return run
}
function travel(run,index){
 if(run.phase!=='map'||!run.roads[index])return
 run.road=run.roads[index]
 run.phase='draft'
 run.offers=draftCards(run)
 run.log='选牌换入六格战阵，或先收进背包。两张相同的基础牌可免费进化。'
}
function eventChoices(run){
 if(run.phase!=='event')return []
 const {event,stock}=run.road
 return event===1?[...new Set([...run.deck,...run.bag].filter(card=>card<20))]:event===2?[-1]:stock
}
function eventBlocked(run){
 const event=run.road.event
 return event===0&&run.gold<3||event===1&&run.hp<=12||event===2&&run.hp<=10||event===3&&run.gold<5||event===5&&run.hp<=18
}
function resolveEvent(run,choice=null){
 if(run.phase!=='event')return
 const event=run.road.event
 if(choice===null){
  if(event===1)run.hp=Math.min(run.hp+12,100)
  else if(event===3)run.hp=Math.min(run.hp+16,100)
  else if(event===4)run.gold+=4
  else if(event===5)run.redraw=2
  else if(event===6){run.gold+=3;run.hp=Math.min(100,run.hp+8)}
  else run.gold+=2
 }else{
  if(!eventChoices(run).includes(choice))return
  if(eventBlocked(run))return
  if(event===0)run.gold-=3
  else if(event===1)run.hp-=12
  else if(event===2){run.hp-=10;run.gold+=6}
  else if(event===3)run.gold-=5
  else if(event===5)run.hp-=18
  if(choice>=0)run.bag.push(choice)
 }
 run.phase='draft'
 run.log=choice!==null&&choice>=0?'已收进背包：'+skills[choice][1]:'奇遇结算完毕 · 继续选择本关奖励'
}
function forgePlan(run,recipe){
 const owned=run.deck.concat(run.bag)
 const left=owned.indexOf(recipe.first)
 if(left===-1)return null
 const right=owned.indexOf(recipe.second??recipe.first,recipe.kind?0:left+1)
 if(recipe.kind&&right===-1)return null
 const free=run.stage%3===0&&run.road.station===recipe.kind&&!run.stationUsed
 const price=free?0:recipe.legend?9:recipe.kind?4:right>=0?0:7
 return {left,right:free&&!recipe.kind?-1:right,price,station:free}
}
function craft(run,index){
 if(!['draft','ready'].includes(run.phase))return false
 const recipe=recipes[index],plan=forgePlan(run,recipe)
 if(!plan||run.gold<plan.price)return false
 const {left,right,price,station}=plan
 run.forgeUndo={deck:run.deck.slice(),bag:run.bag.slice(),log:run.log,stationUsed:!!run.stationUsed,price}
 const owned=run.deck.concat(run.bag)
 const target=right>=0?Math.min(left,right):left
 owned[target]=recipe.result
 if(right>=0){
  const extra=Math.max(left,right)
  if(extra<6)owned[extra]=owned.length>6?owned.pop():0
  else owned.splice(extra,1)
 }
 run.deck=owned.slice(0,6)
 run.bag=owned.slice(6)
 run.gold-=price
 if(station)run.stationUsed=true
 delete run.undo
 run.log='锻成「'+skills[recipe.result][1]+'」 · '+(target<6?'战阵第 '+(target+1)+' 格':'已放入背包')
 return true
}
