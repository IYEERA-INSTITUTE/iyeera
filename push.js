/* IYEERA push registration — additive file, does not touch login/password/ID/data.
   Loads only when push-config.js has real values; otherwise complete no-op.
   Flow: permission already granted (banner) -> FCM token -> Worker /subscribe
   -> topic membership in FCM. Token is never written to Firestore, so the
   institute sync database cannot be polluted by push records.
   Topics from existing session + local DB copy (read-only):
     student/parent -> iyeera-all, iyeera-students|parents, iyeera-class-<n>
     teacher        -> iyeera-all, iyeera-teachers, class topics assigned
     admin          -> iyeera-all (+ iyeera-test while testOnly)
     developer      -> hidden developer-copy topic ONLY (Boss rule below)
   testOnly:true subscribes non-Developer devices ONLY to iyeera-test.

   BOSS RULE — Developer invisible + automatic copy:
   Developer ID/topic is never shown to Admin/users and there is NO
   select/unselect option for Developer in any audience UI. The Worker
   automatically copies EVERY send (notification/announcement/material)
   to the hidden developer-copy topic. The Developer device subscribes
   only to that topic (never iyeera-all), so it gets exactly one copy of
   everything for follow-up, with no duplicates and no opt-out. Subscribing
   requires the DEV_SECRET key, prompted once only on the Developer device
   and stored only there; Admin devices never see that prompt. */
