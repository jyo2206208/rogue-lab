const titles=['万物工厂','万界商会','众神骰局','文明方格','怪物牧场','规则商店','造物主手册']
const tags=['自动化生产','跨界贸易','骰面改造','空间经营','遗传育种','改写契约','文明与法则']
const colors=['#ffb56a','#ffd680','#c4a1ff','#87eac4','#ffb8cf','#8cdfff','#d9bcff']
const guide=[
 '每轮免费装一台机器，点槽位安装或覆盖。选中已有机器再点另一格可交换。上下两条线各从 5 开始，从左至右加工。先加后乘，还是先复制？',
 '每座港口有一种廉价特产，下一港高价收购。买入货物，再点目的地航行。每轮有 3% 现金利息。考验只看现金，抵达前先留好钱。',
 '点骰子锁定，再重投其余骰子，每回合最多两次。选一颗骰子，永久改写一个面，从下次投掷生效。相同点数每多一颗，倍率翻倍。',
 '选一张蓝图再点空地建造，同名叠放可升级。点已有单位可交换位置。上下左右算相邻，先把农田和风车放在一起。',
 '每轮选两只配对，后代各继承一个亲本基因，有 20% 概率变异。每只每轮成长一级。牧场最多养 8 只，出售高等级个体可换取积分。',
 '每轮签下一条契约或强化旧契约，最多四条。选择经营行动后，按契约顺序执行。每逢第 3 轮可免费改写一个触发条件。',
 '每轮放置或升级一个单位，也能交换位置。每五轮选择一条世界法则，最多保留两条。围绕法则布局，也可以在新纪元转换方向。']
