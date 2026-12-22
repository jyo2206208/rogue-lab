const version='roguelab-13'
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(['forge.js','camp.js','legacy.js','arena.js','arena.css']))))
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(['expedition.html','classic.html','deck.js','fight.js','chain.js','journey.js'])).then(()=>self.skipWaiting())))
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(['./','index.html','game.js','style.css','app.webmanifest','icon.png',...Array.from({length:7},(_,index)=>`${index}.png`)]))))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET')event.respondWith(caches.open(version).then(async cache=>(await cache.match(event.request))||fetch(event.request)))
})
