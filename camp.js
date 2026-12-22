const workshop=document.querySelector('.workshop')
const archiveKey='expedition-library-1'
let album=[]
try{album=JSON.parse(localStorage.getItem(archiveKey)||'[]')}catch{}
function remember(){
 album=[...new Set([...album,...run.deck,...run.bag])]
 try{localStorage.setItem(archiveKey,JSON.stringify(album))}catch{storage=false}
}
function cardName(index){return skills[index][0]+skills[index][1]}
function need(run){
 const stock=run.deck.concat(run.bag)
 const missing=[]
 function collect(card){
  const pos=stock.indexOf(card)
  if(pos>=0){stock.splice(pos,1);return}
  const recipe=recipes.find(entry=>entry.result===card)
  if(!recipe){missing.push(card);return}
  collect(recipe.first)
  if(recipe.kind)collect(recipe.second)
 }
 if(run.goal)collect(run.goal)
 return missing
}
function track(card){
 run.goal=run.goal===card?null:card
 workshop.close()
 update()
}
function pursuit(){
 if(!run.goal)return ''
 const missing=need(run)
 return '<div class="hint">◎ '+cardName(run.goal)+' · '+(run.deck.concat(run.bag).includes(run.goal)?'已完成！':missing.length?'缺 '+missing.map(cardName).join('、'):'材料齐全，去工坊锻造')+'</div>'
}
function waypoint(road){
 return ['分支进化','双卡融合'][road.station]
}
function routeMap(){
 return `<div class="atlas"><span class="brand">CHAPTER · ${Math.ceil(run.stage/6)}</span>
 <h2>第 ${run.stage}–${run.stage+2} 关 · 选择路线</h2>
 <p>${run.stage===1?'组好六张牌，自动出战。每关三选一，前两张来自所选地区。':run.log}</p>
 ${run.stage===1?loadout():''}
 ${pursuit()}${run.roads.map((road,index)=>{
  const [title,tag,pool]=regions[road.region]
  return button(`<b>${title}</b>　<strong>${tag}</strong><p>${pool.map(card=>(need(run).includes(card)?'◎':'')+skills[card][1]).join(' · ')}</p>
  <div class="path"><span>启程</span> → <span>${incidents[road.event][0]}</span> → <span>${waypoint(road)}</span></div>
  <small>第 ${run.stage+2} 关免费${waypoint(road)}一次${road.station?'（需材料）':''} · 进入 →</small>`,'travel(run,'+index+');update()','wide')
 }).join('')}<small>路线锁定三关。精英与普通战斗可逐关选择。首领每六关出现。</small></div>`+campBar(true)+stash()
}
function eventPage(){
 const event=run.road.event
 const [name,cost,alternative]=incidents[event]
 const blocked=eventBlocked(run)
 return `<article><small>${run.log}</small><h2>${name}</h2><p>${cost}</p>${blocked?'资源不足，可选下方替代奖励。':''}`+
 eventChoices(run).map(card=>button(card<0?'献血换金':cardName(card)+' · '+skills[card][2],'resolveEvent(run,'+card+');update()','wide',blocked)).join('')+
 button(alternative,'resolveEvent(run);update()','primary wide')+'</article>'+stash()+campBar(true)
}
function matches(card){
 if(need(run).includes(card))return '◎ 目标材料'
 const owned=run.deck.concat(run.bag)
 if(recipes.some(recipe=>recipe.kind&&((recipe.first===card&&owned.includes(recipe.second))||(recipe.second===card&&owned.includes(recipe.first)))))return '◆ 可融合'
 if(owned.includes(card)&&recipes.some(recipe=>!recipe.kind&&recipe.first===card))return '↑ 免费进化'
 return ''
}
function campBar(readOnly=false){
 const free=!readOnly&&run.stage%3===0&&!run.stationUsed
 const available=readOnly?0:recipes.filter(recipe=>{
  const plan=forgePlan(run,recipe)
  return plan&&run.gold>=plan.price
 }).length
 return '<div class="roads">'+(readOnly?'':button(free?'免费'+waypoint(run.road):'⚒ 工坊 · '+available+' 可做','openBook(false)'))+button('图鉴 / 追踪 '+album.length+'/'+skills.length,'openBook(true)')+'</div>'
}
function openBook(readOnly){
 let content=''
 if(readOnly)content='<p>追踪一张牌，路线和选牌将用 ◎ 标出缺少的基础材料。进化默认按花金币或免费工坊计算。</p>'+skills.map(([icon,name,desc],card)=>{
  const recipe=recipes[card-20]
  if(card>=57&&!historyBook.secrets.includes(card))return '<article>隐藏牌 · '+missions[card-54][0]+'</article>'
  const formula=recipe?cardName(recipe.first)+(recipe.kind?' ＋ '+cardName(recipe.second):' 分支进化'):card>=57?'挑战奖励':'基础牌'
  return `<article style="opacity:${album.includes(card)?1:.75}"><b>${album.includes(card)?'✓ ':''}${icon}${name}</b> · ${formula}<br>${desc}${recipe?button(run.goal===card?'取消追踪':'追踪配方','track('+card+')','wide'):''}</article>`
 }).reverse().join('')
 else{
  const options=recipes.map((recipe,index)=>({recipe,index,plan:forgePlan(run,recipe)})).filter(item=>item.plan)
  options.sort((first,second)=>first.plan.price-second.plan.price)
  content='<small>优先消耗战阵靠前的同名材料，成品放回靠前的材料格。空格由背包末牌或斩击补齐。锻造锁定本次选牌。可撤销最后一次锻造，直到再选牌、锻造或开战。</small>'
  content+=options.map(({recipe,index,plan})=>{
   const material=cardName(recipe.first)+(plan.right<0?'': ' ＋ '+cardName(recipe.kind?recipe.second:recipe.first))
   const count=run.deck.concat(run.bag).filter(card=>card===recipe.result).length
   return button(`<small>${recipe.legend?'传说 · ':''}${material}　${plan.station?'工坊免费':plan.price+' 金'}</small><b>→ ${cardName(recipe.result)}</b> ${count?'已有 '+count+' 张 · ':''}${skills[recipe.result][2]}`,'makeCard('+index+')','wide',run.gold<plan.price)
  }).join('')||'<p>暂无可用材料。图鉴中可查看全部配方。</p>'
 }
 workshop.innerHTML='<header><b>'+(readOnly?'远征图鉴':'锻造工坊 · '+run.gold+' 金')+'</b>'+button('关闭','workshop.close()')+'</header>'+content
 workshop.showModal()
 workshop.scrollTop=0
}
function makeCard(index){
 if(craft(run,index)){
  workshop.close()
  update()
 }
}
function pocket(){
 if(selected?.zone!=='offers'||run.phase!=='draft')return
 delete run.forgeUndo
 run.undo={deck:run.deck.slice(),bag:run.bag.slice(),log:run.log}
 const card=run.offers[selected.index]
 run.bag.push(card)
 run.log=cardName(card)+' 已收进背包，点击工坊查看配方。'
 run.phase='ready'
 update()
}
