// Bewaart de app zelf (niet het rooster) zodat hij ook zonder internet opent.
const CACHE='rooster-zsm-v117';
const FILES=['./','index.html','xlsx.full.min.js','supabase.min.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='rooster-ics').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Eerst het netwerk (zodat een update meteen zichtbaar is), anders de bewaarde versie.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // Het agenda-bestand dat de app net heeft gemaakt (staat alleen op dit apparaat).
  if(new URL(e.request.url).pathname.endsWith('/agenda.ics')){e.respondWith(caches.open('rooster-ics').then(c=>c.match('agenda.ics')).then(r=>r||new Response('Geen agenda-bestand gevonden. Maak het opnieuw in de app.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}})));return}
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});

// Pushmeldingen: nieuw bericht in de envelop.
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={tekst:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.titel||'Teamrooster',{body:d.tekst||'Er staat iets nieuws in je envelop.',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,data:{url:'./?inbox=1'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>x.url.startsWith(self.registration.scope));
    if(c){c.postMessage({inbox:1});return c.focus()}return self.clients.openWindow((e.notification.data&&e.notification.data.url)||'./?inbox=1')}))});
