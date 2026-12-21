/* 포트폴리오 챗봇: 플로팅 버튼 + 오른쪽 클릭 "이 부분 질문하기" + 직접 문의 + 답장 확인 */
(function () {
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var BASE = window.PF_CHAT_URL || (LOCAL ? 'http://127.0.0.1:8793' : 'https://ymx-hmpark.tail2a33bf.ts.net');
  var EMAIL = 'phmjl104@naver.com';
  var sid;
  try { sid = localStorage.getItem('pf_chat_sid'); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('pf_chat_sid', sid); } } catch (e) { sid = Math.random().toString(36).slice(2); }

  var history = [], context = '', online = null, busy = false;
  var SUGGEST = ['어떤 프로젝트를 했나요?', 'AI를 어떻게 활용하나요?', 'KAIA에서 맡은 역할은?', '디자인 시스템은 어떻게 관리하나요?'];

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }

  /* ---------- 화면 ---------- */
  var fab = el('button', 'pfc-fab', '<span class="dot"></span>포트폴리오에 물어보기');
  fab.type = 'button'; fab.setAttribute('aria-haspopup', 'dialog');
  var panel = el('section', 'pfc-panel');
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '포트폴리오 챗봇'); panel.hidden = true;
  panel.innerHTML =
    '<header><div><b>박혜민 포트폴리오 도우미</b><span class="st">연결 확인 중</span></div><button type="button" class="x" aria-label="닫기">×</button></header>' +
    '<div class="tabs" role="tablist"><button type="button" role="tab" data-t="ai" aria-selected="true">AI에게 질문</button><button type="button" role="tab" data-t="me" aria-selected="false">직접 물어보기</button></div>' +
    '<div class="pane ai"><div class="log" aria-live="polite"></div><div class="ctx" hidden><span></span><button type="button" aria-label="선택 해제">×</button></div>' +
    '<form class="ask"><textarea rows="1" maxlength="500" placeholder="궁금한 걸 물어보세요"></textarea><button type="submit">보내기</button></form>' +
    '<p class="note">이 PC에서 돌아가는 로컬 AI가 포트폴리오 내용으로만 답합니다. 틀릴 수 있어요.</p></div>' +
    '<div class="pane me" hidden><form class="msg"><p class="lead">남겨 주시면 박혜민 님이 직접 답합니다. 답장은 이 창을 다시 열면 보입니다.</p>' +
    '<div class="ctx" hidden><span></span><button type="button" aria-label="선택 해제">×</button></div>' +
    '<input name="name" maxlength="40" placeholder="이름 또는 회사 (선택)"><input name="contact" maxlength="80" placeholder="회신 받을 연락처 (선택)">' +
    '<textarea name="text" rows="4" maxlength="1500" placeholder="질문이나 제안을 적어 주세요" required></textarea><button type="submit">보내기</button><p class="done" hidden></p></form></div>';
  var menu = el('div', 'pfc-menu', '<button type="button" data-a="ai">이 부분 AI에게 질문하기</button><button type="button" data-a="me">이 부분 직접 물어보기</button>');
  menu.hidden = true;
  document.body.appendChild(fab); document.body.appendChild(panel); document.body.appendChild(menu);

  var log = panel.querySelector('.log'), st = panel.querySelector('.st');
  var askForm = panel.querySelector('form.ask'), ta = askForm.querySelector('textarea');
  var msgForm = panel.querySelector('form.msg');

  function bubble(who, html) { var b = el('div', 'b ' + who, html); log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
  function setOnline(v) {
    online = v; st.textContent = v ? '답변 가능' : '지금은 오프라인'; st.className = 'st ' + (v ? 'on' : 'off');
    fab.classList.toggle('off', !v);
  }
  function check() {
    fetch(BASE + '/chat/health', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { setOnline(!!d.ok); }).catch(function () { setOnline(false); });
  }
  function welcome() {
    if (log.childElementCount) return;
    bubble('bot', '안녕하세요. 박혜민 님의 작업, 프로젝트, 일하는 방식에 대해 물어보세요. 화면의 이미지나 글을 <b>마우스 오른쪽 버튼</b>으로 눌러 그 부분을 바로 물어볼 수도 있어요.');
    var s = el('div', 'sug'); SUGGEST.forEach(function (q) { var b = el('button', '', esc(q)); b.type = 'button'; b.onclick = function () { send(q); }; s.appendChild(b); }); log.appendChild(s);
  }
  function loadReplies() {
    fetch(BASE + '/chat/replies?sid=' + encodeURIComponent(sid)).then(function (r) { return r.json(); }).then(function (d) {
      (d.replies || []).forEach(function (r) {
        if (log.querySelector('[data-r="' + r.t + '"]')) return;
        var b = bubble('me', '<small>박혜민 님 답장</small>' + fmt(r.text)); b.dataset.r = r.t;
      });
    }).catch(function () {});
  }
  function open(tab) {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    showTab(tab || 'ai'); welcome(); check(); loadReplies();
    setTimeout(function () { (tab === 'me' ? msgForm.querySelector('textarea') : ta).focus(); }, 50);
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
  function showTab(t) {
    panel.querySelectorAll('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === t ? 'true' : 'false'); });
    panel.querySelector('.pane.ai').hidden = t !== 'ai'; panel.querySelector('.pane.me').hidden = t !== 'me';
  }
  function setContext(c) {
    context = c || '';
    panel.querySelectorAll('.ctx').forEach(function (box) { box.hidden = !context; box.querySelector('span').textContent = context ? '선택한 부분 · ' + context.slice(0, 90) + (context.length > 90 ? '…' : '') : ''; });
  }

  function send(q) {
    q = (q || ta.value).trim(); if (!q || busy) return;
    ta.value = ''; busy = true;
    var sug = log.querySelector('.sug'); if (sug) sug.remove();
    bubble('user', fmt(q) + (context ? '<small>' + esc(context.slice(0, 60)) + '</small>' : ''));
    history.push({ role: 'user', content: q });
    var b = bubble('bot', '<span class="typing"><i></i><i></i><i></i></span><small class="wait">포트폴리오를 읽고 답을 정리하고 있어요 · 보통 20초 안팎</small>');
    if (online === false) {
      b.innerHTML = '지금은 AI가 꺼져 있어요. <b>직접 물어보기</b> 탭에 남기시거나 <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>로 보내 주세요.';
      busy = false; return;
    }
    fetch(BASE + '/chat/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sid: sid, messages: history, context: context }) })
      .then(function (r) {
        if (!r.ok || !r.body) throw new Error(r.status);
        var reader = r.body.getReader(), dec = new TextDecoder(), text = '';
        function pump() {
          return reader.read().then(function (x) {
            if (x.done) { history.push({ role: 'assistant', content: text }); busy = false; setContext(''); return; }
            text += dec.decode(x.value, { stream: true }); b.innerHTML = fmt(text); log.scrollTop = log.scrollHeight; return pump();
          });
        }
        return pump();
      })
      .catch(function () { b.innerHTML = '답을 가져오지 못했어요. 잠시 뒤 다시 물어보시거나 <b>직접 물어보기</b>를 이용해 주세요.'; busy = false; setOnline(false); });
  }

  /* ---------- 이벤트 ---------- */
  fab.addEventListener('click', function () { panel.hidden ? open('ai') : close(); });
  panel.querySelector('.x').addEventListener('click', close);
  panel.querySelectorAll('.tabs button').forEach(function (b) { b.addEventListener('click', function () { showTab(b.dataset.t); }); });
  panel.querySelectorAll('.ctx button').forEach(function (b) { b.addEventListener('click', function () { setContext(''); }); });
  askForm.addEventListener('submit', function (e) { e.preventDefault(); send(); });
  ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!menu.hidden) menu.hidden = true; else if (!panel.hidden) close(); } });
  msgForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(msgForm), done = msgForm.querySelector('.done');
    var body = { sid: sid, name: f.get('name'), contact: f.get('contact'), text: f.get('text'), context: context };
    fetch(BASE + '/chat/message', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); }); })
      .then(function () { done.hidden = false; done.textContent = '보냈어요. 답장은 이 창을 다시 열면 보입니다.'; msgForm.querySelector('textarea').value = ''; setContext(''); })
      .catch(function (err) { done.hidden = false; done.innerHTML = (err && err.message && err.message.length < 60 ? esc(err.message) + ' ' : '지금은 보낼 수 없어요. ') + '<a href="mailto:' + EMAIL + '">' + EMAIL + '</a>로 보내 주세요.'; });
  });

  /* ---------- 오른쪽 클릭: 이 부분 질문하기 ---------- */
  function describe(target) {
    var view = target.closest('.view');
    var vtEl = view && view.querySelector('.aj-title, .korean-title, .page-title, h1'); var vt = vtEl ? (vtEl.innerText || vtEl.textContent) : '';
    var sec = target.closest('section, article, figure, li, .aj-ch');
    var head = sec && (sec.querySelector('h2, h3, .fig-sec-title, .fig-sec-label, figcaption') || {}).textContent || '';
    var sel = String(window.getSelection ? window.getSelection() : '').trim();
    var what;
    if (sel) what = sel;
    else if (target.tagName === 'IMG') { var fig = target.closest('figure'); what = '이미지: ' + (target.alt || '') + (fig && fig.querySelector('figcaption') ? ' — ' + fig.querySelector('figcaption').textContent : ''); }
    else what = (target.closest('p, li, dd, button, figcaption, h1, h2, h3, h4, td') || target).textContent;
    var parts = [vt, head, what].map(function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    return parts.filter(function (s, i) { return parts.indexOf(s) === i; }).join(' › ').slice(0, 500);
  }
  var pending = '', menuAt = 0;
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('main .view') || t.closest('input, textarea, .pfc-panel')) return;
    e.preventDefault();
    pending = describe(t);
    menu.hidden = false; menuAt = Date.now();
    var x = Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 8), y = Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 8);
    menu.style.left = x + 'px'; menu.style.top = y + 'px';
    menu.querySelector('button').focus();
  });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
  window.addEventListener('scroll', function () { if (Date.now() - menuAt > 400) menu.hidden = true; }, { passive: true });
  menu.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    menu.hidden = true; setContext(pending); open(b.dataset.a);
    if (b.dataset.a === 'ai') ta.placeholder = '이 부분에 대해 궁금한 걸 물어보세요';
  });

  check();
})();
