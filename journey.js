let skipShow=false
const main=document.querySelector('main')
const key='expedition-forge-1'
let run=newRun(),selected=null,frame=null,playing=false,fast=false,storage=true
try{run=JSON.parse(localStorage.getItem(key))||run}catch{storage=false}
function save(){
 remember()
 try{localStorage.setItem(key,JSON.stringify(run))}catch{storage=false}
}
function button(title,action,style='',disabled=false){
 return `<button class="${style}" onclick="${action}" ${disabled?'disabled':''}>${title}</button>`
}
function update(){
 selected=null
 save()
 render()
}
function choose(zone,index){
 if(playing)return
 if(selected?.zone===zone&&selected.index===index)selected=null
 else selected={zone,index}
 render()
}
function place(pos){
 if(playing)return
 if(!selected)return choose('deck',pos)
 const {zone,index}=selected
 const before=run.deck[pos]
 if(zone==='offers')run.undo={deck:run.deck.slice(),bag:run.bag.slice(),log:run.log}
 run.deck[pos]=run[zone][index]
 if(zone==='offers'){
  delete run.forgeUndo
  run.bag.push(before)
  run.phase='ready'
  run.log='已换入'+skills[run.deck[pos]][1]+'，旧牌进入背包。点两格可换序。'
 }else run[zone][index]=before
 update()
}
function active(zone,index){return selected?.zone===zone&&selected.index===index}
function roster(list,zone){
 return '<div class="slots">'+list.map((card,pos)=>{
  const [symbol,name]=skills[card]
  const style=active(zone,pos)?'on':zone==='deck'&&frame?.slot===pos?'active':recipes[card-20]?.legend?'legend':card>=20?'rare':''
  return button(`<em>${zone==='deck'?pos+1:''}</em><span>${symbol}</span><b>${name}</b>`,zone==='deck'?'place('+pos+')':"choose('bag',"+pos+")",style,playing)
 }).join('')+'</div>'
}
function routes(){
 return '<div class="roads">'+run.paths.map((type,index)=>button(
  (type===4?'焰龙首领 · 胜得遗物（终关除外）':foes[type][1]+(index?' · 精英 6金':' · 休整 2金 +6血'))+threatLabel(index),
  'run.route='+index+';update()',run.route===index?'on':'')).join('')+'</div>'
}
function drafts(){
 const palette=[['#513b73','#dfbaff'],['#185550','#87f0cf'],['#694135','#ffca8a']]
 return '<div class="sectionTitle"><b>三选一 · 换入战阵、收进背包或派作援军</b></div><div class="cards">'+run.offers.map((card,index)=>{
  const [symbol,title,text]=skills[card]
  const [tone,edge]=palette[index]
  return `<button style="--tone:${tone};--edge:${edge}" class="${active('offers',index)?'picked':''}" onclick="choose('offers',${index})"><i>${symbol}</i><b>${title}</b>${text}<small>${matches(card)}</small></button>`
 }).join('')+'</div>'
}
function undoPick(){
 if(!run.undo||playing)return
 delete run.support
 Object.assign(run,run.undo)
 delete run.undo
 run.phase='draft'
 update()
}
function undoForge(){
 if(!run.forgeUndo||playing)return
 const {price,...snapshot}=run.forgeUndo
 Object.assign(run,snapshot)
 run.gold+=price
 delete run.forgeUndo
 update()
}
function assist(turn){
 if(playing||selected?.zone!=='offers'||run.phase!=='draft')return
 delete run.forgeUndo
 run.undo={deck:run.deck.slice(),bag:run.bag.slice(),log:run.log}
 run.support={turn,card:run.offers[selected.index]}
 run.log=cardName(run.support.card)+' · 第 '+turn+' 轮先手，本战后离队。'
 run.phase='ready'
 update()
}
function compareCard(){
 const card=run.offers[selected.index]
 function value(trial){
  const result=simulate(trial)
  const last=result.events.filter(event=>event.round<=2).at(-1)
  return last.hp*2+Math.min(last.shield,20)-last.left+last.poison
 }
 const base=value(run)
 const results=run.deck.map((_,pos)=>{
  const deck=run.deck.slice()
  deck[pos]=card
  return value({...run,deck})
 })
 const best=Math.max(...results)
 const label=best>base?'前两轮试排：可替换第 '+(results.indexOf(best)+1)+' 格':'不急着换阵，可留作材料'
 const baseline=simulate(run)
 const turns=[1,2,3].map(turn=>{
  const result=simulate({...run,support:{turn,card}})
  const inactive=!result.events.some(event=>event.slot===-2)
  const snapshot=events=>events.filter(event=>event.round<=3).at(-1)
  const before=snapshot(baseline.events),after=snapshot(result.events)
  const diff=after.hp-before.hp,hit=before.left-after.left
  const signed=value=>value>0?'+'+value:String(value)
  const sooner=before.round-after.round
  let summary='伤 '+signed(hit)+' / 血 '+signed(diff)
  if(inactive)summary='来不及出场'
  else if(!after.hp)summary='骑士倒下'
  else if(!after.left&&sooner>0)summary='快 '+sooner+' 轮 · 血 '+signed(diff)
  else if(!diff&&!hit)summary='余盾 '+after.shield+' · 毒 '+after.poison
  return button('第 '+turn+' 轮<small style="display:block">'+summary+'</small>','assist('+turn+')','',inactive)
 })
 return `<small>${label}。或派援军先出一次，战后消失。前三轮对比：</small><div class="roads">${turns.join('')}</div>`
}
function preview(){
 const trial=simulate(run)
 const first=trial.events.filter(event=>event.round===1).at(-1)
 const second=trial.events.filter(event=>event.round===2).at(-1)
 function line(label,start,event){
  return `${label} · 伤 ${start-event.left}　盾 ${event.shield}　毒 ${event.poison}　余血 ${event.hp}`
 }
 return line('首轮',stats(run).max,first)+(second?'<br>'+line('次轮',first.left,second):'')
}
function stash(){
 return `<details ${selected?.zone==='bag'?'open':''}><summary>背包 · ${run.bag.length} 张　遗物 · ${run.relics.length} 件</summary>
 ${run.relics.map(index=>relics[index]).join('<br>')}
 <p>选一张，再点战阵格子，免费换回。</p>
 ${selected?.zone==='bag'?'<div class="hint">'+skills[run.bag[selected.index]][2]+'</div>':''}
 ${roster(run.bag,'bag')}</details>`
}
function shop(kind){
 if(kind==='heal'&&run.gold>=4&&run.hp<100){run.hp=Math.min(100,run.hp+30);run.gold-=4}
 if(kind==='roll'&&(run.redraw||run.gold>=3)&&run.phase==='draft'){
  run.offers=draftCards(run)
  if(run.redraw)run.redraw--
  else run.gold-=3
 }
 update()
}
function treasure(index){
 run.relics.push(index)
 crossroads(run)
 update()
}
function planning(){
 const draft=run.phase==='draft'
 let hint=run.log
 if(selected){
  const [,name,text]=skills[run[selected.zone][selected.index]]
  hint=name+' · '+text+'。'+(selected.zone==='deck'?'点另一格换位，点原格取消。':'点下方格子换入。')
 }
 const twist=stats(run).twist
 return `<div class="path">${regions[run.road.region][0]} · ${(run.stage-1)%3+1}/3　${waypoint(run.road)}${run.stage%3?'在第 '+(run.stage+3-run.stage%3)+' 关':run.stationUsed?'已使用':'免费一次'}</div>`+routes()+`${twist?'<div class="hint">'+twists[twist]+'</div>':""}<small>${run.stage>=18&&run.stage%6===0?'每轮毒发前清除 35% 毒 · '+(run.stage===18?'首轮锁血 60%':'前两轮锁血 60% / 30%'):foes[stats(run).type][2]} · 未来三轮：${[0,1,2].map(turn=>{
 const [raw,times]=intent(stats(run),turn)
 return raw?raw+(times===2?'×2':''):'蓄力'
 }).join(' → ')}</small>`+(draft?drafts():'')+
 `<div class="hint">${hint}</div>${selected?.zone==='offers'?compareCard():''}
 ${pursuit()}<div class="sectionTitle"><b>${twist===2?'下排先手 → 上排接力':'上排先手 → 下排接力'} → 循环</b><span>点两格交换</span></div>`+
 roster(run.deck,'deck')+`<div class="line">${preview()}</div>`+
 campBar()+stash()+`<div class="roads">${draft?button(run.redraw?'免费换牌 ×'+run.redraw:'换牌 3金',"shop('roll')",'',!run.redraw&&run.gold<3):''}
 ${button('补 30 血 · 4金',"shop('heal')",'',run.gold<4||run.hp===100)}</div>
 <div class="tray" style="position:static">${selected?.zone==='offers'?button('收入背包','pocket()'):''}${run.undo?button('撤销选牌','undoPick()'):''}${run.forgeUndo&&!selected?button('撤销锻造','undoForge()'):''}${button(selected?'取消选中':draft?'跳过新牌 · 直接开战':'开始自动战斗',selected?'selected=null;render()':'fight()','primary')}</div>`
}
function reset(){
 if(['win','loss'].includes(run.phase)||confirm('放弃当前远征？')){run=newRun();frame=null;update()}
}
function render(){
 const enemy=stats(run)
 const [icon,name]=foes[enemy.type]
 const hp=frame?.hp??run.hp,left=frame?.left??enemy.max
 const over=['win','loss'].includes(run.phase)
 const header=`<header><a href="./index.html#hall">‹ 大厅</a><b>无尽远征 · ${run.stage}/30</b><span style="color:#ffcf77">● ${run.gold} 金</span></header>
 <div class="bars"><div>${roles[run.role||0][0]} ${hp}/100 · 攻${enemy.base}<progress value="${hp}" max="100"></progress></div><div class="enemy">${name} ${left}/${enemy.max}<progress value="${left}" max="${enemy.max}"></progress></div></div>`
 let body
 if(playing){
  body=arena(enemy)
 }else if(over){
  body='<article><h1>'+(run.phase==='win'?'远征通关':'止步第 '+run.stage+' 关')+'</h1>'+run.log+'</article>'+roster(run.deck,'deck')+button('再开一局','reset()','primary wide')
 }else if(run.phase==='relic'){
  body='<article>'+run.log+'<h2>选一件遗物 · 本局持续生效</h2>'+run.offers.map(index=>button(relics[index],'treasure('+index+')','wide')).join('')+'</article>'
 }else if(run.phase==='map')body=routeMap()
 else if(run.phase==='event')body=eventPage()
 else body=planning()
 main.innerHTML=header+(playing?'':'<div class="roads">'+button('档案 · '+missions.filter((item,index)=>completed(index)).length+'/6','honors()')+button(historyBook.sound?'音效开':'音效关','toggleSound()')+'</div>')+(run.notice&&!playing?'<div class="hint">新解锁 · '+run.notice+'</div>':'')+body+(playing?'':`<details><summary>玩法 · 重开 · 旧版</summary><p>每轮先按顺序出三张牌，再结算毒（不衰减），最后敌袭。敌人意图每三轮循环。护盾、毒和刀数跨轮保留，战后清空。每第三刀的附加雷伤上限 80，单格最多连续发动 8 次。12 轮未获胜即失败。</p><p>每战攻击 +1。精英更强，胜利不回血。每六关打首领，胜后回 30 血，获得 6 金和遗物。血量与金币跨关保留。战前自动存档。</p>${button('重新开局','reset()','wide')}<a href="classic.html">回到洗牌版及原有存档 →</a></details>`)+(storage?'':'本机存储不可用')
}
async function fight(){
 if(playing||selected)return
 playing=true
 skipShow=false
 soundReady()
 window.scrollTo(0,0)
 const result=simulate(run)
 for(const event of result.events){
  const loss=(frame?.left??stats(run).max)-event.left
  if(skipShow)break
  if(event.title.startsWith('敌袭')||event.title.startsWith('猎隙'))tone(168,45)
  else if(event.title==='毒发')tone(400,110,.2,'sine')
  else if(loss>0)tone(740,190,.1)
  else tone(330,660,.12,'sine')
  frame={...event,loss,title:event.title+(loss>0?' · −'+loss:'')}
  render()
  await new Promise(done=>setTimeout(done,fast?140:430))
 }
 delete run.undo
 run.notice=finishChallenge(result).join('、')
 reward(run,result)
 tone(result.win?440:195,result.win?1046:55,.38)
 frame=null
 playing=false
 update()
}
save()
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
