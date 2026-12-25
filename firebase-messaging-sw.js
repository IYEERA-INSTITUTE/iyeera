/* IYEERA Firebase Cloud Messaging background handler. Config is read from firebase-config.js, no keys copied here. */
self.window=self;
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
importScripts('firebase-config.js');
firebase.initializeApp(self.IYEERA_FIREBASE);
try{var messaging=firebase.messaging();messaging.onBackgroundMessage(function(payload){var n=(payload&&payload.notification)||{};var d=(payload&&payload.data)||{};self.registration.showNotification(n.title||d.title||'IYEERA',{body:n.body||d.body||'You have a new inbox message.',icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}});});}catch(e){}
self.addEventListener('notificationclick',function(e){e.notification.close();var url=(e.notification.data&&e.notification.data.url)||'./';e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){for(var i=0;i<list.length;i++){if('focus' in list[i])return list[i].focus()}if(clients.openWindow)return clients.openWindow(url)}));});