(function () {
  'use strict';
  var CFG = window.IYEERA_PUSH || {};
  if (!CFG.workerUrl || !CFG.vapidKey || /</.test(CFG.workerUrl + CFG.vapidKey)) return;
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return;

  var DONE_KEY = 'iyeera.push.sub.v1';
  var WEEK = 7 * 24 * 60 * 60 * 1000;

  function session() {
    try { return JSON.parse(localStorage.getItem('iyeera.sess') || 'null'); } catch (e) { return null; }
  }
  function localDB() {
    try { return JSON.parse(localStorage.getItem('iyeera.sync.v1') || 'null'); } catch (e) { return null; }
  }
  function classTopic(cls) {
    var m = /(\d+)/.exec(cls || '');
    return m && +m[1] >= 8 && +m[1] <= 11 ? 'iyeera-class-' + m[1] : null;
  }
  var DEV_COPY_TOPIC = 'iyeera-developer-copy'; // hidden; never in any UI list
  var devPromptDone = false; // prompt at most once per page session
  function isDeveloper() { var s = session(); return !!s && s.role === 'developer'; }
  function topicsFor() {
    // Developer: hidden copy topic only — every send is copied there by the
    // Worker, so no iyeera-all/test subscription (would duplicate).
    if (isDeveloper()) return [DEV_COPY_TOPIC];
    var s = session(); if (!s || !s.role) return [];
    // testOnly: ONLY the Admin device joins the test topic, so a test send
    // can never reach students/parents/teachers who already allowed push.
    if (CFG.testOnly) return s.role === 'admin' ? ['iyeera-test'] : [];
    if (s.role === 'admin') return []; // sender device: no self push
    var db = localDB() || {}, out = ['iyeera-all'];
    if (s.role === 'student' || s.role === 'parent') {
      out.push(s.role === 'student' ? 'iyeera-students' : 'iyeera-parents');
      var stu = (db.students || []).find(function (x) { return x.id === s.id; });
      var ct = stu && classTopic(stu.cls); if (ct) out.push(ct);
    } else if (s.role === 'teacher') {
      out.push('iyeera-teachers');
      var t = (db.teachers || []).find(function (x) { return x.id === s.id; });
      ((t && t.classes) || []).forEach(function (c) { var ct2 = classTopic(c); if (ct2) out.push(ct2); });
    }
    return [...new Set(out)].slice(0, 6);
  }

  function loadScript(u) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }

  async function register() {
    if (Notification.permission !== 'granted') return;
    var topics = topicsFor(); if (!topics.length) return;
    try {
      var base = 'https://www.gstatic.com/firebasejs/10.12.2/';
      if (typeof firebase === 'undefined') await loadScript(base + 'firebase-app-compat.js');
      if (!firebase.messaging) await loadScript(base + 'firebase-messaging-compat.js');
      if (!firebase.apps.length) firebase.initializeApp(window.IYEERA_FIREBASE);
      // Separate scope so the app's own sw.js registration is never replaced.
      var reg = await navigator.serviceWorker.register('firebase-messaging-sw.js', {
        scope: 'firebase-cloud-messaging-push-scope',
      });
      // Foreground message: show once (background handled by messaging SW).
      if (!window.__iyeeraPushFg) {
        window.__iyeeraPushFg = 1;
        firebase.messaging().onMessage(function (p) {
          var d = (p && p.data) || {};
          reg.showNotification(d.title || 'IYEERA', {
            body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png',
            data: { url: d.url || './' },
          });
        });
      }
      var token = await firebase.messaging().getToken({
        vapidKey: CFG.vapidKey, serviceWorkerRegistration: reg,
      });
      if (!token) return;
      var fingerprint = token.slice(-24) + '|' + topics.join(',');
      var done = null;
      try { done = JSON.parse(localStorage.getItem(DONE_KEY) || 'null'); } catch (e) {}
      if (done && done.f === fingerprint && Date.now() - done.at < WEEK) return;
      var headers = { 'Content-Type': 'application/json' };
      if (isDeveloper()) {
        // One-time key entry, Developer device only. Admin/users never see it.
        var devSecret = localStorage.getItem('iyeera.push.devsecret');
        if (!devSecret && !devPromptDone) {
          devPromptDone = true;
          devSecret = prompt('Enter developer copy key (one time on this device)');
          if (devSecret) localStorage.setItem('iyeera.push.devsecret', devSecret);
        }
        if (!devSecret) return; // retry next session; inbox unaffected
        headers['x-dev-secret'] = devSecret;
      }
      var r = await fetch(CFG.workerUrl + '/subscribe', {
        method: 'POST', headers: headers,
        body: JSON.stringify({ token: token, topics: topics }),
      });
      if (r.status === 401 && isDeveloper()) localStorage.removeItem('iyeera.push.devsecret');
      if (r.ok) localStorage.setItem(DONE_KEY, JSON.stringify({ f: fingerprint, at: Date.now() }));
    } catch (e) { /* push is best-effort; inbox keeps working regardless */ }
  }

  window.IYEERA_ON_NOTIFICATION_GRANTED = register;
  if (Notification.permission === 'granted') setTimeout(register, 2500);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) setTimeout(register, 800);
  });

  /* Manual send for Admin/Developer test + later inbox hook.
     Secret is asked once and kept only on that Admin device.
     Developer is NEVER a selectable audience: do not add it to any
     audience list/checkbox. Every announcement/material/notification
     send MUST go through here (or Worker /send) so the Worker's automatic
     developer copy always fires — no opt-out parameter exists. */
  async function pushSend(payload) {
    var s = session();
    if (!s || (s.role !== 'admin' && s.role !== 'developer')) throw new Error('Admin only');
    var secret = localStorage.getItem('iyeera.push.secret');
    if (!secret) {
      secret = prompt('Enter push send key (one time on this device)');
      if (!secret) throw new Error('cancelled');
      localStorage.setItem('iyeera.push.secret', secret);
    }
    payload.title = String(payload.title || 'IYEERA').slice(0, 120);
    payload.body = String(payload.body || '').slice(0, 500);
    var r = await fetch(CFG.workerUrl + '/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-push-secret': secret },
      body: JSON.stringify(payload),
    });
    if (r.status === 401) localStorage.removeItem('iyeera.push.secret');
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok || !d.ok) throw new Error('push failed');
    return d;
  }
  window.IYEERA_PUSH_SEND = function (topic, title, body) {
    if (topic === DEV_COPY_TOPIC) return Promise.reject(new Error('Invalid audience'));
    return pushSend({ topic: topic, title: title, body: body });
  };
  /* Admin inbox hook: audience+classes mapped server-side to one
     deduplicated target; Worker always adds the hidden Developer copy.
     Developer is never a selectable audience in this UI or payload. */
  window.IYEERA_PUSH_SEND_AUDIENCE = function (audience, classes, title, body) {
    return pushSend({ audience: audience, classes: classes || [], title: title, body: body });
  };
})();