const machines=['矿井 +8','熔炉 ×2','锻造 +20','镀金 ×3','复刻前机','增压 +50%','精炼 平方根加成']
const units=['农田','风车','矿井','工坊','集市','王城','林地','神庙']
const effects=['基础 5，每座邻风车 ×3','基础 2','基础 8，每座邻工坊 ×2','基础 4','相邻单位各 +5','同排其他单位 ×2','基础 4，每座邻林地 ×2','每个空邻格 +6']
const laws=['春耕 · 农田 ×4','矿潮 · 矿井 ×4','荒野 · 林地和神庙 ×4','帝国 · 每种不同建筑 +35%','独尊 · 最高产建筑额外结算 3 次']
const ports=['雾港','赤沙','云都','星湾'],goods=['茶叶','琥珀','丝绸','星砂']
const genes=['丰产','共生','长青','逐金','双生','烈焰'],animals=['团雀','月兔','角龙','星狐','绒羊','灵猫']
const triggers=['生产','投资','研究','每轮'],verbs=['增加产量','放大产量','积累本金']
const pick=size=>Math.floor(Math.random()*size)
const sample=(size,count)=>{const pool=Array.from({length:size},(_,index)=>index);return Array.from({length:count},()=>pool.splice(pick(pool.length),1)[0])}
const sum=list=>list.reduce((total,value)=>total+value,0)
const fmt=value=>value>=1e8?value.toExponential(2):Math.floor(value).toLocaleString('en-US')
const main=document.querySelector('main'),modal=document.querySelector('dialog')
let id=-1,run,selected=-1,offer=-1,actions=[],offline=false,storageOK=true
const key='roguelab-v1'
let saves={}
try{saves=JSON.parse(localStorage.getItem(key)||'{}')}catch{storageOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(saves))}catch{storageOK=false}}
function button(label,action,style='',disabled=false){return `<button class="${style}" data-action="${actions.push(action)-1}" ${disabled?'disabled':''}>${label}</button>`}
document.addEventListener('click',event=>{const target=event.target.closest('button[data-action]');if(!target)return;actions[target.dataset.action]();save();render()})
function info(title,body){modal.innerHTML=`<h2>${title}</h2>${body}<form method="dialog"><button class="wide primary" value="ok">知道了</button></form>`;modal.showModal()}
function home(){id=-1;window.scrollTo(0,0)}
function openGame(index,fresh=false){
 id=index;selected=offer=-1
 if(fresh||!saves[id]){
  run=saves[id]={turn:1,score:id===1?75:0,board:Array(25).fill(-1),levels:Array(25).fill(1),laws:[],port:0,cargo:[0,0,0,0],capacity:8,faces:Array.from({length:5},()=>[1,2,3,4,5,6]),pets:[[0,1,1],[2,3,1],[4,0,1]],rules:[],base:10,power:1,bonus:1,log:guide[id]}
  if(id===0){run.board[0]=0;run.board[5]=1}
  if(id===3||id===6)run.board[12]=0
  setup()
 }else run=saves[id]
 window.scrollTo(0,0)
}
function roll(){run.dice=run.faces.map((faces,index)=>run.locks[index]?run.dice[index]:faces[pick(6)])}
function setup(){
 selected=offer=-1;run.used=false;run.edited=false;run.locks=[];run.rerolls=2;roll()
 run.offers=sample([7,4,9,8,6,9,8][id],3)
 run.prices=goods.map((name,index)=>[6,16,23,35][(index-run.port+4)%4]+pick(5))
 run.event=run.turn%5===3?pick(3):-1
 run.chooseLaw=id===6&&run.turn%5===1?sample(5,3):null
}
function target(){return Math.floor([100,125,140,75,95,80,145][id]*[1,2.9,6,10,16,24][(run.turn-1)/5|0])}
function finish(amount,detail){
 const earned=Math.floor(amount*run.bonus)
 run.score+=earned;run.log=`第 ${run.turn} 轮 · ${detail} → +${fmt(earned)}`
 if(run.turn%5===0&&(run.score<target()||run.turn===30)){run.end=run.score>=target()?'通关':'挑战结束';return}
 run.turn++;setup();window.scrollTo(0,0)
}
function commit(label,action,disabled=false){return `<div class="tray">${button(label,action,'primary',disabled)}</div>`}
function choices(labels,action,active=-1){return `<div class="row">${labels.map((label,index)=>button(label,()=>action(index),index===active?'on':'')).join('')}</div>`}
function factory(){
 return [0,5].map(start=>{let value=5,previous=-1
 for(const machine of run.board.slice(start,start+5)){
  const type=machine===4?previous:machine
  if(type<0)continue
  value=[value+8,value*2,value+20,value*3,value,value*1.5,value+Math.sqrt(value)*6][type];previous=type
 }return Math.floor(value)})
}
function city(){
 const count=new Set(run.board.filter(unit=>unit>=0)).size
 const values=run.board.map((unit,index)=>{
  if(unit<0)return 0
  const neighbors=run.board.filter((other,pos)=>Math.abs(pos%5-index%5)+Math.abs(Math.floor(pos/5)-Math.floor(index/5))===1)
  const near=type=>neighbors.filter(other=>other===type).length
  const kings=run.board.slice(index-index%5,index-index%5+5).filter(other=>other===5).length
  let value=([5*3**near(1),2,8*2**near(3),4,0,0,4*2**near(6),6*near(-1)][unit]+near(4)*5)*run.levels[index]*2**(kings-Number(unit===5))
  for(const law of run.laws)value*=[unit===0?4:1,unit===2?4:1,unit>=6?4:1,1+count*.35,1][law]
  return Math.floor(value)
 });return values
}
function boardGame(){
 const industrial=id===0,names=industrial?machines:units,values=industrial?factory():city()
 const income=sum(values)+(run.laws.includes(4)?Math.max(...values)*3:0)
 function tap(index){
  const old=run.board[index]
  if(offer>=0){if(!industrial&&old>=0&&old!==offer)return
   if(!industrial&&old===offer)run.levels[index]++
   run.board[index]=offer;run.used=true;offer=-1
  }else if(selected>=0){for(const list of [run.board,run.levels])[list[index],list[selected]]=[list[selected],list[index]];selected=-1}
  else if(old>=0)selected=index
 }
 const grid=run.board.slice(0,industrial?10:25).map((unit,index)=>button(unit<0?'＋':industrial?names[unit].split(' ')[0]:`${names[unit]}<small>${values[index]}</small>`,()=>tap(index),selected===index?'on':'')).join('')
 return `${run.laws.map(law=>`<small>✦ ${laws[law]}</small><br>`).join('')}<section><div class="board">${grid}</div><p>${industrial?`从左至右 · 上线 ${fmt(values[0])} / 下线 ${fmt(values[1])}`:'格内数字为产量 · 点两格交换位置'}</p>${selected<0?'':names[run.board[selected]]+' '+(industrial?'':effects[run.board[selected]]+' · Lv.'+run.levels[selected])}</section>`+
 (run.used?'本轮已建造，可继续调整布局。':choices(run.offers.map(type=>names[type]),index=>{selected=-1;offer=offer===run.offers[index]?-1:run.offers[index]},run.offers.indexOf(offer))+`<p>${offer<0?'选图纸，再点格子建造':industrial?'点任意槽位安装，原机器将被覆盖':effects[offer]+' · 放空地或同名升级'}</p>`)+commit(`结算 +${fmt(income*run.bonus)}`,()=>finish(income,'产出 '+fmt(income)))
}
function trade(){
 return `<h2>${ports[run.port]} · 船舱 ${sum(run.cargo)}/${run.capacity}</h2>`+goods.map((name,index)=>{const price=run.prices[index];return `<div class="item"><span>${name} ×${run.cargo[index]}<br><small>单价 ${price} · ${ports[(index+1)%4]} 高收</small></span>${button('买',()=>{run.score-=price;run.cargo[index]++},'',run.score<price||sum(run.cargo)>=run.capacity)}${button('卖清',()=>{run.score+=price*run.cargo[index];run.cargo[index]=0},'',!run.cargo[index])}</div>`}).join('')+button('扩舱 +4 · 花费 60',()=>{run.capacity+=4;run.score-=60},'wide',run.score<60)+'<p>航行一轮 · 现金获得 3% 利息，考验不算货物</p>'+choices(ports.map(name=>'驶往'+name),index=>{run.port=index;finish(run.score*.03,'航行利息')})
}
function diceGame(){
 const mult=2**(5-new Set(run.dice).size),income=sum(run.dice)*mult
 return `<section>${choices(run.dice.map((value,index)=>`<span class="dice">${value}</span><small>${run.locks[index]?'锁定':'自由'}</small>`),index=>run.locks[index]=!run.locks[index])}${button(`重投未锁骰 · 剩 ${run.rerolls} 次`,()=>{roll();run.rerolls--},'wide',!run.rerolls)}<center>${sum(run.dice)} 点 × ${mult} 倍</center></section>`+(run.used?'已刻印，下次投掷生效。':`<p>本轮刻印 · 先选骰子，再选旧面，最后选新值</p>`+choices([1,2,3,4,5].map(num=>num+'号'),index=>{selected=index;offer=-1},selected)+(selected<0?'':'<p></p>'+choices(run.faces[selected],index=>offer=index,offer))+(offer<0?'':'<p>替换为</p>'+choices(run.offers.map(type=>type+2),index=>{run.faces[selected][offer]=run.offers[index]+2;run.used=true})))+commit(`收下 +${fmt(income*run.bonus)}`,()=>finish(income,`${sum(run.dice)} 点 × ${mult}`))
}
function ranch(){
 const pets=run.pets
 function yieldOf([first,second,age]){return Math.floor([first,second].reduce((value,gene)=>value*[1.8,1+pets.length*.12,1+age*.2,1+Math.min(3,run.score/800),first===second?4:1,age<5?3:1][gene],2+age))}
 const income=sum(pets.map(yieldOf))
 return `<small>丰产 ×1.8 · 共生看数量 · 长青看年龄 · 逐金看积分 · 同基因双生 ×4 · 烈焰前四轮 ×3</small>`+pets.map((pet,index)=>`<div class="item">${button(animals[pet[0]]+' Lv.'+pet[2],()=>{if(selected===index)selected=-1;else if(selected<0)selected=index;else if(!run.used&&pets.length<8){pets.push([pets[selected][pick(2)],pick(5)?pet[pick(2)]:pick(6),1]);run.used=true;selected=-1}},selected===index?'on':'')}<span>${genes[pet[0]]} / ${genes[pet[1]]}<br><small>每轮 +${yieldOf(pet)}</small></span>${button('卖 '+yieldOf(pet)*2,()=>{run.score+=yieldOf(pet)*2;pets.splice(index,1);selected=-1},'',pets.length<=2)}</div>`).join('')+`<p>${run.used?'幼崽已出生':pets.length===8?'满员，出售后可配对':'点两只动物的名字配对'}</p>`+commit(`成长 +${fmt(income*run.bonus)}`,()=>{pets.forEach(pet=>pet[2]++);finish(income,'牧场收益')})
}
function contracts(){
 const describe=rule=>`${triggers[rule.when]} · ${verbs[rule.what]} ${rule.what===1?'×'+(1+rule.level*.4).toFixed(1):'+'+rule.level*(rule.what===0?15:3)}`
 const options=run.offers.map(type=>({when:type%3,what:Math.floor(type/3),level:1}))
 function resolve(index){let base=run.base+(index===1?5:0),power=run.power+(index===2?.12:0),value=base*(index===0?2:1)
 for(const rule of run.rules)if(rule.when===index||rule.when===3){if(rule.what===0)value+=15*rule.level;else if(rule.what===1)value*=1+.4*rule.level;else base+=3*rule.level}
 return {base,power,value:Math.floor(value*power)}}
 return `<p>本金 ${run.base} · 永久倍率 ×${run.power.toFixed(2)}</p>`+run.rules.map((rule,index)=>`<div class="item"><span>${describe(rule)}</span>${run.used?'':button('强化',()=>{rule.level++;run.used=true})}${run.turn%3||run.edited?'':button('改写',()=>{rule.when=(rule.when+1)%4;run.edited=true})}</div>`).join('')+(!run.used&&run.rules.length<4?'<p>签约或强化一次</p>'+choices(options.map(describe),index=>{run.rules.push(options[index]);run.used=true}):'')+'<p>选择行动并结束本轮<br><small>生产本轮翻倍，投资本金 +5，研究倍率 +0.12</small></p>'+choices(triggers.slice(0,3).map((name,index)=>`${name}<small>+${fmt(resolve(index).value*run.bonus)}</small>`),index=>{const result=resolve(index);run.base=result.base;run.power=result.power;finish(result.value,triggers[index])})
}
function play(){
 if(run.end)return `<section><h1>${run.end}</h1>第 ${run.turn} 轮 · 得分 ${fmt(run.score)}</section>`+commit('再来一局',()=>openGame(id,true))
 if(run.chooseLaw)return '<article><h2>选择世界法则</h2>保留最近两条，重复法则可叠加。'+run.chooseLaw.map(law=>button(laws[law],()=>{run.laws=[...run.laws,law].slice(-2);run.chooseLaw=null},'wide')).join('')+'</article>'
 if(run.event>=0){
  const amount=Math.ceil(target()*[.15,.07,.1][run.event]),factor=[1.12,1.35,1.2][run.event],prize=amount*(run.event===2?5:2),space=[3,8,5][run.event]
  return `<article><h2>奇遇 · ${['流星赠礼','远方来信','旅人的赌约'][run.event]}</h2><p>${['流星落下，碎片可以高价出售。','远方的伙伴愿意帮你扩大规模。','旅人把一袋金币和一枚硬币推到你面前。'][run.event]}</p>`+button('立即领取 '+amount,()=>{run.score+=amount;run.event=-1},'wide')+button(id===1?'扩建船舱 +'+space:'永久收益 ×'+factor,()=>{if(id===1)run.capacity+=space;else run.bonus*=factor;run.event=-1},'wide')+button('五成机会领取 '+prize+'，否则落空',()=>{const gift=pick(2)*prize;run.score+=gift;run.log='赌约奖励 +'+gift;run.event=-1},'wide')+'</article>'
 }
 return [boardGame,trade,diceGame,boardGame,ranch,contracts,boardGame][id]()
}
function render(){
 actions=[];main.style.setProperty('--accent',colors[id]||'#cebcff')
 if(id<0){main.innerHTML=`<header><div><span class="brand">✦ ROGUE LAB</span><h1>肉鸽实验室</h1></div>${button('安装说明',()=>info('在 iPhone 上玩','<p>用 Safari 打开 HTTPS 版本，点分享 → 添加到主屏幕。首次从图标联网启动，看到「离线就绪」再断网。</p>存档保存在当前浏览器或主屏幕应用中，两者可能不互通。删除应用或清理数据可能丢失进度。'))}</header><p class="muted">选择实验 · 每局 30 回合，随时续玩</p><div class="grid">`+titles.map((title,index)=>button(`<img src="${index}.png" alt=""><div><b>${title}</b><small>${saves[index]?.end|| (saves[index]?'继续 · 第 '+saves[index].turn+' 轮':tags[index]+'　↗')}</small></div>`,()=>openGame(index),'cover')).join('')+'</div>'}
 else main.innerHTML=`<header>${button('‹ 大厅',home)}<h2>${titles[id]}</h2>${button('玩法',()=>info(titles[id],`<p>${guide[id]}</p>每 5 轮结算后检查累计目标，不扣分。完成第 30 轮即通关。`))}</header><section><header><span>第 ${run.turn} / 30 轮</span><small>第 ${Math.ceil(run.turn/5)*5} 轮目标 ${fmt(target())}</small></header><div class="score">${fmt(run.score)} <small>${id===1?'现金':'积分'} · ×${run.bonus.toFixed(2)}</small></div><progress value="${Math.min(run.score,target())}" max="${target()}"></progress></section><div class="log">${run.log}</div>${play()}${run.end?'':button('重新开局',()=>{if(confirm('清除本款游戏的当前进度？'))openGame(id,true)},'wide')}`
 main.innerHTML+=`<footer>${storageOK?'本机存档':'存档不可用，请勿退出'} · ${offline?'离线就绪':'离线缓存未确认'} · v0.1</footer>`
}
if(location.hash!=='#hall')location.replace('./expedition.html')
else render()
const expedition=document.createElement('a')
expedition.href='./expedition.html'
expedition.textContent='⚔ 无尽远征 · 继续冒险 →'
expedition.style.cssText='display:block;text-align:center;padding:14px;background:#433557;color:#ffe588'
document.body.prepend(expedition)
const demon=expedition.cloneNode(false)
demon.href='./demon/'
demon.textContent='魔王陛下，勇者来了！ · 守卫王座 →'
document.body.prepend(demon)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline=true;render()}).catch(()=>{})
