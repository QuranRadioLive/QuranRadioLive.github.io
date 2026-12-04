const C='quran-radio-v5';
const A=['./','index.html','data.js','adhkar.js','hls.min.js','qrcode.js','manifest.webmanifest','icon-192.png','icon-512.png','og-image.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

self.addEventListener('periodicsync',e=>{if(e.tag!=='adhkar')return;e.waitUntil((async()=>{const c=await caches.open('qr-settings'),r=await c.match('adh');if(!r)return;const o=await r.json();if(!o.t)return;const now=new Date(),[h,m]=o.t.split(':').map(Number),day=now.toDateString();if(o.last===day||now<new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m))return;const A=await (await fetch('adhkar.js')).text();const l=eval(A+';ADHKAR');const d=l[Math.floor(Date.now()/864e5)%l.length];o.last=day;await c.put('adh',new Response(JSON.stringify(o)));await self.registration.showNotification('أذكار اليوم',{body:d.t.slice(0,160),icon:'icon-192.png',tag:'adhkar',lang:'ar',dir:'rtl'})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
