'use strict'
const box=document.querySelector('dialog')
const artMaps=['map0.png','map1.png','map2.png'].map(src=>Object.assign(new Image(),{src}))
const worlds=['大陆','魔王城','深渊']
const places=['地下监牢','禁忌实验室','魔王宫','黎明之门']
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
 run.expires=run.clock+3
}
function fresh(view=1){
 run={ch:0,clock:0,view,coins:8,levels:[0,0,0],up:Array(12).fill(0),relics:{},fused:false,side:0,wins:0,defeats:0,done:false}
 rollRooms()
}
function persist(){try{localStorage.setItem(key,JSON.stringify(run))}catch{saveOK=false}}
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
 return (type==='boss'?[270,485,765,1060]:type==='elite'?[155,292,466,694]:[94,204,332,460])[run.ch]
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
function resume(){
 let prior
 try{prior=JSON.parse(localStorage.getItem(key))}catch{saveOK=false}
 const url=new URL(location.href),v=['a','b','c'].indexOf((url.searchParams.get('map')||'').toLowerCase())
 if(!prior){fresh(v<0?1:v);mapHome();if(v<0)compare();return}
 run=prior;if(v>=0)run.view=v
 mapHome()
 if(run.done)return ending()
 if(run.choice)return lootRoom()
 if(run.visit)enter()
}
function compare(){
 popup('选择地图视角','<div class="views">'+worlds.map((v,i)=>button('<img src="'+artMaps[i].src+'">'+('ABC'[i])+' '+v,'chooseView('+i+')')).join('')+'</div><p class="quiet">同一局进度 · 点左上角随时切换</p>'+button('查看旅团与战外技能','camp()')+button('重新远征','restart()'),shut)
}
function chooseView(i){run.view=i;persist();shut();chord([380,520])}
function restart(){
 popup('放弃这次远征？','<p>会清除本局路线、升牌和魔物成长。</p>'+primary('重新出发','fresh(run.view);mapHome()')+button('继续本局','cancelRestart()'),cancelRestart)
}
const coords=[
 [[50,89],[24,71,77],[23,55,78],[23,42,77],[23,28,76],[50,14]],
 [[50,89],[22,71,78],[22,56,78],[22,42,78],[22,27,78],[50,14]],
 [[50,89],[24,71,76],[24,56,76],[24,41,76],[24,26,76],[50,13]]
]
function pointAt(d,i){
 const v=coords[run.view][d]
 return {x:v[i?2:0]*4,y:52-pad+(616+2*pad)*v[1]/100}
}
function here(){const d=run.path.length-1;return pointAt(d,run.path[d])}
function pathPoints(from,to){
 const y=(from.y+to.y)/2
 if(run.view===1)return [from,{x:200,y:from.y},{x:219,y},{x:200,y:to.y},to]
 return [from,{x:mix(from.x,200,.48),y:mix(from.y,y,.58)},{x:200,y},{x:mix(to.x,200,.48),y:mix(to.y,y,.58)},to]
}
function plate(x,y,w,h,hot=false){
 rect(x-w/2,y-h/2,w,h,hot?'#ffda6e':'#a78569')
 rect(x-w/2+1.5,y-h/2+1.5,w-3,h-3,hot?'#49203aee':'#180f24eb')
}
function mapFrame(dt){
 c.setTransform(2,0,0,2,0,pad*2);c.imageSmoothingEnabled=false
 rect(0,-pad,400,720+pad*2,'#130e21')
 const im=artMaps[run.view],d=run.path.length
 if(im.naturalWidth)c.drawImage(im,0,52-pad,400,616+2*pad)
 else txt(im.complete?'地图未载入 · 点左上换图':'正在展开地图…',200,360,16)
 const start=here()
 for(let i=0;i<(run.rooms[d]?.length||0);i++){
  const end=pointAt(d,i),points=pathPoints(start,end)
  c.save();c.beginPath();points.forEach(p=>c.lineTo(p.x,p.y));c.lineWidth=4;c.strokeStyle='#411d32ac';c.stroke()
  c.setLineDash([4,7]);c.lineDashOffset=-time*21;c.strokeStyle='#ffe6a1';c.lineWidth=3;c.stroke();c.restore()
 }
 run.rooms.forEach((row,k)=>row.forEach((type,i)=>{
  if(!k||k===d-1&&run.path[k]===i)return
  const {x,y}=pointAt(k,i),next=k===d
  if(k<d){txt(run.path[k]===i?'✓':'·',x,y,25,run.path[k]===i?ice:'#aaa');return}
  c.save()
  if(!next)c.globalAlpha=.86
  if(next){halo(x,y,49+7*sin(time*4),'#fff09ca6');txt('▼',x,y-39+sin(time*4)*3,16,'#ffe492')}
  const n=tiles[type],size=next?37:29
  oval(x,y-7,size*.58,size*.58,next?'#ffda84':'#a27351')
  oval(x,y-7,size*.52,size*.52,'#23152f')
  c.drawImage(runes,n%6*runes.width/6,Math.floor(n/6)*runes.height/6,runes.width/6,runes.height/6,x-size/2,y-7-size/2,size,size)
  const name=type==='vault'?'宝库 '+Math.max(0,run.expires-run.clock)+'步':titles[type]
  plate(x,y+19,name.length*15+18,23,next);txt(name,x,y+18,14,next?'#ffe28b':cream)
  c.restore()
 }))
 let pos=start
 if(walking){
  const ps=pathPoints(start,pointAt(d,walking.i)),f=clamp((time-walking.t)/.62)*3.999,k=Math.floor(f)
  pos={x:mix(ps[k].x,ps[k+1].x,f-k),y:mix(ps[k].y,ps[k+1].y,f-k)-7*Math.sin(f*Math.PI)}
 }
 const token=unit(run.fused?2:0,0,1,1)
 oval(pos.x,pos.y+17,25,6,'#1f0a2677');petSprite(token,pos.x,pos.y-8,.55)
 txt('你',pos.x,pos.y+22,13,ice)
 for(let i=0;i<17;i++)rect(18+(i*71)%375,642-((i*89+time*13)%545),2,2,'#ffe89eab')
 const top=26-pad,bot=694+pad
 plate(51,top,88,34);txt('换图 · '+('ABC'[run.view]),51,top,14)
 txt((run.ch+1)+' 章 · '+places[run.ch],200,top,17)
 txt(run.coins+' 金',354,top,15,'#ffcf59')
 txt(!saveOK?'存档不可用':toast?.until>time?toast.text:'点亮起的地点出发',105,bot,13)
 plate(300,bot,181,38,!run.used.length)
 txt('魔物 · 战外技能 '+(run.used.length?'✓':'✦'),300,bot,15,ice)
 if(walking&&time-walking.t>=.62){
  const i=walking.i;walking=null;run.path.push(i);run.visit=run.rooms[d][i];run.clock++;run.coins+=2*perk('mint')
  run.traded=false;phase('map');persist();enter()
 }
}
function mapTap(p){
 if(p.y<52-pad)return compare()
 if(p.y>668+pad)return camp()
 const d=run.path.length
 run.rooms.forEach((row,k)=>row.forEach((type,i)=>{
  if(k>=d&&distance(p,pointAt(k,i))<44)previewRoom(k,i,type)
 }))
}
function walk(i){
 if(mode!=='map'||run.visit||!run.rooms[run.path.length]?.[i])return
 shut();walking={i,t:time};phase('walking');chord([294,370,440])
}
function previewRoom(k,i,type){
 const fight=['boss','fight','elite'].includes(type)
 const text=fight?'生命 '+foeHP(type)+' · 首轮锁定'+(run.ch%2?'左':'右')+'位，伤害 '+(16+foePower(type))+'。胜利可选一件遗物并获得 '+bounty(type)+' 金。':({
  market:'可升牌、购买遗物或融合两只魔物。升牌 5 金起，融合 9 金。',
  altar:'免费选择一次升牌、融合或修复一座魔力井。',
  vault:'限时双遗物，下一战敌人攻击 +6。每次训练也消耗一步。超时仅可领金币。',
  event:'进入后触发随机事件。可能获得遗物、金币或免费升牌。'
 })[type]
 popup(type==='boss'?bossNames[run.ch]:titles[type],'<p>'+text+'</p><p class="quiet">前进后放弃同层另一条路线</p>'+(k===run.path.length?primary('前往'+titles[type],'walk('+i+')'):'<p>尚未抵达这一层</p>')+button('留在原地','shut()'),shut)
}
function enter(){
 if(run.visit==='market')return shop()
 if(['event','altar','vault'].includes(run.visit))return eventRoom()
 reset()
}
function bounty(type){return type==='boss'?12:type==='elite'?11:6}

