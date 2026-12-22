const roles=[
 ['远征骑士',[0,1,0,1,0,1],'均衡 · 两组免费进化材料','#77dcff'],
 ['守誓者',[1,8,4,1,0,0],'护盾 · 荆棘与盾锤','#ffcf77'],
 ['药师',[3,0,1,6,0,1],'中毒 · 淬毒与菌群','#8deda9'],
 ['逐雷者',[12,0,5,1,0,1],'连击 · 雷印与飞刃','#dd9bff']
]
const missions=[
 ['击败第 6 关焰龙','守誓者',run=>run.stage===6],
 ['毒层达到 30 并获胜','药师',(_,events)=>events.some(event=>event.poison>=30)],
 ['单战命中 10 刀并获胜','逐雷者',(_,events)=>events.at(-1).hits>=10],
 ['持有 35 盾并获胜','潮汐盾',(_,events)=>events.some(event=>event.shield>=35)],
 ['援军出场并击败精英','毒莲刺',(run,events)=>run.route===1&&events.some(event=>event.slot===-2)],
 ['无伤击败任意焰龙','逐风',(run,events)=>run.stage%6===0&&events.every((event,index)=>event.hp>=(index?events[index-1].hp:run.hp))]
]
const bookKey='expedition-honors-1'
let historyBook={roles:[0],secrets:[],wins:0,best:0,tier:0,sound:false,records:[]}
try{Object.assign(historyBook,JSON.parse(localStorage.getItem(bookKey)||'{}'))}catch{}
function saveBook(){
 try{localStorage.setItem(bookKey,JSON.stringify(historyBook))}catch{storage=false}
}
function completed(index){
 return index<3?historyBook.roles.includes(index+1):historyBook.secrets.includes(54+index)
}
function finishChallenge(result){
 const notices=[]
 if(result.win){
  historyBook.best=Math.max(historyBook.best,run.stage)
  missions.forEach((mission,index)=>{
   if(completed(index)||!mission[2](run,result.events))return
   if(index<3)historyBook.roles.push(index+1)
   else historyBook.secrets.push(54+index)
   notices.push(mission[1])
  })
  if(run.stage===30){
   historyBook.wins++
   if((run.tier||0)===historyBook.tier&&historyBook.tier<3){
    historyBook.tier++
    notices.push('难度 '+historyBook.tier)
   }
  }
 }
 if(!result.win||run.stage===30){
  historyBook.records.unshift({role:run.role||0,tier:run.tier||0,stage:run.stage,won:result.win})
  historyBook.records.length=Math.min(5,historyBook.records.length)
 }
 saveBook()
 return notices
}
function loadout(){
 const role=run.role||0,tier=run.tier||0
 return `<div class="loadout"><b>${roles[role][0]} · ${tier?'进阶 '+tier:'普通'}</b> ${button('更换','honors()')}<br><small>${roles[role][2]}${run.secret?' · '+skills[run.secret][1]:''}</small></div>`
}
function configure(kind,value){
 if(run.stage!==1||run.phase!=='map')return
 if(kind==='role'&&historyBook.roles.includes(value)){
  run.role=value
  run.deck=roles[value][1].slice()
 }
 if(kind==='tier'&&value>=0&&value<=historyBook.tier)run.tier=value
 if(kind==='secret'&&historyBook.secrets.includes(value)){
  run.secret=run.secret===value?null:value
  run.bag=run.secret?[run.secret]:[]
 }
 update()
 honors()
}
function honors(){
 const canChoose=run.stage===1&&run.phase==='map'
 const tier=run.tier||0
 let body='<p>最远击败第 '+historyBook.best+' 关 · 通关 '+historyBook.wins+' 次</p>'
 body+=canChoose?'选择职业、难度与一张背包秘牌。进入路线后锁定。':'本局已出发。解锁项在下次开局可选。'
 body+=roles.map(([title,deck,desc],index)=>button('<b>'+title+'</b> · '+desc+'<small>'+deck.map(card=>skills[card][1]).join(' / ')+'</small>',"configure('role',"+index+")",'wide '+((run.role||0)===index?'on':''),!canChoose||!historyBook.roles.includes(index))).join('')
 body+='<h2>进阶试炼</h2><p>通关当前最高难度解锁下一级。每级敌人生命 +8%，攻击 +7%。</p><div class="roads">'+[0,1,2,3].map(index=>button(index?'进阶 '+index:'普通',"configure('tier',"+index+")",tier===index?'on':'',!canChoose||index>historyBook.tier)).join('')+'</div>'
 body+='<h2>挑战 · '+missions.filter((mission,index)=>completed(index)).length+'/6</h2>'
 body+=missions.map(([condition,title],index)=>'<p>'+(completed(index)?'✓ ':'◇ ')+condition+' → '+title+'</p>').join('')
 body+=historyBook.secrets.map(card=>button(cardName(card)+' · '+skills[card][2],"configure('secret',"+card+")",'wide '+(run.secret===card?'on':''),!canChoose)).join('')
 if(historyBook.records.length)body+='<h2>最近远征</h2>'+historyBook.records.map(entry=>'<p>'+roles[entry.role][0]+' · 难度 '+entry.tier+' · '+(entry.won?'通关':'止步 '+entry.stage+' 关')+'</p>').join('')
 workshop.innerHTML='<header><b>远征档案</b>'+button('关闭','workshop.close()')+'</header>'+body
 if(!workshop.open){workshop.showModal();workshop.scrollTop=0}
}
