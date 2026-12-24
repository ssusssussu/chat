// 깜빵텔: 화면 파일(index.html)을 기기에 저장해 두고 바로 보여 줌. 새 버전은 뒤에서 확인.
// 대화 내용이나 사진은 여기에 저장하지 않음.
const CACHE='kkb-page', HOME=new URL('./', self.location).href;
self.addEventListener('install', e=>e.waitUntil(update(null).catch(()=>{}).then(()=>self.skipWaiting())));
self.addEventListener('activate', e=>e.waitUntil(self.clients.claim()));
async function update(clientId){
  const r=await fetch(HOME, {cache:'no-cache'}); if(!r.ok || r.redirected) return;
  const neu=await r.clone().text(); if(neu.indexOf('id="scRooms"')<0 || neu.indexOf('</html>')<0) return;   // 회사 안내 화면 같은 엉뚱한 화면은 저장하지 않음
  const c=await caches.open(CACHE), old=await c.match(HOME), was=old ? await old.text() : null;
  if(was===neu) return;
  await c.put(HOME, r);
  if(was!==null && clientId){ const cl=await self.clients.get(clientId); if(cl) cl.postMessage({t:'new'}); }
}
self.addEventListener('fetch', e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || e.request.mode!=='navigate' || (u.origin+u.pathname!==HOME && u.origin+u.pathname!==HOME+'index.html')) return;
  const up=update(e.resultingClientId).catch(()=>{});
  e.waitUntil(up);
  e.respondWith((async()=>{ const c=await caches.open(CACHE); return (await c.match(HOME)) || fetch(e.request); })());
});
