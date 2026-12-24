/* adhan.js — تنبيهات الأذان (ميزة مستقلة)
   بتقرا نفس مواقيت كارت «دايرة اليوم» (aladhan + نفس المدينة) وبتنبّه وقت الصلاة.
   مش بتلمس أي حاجة في البث أو الكارت — بتضيف زرار صغير جوه كارت المواقيت.
   التخزين: qr-adhan (الإعداد) و qr-adhan-last (آخر تنبيه اتبعت). */
(function () {
  'use strict';
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var box = document.getElementById('pt');
  if (!box) return;

  var P = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var arD = function (n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); };
  var t12 = function (s) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); if (!m) return '';
    var h = +m[1], mi = +m[2], suf = h < 12 ? 'ص' : 'م', hh = h % 12; if (hh === 0) hh = 12;
    return arD(hh) + ':' + arD(String(mi).padStart(2, '0')) + ' ' + suf;
  };
  var loc = function () {
    try { var d = JSON.parse(ls.get('qr-loc') || 'null');
      if (d && isFinite(d.lat) && isFinite(d.lon)) return { lat: +d.lat, lon: +d.lon, label: String(d.label || 'موقعك'), method: +d.method || 3 };
    } catch (e) {}
    return { lat: 21.4225, lon: 39.8262, label: 'مكة المكرمة', method: 4 };
  };
  var apidate = function (d) { return String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear(); };
  var a2t = function (s) { var m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  var dayKey = function (d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  var state = { on: false, times: null, timesTomorrow: null };
  try { var st = JSON.parse(ls.get('qr-adhan') || 'null'); if (st && st.on) state.on = true; } catch (e) {}

  /* ---------- الواجهة: زرار صغير جوه كارت المواقيت ---------- */
  var row = document.createElement('div');
  row.className = 'adhan-row';
  row.innerHTML = '<button type="button" class="adhan-btn" aria-pressed="false">' +
    '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-1.6 2.4a.8.8 0 0 0 .66 1.24h15.88a.8.8 0 0 0 .66-1.24L19 16z"/></svg>' +
    '<span class="adhan-t">تنبيه الأذان</span></button>';
  var meta = document.getElementById('ptMeta');
  if (meta && meta.parentNode) meta.parentNode.insertBefore(row, meta.nextSibling);
  else box.appendChild(row);
  var btn = row.querySelector('.adhan-btn');
  var btnText = row.querySelector('.adhan-t');

  var style = document.createElement('style');
  style.textContent =
    '#pt .adhan-row{display:flex;justify-content:flex-end;margin:2px 2px 6px}' +
    '#pt .adhan-btn{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:12px;color:var(--gold);' +
    'background:rgba(224,195,119,.08);border:1px solid rgba(224,195,119,.32);border-radius:999px;padding:5px 11px;cursor:pointer}' +
    '#pt .adhan-btn[aria-pressed="true"]{background:rgba(224,195,119,.2);border-color:var(--gold)}' +
    '#adhanCard{position:fixed;inset:auto 12px 84px 12px;z-index:60;background:linear-gradient(160deg,#15473a,#0f3329);' +
    'border:1px solid var(--gold);border-radius:18px;padding:14px 16px;box-shadow:0 18px 40px rgba(0,0,0,.5);display:none}' +
    '#adhanCard.on{display:block}' +
    '#adhanCard .an{font-size:13px;color:var(--mute);margin:0 0 2px}' +
    '#adhanCard .ap{font-size:22px;font-weight:700;color:var(--gold);margin:0 0 2px}' +
    '#adhanCard .at{font-size:13px;color:var(--ink);margin:0 0 10px}' +
    '#adhanCard .ab{display:flex;gap:8px;justify-content:flex-end}' +
    '#adhanCard button{font:inherit;font-size:13px;border-radius:999px;padding:8px 16px;cursor:pointer}' +
    '#adhanCard .stop{background:transparent;color:var(--ink);border:1px solid var(--line2)}' +
    '#adhanCard .ok{background:var(--gold);color:#0a221a;border:1px solid var(--gold);font-weight:700}';
  document.head.appendChild(style);

  function paintBtn() {
    btn.setAttribute('aria-pressed', state.on ? 'true' : 'false');
    var L = loc();
    btnText.textContent = state.on ? 'تنبيه الأذان مفعّل · ' + L.label : 'تنبيه الأذان';
  }
  paintBtn();

  /* ---------- المواقيت: من كاش كارت المواقيت الأول، وإلا نجيبها ---------- */
  function readCache() {
    try {
      var c = JSON.parse(ls.get('qr-pt') || 'null');
      if (c && c.t && c.k) { state.times = c.t; state.timesTomorrow = c.t2 || null; return true; }
    } catch (e) {}
    return false;
  }
  function fetchDay(d) {
    var L = loc();
    return fetch('https://api.aladhan.com/v1/timings/' + apidate(d) + '?latitude=' + L.lat + '&longitude=' + L.lon + '&method=' + L.method)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (j) {
        if (!j || j.code !== 200 || !j.data || !j.data.timings) throw new Error('api');
        var t = {}; P.forEach(function (p) { t[p[0]] = String(j.data.timings[p[0]] || '').slice(0, 5); });
        return t;
      });
  }
  function ensureTimes() {
    if (state.times && state.timesTomorrow) return Promise.resolve(true);
    if (readCache()) return Promise.resolve(true);
    return Promise.all([fetchDay(new Date()), fetchDay(new Date(Date.now() + 864e5))])
      .then(function (r) { state.times = r[0]; state.timesTomorrow = r[1]; return true; })
      .catch(function () { return false; });
  }

  /* ---------- التنبيه ---------- */
  function showCard(key, name, at) {
    var c = document.getElementById('adhanCard');
    if (!c) {
      c = document.createElement('div'); c.id = 'adhanCard'; document.body.appendChild(c);
      c.addEventListener('click', function (ev) {
        var t = ev.target;
        if (t && (t.classList.contains('ok') || t.classList.contains('stop'))) c.classList.remove('on');
      });
    }
    var L = loc();
    c.innerHTML = '<p class="an">حان الآن وقت أذان</p><p class="ap">' + name + '</p>' +
      '<p class="at">' + t12(at) + ' · ' + L.label + '</p>' +
      '<div class="ab"><button type="button" class="stop">إغلاق</button><button type="button" class="ok">تمام</button></div>';
    c.classList.add('on');
    window.__adhanShown = { key: key, name: name, at: at, city: L.label };
    return c;
  }
  function fire(key, name, at) {
    var L = loc();
    var title = 'أذان ' + name + ' · ' + L.label;
    var body = 'حان الآن وقت أذان ' + name + ' (' + t12(at) + ')';
    window.__adhanFired = window.__adhanFired || [];
    window.__adhanFired.push({ key: key, title: title, body: body });
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        var opts = { body: body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'adhan-' + key, lang: 'ar', dir: 'rtl' };
        if (navigator.serviceWorker && navigator.serviceWorker.ready) {
          navigator.serviceWorker.ready.then(function (reg) { try { reg.showNotification(title, opts); } catch (e) {} });
        } else { new Notification(title, opts); }
      }
    } catch (e) {}
    showCard(key, name, at);
  }
  function tick() {
    if (!state.on || !state.times) return;
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var dk = dayKey(now);
    for (var i = 0; i < P.length; i++) {
      var m = a2t(state.times[P[i][0]]);
      if (m == null) continue;
      if (mins === m) {
        var tag = dk + '|' + P[i][0];
        if (ls.get('qr-adhan-last') === tag) continue;
        ls.set('qr-adhan-last', tag);
        fire(P[i][0], P[i][1], state.times[P[i][0]]);
        return;
      }
    }
  }


  /* ---------- تسجيل الإشعار على السيرفر (worker) عشان التنبيه يوصل والتطبيق مقفول ---------- */
  var API = 'https://quran-radio-push.quranradiolive.workers.dev';
  var VK = 'BDWtfCAhF-ww3iQPKPKrnOFcfPxfs3hNOGgb3Xro56gf_bHnlp_SYUHzOJKRxq6JdoP7xJ9S76cpTO9IEGHKyAc';
  function b64u(s) {
    var p = '='.repeat((4 - (s.length % 4)) % 4);
    var raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, function (c) { return c.charCodeAt(0); });
  }
  function registerPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return Promise.resolve(false);
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VK) });
      }).then(function (sub) {
        var L = loc();
        return fetch(API + '/adhan/subscribe', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sub: JSON.parse(JSON.stringify(sub)), tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
            lat: L.lat, lon: L.lon, method: L.method, city: L.label })
        }).then(function (r) { window.__adhanPush = r.ok; return r.ok; });
      });
    }).catch(function () { window.__adhanPush = false; return false; });
  }
  function dropPush() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        if (!sub) return;
        return fetch(API + '/adhan/unsubscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
      });
    }).catch(function () {});
  }

  /* ---------- تشغيل/إطفاء ---------- */
  function enable() {
    if (!('Notification' in window)) {
      if (window.toast) toast('متصفحك مش بيدعم الإشعارات — التنبيه مش هيوصلك');
      return;
    }
    var ask = (Notification.permission === 'default') ? Notification.requestPermission() : Promise.resolve(Notification.permission);
    Promise.resolve(ask).then(function (perm) {
      if (perm !== 'granted') {
        if (window.toast) toast('الإشعارات مرفوضة — لازم تسمح بها من إعدادات المتصفح عشان تنبيه الأذان يوصلك');
        return;
      }
      registerPush().then(function (ok) {
        if (!ok) {
          if (window.toast) toast('مش قادر أسجّل التنبيه على السيرفر — اتأكد من الإنترنت وحاول تاني');
          return;
        }
        state.on = true;
        ls.set('qr-adhan', JSON.stringify({ on: true, city: loc().label }));
        paintBtn();
        ensureTimes();
        if (window.toast) toast('تم — هنبعتلك تنبيه الأذان على ' + loc().label);
      });
    });
  }
  function disable() {
    state.on = false; ls.set('qr-adhan', JSON.stringify({ on: false })); paintBtn(); dropPush();
    var c = document.getElementById('adhanCard'); if (c) c.classList.remove('on');
    if (window.toast) toast('تم إيقاف تنبيه الأذان');
  }
  btn.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); state.on ? disable() : enable(); });
  row.addEventListener('click', function (ev) { ev.stopPropagation(); });

  /* المواقيت بتتغيّر لما المدينة تتغيّر — نقرا الكاش من جديد */
  setInterval(function () { if (state.on) { state.times = null; state.timesTomorrow = null; ensureTimes(); } }, 30 * 60 * 1000);
  ensureTimes();
  if (state.on) registerPush(); /* تجديد الاشتراك على السيرفر كل ما التطبيق يتفتح */
  setInterval(tick, 15000);
  tick();

  window.AdhanAlerts = { enable: enable, disable: disable, tick: tick, fire: fire, state: state,
    _setTimes: function (t, t2) { state.times = t; state.timesTomorrow = t2 || null; } };
})();
