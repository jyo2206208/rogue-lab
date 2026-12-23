// One expedition per day. Commit the outcome before opening the encounter.
const charms={
 mirror:['镜棘','全员存活受击时额外反击 4 点。'],
 ember:['燃心','对有减益的目标施放魔刃、狱火时，额外造成 10 点基础伤害。'],
 marrow:['血契','每轮开始，全队恢复 3 生命。'],
 venom:['瘴气','开战时全体敌人中毒两轮。'],
 banner:['战旗','每轮开始，全队获得 3 护盾。'],
 echo:['回响','魔物主动技能基础威力 +4。']
}
function wildPower(key){return run.charms?.includes(key)?1:0}
function newMorning(){
 run.explored=false;run.traded=false;run.loot=random(['spring','scale','flame','curse'])
 run.front=random([0,1,2]);run.trail=null
}
function mineCost(){return [10,16,22][run.built]}
function sunsetGold(){
 return 4+2*run.built+(run.hires.includes(4)?2:0)+(run.hires.includes(5)?2:0)+2*perk('mint')
}
function mineInfo(){
 const p=mineCost()
 popup('矿场 Lv.'+run.built+' · 每晚结算','<p>矿场产出 '+(4+run.built*2)+' 金，魔物与遗物额外提供 '+(sunsetGold()-4-run.built*2)+' 金。</p>'+
 (p?primary('扩建 · '+p+' 金','expandMine()','从今晚起，每晚多收 2 金',run.coins<p):'<p>矿场已满级</p>')+button('收起','shut()'),shut)
}
function expandMine(){
 const p=mineCost()
 if(!p||run.coins<p||run.visit)return
 run.coins-=p;run.built++;mapHome();chord([330,440,660]);say('每晚收入 +2 金')
}
function journal(){
 popup('荒野秘宝 · '+run.charms.length+'/3', (run.charms.length?run.charms.map(k=>'<p>'+charms[k].join(' · ')+'</p>').join(''):'<p>出城探索可发现秘宝，黑市无法购买。每种只需获得一次。</p>')+button('收起','shut()'),shut)
}
function explore(){
 if(run.explored)return say('今天已探索 · 明早再出发')
 popup('选择探索路线','<p>每天一次。战后全员恢复，秘宝最多携带三件。</p>'+
 primary('截击补给队','venture(0)','75% 战斗 · 25% 事件。战胜后可破坏本波补给。')+
 button('搜寻遗迹','venture(1)','25% 战斗 · 75% 事件。更容易发现秘宝。')+button('暂不出发','shut()'),shut)
}
function venture(route){
 if(run.explored||run.visit)return
 shut();run.explored=true;run.trail=route
 run.visit=Math.random()<(route ? .25 : .75)?'fight':'ruin'
 run.find=random(Object.keys(charms).filter(k=>!wildPower(k)))||null
 persist();enter()
}
function ruin(){
 const [name,story]=[['断裂的石棺','石棺里藏着一件秘宝。附近还有一道未散的龙魂。'],['废弃营地','游侠遗落了行军图和一只封印匣。'],['月下兽穴','巢穴深处的魔物愿为你效力。']][run.front]
 const alt=run.front===1&&!run.raid?button('偷走行军图','wildReward(1)','本波入侵者生命降低 30%'):button('吸收精魂','wildReward(2)','随机一只在队魔物升一级')
 popup(name,'<p>'+story+'</p>'+wildOffer()+alt)
}
function wildOffer(){
 const x=charms[run.find]
 return x?primary(x[0],'wildReward(0)',x[1]):primary('远古祝福','wildReward(3)','所有在队魔物升一级')
}
function fieldLoot(){
 popup('探索胜利 · 选择战果',wildOffer()+(!run.raid&&run.trail===0?button('焚烧补给','wildReward(1)','本波入侵者生命降低 30%'):button('吸收精魂','wildReward(2)','随机一只在队魔物升一级')))
}
function wildReward(n){
 if(run.visit!=='ruin'&&!(run.visit==='fight'&&run.choice))return
 let msg
 if(n===0&&run.charms.length===3){
 const back=run.visit==='ruin'?ruin:fieldLoot
 return popup('替换一件秘宝','<p>新秘宝 · '+charms[run.find].join(' · ')+'</p>'+run.charms.map((k,i)=>button('替换 '+charms[k][0],'replaceCharm('+i+')',charms[k][1])).join('')+button('重新选择',run.visit==='ruin'?'ruin()':'fieldLoot()'),back)
 }
 if(n===0){run.charms.push(run.find);msg='获得 '+charms[run.find][0]}
 if(n===1){run.raid=1;msg='本波敌人生命 −30%'}
 if(n===2){const k=random(army());run.levels[k]++;msg=aides[k]+' 升一级'}
 if(n===3){for(const k of army())run.levels[k]++;msg='全队升一级'}
 run.choice=null;run.find=null;run.trail=null;leave();chord([440,660,880]);say(msg,2)
}
function replaceCharm(i){
 if(!run.find||run.charms.length!==3)return
 run.charms.splice(i,1);wildReward(0)
}
function swapSkill(u){
 if(![0,4].includes(u.kind))return ''
 return button(u.kind?'铁卫援护':'凝胶替身','shut();moveFrom='+u.slot,'与一名队友互换，自己获得 6 盾。消耗本轮指挥。',acted||team.length<2)
}
function intercept(a,b){
 if(acted||!a||![0,4].includes(a.kind))return
 if(!b||a===b){moveFrom=null;say('换位已取消');return}
 const n=a.slot;a.slot=b.slot;b.slot=n
 a.x=col(a.slot);b.x=col(b.slot);a.shield+=6
 acted=true;moveFrom=null;chosen=-1;burst(a.x,345,ice,28);chord([440,550])
}

function patrol(){
 const teams=[[[0],[1],[0]],[[1,0],[2,1],[3,1]],[[2,1],[0,3],[1,1]],[[3,0,1],[1,2,0],[3,2,1]]]
 return teams[run.ch][run.front||0]
}
