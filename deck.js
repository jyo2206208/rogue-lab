const Deck=(()=>{
 function add(deck,type,lead=false){
  const card={uid:deck.nextId++,type,level:1}
  deck.list.push(card)
  if(lead)deck.lead=card.uid
 }
 function start(types=[3,7,3,8,10]){
  const deck={nextId:1,list:[],lead:1}
  for(const type of types)add(deck,type)
  return deck
 }
 function cost(deck,uid,op,gold){
  const card=deck.list.find(entry=>entry.uid===uid)
  const price=[0,5,3][op]
  if(!card||price===undefined||price>gold)return null
  if(op===0&&uid===deck.lead||op===1&&card.level>=3||op===2&&deck.list.length<=3)return null
  return price
 }
 function edit(deck,uid,op,gold){
  const price=cost(deck,uid,op,gold)
  if(price===null)return null
  if(op===0)deck.lead=uid
  if(op===1)deck.list.find(card=>card.uid===uid).level++
  if(op===2){
   deck.list=deck.list.filter(card=>card.uid!==uid)
   if(uid===deck.lead)deck.lead=deck.list[0].uid
  }
  return price
 }
 function mix(list){
  for(let index=list.length-1;index>0;index--){
   const pos=Math.floor(Math.random()*(index+1))
   ;[list[index],list[pos]]=[list[pos],list[index]]
  }
  return list
 }
 function shuffle(deck){
  const draw=mix(deck.list.filter(card=>card.uid!==deck.lead))
  draw.push(deck.list.find(card=>card.uid===deck.lead))
  return {draw,hand:[],discard:[]}
 }
 function next(piles){
  piles.discard.push(...piles.hand)
  piles.hand=[]
  while(piles.hand.length<3){
   if(!piles.draw.length)piles.draw=mix(piles.discard.splice(0))
   piles.hand.push(piles.draw.pop())
  }
 }
 return {start,add,cost,edit,shuffle,next}
})()
