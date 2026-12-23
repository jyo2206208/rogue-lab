const waves=[[0,1],[0,2,1],[3,0,2],[4,3,1,2]]
const waveTitle=['边境巡逻队','教堂救援队','炎术讨伐队','圣王亲卫队']
const jobs=['盾卫','游侠','祭司','炎术师','圣王']
const aides=['魔胶怪','赤焰龙','冥龙','霜灵','矿卫','血蝠']
const powers=['凝胶壁','吐息','深渊吐息','冰封','铁幕','汲血']
const traits=['受击减免 4，可替身换位。主动加盾并反击。','对有减益的目标额外造成 8 点伤害。','挨打反击 12。吐息时获得 6 盾。','冰封目标本轮无法行动。每轮获得 4 盾。','全队获得护盾。可援护换位。每晚多收 2 金。','攻击回复自身生命。结束一天获得 2 金。']
function initKeep(){
 run.hires??=[];run.built??=0
 while(run.levels.length<6)run.levels.push(0)
 run.day=4*run.ch+1;run.charms??=[];newMorning();run.raid=0;run.altarUsed=false
}
function army(){return [...(run.fused?[2]:[0,1]),...run.hires]}
function deadline(){return 4*(run.ch+1)}
function keepFrame(){
 const top=26-pad
 plate(45,top,79,34);txt('主菜单',45,top,14)
 txt('第 '+run.day+' 天　夜收 +'+sunsetGold(),193,top,16)
 txt(run.coins+' 金',350,top,17,'#ffdf71')
 plate(200,96-pad,338,65,true)
 txt('第 '+(run.ch+1)+' 波 · '+waveTitle[run.ch]+' · '+(run.day===deadline()?'今夜':'第 '+deadline()+' 天夜里'),200,83-pad,16)
 txt(waves[run.ch].map(k=>jobs[k]).join('  ') +(run.raid?'  已削弱':'  ›'),200,109-pad,14,ice)
 const labels=['矿场 Lv.'+run.built,'秘宝 '+run.charms.length+'/3','黑市','招募 '+army().length+'/4',run.explored?'今日已探索':'出城探索 ✦','炼金祭坛']
 for(let i=0;i<6;i++){
 const {x,y}=locationAt(i)
 const on=canAct(i)
 c.save();if(!on)c.globalAlpha=.72
 plate(x,y,139,62,on)
 const n=[11,10,22,13,16,7][i]
 c.drawImage(runes,n%6*runes.width/6,Math.floor(n/6)*runes.height/6,runes.width/6,runes.height/6,x-16,y-28,32,32)
 txt(labels[i],x,y+16,15,on?'#ffe48a':cream);c.restore()
 }
 army().forEach((k,i)=>drawDemon({...unit(k,i,1,1)},200+64*(i-(army().length-1)/2),360,.42))
 plate(200,615+pad,282,52,run.explored)
 txt('结束一天'+(sunsetGold()?'　+'+sunsetGold()+' 金':'')+(deadline()===run.day?' · 迎战':' ›'),200,615+pad,18)
 txt(toast?.until>time?toast.text:run.explored?'今夜自动收矿':'每日一次 · 探索可获秘宝',110,694+pad,14)
 plate(311,694+pad,156,39,!run.used.length);txt('旅团 · 训练'+(!run.used.length?' ✦':' ✓'),311,694+pad,15)
}
function canAct(i){
 return [true,true,true,army().length<4&&run.coins>=12,!run.explored,!run.altarUsed][i]
}
function keepTap(p){
 if(p.y<52-pad)return compare()
 if(p.y<140-pad)return popup('入侵日历',waves.map((w,i)=>'<p>第 '+(4*i+4)+' 天 · '+waveTitle[i]+'<br>'+w.map(k=>jobs[k]).join('、')+'</p>').join('')+'<p>盾卫护队，游侠狙击，祭司治疗，炎术师群攻，圣王强化全队。</p>'+button('知道了','shut()'),shut)
 if(p.y>666+pad)return barracks()
 if(Math.abs(p.y-615-pad)<34){
 if(!run.explored)return popup('今天还没探索',primary('出城探索','explore()','明天刷新，次数不累积')+button(deadline()===run.day?'跳过并迎战':'跳过并结束一天','endDay()')+button('继续安排','shut()'),shut)
 return endDay()
 }
 const i=facilities.findIndex((_,j)=>Math.abs(p.x-locationAt(j).x)<78&&Math.abs(p.y-locationAt(j).y)<44)
 if(i<0)return
 if(i===0)return mineInfo()
 if(i===1)return journal()
 if(i===3)return hiring()
 if(i===4)return explore()
 if(i===5&&run.altarUsed)return say('每波只能使用一次')
 keepAct(i)
}
function hiring(){
 popup('招募 · '+run.coins+' 金','<p>每位 12 金，最多四人。</p>'+[3,4,5].filter(k=>!run.hires.includes(k)).map(k=>button(aides[k],'keepAct(3,'+k+')',traits[k],!canAct(3))).join('')+button('取消','shut()'),shut)
}
function keepAct(i,k){
 if(!canAct(i)||run.visit)return
 shut()
 if(i===3){
 if(![3,4,5].includes(k)||run.hires.includes(k))return
 run.coins-=12;run.hires.push(k);persist();chord([440,660]);say(aides[k]+' 入队');return
 }
 if(i===5)run.altarUsed=true
 if(i!==2&&i!==5)return
 run.visit=i===2?'market':'altar';persist();enter()
}
function endDay(){
 if(run.visit||run.done)return
 shut();const goldEarned=sunsetGold();run.coins+=goldEarned;run.clock++
 if(run.day===deadline()){run.visit='boss';persist();return enter()}
 run.day++;newMorning();mapHome();say('昨夜收入 +'+goldEarned+' 金')
}
function barracks(){
 popup('魔物旅团','<p>每波免费训练一名魔物，生命 +4，技能威力 +3。</p>'+army().map(k=>button(aides[k]+' Lv.'+(run.levels[k]+1)+(run.used.length?'':' · 训练'),'teach('+k+')',traits[k],!!run.used.length)).join('')+'<details><summary>查看遗物与升牌</summary>'+Object.keys(run.relics).map(k=>'<p>'+relics[k][0]+' ×'+perk(k)+' · '+(k==='mint'?'每晚多收 2 金':relics[k][1])+'</p>').join('')+run.up.map((n,i)=>n?'<p>'+cardLine(i)+'</p>':'').join('')+'</details>'+button('继续经营','shut()')+button('重新开始魔王城','restart()'),shut)
}
function teach(k){if(run.used.length)return;run.levels[k]++;run.used.push(k);mapHome();say(aides[k]+' 升级！')}
let foes=[],mark=0,moveFrom=null,pending=null,flashAt=-1
function groupFight(){return run?.view===1&&['boss','elite','fight'].includes(run.visit)}
function col(i){return 50+100*i}
function startGroup(){
 turn=1;fx=[];intent=null;moveFrom=null;mark=0;pending=null;flashAt=-1
 team=army().map((k,i)=>{
 const n=run.levels[k],life=[38,24,62,26,42,30][k]+4*n+6*perk('well')
 const u=unit(k,i,life,life)
 return {...u,x:col(i),strength:n*3+3*perk('fang')+4*wildPower('echo'),shield:6*perk('wall')+(run.help||0)}
 })
 foes=(run.visit==='boss'?waves[run.ch]:patrol()).map((kind,i)=>{
 const life=Math.round([1,.72,.68,.8,1.4][kind]*[78,116,168,224][run.ch]*(run.raid&&run.visit==='boss' ? .7 : 1)*(run.visit==='boss'?1:.68))
 return {kind,i,life,max:life,weak:0,open:perk('curse')?2:0,seal:0,poison:2*wildPower('venom'),boost:0,shield:0}
 })
 groupDeal()
}
function groupDeal(){
 for(const u of team){
 u.shield+=(u.kind===3?4:0)+3*wildPower('banner')
 u.life=Math.min(u.max,u.life+3*wildPower('marrow'))
 }
 deal();intent=null;acted=false;chosen=-1;moveFrom=null
}
function skillPlan(e){
 const r=(turn-1)%4,k=e.kind
 const type=[['strike','guard','strike','idle'],['snipe','snipe','idle','snipe'],['hex','heal','heal','idle'],['sweep','idle','sweep','hex'],['buff','strike','sweep','strike']][k][r]
 const slots=team.map(u=>u.slot).sort((a,b)=>a-b)
 const slot=slots[(turn-1+e.i)%slots.length]??0
 const n=({strike:12,snipe:11,sweep:6,guard:8,heal:12,buff:5,hex:4,idle:0})[type]
 const hit=['strike','snipe','sweep'].includes(type)
 const value=hit?Math.max(0,n+2*run.ch+Math.floor(turn/5)+(e.boost?5:0)-(e.weak?7+4*run.up[7]:0)):n
 return {type,slot,hit,value,label:e.frozen?'冰封':({strike:'斩 '+(slot+1)+'位',snipe:'射 '+(slot+1)+'位',sweep:'全体',guard:'群盾',heal:'群疗',buff:'强化',hex:'易伤',idle:'发呆'})[type]+(value?' '+value:'')}
}
function injure(e,n){
 const block=Math.min(e.shield,n);e.shield-=block;e.life=Math.max(0,e.life-n+block)
}
function playOn(a,f,id,s,target){
 const u=a.find(u=>u.slot===s),e=f[target]
 if(id===12&&u.kind>=3){
 const v=(u.strength+u.plus)*(u.double+1)
 if(u.kind===3){e.frozen=true;injure(e,mult(e,6+v))}
 if(u.kind===4)for(const m of a)m.shield+=6+v
 if(u.kind===5){injure(e,mult(e,14+v));u.life=Math.min(u.max,u.life+8)}
 return
 }
 const state={party:a,enemy:e,health:e.life+e.shield}
 applyEffect(state,id,s)
 if((id===0||id===2)&&(e.open||e.weak||e.seal||e.poison||e.frozen))state.health-=mult(e,10*wildPower('ember'))
 injure(e,e.life+e.shield-state.health)
}
function predict(a,f){
 for(const e of f){
 if(!e.life||e.frozen)continue
 e.preview=skillPlan(e);const {type,hit,slot,value}=e.preview
 if(hit){
 for(const u of a){
 if(!u.life||type!=='sweep'&&u.slot!==slot)continue
 const n=Math.max(0,value+(u.curse?4:0)-u.armor-(u.kind===0?4:0))
 u.life=Math.max(0,u.life-Math.max(0,n-u.shield));u.shield=Math.max(0,u.shield-n)
 if(u.life)injure(e,mult(e,u.thorns+u.riposte+4*wildPower('mirror')+5*perk('scale')+(u.kind===2?12:0)))
 }
 }else if(type==='hex'){for(const u of a)u.curse=3}
 else if(!e.seal)for(const m of f.filter(m=>m.life)){
 if(type==='heal')m.life=Math.min(m.max,m.life+value)
 if(type==='guard')m.shield+=value
 if(type==='buff'&&!m.seal)m.boost=3
 }
 }
 for(const e of f)if(e.life&&e.poison)injure(e,mult(e,12+8*run.up[10]))
 return {a,f}
}
function checkGroup(){
 team=team.filter(u=>u.life)
 if(!team.length){finish(false);return true}
 if(!foes.some(e=>e.life)){finish(true);return true}
 if(!foes[mark].life)mark=foes.findIndex(e=>e.life)
 return false
}
function castGroup(id,s){
 if(mode!=='idle'||(id===12?acted:!energy||!hand.includes(id)))return
 if(id===12)acted=true
 else{energy--;hand.splice(hand.indexOf(id),1)}
 const x=spells[id]?.[1]?col(s):col(mark),y=spells[id]?.[1]?346:160
 playOn(team,foes,id,s,mark)
 chosen=-1;moveFrom=null;flashAt=time;burst(x,y,ice,28);chord([440,660])
 checkGroup()
}
function settleGroup(){
 pending=predict(team.map(u=>({...u})),foes.map(e=>({...e})))
 chosen=-1;moveFrom=null;phase('volley');sound(180,40,.3)
}
function groupTick(){
 if(elapsed<.58)return
 team=pending.a;foes=pending.f;pending=null
 if(checkGroup())return
 for(const e of foes){delete e.preview;e.frozen=false;for(const k of ['open','weak','seal','poison','boost'])e[k]=Math.max(0,e[k]-1)}
 for(const u of team){u.shield=0;u.riposte=0;u.curse=Math.max(0,u.curse-1)}
 turn++;groupDeal()
}
function groupTap(p){
 const s=Math.max(0,Math.min(3,Math.floor(p.x/100)))
 const u=team.find(u=>u.slot===s)
 if(p.y>55-pad&&p.y<252){
 if(!foes[s]?.life)return
 mark=s;moveFrom=null
 if(chosen>=0&&!spells[chosen][1])castGroup(chosen,0)
 else say('集火 · '+jobs[foes[s].kind]+'　'+skillPlan(foes[s]).label)
 return
 }
 if(p.y>=252&&p.y<435){
 if(moveFrom!=null)return intercept(team.find(t=>t.slot===moveFrom),u)
 if(!u)return
 if(chosen>=0&&spells[chosen][1])return castGroup(chosen,s)
 chosen=-1
 const target=[0,4].includes(u.kind)?'全队指挥每轮一次':'目标 · '+jobs[foes[mark].kind]
 popup(aides[u.kind]+' · '+(s+1)+' 号位','<p>'+traits[u.kind]+'</p><p>威力加成 +'+(u.strength+u.plus)+'　倍率 ×'+(1+u.double)+'　'+ownStatus(u)+'</p>'+primary(acted?'本轮已指挥':'发动 '+powers[u.kind],'shut();castGroup(12,'+s+')',target,acted)+swapSkill(u)+button('取消','shut()'),shut)
 return
 }
 moveFrom=null
 const id=hand.find(i=>Math.abs(p.x-cardPos(i).x)<47&&Math.abs(p.y-cardPos(i).y)<81)
 if(id!==undefined){if(!energy)return say('法力耗尽');chosen=chosen===id?-1:id;return}
 if(p.y>615+pad*.7&&p.x>280)return settleGroup()
 if(p.y>620+pad*.7&&p.x<112)return popup('魔典 · 每三轮循环',hands.flat().map(i=>'<p>'+cardLine(i)+'</p>').join('')+button('收起','shut()'),shut)
 chosen=-1
}
function drawDemon(u,x,y,size){
 if(u.kind<3)return petSprite(u,x,y,size)
 const k=u.kind-3
 c.save();c.translate(x,y+3*sin(4*time+x));c.scale(size*7,size*7)
 const rows=[
 ['.....b.....','..b.bwb.b..','...bwwwb...','..bbbcbbb..','.bbc...cbb.','.bc.w.w.cb.','..bc...cb..','..bbwcwbb..','...bwcwb...','..b.bcb.b..','.....b.....'],
 ['...bbbb....','..bwwwwb...','.bwbwwbwb..','.bbcccccbb.','bbcwcccwcbb','bbcccccccbb','wbbbbwbbbww','wbcbwwwbcbw','bbcbwwwbcbb','..bb...bb..','.bbb...bbb.'],
 ['b..b...b..b','bb.bb.bb.bb','bwbccccc b'.replace(' ','wb'),'bcbcwcwcbcb','bccbwcwbccb','.bbbcccbbb.','..bbwwwbb..','...bwcwb...','....bcb....','....b.b....']
 ][k]
 rows.forEach((row,j)=>[...row].forEach((p,i)=>{if(p!=='.')rect(i-5.5,j-5,1,1,p==='b'?['#32aecb','#bd742f','#a52867'][k]:p==='w'?['#d5ffff','#ffe398','#ffcedb'][k]:'#201634')}))
 c.restore()
}
function groupScene(){
 world()
 const allies=team.map(u=>({...u})),enemies=foes.map(e=>({...e}))
 const hover=grab?.drag?Math.floor(grab.x/100):-1
 if(hover>=0&&hover<4){
 if(chosen>=0&&energy){
 if(spells[chosen][1]&&grab.y>=252&&grab.y<435&&allies.some(u=>u.slot===hover))playOn(allies,enemies,chosen,hover,mark)
 if(!spells[chosen][1]&&grab.y<252&&grab.y>55-pad&&enemies[hover]?.life)playOn(allies,enemies,chosen,0,hover)
 }
 }
 const f=pending||predict(allies,enemies)
 txt((run.visit==='boss'?waveTitle[run.ch]:'荒野遭遇')+' · 第 '+turn+' 轮',200,27-pad*.84,17)
 const y=150-pad*.46
 for(const e of foes){
 if(!e.life)continue
 const x=col(e.i),a=f.f[e.i].preview||skillPlan(f.f[e.i])
 if(mark===e.i){halo(x,y,60,'#ffca4b99');txt('▼',x,y-58,16,'#ffd95c')}
 c.save();c.filter=['none','hue-rotate(90deg)','hue-rotate(190deg)','hue-rotate(290deg)','sepia(1)'][e.kind]
 const w=e.kind===4?112:91
 c.drawImage(boss,0,0,627,627,x-w/2,y-w/2+sin(time*3+x)*2,w,w);c.restore();badge(e.kind,e.kind===4?x:x-23,e.kind===4?y-29:y+4)
 plate(x,y-77,94,26,e.i===mark);txt(a.label,x,y-77,13,a.hit?'#ffaba2':ice)
 txt(jobs[e.kind]+(e.shield?' 盾'+e.shield:''),x,y+45,14)
 meter(x,y+58,82,e.life,e.max,Math.max(0,e.life-f.f[e.i].life))
 txt(e.frozen?'冰封':enemyStatus(e),x,y+86,11,ice)
 if(enemies[e.i].life&&!enemies[e.i].frozen&&a.hit&&a.type!=='sweep')arrow(x,y+84,col(a.slot),261,15,'#ff7156',true)
 }
 for(let s=0;s<4;s++){
 const x=col(s),u=team.find(t=>t.slot===s)
 if(!u){plate(x,348,77,52,false);txt((s+1)+' 空位',x,348,14);continue}
 const after=f.a.find(t=>t.kind===u.kind)
 const loss=u.life-(after?.life??u.life)
 txt((s+1)+' · '+aides[u.kind],x,275,14)
 meter(x,289,82,u.life,u.max,Math.max(0,loss))
 drawDemon(u,x,354,.66)
 txt((u.shield?'盾'+u.shield+' ':'')+(loss>0?'−'+loss:loss<0?'+'+(-loss):''),x,318,14,loss>0?'#ffada0':ice)
 txt(powers[u.kind]+(acted?'':' ✦'),x,405,13,acted?'#cebaba':ice)
 if(mode==='volley'&&loss>0)halo(x,350,54*sin(elapsed*5),'#ff5a4bbb')
 }
 if(time-flashAt<.3)halo(col(mark),y,55,'#ffe9a066')
 const tip=moveFrom!=null?'点另一名队友互换 · 消耗本轮指挥':chosen>=0?cardLine(chosen)+(spells[chosen][1]?' · 点友方':' · 点敌方'):toast?.until>time?toast.text:'点敌人集火 · 点魔物发动技能'
 txt(tip,200,440+pad*.13,14)
 handDraw()
 if(['win','loss'].includes(mode)){
 rect(0,-pad,400,720+2*pad,'#151625aa');txt(mode==='win'?'勇者败退！':'魔王城陷落',200,296,36);txt(winText(),200,350,18)
 }
}
function squadDown(e,p){
 const id=hand.find(i=>Math.abs(p.x-cardPos(i).x)<47&&Math.abs(p.y-cardPos(i).y)<81)
 if(id===undefined)return groupTap(p)
 moveFrom=null
 if(id!==undefined&&!energy)return say('法力耗尽')
 grab={...p,start:p,type:'card',id,old:chosen,pointer:e.pointerId,drag:false,tilt:0}
 if(id!==undefined)chosen=id
 cv.setPointerCapture(e.pointerId)
}
function squadUp(g,p){
 const s=Math.floor(p.x/100)
 if(!g.drag){chosen=g.old;return groupTap(g.start)}
 if(s<0||s>=4)return
 if(spells[g.id][1]?p.y>=252&&p.y<435:p.y<252&&p.y>55-pad)groupTap(p)
}
function badge(k,x,y){
 c.save();c.translate(x,y)
 const key=['#6bd7ff','#9ef683','#ffea93','#ff9675','#ffc553'][k]
 if(k===0)poly([[-11,-12],[11,-12],[9,6],[0,14],[-9,6]],'#2672af',key,3)
 if(k===1){
 c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(-29,0,0,25);c.closePath();c.strokeStyle=key;c.lineWidth=3;c.stroke()
 rect(-18,-2,32,3,'#fafacc')
 }
 if(k===2||k===3){
 rect(-2,-18,4,46,'#fbcc75')
 if(k===2){rect(-3,-33,6,23,key);rect(-10,-26,20,6,key)}
 else{halo(0,-24,22,'#ff6b2599');poly([[-8,-22],[0,-38],[8,-22],[0,-15]],'#ff5725',key,2)}
 }
 if(k===4)poly([[-15,-4],[-18,-18],[-7,-11],[0,-22],[7,-11],[18,-18],[15,-4]],key,'#8e4814',2)
 c.restore()
}
function tutors(){
 const price=12+4*(run.lessons||0)
 popup('雇佣教官 · '+run.coins+' 金','<p>强化一次，生命 +4、主动威力 +3。本局每次涨价 4 金。</p>'+army().map(k=>button(aides[k]+' Lv.'+(run.levels[k]+1)+' · '+price+' 金','lesson('+k+')','',run.coins<price)).join('')+button('取消','shop()'),shop)
}
function lesson(k){
 const price=12+4*(run.lessons||0)
 if(run.visit!=='market'||run.coins<price)return
 run.coins-=price;run.lessons=(run.lessons||0)+1;run.levels[k]++;persist();chord([440,660]);tutors()
}
