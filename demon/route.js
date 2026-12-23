'use strict'
const box=document.querySelector('dialog')
const artMaps=['map0.png','map1.png','map2.png'].map(src=>Object.assign(new Image(),{src}))
const bossNames=['监牢骑士长','炼金圣使','王宫禁卫','破晓勇者']
const key='demon-march-1'
let run,saveOK=true,walking=null
const relics={
 fang:['狼牙','所有主动技能基础威力 +3',20],
 wall:['黑曜壁','全队开战时获得 6 盾',22],
 well:['血池','全队生命上限 +6',15],
 spring:['魔力井','每战首轮多 1 法力',2],
 mint:['金矿','此后每走一步获得 2 金',11],
 scale:['逆鳞甲','魔物挨打存活后反击 5 点',8],
 curse:['咒印','勇者开战时自带两轮破绽',18],
 flame:['余烬','每次攻击法术额外造成 7 伤害',10]
}
const titles={fight:'守卫',elite:'精英',boss:'首领',market:'黑市',event:'奇遇',altar:'炼金祭坛',vault:'限时宝库'}
const tiles={fight:0,elite:19,boss:26,market:11,event:16,altar:7,vault:10}
function random(list){return list[Math.floor(Math.random()*list.length)]}
function rollRooms(){
 const pair=(a,b)=>Math.random()<.5?[a,b]:[b,a]
 run.rooms=[['start'],pair('fight','elite'),pair('market','altar'),pair('elite',random(['event','vault'])),pair('fight','market'),['boss']]
 run.event=random([0,1,2])
 run.loot=random(['spring','curse','scale','flame'])
 run.choice=null;run.path=[0];run.used=[];run.visit=null;run.traded=false
 run.expires=run.clock+3;initMap()
}
function fresh(view=1){
 run={ch:0,clock:0,view,coins:8,levels:[0,0,0],up:Array(12).fill(0),relics:{},fused:false,side:0,wins:0,defeats:0,done:false}
 rollRooms()
}
function persist(){files[run.view]=run;try{localStorage.setItem(key+"-"+run.view,JSON.stringify(run))}catch{saveOK=false}}
function perk(k){return run.relics[k]||0}
function levelOf(k){return run.levels[k]}
function cardValue(i,n=run.up[i]){
 return ['伤害 '+(16*2**n+7*perk('flame')),'本轮盾 +'+(12+8*n),'伤害 '+(24*2**n+7*perk('flame')),'技能 +'+(8+6*n),'反伤 +'+(10+8*n),'恢复 '+(12+8*n),'技能 ×'+(2+n),'攻击 −'+(7+4*n),'受伤 ×'+(1.5+.25*n),'禁强化 '+(2+n)+'轮','毒伤 '+(12+8*n),'减伤 +'+(5+3*n)][i]
}
function cardLine(i){
 const suffix=['','','',' · 本战',' · 本战','',' · 本战',' · 两轮',' · 两轮',' · 清强化',' · 轮末两轮',' · 本战'][i]
 return spells[i][0]+' · '+cardValue(i)+suffix
}
function foeHP(type=run.visit){
 return Math.round((type==='boss'?[270,485,765,1060]:type==='elite'?[155,292,466,694]:[94,204,332,460])[run.ch]*(type==="boss"&&run.raid ? .7 : 1))
}
function foePower(type=run.visit){return (run.ambush?6:0)+run.ch*2+(type==='boss'?4:type==='elite'?2:0)}
function foeName(){return run.visit==='boss'?bossNames[run.ch]:run.visit==='elite'?'圣殿精英':'王国守卫'}
function winText(){return mode==='win'?'轻触领取战利品':'轻触重新挑战'}
function icon(n){
 return '<i class="rune" style="background-image:url('+runes.src+');background-position:'+n%6*20+'% '+Math.floor(n/6)*20+'%"></i>'
}
function button(label,action,desc='',disabled=false,style=''){
 return '<button class="'+style+'" onclick="'+action+'" '+(disabled?'disabled':'')+'>'+label+(desc?'<small>'+desc+'</small>':'')+'</button>'
}
function primary(t,a,d='',off=false){return button(t,a,d,off,'gold')}
let outside=null
function popup(title,html,back=null){
 outside=back
 box.innerHTML='<h2>'+title+'</h2>'+html+(back?'<div class="quiet">轻触空白收起</div>':'')
 if(!box.open)box.showModal()
 box.scrollTop=0
}
function shut(){box.close();outside=null}
box.onpointerdown=e=>{if(!e.target.closest('button,summary,details')&&outside)outside()}
box.oncancel=e=>{e.preventDefault();if(outside)outside()}
function mapHome(){
 shut();intent=null;grab=null;chosen=-1;fx=[];toast=null;phase('map');persist()
}
function restart(){
 popup('放弃这次远征？','<p>会清除本局路线、升牌和魔物成长。</p>'+primary('重新出发','fresh(run.view);mapHome()')+button('继续本局','cancelRestart()'),cancelRestart)
}
function plate(x,y,w,h,hot=false){
 rect(x-w/2,y-h/2,w,h,hot?'#ffda6e':'#a78569')
 rect(x-w/2+1.5,y-h/2+1.5,w-3,h-3,hot?'#49203aee':'#180f24eb')
}
function enter(){
 if(run.visit==='ruin')return ruin()
 if(run.visit==='market')return shop()
 if(['event','altar','vault'].includes(run.visit))return eventRoom()
 reset()
}
function bounty(type){if(run.view===1)return type==='fight'?0:type==='boss'?5:2;return type==='boss'?12:type==='elite'?11:6}

