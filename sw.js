// Kakawa Family service worker: shows phone notifications sent by the "notify" function.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():""}}
  const home=new URL("./",self.registration.scope).href;
  const url=typeof d.url==="string"&&d.url.startsWith(home)?d.url:home;
  e.waitUntil(self.registration.showNotification(d.title||"Kakawa Family",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",data:{url}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const url=(e.notification.data&&e.notification.data.url)||new URL("./",self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if("focus" in c){if("navigate" in c)c.navigate(url).catch(()=>{});return c.focus()}}
    return self.clients.openWindow(url);
  }));
});
