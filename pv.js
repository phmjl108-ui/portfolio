/* 방문 기록 — 쿠키 없음, 이 PC 의 수집 서버로 화면 조회와 머문 시간만 보냄 */
(function () {
  var URL_HIT = 'https://ymx-hmpark.tail2a33bf.ts.net/pv/hit';
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  var sid;
  try { sid = sessionStorage.getItem('pv_sid'); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('pv_sid', sid); } }
  catch (e) { sid = Math.random().toString(36).slice(2); }
  var page = null, start = 0, first = true;
  function cur() { return (location.hash || '').replace(/^#/, '').split(/[?&/]/)[0] || 'home'; }
  function send(d) {
    d.sid = sid;
    var body = JSON.stringify(d);
    try { if (navigator.sendBeacon && navigator.sendBeacon(URL_HIT, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(URL_HIT, { method: 'POST', body: body, keepalive: true, mode: 'cors' }); } catch (e) {}
  }
  function leave() { if (page && start) { send({ ev: 'leave', page: page, dur: Date.now() - start }); start = 0; } }
  function view() {
    var p = cur(); if (p === page && start) return;
    leave(); page = p; start = Date.now();
    var d = { ev: 'view', page: p };
    if (first) { d.ref = document.referrer; d.lang = navigator.language; d.sw = screen.width; d.sh = screen.height;
      try { d.tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} first = false; }
    send(d);
  }
  window.addEventListener('hashchange', view);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); else if (page && !start) start = Date.now(); });
  window.addEventListener('pagehide', leave);
  view();
})();