function fieldName(k){return ['陪练','龙血淬体','吞噬'][k]}
function camp(){
 const ready=!run.used.length
 const teamList=run.fused?[2]:[0,1]
 const warn=!run.view&&run.path.length<=3&&run.rooms[3].includes('vault')&&ready?'训练耗时一步，会错过双遗物。':''
 popup('魔物旅团','<p>每章全队可训练一次。每升一级，生命 +4，主动威力 +3。</p><p>'+warn+'</p>'+teamList.map(k=>button(roster[k][0]+' Lv.'+(levelOf(k)+1)+' · '+fieldName(k),'train('+k+')',ready?roster[k===2?2:1-k][0]+' 升一级':'本章已训练',!ready)).join('')+
 '<details><summary>遗物与升牌记录</summary>'+Object.keys(run.relics).map(k=>'<p>'+icon(relics[k][2])+relics[k][0]+' ×'+perk(k)+' · '+relics[k][1]+'</p>').join('')+run.up.map((n,i)=>n?'<p>'+cardLine(i)+'</p>':'').join('')+'</details>'+button('继续前进','shut()')+button('重新开始此模式','restart()'),shut)
}
function train(k){
 if(run.used.length||run.visit)return
 const j=k===2?2:1-k
 run.levels[j]++;run.used.push(k);run.clock++;persist();chord([440,660,880])
 popup(roster[j][0]+' 升至 Lv.'+(levelOf(j)+1),primary('继续前进','shut()','生命 +4 · 主动威力 +3'),shut)
}
function leave(){run.visit=null;mapHome()}
function available(k){return !perk(k)||!['spring','curse'].includes(k)}
function grant(k){run.relics[k]=perk(k)+1}
function prize(k,action,price=0){
 const [name,desc,tile]=relics[k]
 return button(icon(tile)+name+(price?' · '+price+' 金':''),action,k==="mint"&&run.view===1?"每晚额外获得 2 金":desc,run.coins<price)
}
function services(price){
 return primary('强化一张法术'+(price?' · 5 金起':''),'upgrades()')+(run.fused?'':button('融合冥龙'+(price?' · 9 金':''),'ritual()','魔胶怪 + 赤焰幼龙',run.coins<price))
}
function shop(){
 const k=available(run.loot)?run.loot:'fang'
 popup('黑市 · '+run.coins+' 金',services(9)+(run.view===1?button("雇佣教官 · 提升魔物等级","tutors()"):"")+(run.traded?'':prize(k,"buy('"+k+"')",7))+button('离开黑市','leave()'))
}
function buy(k){
 if(run.visit!=='market'||run.coins<7||run.traded)return
 run.coins-=7;run.traded=true;grant(k);persist();chord([550,770]);shop()
}
function priceOf(i){return run.visit==='market'?5+3*run.up[i]:0}
function upgrades(){
 popup(run.visit==='market'?'强化 · '+run.coins+' 金':'免费强化一次','<div class="spread">'+spells.map(([name],i)=>{
  const n=run.up[i],p=priceOf(i)
  return button(name+(n===3?' · 满级':p?' · '+p+' 金':''),'upgrade('+i+')',cardValue(i)+(n===3?'':' → '+cardValue(i,n+1)),n===3||p>run.coins)
 }).join('')+'</div>'+button('取消','enter()'),enter)
}
function upgrade(i){
 const p=priceOf(i)
 if(!['market','altar','event'].includes(run.visit)||run.up[i]>=3||p>run.coins)return
 run.coins-=p;run.up[i]++;chord([440,660,880]);if(!p)run.visit=null
 persist();popup(spells[i][0]+' +'+run.up[i],primary('收下','afterService()',cardValue(i)),afterService)
}
function afterService(){if(run.visit==='market')shop();else mapHome()}
function ritual(){
 if(run.view===1)return popup('融合 · 冥龙','<p>魔胶怪和赤焰龙合体，继承训练并升一级。反击 12，吐息时获得 6 盾。释放一个招募位，战斗中仍能换位。</p>'+primary('确认融合','mergePets(0)')+button('取消','enter()'),enter)
 popup('融合 · 冥龙','<p>两只魔物合为一体，本局无法拆分。继承双方训练并额外升一级。</p><p>吐息基础伤害 18，获得 6 盾。挨打存活反击 12。固定站位，另一格的单体攻击会落空。</p>'+primary('融合到左位','mergePets(0)')+primary('融合到右位','mergePets(1)')+button('取消','enter()'),enter)
}
function mergePets(i){
 const paid=run.visit==='market'
 if(run.fused||(!paid&&run.visit!=='altar')||paid&&run.coins<9)return
 shut();reset();fuseSlot=i;run.side=i;run.fused=true
 run.levels[2]=levelOf(0)+levelOf(1)+1
 if(paid)run.coins-=9;else run.visit=null
 persist();phase('fusion')
}
function endRitual(){phase('map');afterService()}
function eventRoom(){
 if(run.visit==='vault'){
  popup('限时宝库',(run.clock<=run.expires?primary('夺走双宝 · 狼牙和逆鳞甲', "take(0,'fang','scale')" ,'技能 +3，反击 +5。下一战敌人攻击 +6'):'<p>宝库已封印，门口还有一袋金子。</p>')+button('拿走 9 金','take(9)'))
  return
 }
 if(run.visit==='altar'){
  const k=available('spring')?'spring':'well'
  popup('炼金祭坛 · 任选一项',services(0)+prize(k,"take(0,'"+k+"')"));return
 }
 const [title,k,g]=[['龙骨墓园','scale',10],['失控熔炉','flame',8],['地精矿洞','mint',12]][run.event]
 popup(title,prize(k,"take(0,'"+k+"')")+button('免费升牌','upgrades()')+button('带走 '+g+' 金','take('+g+')'))
}
function take(g,...keys){
 if(!['altar','event','vault'].includes(run.visit))return
 if(keys.length===2)run.ambush=true
 keys.forEach(grant);run.coins+=g;leave();chord([440,880]);say(g?'金币 +'+g:keys.map(k=>relics[k][0]).join(' + '),2)
}
function battleMenu(){
 popup(foeName(),primary('继续战斗','shut()')+button('重试本战','shut();reset()')+button('主菜单 · 本战重开','compare()')+button('重新远征','restart()'),shut)
}
function battleExit(win){
 if(!win){run.defeats++;persist()
 popup('重整旗鼓',primary('原阵重试','shut();reset()')+button('召唤援军再战','reinforce()','本战全队开局额外获得 20 盾，可叠加')+button('主菜单 · 本战重开','compare()')+button('重新远征','restart()'))
 return}
 if(run.choice)return
 if(run.view===1&&run.visit==='elite')run.raid=1
 run.wins++;run.help=0;run.ambush=false;run.coins+=bounty(run.visit)
 if(run.view===1&&run.visit==='fight'){run.choice=['wild'];persist();return fieldLoot()}
 const pool=Object.keys(relics).filter(k=>available(k)&&(k!=='mint'||run.ch<3))
 run.choice=[]
 while(run.choice.length<3)run.choice.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 persist();lootRoom()
}
function lootRoom(){
 if(run.choice?.[0]==='wild')return fieldLoot()
 popup('获胜 · +'+bounty(run.visit)+' 金','<p>选择一件遗物，持续至本局结束。</p>'+run.choice.map(k=>prize(k,"claim('"+k+"')")).join(''))
}
function claim(k){
 if(!run.choice?.includes(k))return
 grant(k);run.choice=null;chord([330,550,880])
 if(run.visit==='boss'){
  if(run.ch===3){run.done=true;run.visit=null;mapHome();ending();return}
  run.ch++;rollRooms()
 }
 leave();say('获得 '+relics[k][0],2)
}
function ending(){
 popup('黎明破碎 · 魔王凯旋','<p>击退 '+run.wins+' 名勇者 · 败北 '+run.defeats+' 次 · 强化 '+run.up.reduce((a,b)=>a+b,0)+' 次</p>'+primary('再来一局','fresh(run.view);mapHome()')+button('主菜单','compare()'))
}
let pressedButton
document.addEventListener('pointerdown',e=>{pressedButton=e.target.closest('button')},true)
box.addEventListener('click',e=>{
 if(e.detail&&e.target.closest('button')!==pressedButton){e.preventDefault();e.stopPropagation()}
},true)

function reinforce(){run.help=(run.help||0)+20;persist();shut();reset()}
function cancelRestart(){shut();if(mode==='loss')reset()}
