const C='quran-radio-v72';
const A=['./','index.html','data.js','adhan.js','adhkar.js','hls.min.js','qrcode.js','fonts/noto-ar-400.woff2','fonts/noto-ar-700.woff2','manifest.webmanifest','quran/pages.json','fonts/scheherazade-ar.woff2','icon-192.png','icon-512.png','icon-mono-192.png','icon-maskable-192.png','icon-maskable-512.png','apple-touch-icon.png','og-image.png','logo.svg','avatars/ahmad-huthaifi.jpg','avatars/burhaji.jpg','avatars/alqarafi.jpg','avatars/hussain-alsheikh.jpg','avatars/alshamsan.jpg','avatars/ic-mushaf.png','avatars/ic-adhkar.png','avatars/ic-globe.png','avatars/ic-book.png','avatars/ajmi.jpg','avatars/basit.jpg','avatars/budair.jpg','avatars/dosari.jpg','avatars/flag-eg.png','avatars/flag-sa.png','avatars/ghamdi.jpg','avatars/husary.jpg','avatars/minshawi.jpg','avatars/muaiqly.jpg','avatars/qatami.jpg','avatars/refaat.jpg','avatars/shuraim.jpg','avatars/banna.jpg','avatars/sudais.jpg','avatars/tablawi.jpg','avatars/afasy.jpg','avatars/alhawashi.jpg','avatars/shaheen.jpg','avatars/binhameed.jpg','avatars/nauina.jpg','avatars/zain.jpg','avatars/koshi.jpg','avatars/bader.jpg','avatars/balilah.jpg','avatars/mohana.jpg','avatars/shirazad.jpg','avatars/kalbani.jpg','avatars/rayyan.jpg','avatars/tubayti.jpg','avatars/soufi.jpg','avatars/azizahmad.jpg','avatars/buajan.jpg','avatars/mattrod.jpg','avatars/johany.jpg','avatars/qasim.jpg','avatars/huthaifi.jpg','avatars/jaber.jpg','avatars/hafez.jpg','avatars/jibreel.jpg','avatars/mustafaismail.jpg','avatars/balushi.jpg','avatars/kanakeri.jpg','avatars/sayyad.jpg','avatars/tarabulsi2.jpg','avatars/deban.jpg','avatars/abusanina.jpg','avatars/alaqmi.jpg','avatars/alakdar.jpg','avatars/abkr.jpg','avatars/idosari.jpg','avatars/dokali.jpg','avatars/seal.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const IMG=/\/quran\/pages\//;
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(IMG.test(u.href)){e.respondWith(caches.open(C+'-pages').then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>m)))) ;return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

const ADHAN={
 'adhan-fajr':['الفجر','مَن صَلَّى الصُّبحَ فهو في ذِمَّةِ اللهِ'],
 'adhan-dhuhr':['الظهر','الصَّلاةُ نُورٌ'],
 'adhan-asr':['العصر','مَن صَلَّى البَردَينِ دَخَلَ الجَنَّةَ'],
 'adhan-maghrib':['المغرب','أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ'],
 'adhan-isha':['العشاء','مَن صَلَّى العِشاءَ في جَماعَةٍ فَكَأَنَّما قامَ نِصفَ اللَّيلِ'],
 'fajr':['الفجر','مَن صَلَّى الصُّبحَ فهو في ذِمَّةِ اللهِ'],
 'dhuhr':['الظهر','الصَّلاةُ نُورٌ'],
 'asr':['العصر','مَن صَلَّى البَردَينِ دَخَلَ الجَنَّةَ'],
 'maghrib':['المغرب','أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ'],
 'isha':['العشاء','مَن صَلَّى العِشاءَ في جَماعَةٍ فَكَأَنَّما قامَ نِصفَ اللَّيلِ']
};
const ARD='٠١٢٣٤٥٦٧٨٩';
function arN(n){return String(n).split('').map(c=>ARD[+c]||c).join('')}
function arClock(h,m){const s=h>=12?'م':'ص';let hh=h%12;if(hh===0)hh=12;return arN(hh)+':'+arN(('0'+m).slice(-2))+' '+s}
function pushTime(d){
 let v=d&&(d.time||d.at||d.hhmm||d.timeText);
 if(typeof v==='string'){const m=/(\d{1,2}):(\d{2})/.exec(v);if(m)return arClock(+m[1],+m[2])}
 if(d&&typeof d.hour==='number'&&typeof d.minute==='number')return arClock(d.hour,d.minute);
 const t=/(\d{1,2}):(\d{2})/.exec((d&&d.title)||'');
 if(t)return arClock(+t[1],+t[2]);
 return '';
}
const PRAYERS={'fajr':'الفجر','dhuhr':'الظهر','asr':'العصر','maghrib':'المغرب','isha':'العشاء'};
/* the sender's wording is not ours to trust: find the prayer from the tag, or from the
   title text if the tag is something else, then write the notification ourselves. */
function prayerKey(d){
 const t=String((d&&d.tag)||'').toLowerCase();
 for(const k in PRAYERS) if(t.indexOf(k)>=0) return k;
 const title=String((d&&d.title)||'');
 for(const k in PRAYERS) if(title.indexOf(PRAYERS[k])>=0) return k;
 return '';
}
self.addEventListener('push',e=>{
 let d={};try{d=e.data.json()}catch(x){}
 const key=prayerKey(d), a=key?ADHAN['adhan-'+key]:null;
 const ICON='icon-192.png', BADGE='icon-mono-192.png';
 let title, body, tag;
 if(a){
  /* short title, no time (the phone already shows it), one clean line, hadith on its own line */
  title='أذان '+PRAYERS[key];
  body=a[1];
  tag='adhan-'+key;                       /* one tag per prayer: a repeat replaces, never stacks */
 } else {
  title=String(d.title||'أذكار اليوم');
  body=String(d.body||'');
  tag=String(d.tag||'adhkar');
 }
 e.waitUntil(self.registration.showNotification(title,{
  body:body, icon:ICON, badge:BADGE, tag:tag, renotify:false, lang:'ar', dir:'rtl'
 }));
});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
