const cacheName='mahjong-v6'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','app.js','game.js','manifest.webmanifest','icon.png','dragon.png','felt.png','style.css']))))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET') e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request))||fetch(e.request)))
})


