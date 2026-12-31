/* IYEERA notification permission prompt — UI only.
   Safe to load after the app shell; does not touch login/password/ID/data.
   Server push sender is NOT wired here (Blaze on hold, VAPID unwired).
   Behaviour, all platforms (iPhone / Android / laptop / Mac / Windows):
   - Existing installs + fresh installs: normal-app style sheet on entry
     (after splash, signed-in dashboard), once per prompt version.
   - Tap "Allow notifications" -> native browser/OS permission prompt.
     Browsers require this user tap; a native prompt cannot auto-fire.
   - iPhone/iPad Safari tab (not Home Screen app): shows Add to Home
     Screen guidance instead, because web push needs the installed app.
   - Already granted/denied: never prompts again. "Not now" snoozes 3 days.
*/
(function () {
  'use strict';
  var KEY = 'iyeera_notif_prompt_v4'; // bump = existing installs see it once more
  var SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;

  function lsGet() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function lsSet(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function visible(el){if(!el)return false;var r=el.getBoundingClientRect(),c=getComputedStyle(el);return r.width>0&&r.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&c.opacity!=='0';}
  function signedIn(){var l=document.querySelector('.login');return !visible(l);}

  function showSheet(mode) {
    if (document.getElementById('iyeera-notif-sheet')) return;
    var wrap = document.createElement('div');
    wrap.id = 'iyeera-notif-sheet';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:rgba(40,25,10,.45);font-family:Open Sans,system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    var iosHelp = mode === 'ios-install'; var noAllow = iosHelp || mode==='granted' || mode==='denied';
    wrap.innerHTML =
      '<div style="background:#fff8ef;color:#2b1d0e;width:min(480px,100%);border-radius:22px 22px 0 0;padding:26px 22px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(0,0,0,.25);text-align:center">' +
      '<div style="font-size:34px;line-height:1">🔔</div>' +
      '<h2 style="margin:12px 0 8px;font-size:20px">Turn on notifications</h2>' +
      '<p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#6b543a">' +
      (iosHelp
        ? 'On iPhone, first add IYEERA to your Home Screen: tap Share, then “Add to Home Screen”. Open the app from there and allow notifications.'
        : mode==='granted' ? 'Notifications are already ON for this device. You will get class updates and announcements here.'
        : mode==='denied' ? 'Notifications are blocked for this device. Please turn them ON in your phone/browser settings for IYEERA.'
        : 'Get class updates, announcements and material alerts on this device, even when the app is closed.') +
      '</p>' +
      (noAllow ? '' : '<button id="iyeera-notif-allow" style="width:100%;padding:15px;border:0;border-radius:14px;background:#f29c1f;color:#fff;font-size:16px;font-weight:700;cursor:pointer">Allow notifications</button>') +
      '<button id="iyeera-notif-later" style="width:100%;padding:13px;margin-top:8px;border:0;border-radius:14px;background:transparent;color:#8a6d4a;font-size:15px;cursor:pointer">' +
      (noAllow ? 'Got it' : 'Not now') + '</button></div>';
    document.body.appendChild(wrap);

    document.getElementById('iyeera-notif-later').onclick = function () {
      if(mode==='granted'||mode==='denied') lsSet({state:mode,at:Date.now()}); else lsSet({ state: 'snoozed', until: Date.now() + SNOOZE_MS });
      wrap.remove();
    };
    var allow = document.getElementById('iyeera-notif-allow');
    if (allow) allow.onclick = function () {
      // Native OS/browser prompt — must be inside this tap handler.
      Notification.requestPermission().then(function (result) {
        lsSet({ state: result, at: Date.now() });
        wrap.remove();
        if (result === 'granted' && typeof window.IYEERA_ON_NOTIFICATION_GRANTED === 'function') {
          window.IYEERA_ON_NOTIFICATION_GRANTED(); // future: token registration once VAPID is wired
        }
      }).catch(function () { wrap.remove(); });
    };
  }

  function maybePrompt() {
    if (!signedIn()) return;
    var saved = lsGet();
    if (saved && saved.state === 'snoozed' && Date.now() < saved.until) return;
    if (saved && saved.state && saved.state !== 'snoozed') return;
    if (isIOS() && !isStandalone()) { showSheet('ios-install'); return; }
    if (!('Notification' in window)) { showSheet('ios-install'); return; }
    if (Notification.permission === 'granted') { showSheet('granted'); return; }
    if (Notification.permission === 'denied') { showSheet('denied'); return; }
    showSheet('allow');
  }

  // Entry: after splash settles; poll while splash/login transitions to
  // dashboard (auto-login), and re-check when app returns to foreground.
  var tries = 0;
  var poll = setInterval(function () {
    tries++;
    maybePrompt();
    if (document.getElementById('iyeera-notif-sheet') || tries >= 20) clearInterval(poll);
  }, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(maybePrompt, 1200); });
  else setTimeout(maybePrompt, 1200);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(maybePrompt, 600); });
})();
