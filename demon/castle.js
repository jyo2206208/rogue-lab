'use strict'
const cv=document.querySelector('canvas'),c=cv.getContext('2d',{alpha:false})
const art=['field.png','boss.png','pets.png','cards.png','runes.png']
const [field,boss,pets,cards,runes]=art.map(src=>Object.assign(new Image(),{src}))
const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t
const ease=t=>1-(1-clamp(t))**3
const tiny=matchMedia('(prefers-reduced-motion: reduce)').matches
const rnd=(a,b)=>a+Math.random()*(b-a)
let time=0,last=0,fx=[],shake=0,blink=0,mode,elapsed,skill,grab,chosen,hand,team,hp,energy,turn,muted=false,ac,heroTap=-1,hitDone,toast,source,returning
let maxHP=280
const brown='#47221c',cream='#fff6cf',ice='#8afcff'
let handBefore=[],pad=0
function resize(){
 const css=getComputedStyle(document.body)
 const available=document.body.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 pad=Math.max(0,Math.min(100,Math.round((400*available/cv.clientWidth-720)/2)))
 cv.height=2*(720+pad*2)
}
window.addEventListener('resize',resize)
resize()
function reset(){
 if(groupFight())return startGroup()
 maxHP=foeHP()
 team=run.fused?[unit(2,run.side,58,58)]:[unit(0,0,38,38),unit(1,1,15,20)]
 for(const u of team){
  const level=levelOf(u.kind)
  u.max+=level*4+6*perk('well');u.life=u.max
  u.plus=0;u.strength=level*3+3*perk('fang')
  u.shield=6*perk('wall')+(run.help||0)
 }
 hero={weak:0,open:perk('curse')?2:0,poison:0,seal:0,boost:0};focus=null;plan=null
 hp=maxHP;turn=1;fx=[];shake=0;blink=0;say('魔王陛下，勇者闯入了王座厅！',2.6);heroTap=-1
 deal()
}
function deal(){
 chosen=-1;grab=null;intent=intentAt(turn);acted=false;hand=hands[(turn-1)%hands.length].slice();toast=null;energy=2+Number(turn===1&&perk("spring")>0);returning=null;phase('deal')
}
function phase(name){mode=name;elapsed=0;hitDone=false}
function say(text,life=1.3){toast={text,until:time+life}}
function sound(f,end,d=.15,v=.065,type='sine',delay=0){
 if(!ac||muted)return
 const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(end,now+d)
 g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(v,now+.009);g.gain.exponentialRampToValueAtTime(.0001,now+d)
 o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+d+.01)
}
function chord(notes){notes.forEach((f,i)=>sound(f,f*1.01,.36,.065,'triangle',i*.085))}
function rumble(n){if(!tiny&&navigator.vibrate)navigator.vibrate(n)}
function burst(x,y,colors,count=25,speed=156){
 for(let i=0;i<(tiny?count/3:count);i++){
  const a=rnd(0,tau),v=rnd(.25,1.3)*speed
  fx.push({x,y,dx:cos(a)*v,dy:sin(a)*v-55,age:0,life:rnd(.21,.62),size:rnd(2,8),color:colors[i%colors.length]})
 }
}
function number(x,y,text,color=cream){fx.push({x,y,text,color,age:0,life:1.04})}
function effects(dt){
 for(const f of fx){
  f.age+=dt
  const p=f.age/f.life
  c.save();c.globalAlpha=clamp((1-p)*3)
  if(f.text)txt(f.text,f.x,f.y-47*ease(p),25+7*sin(clamp(p*3)*Math.PI),f.color)
  else{
   f.x+=f.dx*dt;f.dy+=400*dt;f.y+=f.dy*dt
   c.translate(f.x,f.y);c.rotate(p*5);const n=f.size*(1-p*.7)
   rect(-n/2,-n/2,n,n,f.color)
  }
  c.restore()
 }
 fx=fx.filter(f=>f.age<f.life)
}
const fire=['#fffbb4','#ffac12','#f1008a','#fff']
const blue=['#147dee','#a3ffff','#fff','#47e6ff']
const gold=['#ffdb32','#fffeaa','#fff','#e87dff']
const dust=['#eeb96e','#fff3a2','#b27748']
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
}
function txt(s,x,y,size,color=cream,edge='#37191b'){
 c.save();c.font='900 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=Math.max(3,size*.23);c.lineJoin='round';c.strokeStyle=edge;c.strokeText(s,x,y+1)
 c.fillStyle=color;c.fillText(s,x,y);c.restore()
}
function poly(pts,fill,line,width=2){
 c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function glow(color,n=9){c.shadowColor=color;c.shadowBlur=n*2}
function halo(x,y,r,color){
 const g=c.createRadialGradient(x,y,1,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)
}
function gem(x,y,on=true,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 if(on)glow('#23baff',4)
 poly([[0,-17],[12,-6],[12,8],[0,17],[-12,8],[-12,-6]],on?'#1962eb':'#364c58','#062349',3)
 c.shadowBlur=0
 poly([[0,-15],[10,-5],[0,2],[-10,-5]],on?'#b2ffff':'#69818b')
 poly([[-10,-5],[0,2],[0,14],[-10,7]],on?'#12bfff':'#50606d')
 c.restore()
}
function world(){
 c.drawImage(field,-3,-pad-3,406,726+pad*2)
 const y=166-pad*.54
 c.save();c.globalCompositeOperation='lighter'
 for(const x of [18,381]){
  halo(x,y,48+6*sin(time*8+x),'#71088885')
  for(let i=0;i<12;i++){
   const t=(time*.73+i*.37)%1
   rect(x+12*sin(i*71+t*4),y-68*t,2,4,'rgba(255,120,254,'+(1-t)+')')
  }
 }
 for(let i=0;i<31;i++){
  const f=(i*.33+time*.15)%1
  rect(200+178*sin(i*34+f*.24),470-f*385,2,3,'rgba(255,172,74,'+sin(Math.PI*f)+')')
 }
 c.restore()
}
function meter(x,y,w,val,max,delta=0){
 const left=x-w/2
 rect(left-3,y-3,w+6,20,brown);rect(left-1,y-1,w+2,16,'#ffeb9a');rect(left+1,y+1,w-2,12,'#4d2720')
 const n=(w-4)*val/max
 rect(left+2,y+2,n,10,val/max>.4&&max!==maxHP?'#6fd025':'#ff4339')
 rect(left+2,y+2,n,3,'#fffab578')
 if(delta){const len=(w-4)*Math.min(val,delta)/max;rect(left+2+n-len,y+2,len,10,'#ffba4a');rect(left+2+n-len,y+2,len,4,'#fffdd7')}
 txt(delta?val+' → '+Math.max(0,val-delta):val+' / '+max,x,y+6,13)
}
function skull(x,y){
 c.save();c.translate(x,y);c.scale(2,2)
 const pixels=['..####..','.######.','########','##.##.##','#..##..#','########','..####..','..#..#..']
 for(const outline of [true,false])pixels.forEach((row,i)=>[...row].forEach((a,j)=>{
  if(a==='#')rect(j-4-(outline?1:0),i-4-(outline?1:0),outline?3:1,outline?3:1,outline?'#431c14':'#ff4838')
 }))
 c.restore()
}
function arrow(x,y,tx,ty,bend,color,dashed){
 const cx=(x+tx)/2+bend,cy=(y+ty)/2
 c.save();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,tx,ty)
 if(dashed){c.setLineDash([9,6]);c.lineDashOffset=-time*36}
 c.lineWidth=8;c.strokeStyle=dashed?'#fff4c7':'#1879a7';c.stroke()
 c.lineWidth=5;c.strokeStyle=color;c.stroke()
 c.translate(tx,ty);c.rotate(Math.atan2(ty-cy,tx-cx));c.setLineDash([])
 poly([[8,0],[-10,-9],[-8,9]],color,cream,1.8)
 c.restore()
}
function shield(u,ghost){
 const x=u.x,y=u.y
 c.save();c.translate(x,y)
 c.globalAlpha=ghost?.83+.12*sin(time*8):1
 glow('#40ffff')
 poly([[0,-64],[31,-50],[63,-44],[58,10],[43,40],[0,64],[-43,40],[-58,10],[-63,-44],[-30,-50]],'#36dff838','#89fffe',4)
 c.shadowBlur=0;txt('+'+(ghost?12:u.shield),50,-45,17,ice,'#174a82')
 c.restore()
}
function cardPos(id){
 const offset=hand.indexOf(id)-(hand.length-1)/2
 return {x:200+offset*96,y:541+pad*.42+Math.abs(offset)*6,a:offset*.055,k:.83}
}
function card(id,x,y,a,k,lit){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
 if(lit){glow('#46ffff',13);rect(-56,-88,112,176,ice)}
 else {c.shadowOffsetY=8;c.shadowColor='#2f1918b0'}
 c.drawImage(cards,(id<3?id:1)*512+13,115,497,713,-53,-85,106,170)
 c.shadowBlur=0;c.shadowOffsetY=0
 gem(-36,-66,true,1.08);txt('1',-36,-66,18,'white','#10377b')
 const [name,friendly,desc,tile]=spells[id]
 if(tile!=null){
  rect(-42,-53,84,111,'#240e2b')
  c.drawImage(runes,tile%6*runes.width/6,Math.floor(tile/6)*runes.height/6,runes.width/6,runes.height/6,-34,-45,68,68)
 }
 rect(-44,27,88,44,'#210d23eb')
 txt(name+(run.up[id]?"+"+run.up[id]:""),0,37,18,friendly?ice:'#ffb68c')
 txt(cardValue(id),0,58,13)
 c.restore()
}
function handDraw(){
 c.save();c.translate(0,pad*.79)
 c.save();c.translate(58,659);c.rotate(-.13)
 for(let i=3;i>=0;i--){
  rect(-32,3*i-24,64,49,'#351417');rect(-30,3*i-22,60,45,'#f2c37b')
 }
 rect(-27,-19,54,39,'#4b063d')
 poly([[-17,-10],[-7,-2],[0,-13],[7,-2],[17,-10],[12,8],[-12,8]],'#ffca58','#ffefa2')
 rect(-11,10,22,2,'#ffc144')
 poly([[0,-4],[4,1],[0,6],[-4,1]],'#cc143e')
 c.restore()
 for(let j=0;j<(turn===1&&perk("spring")?3:2);j++)gem((turn===1&&perk("spring")?158:179)+42*j,660+sin(time*3+j)*2,j<energy)
 c.restore()
 let top=null
 for(const id of hand){
  let {x,y,a,k}=cardPos(id)
  const selected=id===chosen,drag=grab?.type==='card'&&grab.id===id&&grab.drag
  if(mode==='deal'){
   const t=ease((elapsed-hand.indexOf(id)*.05)/.42)
   x=mix(58,x,t);y=mix(660+pad*.79,y,t)-sin(t*Math.PI)*75;k=.28+.55*t;a-=1-t
  }else if(mode==='spell'&&handBefore[id]){
   const t=ease(elapsed/.32),from=handBefore[id]
   x=mix(from.x,x,t);y=mix(from.y,y,t);a=mix(from.a,a,t)
  }else if(drag){
   const dest=groupFight()?null:intentTarget()
   x=dest?mix(grab.x,dest==='boss'?222:dest.x,.32):grab.x
   y=grab.y+68;k=dest?.53:.79;a=dest?0:grab.tilt
  }else if(returning?.id===id&&time-returning.t<.32){
   const t=ease((time-returning.t)/.32)
   x=mix(returning.x,x,t);y=mix(returning.y,y,t);a+=.14*sin(t*Math.PI)
  }else if(selected){y-=22;k=.95;a=0}
  if(selected)top=[id,x,y,a,k,true]
  else card(id,x,y,a,k,false)
 }
 if(top)card(...top)
 txt('☰',365,29-pad*.84,24)
 txt(muted?'×':'♫',32,30-pad*.84,25)
 if(mode==='idle'){
  c.save();c.translate(330,659+pad*.79);oval(0,3,36,29,brown);oval(0,0,34,27,'#ffce65');oval(0,0,30,23,'#b35822')
  txt('结算',0,0,17)
  c.restore()
 }
}
