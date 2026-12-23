const names=['魔王远征','魔王城经营','深渊探索']
const rulesText=['沿金线选路 · 分岔后无法回头','每日探索 · 四波勇者入侵','探开迷雾 · 在围攻前搜刮宝物']
const facilities=['mine','build','market','altar','fight','elite']
Object.assign(titles,{mine:'金矿',build:'扩建矿场',fight:'守卫',cache:'宝箱',portal:'暗门',empty:'足迹',nest:'龙巢'})
Object.assign(tiles,{mine:11,build:22,cache:10,portal:16,empty:1,nest:13})
const files=[]
function resume(){
 for(let i=0;i<3;i++)try{files[i]=JSON.parse(localStorage.getItem(key+'-'+i))}catch{saveOK=false}
 fresh(1);phase('map')
 const v='abc'.indexOf(new URL(location.href).searchParams.get('map')?.toLowerCase()||'-')
 if(v>=0&&v<3)selectGame(v);else compare()
}
function compare(){
 popup('魔王陛下，勇者来了！',names.map((n,i)=>{
 const s=files[i]
 return button('<img class="cover" src="'+artMaps[i].src+'">'+ 'ABC'[i]+'　'+n,'selectGame('+i+')',rulesText[i]+'<br>'+(s?s.done?'已通关':'继续第 '+(s.ch+1)+' 章 · '+s.coins+' 金':'开始新局'))
 }).join('')+'<p class="quiet">'+(saveOK?'三份独立存档 · 自动保存':'浏览器存档不可用')+'</p>')
}
function selectGame(v){
 if(files[v])run=files[v];else fresh(v)
 if(v===1&&!run.day){const raid=run.raid;initKeep();run.raid=raid}
 if(v===1&&!run.charms){run.charms=[];delete run.ap;run.explored=false;run.trail=null;run.front=0}
 walking=null;mapHome()
 if(run.done)return ending()
 if(run.choice)return lootRoom()
 if(run.visit)enter()
}
function initMap(){
 if(!run.view){
 run.rooms[2].push('fight');run.rooms[3].push('market')
 return
 }
 run.pos=12;run.left=run.view===1?6:9;run.altarUsed=false;run.raid=0;run.built??=0
 if(run.view===1)return initKeep()
 const bag=['mine','fight','fight','fight','fight','elite','elite','cache','cache','cache','portal','portal','nest','market','market','altar','altar','event','event','event','mine','fight','elite','market']
 run.grid=Array.from({length:25},(_,i)=>i===12?'empty':bag.splice(Math.floor(Math.random()*bag.length),1)[0])
 const exit=random([0,4,20,24])
 run.grid[exit]='boss';run.seen=[exit];reveal()
}
function near(i,j){return Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))===1}
function reveal(){run.grid.forEach((_,i)=>{if((near(i,run.pos)||i===run.pos)&&!run.seen.includes(i))run.seen.push(i)})}
function linked(d,i,j){
 const a=run.rooms[d-1].length,b=run.rooms[d].length
 if(a===1||b===1)return true
 return a===b?i===j||i===1: a<b?j===i||j===i+1:i===j||i===j+1
}
function pointAt(d,i){
 const n=run.rooms[d].length
 return {x:200+(i-(n-1)/2)*(n===2?198:138),y:52-pad+(616+2*pad)*(.9-d*.155)}
}
function locationAt(i){
 if(run.view===0)return pointAt(run.path.length,i)
 if(run.view===1)return {x:i%2?300:100,y:52-pad+(616+2*pad)*[.69,.46,.23][Math.floor(i/2)]}
 return {x:48+76*(i%5),y:360+(Math.floor(i/5)-2)*89}
}
function here(){
 if(!run.view)return pointAt(run.path.length-1,run.path.at(-1))
 return run.view===1?{x:200,y:360}:locationAt(run.pos)
}
function options(){
 if(!run.view)return run.rooms[run.path.length]||[]
 return run.view===1?facilities:run.grid
}
function allowed(i){
 if(!options()[i]||run.visit||run.done)return false
 if(!run.view)return linked(run.path.length,run.path.at(-1),i)
 if(!run.left)return false
 if(run.view===1)return !(i===3&&run.altarUsed||i===5&&run.raid||i===1&&run.built>=3)
 return near(i,run.pos)
}
function titleOf(t){
 if(run.view===1)return ({fight:'出征',elite:run.raid?'已伏击':'伏击',mine:'采矿 +'+(6+run.built*3),altar:run.altarUsed?'已献祭':'祭坛',build:'矿场 Lv.'+run.built})[t]||titles[t]
 if(t==='vault')return run.expires<run.clock+4-run.path.length?'已封印':'限时宝库'
 return titles[t]
}
function nodeAt(p,t,lit){
 const {x,y}=p,n=tiles[t],w=run.view===2?67:101
 c.save()
 if(lit)halo(x,y,41+4*sin(time*4),'#ffcb45bb')
 plate(x,y,w,61,lit)
 if(t==='fog'){txt('？',x,y,22,'#847894');c.restore();return}
 c.drawImage(runes,n%6*runes.width/6,Math.floor(n/6)*runes.height/6,runes.width/6,runes.height/6,x-16,y-26,32,32)
 txt(titleOf(t),x,y+17,14,lit?'#ffe486':cream)
 if(lit)txt('▼',x,y-39+sin(time*4)*2,14,'#ffdf68')
 c.restore()
}
function mapFrame(){
 c.setTransform(2,0,0,2,0,pad*2);c.imageSmoothingEnabled=false
 rect(0,-pad,400,720+2*pad,'#170e23')
 const im=artMaps[run.view]
 if(im.naturalWidth)c.drawImage(im,0,52-pad,400,616+2*pad)
 rect(0,52-pad,400,616+2*pad,run.view===2?'#0b041b80':'#0b041b44')
 if(run.view===1)return keepFrame()
 if(!box.open&&mode==='map'&&run.view&&run.left===0&&!run.visit&&!run.done)return siege()
 const d=run.path.length
 if(!run.view){
 for(let k=1;k<run.rooms.length;k++)run.rooms[k-1].forEach((_,i)=>run.rooms[k].forEach((_,j)=>{
 if(!linked(k,i,j))return
 const a=pointAt(k-1,i),b=pointAt(k,j),hot=k<=d&&run.path[k-1]===i&&(k===d||run.path[k]===j)
 c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=7;c.strokeStyle='#160e28';c.stroke()
 c.lineWidth=4;c.strokeStyle=hot?'#ffdf66':'#ae9eac';c.stroke()
 }))
 run.rooms.forEach((row,k)=>row.forEach((t,i)=>{
 if(k>=d)nodeAt(pointAt(k,i),t,k===d&&allowed(i))
 }))
 }else{
 options().forEach((t,i)=>{
 if(run.view===2&&run.pos===i)return
 nodeAt(locationAt(i),run.view===2&&!run.seen.includes(i)?'fog':t,allowed(i))
 })
 if(run.view===2){
 plate(200,93-pad,278,38);txt('侦察 3 金　·　传送 5 金',200,93-pad,15)
 }
 plate(200,623+pad,310,40,true);txt(run.view===1?'迎战勇者'+(run.raid?' · 已削弱':''):'原地迎战 · 找到出口可削弱首领',200,623+pad,16)
 }
 const start=here(),end=walking?locationAt(walking.i):start,f=walking?clamp((time-walking.t)/.48):0
 petSprite(unit(run.fused?2:0,0,1,1),mix(start.x,end.x,f),mix(start.y,end.y,f)-24*sin(f*Math.PI),.52)
 plate(47,26-pad,80,36);txt('主菜单',47,26-pad,15)
 txt('第 '+(run.ch+1)+' 章 · '+(!run.view?'远征':run.view===1?'余 '+run.left+' 天':'余 '+run.left+' 步'),202,26-pad,16)
 txt(run.coins+' 金',355,26-pad,15,'#ffda74')
 const hint=['沿金线选择路线','任选一处 · 耗时一天','移动到相邻格'][run.view]
 txt(toast?.until>time?toast.text:hint,104,694+pad,14)
 plate(300,694+pad,180,39,!run.used.length);txt('旅团 · 战外技能'+(run.used.length?' ✓':' ✦'),300,694+pad,15,ice)
 if(walking&&f===1)arrive()
}
function mapTap(p){
 if(run.view===1)return keepTap(p)
 if(p.y<52-pad)return compare()
 if(p.y>668+pad)return camp()
 if(run.view&&Math.abs(p.y-623-pad)<25)return siege()
 if(run.view===2&&Math.abs(p.y-93+pad)<26)return scouting()
 if(!run.view){
 for(let k=run.path.length;k<run.rooms.length;k++)for(let i=0;i<run.rooms[k].length;i++)
 if(distance(p,pointAt(k,i))<49)return previewRoom(k,i,run.rooms[k][i])
 }else{
 const i=options().findIndex((_,j)=>distance(p,locationAt(j))<(run.view===2?39:55))
 if(i<0)return
 if(run.view===2&&!run.seen.includes(i))return say('先靠近或侦察')
 previewRoom(0,i,options()[i])
 }
}
function previewRoom(k,i,t){
 const desc={
 mine:'收取 '+(6+run.built*3)+' 金。',build:'支付 4 金，每次采矿多得 3 金，跨章保留。最多三级。',
 cache:'打开宝箱，获得 8 金和一件随机遗物。',portal:'暗门通往隐秘宝室，随机获得两件遗物。',nest:'龙巢让全队各升一级。',
 empty:'可以原路折返，消耗一步。',market:'强化法术、购买遗物或融合冥龙。升牌 5 金起，融合 9 金。',
 altar:'免费升牌、融合或取得遗物，三选一。',event:'随机奇遇，可选择金币、遗物或免费强化。',
 vault:'在第三步内抵达可夺取两件遗物。提前训练会错过期限。'
 }
 const combat='生命 '+foeHP(t)+' · 首轮锁定'+(run.ch%2?'左':'右')+'位，伤害 '+(16+foePower(t))+'。战利品三选一和 '+bounty(t)+' 金。'
 const ok=(run.view||k===run.path.length)&&allowed(i)&&(t!=='build'||run.coins>=4)
 const note=run.view===2&&t==='boss'?'找到出口发动突袭，首领生命降低 30%。':run.view===1?(t==='altar'?'每章限一次。':t==='elite'?'胜利后本章首领生命降低 30%。':'每天可以重复选择。'):''
 const lock=run.view===2?'只能走到相邻格':run.view===1?'条件未满足或已完成':'当前路线无法直达'
 popup(titleOf(t),'<p>'+(desc[t]||combat)+note+'</p>'+primary(ok?['沿此路前进','花费一天','移动一步'][run.view]:lock,'walk('+i+')','',!ok)+button('取消','shut()'),shut)
}
function walk(i){
 if(mode!=='map'||!allowed(i))return
 shut();walking={i,t:time};phase('walking');chord([294,370,440])
}
function arrive(){
 const i=walking.i,t=options()[i]
 walking=null;phase('map')
 run.clock++;run.coins+=2*perk('mint');run.traded=false
 if(!run.view)run.path.push(i)
 else{
 if(t==='altar')run.altarUsed=true
 if(t==='boss')run.raid=1
 run.left--;run.event=random([0,1,2]);run.loot=random(['spring','curse','scale','flame'])
 if(run.view===2){run.pos=i;run.grid[i]='empty';reveal()}
 }
 run.visit=t
 if(t==='mine'||t==='build'||t==='empty'||t==='nest'||t==='cache'||t==='portal'){
 let msg=''
 if(t==='mine'){run.coins+=6+run.built*3;msg='金币 +'+(6+run.built*3)}
 if(t==='build'){run.coins-=4;run.built++;msg='矿场升至 '+run.built+' 级'}
 if(t==='nest'){for(const k of run.fused?[2]:[0,1])run.levels[k]++;msg='全队升一级'}
 if(t==='cache'||t==='portal'){
 if(t==='cache'){run.coins+=8;msg='+8 金 '}
 for(let n=0;n<(t==='cache'?1:2);n++){const r=random(Object.keys(relics).filter(available));grant(r);msg+=relics[r][0]+' '}
 }
 leave();if(msg)say(msg,2);return
 }
 persist();enter()
}
function siege(){
 popup(bossNames[run.ch],'<p>首领生命 '+foeHP('boss')+'。开战后本章剩余行动作废。</p>'+primary('迎战','invade()')+(run.left?button('继续准备','shut()'):''))
}
function invade(){shut();run.left=0;run.visit='boss';persist();enter()}
function scouting(){
 const cells=run.grid.map((t,i)=>({t,i})).filter(o=>run.seen.includes(o.i)&&o.i!==run.pos&&!near(o.i,run.pos))
 popup('深渊罗盘',primary('侦察 · 3 金','scan()','揭开最近的四块迷雾',run.coins<3||run.seen.length===25)+'<p>传送到已发现的远处地点，消耗 5 金和一步。</p><div class="spread">'+cells.map(({t,i})=>button(titleOf(t),'warp('+i+')',(Math.floor(i/5)+1)+' 行 '+(i%5+1)+' 列',run.coins<5)).join('')+'</div>'+button('取消','shut()'),shut)
}
function scan(){
 if(run.coins<3)return
 const dist=i=>distance(locationAt(run.pos),locationAt(i))
 run.coins-=3;run.seen.push(...run.grid.map((_,i)=>i).filter(i=>!run.seen.includes(i)).sort((a,b)=>dist(a)-dist(b)).slice(0,4))
 mapHome()
}
function warp(i){
 if(run.coins<5||!run.seen.includes(i)||!run.left)return
 run.coins-=5;shut();walking={i,t:time};phase('walking')
}
