const C='quran-radio-v43';
const A=['./','index.html','data.js','adhkar.js','hls.min.js','qrcode.js','fonts/noto-ar-400.woff2','fonts/noto-ar-700.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','apple-touch-icon.png','og-image.png','logo.svg',
'avatars/ajmi.jpg','avatars/basit.jpg','avatars/budair.jpg','avatars/dosari.jpg','avatars/flag-eg.png','avatars/flag-sa.png','avatars/ghamdi.jpg','avatars/husary.jpg','avatars/minshawi.jpg','avatars/muaiqly.jpg','avatars/qatami.jpg','avatars/refaat.jpg','avatars/shuraim.jpg','avatars/banna.jpg','avatars/sudais.jpg','avatars/tablawi.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'أذكار اليوم',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:'adhkar',lang:'ar',dir:'rtl'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
