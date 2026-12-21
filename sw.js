/* ใช้ออฟไลน์ได้: หน้าเว็บ ลองดึงฉบับใหม่ก่อน เน็ตช้าเกิน 3 วิหรือไม่มีเน็ต ใช้ฉบับที่เก็บไว้ · ไฟล์อื่นและฟอนต์ใช้ของที่เก็บไว้ก่อน
   แก้หน้าเว็บแล้ว push ใหม่ได้เลย ไม่ต้องแก้ไฟล์นี้ (เปลี่ยนเลข C เฉพาะตอนเปลี่ยนรายชื่อไฟล์) */
const C='word-monster-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function page(req){
  return new Promise(res=>{
    let done=false;const fin=r=>{if(!done&&r){done=true;res(r);}};
    const t=setTimeout(()=>caches.match('./index.html').then(fin),3000);
    fetch(req).then(r=>{clearTimeout(t);if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp));}fin(r);})
      .catch(()=>{clearTimeout(t);caches.match('./index.html').then(m=>{fin(m||Response.error());});});
  });
}
function cached(req){return caches.match(req).then(m=>m||fetch(req).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp));}return r;}));}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'||/\/$|\.html$/.test(u.pathname)){e.respondWith(page(r));return;}
    e.respondWith(cached(r));return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')e.respondWith(cached(r));
});
