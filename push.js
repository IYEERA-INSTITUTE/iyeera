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
      // Subject topics: teacher material/class push reaches only the
      // assigned class+subject students (and their parents).
      if (stu && ct) {
        var cn = ct.split('-').pop();
        var subs = (db.subjects && db.subjects.length ? db.subjects
          : ['Maths','Science','Social Science','English','Physics','Chemistry','Biology']);
        subs.forEach(function (sub) {
          var slug = String(sub).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (slug) out.push('iyeera-c' + cn + '-' + slug);
        });
      }
    } else if (s.role === 'teacher') {
      out.push('iyeera-teachers');
      var t = (db.teachers || []).find(function (x) { return x.id === s.id; });
      ((t && t.classes) || []).forEach(function (c) {
        var ct2 = classTopic(c); if (!ct2) return;
        out.push(ct2);
        // Teacher-only class topic: Admin "All subjects" for this class.
        out.push('iyeera-tclass-' + ct2.split('-').pop());
      });
      // Teacher-only class+subject topics from the assigned pairs, so an
      // Admin/Developer inbox message ticked e.g. 9th Maths reaches only
      // the teacher assigned 9th Maths (separate from student topics, so
      // a teacher never gets a self-push for their own material/class).
      if (t) {
        var tsubs = Array.isArray(t.subjects) && t.subjects.length ? t.subjects
          : (t.subject ? [t.subject] : []);
        tsubs.forEach(function (sub) {
          var slug = String(sub).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (!slug) return;
          var tcls = (t.assign && typeof t.assign === 'object' && Array.isArray(t.assign[sub]))
            ? t.assign[sub] : (t.classes || []);
          tcls.forEach(function (c) {
            var ct3 = classTopic(c);
            if (ct3) out.push('iyeera-tc' + ct3.split('-').pop() + '-' + slug);
          });
        });
      }
    }
    return [...new Set(out)].slice(0, 28);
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

  /* Auto push by message-ID verification: no key, no prompt for
     Admin/Teacher. Client sends only kind+id; the Worker reads the real
     record from Firestore, verifies freshness and (for teacher material/
     class) the teacher's assigned class+subject, then sends to exactly
     that audience and always copies the hidden Developer topic.
     Retries cover the short sync delay after save. Best-effort: the
     in-app inbox/material/class already saved regardless. */
  window.IYEERA_PUSH_NOTIFY = function (kind, id) {
    var tries = 0;
    function attempt() {
      tries++;
      return fetch(CFG.workerUrl + '/notify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: kind, id: id }),
      }).then(function (r) {
        if (r.ok) return r.json().catch(function () { return { ok: true }; });
        if (r.status === 404 && tries < 6)
          return new Promise(function (res) { setTimeout(res, 2000); }).then(attempt);
        throw new Error('push failed');
      });
    }
    return attempt();
  };
  // Back-compat name: old Admin inbox hook now uses ID verification.
  window.IYEERA_PUSH_SEND_AUDIENCE = function () {
    return Promise.reject(new Error('Use IYEERA_PUSH_NOTIFY'));
  };
})();