function fieldName(k){return ['陪练','龙血淬体','吞噬'][k]}
function camp(){
 const ready=!run.used.length
 const teamList=run.fused?[2]:[0,1]
 const warn=run.path.length<=3&&run.rooms[3].includes('vault')&&ready?'训练耗时一步，会错过双遗物。':''
 popup('魔物旅团','<p>每章全队可训练一次。每升一级，生命 +4，主动威力 +3。</p><p>'+warn+'</p>'+teamList.map(k=>button(roster[k][0]+' Lv.'+(levelOf(k)+1)+' · '+fieldName(k),'train('+k+')',ready?roster[k===2?2:1-k][0]+' 升一级':'本章已训练',!ready)).join('')+
 '<details><summary>遗物与升牌记录</summary>'+Object.keys(run.relics).map(k=>'<p>'+icon(relics[k][2])+relics[k][0]+' ×'+perk(k)+' · '+relics[k][1]+'</p>').join('')+run.up.map((n,i)=>n?'<p>'+cardLine(i)+'</p>':'').join('')+'</details>'+button('继续前进','shut()'),shut)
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
 return button(icon(tile)+name+(price?' · '+price+' 金':''),action,desc,run.coins<price)
}
function services(price){
 return primary('强化一张法术'+(price?' · 5 金起':''),'upgrades()')+(run.fused?'':button('融合冥龙'+(price?' · 9 金':''),'ritual()','魔胶怪 + 赤焰幼龙',run.coins<price))
}
function shop(){
 const k=available(run.loot)?run.loot:'fang'
 popup('黑市 · '+run.coins+' 金',services(9)+(run.traded?'':prize(k,"buy('"+k+"')",7))+button('离开黑市','leave()'))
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
 popup(foeName(),primary('继续战斗','shut()')+button('重试本战','shut();reset()')+button('重新远征','restart()'),shut)
}
function battleExit(win){
 if(!win){run.defeats++;persist()
 popup('重整旗鼓',primary('原阵重试','shut();reset()')+button('召唤援军再战','reinforce()','本战全队开局额外获得 20 盾，可叠加')+button('重新远征','restart()'))
 return}
 if(run.choice)return
 run.wins++;run.help=0;run.ambush=false;run.coins+=bounty(run.visit)
 const pool=Object.keys(relics).filter(k=>available(k)&&(k!=='mint'||run.ch<3))
 run.choice=[]
 while(run.choice.length<3)run.choice.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 persist();lootRoom()
}
function lootRoom(){
 popup('获胜 · +'+bounty(run.visit)+' 金','<p>选择一件遗物，持续至本局结束。</p>'+run.choice.map(k=>prize(k,"claim('"+k+"')")).join(''))
}
function claim(k){
 if(!run.choice?.includes(k))return
 grant(k);run.choice=null;chord([330,550,880])
 if(run.visit==='boss'){
  if(run.ch===3){run.done=true;run.visit=null;persist();ending();return}
  run.ch++;rollRooms()
 }
 leave();say('获得 '+relics[k][0],2)
}
function ending(){
 popup('黎明破碎 · 魔王凯旋','<p>击退 '+run.wins+' 名勇者 · 败北 '+run.defeats+' 次 · 强化 '+run.up.reduce((a,b)=>a+b,0)+' 次</p>'+primary('新的远征','fresh(run.view);mapHome();compare()'))
}
let pressedButton
document.addEventListener('pointerdown',e=>{pressedButton=e.target.closest('button')},true)
box.addEventListener('click',e=>{
 if(e.detail&&e.target.closest('button')!==pressedButton){e.preventDefault();e.stopPropagation()}
},true)

function reinforce(){run.help=(run.help||0)+20;persist();shut();reset()}
function cancelRestart(){shut();if(mode==='loss')reset()}
