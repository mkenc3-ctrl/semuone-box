// 세무ONE 거래처 휴대폰 화면 — box.html에서 부름(보안 규칙상 화면 안에 프로그램 글을 두지 않음)
(function () {
  'use strict';
  var X = window.BOXC, LS = window.localStorage, $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var RRN = /\d{6}\s*-?\s*[1-8]\d{6}/;
  var get = function (k, d) { try { var v = JSON.parse(LS.getItem('semubox_' + k)); return v == null ? d : v; } catch (e) { return d; } };
  var put = function (k, v) { try { LS.setItem('semubox_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  var toast = function (t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); };
  var hhmm = function (iso) { var d = new Date(iso); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  // 사진 보관(이 휴대폰 안): 작은 사진만 IndexedDB에
  var IDB = null;
  var idb = function () { if (IDB) return IDB; IDB = new Promise(function (ok, no) { var r = indexedDB.open('semubox', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); return IDB; };
  var fput = function (k, v) { return idb().then(function (db) { return new Promise(function (ok) { var t = db.transaction('f', 'readwrite'); t.objectStore('f').put(v, k); t.oncomplete = function () { ok(); }; t.onerror = function () { ok(); }; }); }).catch(function () { }); };
  var fget = function (k) { return idb().then(function (db) { return new Promise(function (ok) { var q = db.transaction('f').objectStore('f').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); };

  // 어디서 열렸나: 아이폰 사파리에서 홈 화면에 추가하면 저장 칸이 따로라 초대 링크를 주소에 남겨 둠, 카카오톡 안 브라우저는 바깥 인터넷 앱으로 넘김
  var UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true, KAKAO = /KAKAOTALK/i.test(UA), FULL = location.href;
  window.SEMUBOX_ENV = { IOS: IOS, STANDALONE: STANDALONE, KAKAO: KAKAO, FULL: FULL };
  // 초대 링크(#j=…) 읽기 — 읽은 뒤 주소창에서 지움(아이폰 사파리·카카오톡은 연결하기 전까지 남김)
  var cfg = get('cfg', null);
  var m = /#j=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m) {
    try {
      var j = JSON.parse(new TextDecoder().decode(X.unb64u(m[1])));
      if (j && j.u && j.k && j.b && j.p && j.c) {
        var me0 = get('me', null);
        if (!cfg || cfg.b !== j.b || !me0 || !me0.ok) { cfg = j; put('cfg', j); if (me0 && !me0.ok) LS.removeItem('semubox_me'); }
      }
    } catch (e) { }
    if (!((IOS || KAKAO) && !STANDALONE && !(get('me', null) || {}).ok)) history.replaceState(null, '', location.pathname);
  }
  var rpc = function (fn, args) {
    return fetch(cfg.u + '/rest/v1/rpc/' + fn, { method: 'POST', headers: Object.assign({ apikey: cfg.k, 'Content-Type': 'application/json' }, /^eyJ/.test(cfg.k) ? { Authorization: 'Bearer ' + cfg.k } : {}), body: JSON.stringify(args), cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.text().then(function (t) { var o = null; try { o = JSON.parse(t); } catch (e) { } if (!r.ok) throw new Error((o && o.message) || ('연결 오류 ' + r.status)); return o; }); });
  };
  var ME = get('me', null), MSGS = get('msgs', []), INFO = get('info', {});
  var saveMsgs = function () { if (MSGS.length > 400) MSGS = MSGS.slice(-400); put('msgs', MSGS); };

  function view() {
    var v = $('v');
    $('hO').textContent = (INFO.office || (cfg && cfg.n) || '세무사무실');
    $('hC').textContent = INFO.cust ? INFO.cust + ' 소통방' : '소통방';
    if (KAKAO && !ME) { $('bar').hidden = true; if (!sessionStorage.getItem('semubox_kx')) { sessionStorage.setItem('semubox_kx', '1'); setTimeout(function () { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(FULL); }, 300); } v.innerHTML = '<div class="box"><h2>인터넷 앱으로 여는 중입니다</h2><p>카카오톡 안에서는 소통방을 설치할 수 없어, 휴대폰의 인터넷 앱(크롬·사파리 등)으로 저절로 넘어갑니다. 안 넘어가면 아래 단추를 눌러 주세요.</p><a class="btn pri" id="kx" style="width:100%;min-height:56px;font-size:20px;text-decoration:none" href="kakaotalk://web/openExternal?url=' + encodeURIComponent(FULL) + '">인터넷 앱으로 열기</a><p class="small muted">안 열리면 오른쪽 위(아이폰은 아래) 점 세 개 → 「다른 브라우저로 열기」를 눌러 주세요.</p></div>'; return; }
    if (!cfg) { $('bar').hidden = true; v.innerHTML = '<div class="box"><h2>초대 링크로 열어 주세요</h2><p>세무사무실에서 받은 초대 링크를 눌러야 소통방이 열립니다. 링크를 다시 받으려면 사무실에 말씀해 주세요.</p></div>'; return; }
    if (!ME && IOS && !STANDALONE && !sessionStorage.getItem('semubox_here')) {
      $('bar').hidden = true; var ib = document.querySelector('.inst'); if (ib) ib.hidden = true;
      v.innerHTML = '<div class="box"><h2>먼저 바탕화면에 설치해 주세요</h2><p>아이폰은 바탕화면에 설치한 앱에서 연결해야 다음부터 바로 열립니다. (한 번만 하면 됩니다)</p><ol class="steps"><li>화면 아래 가운데 <b>공유 단추</b>(네모에 위 화살표)를 누릅니다.</li><li>목록을 위로 올려 <b>「홈 화면에 추가」</b>를 누르고, 오른쪽 위 <b>「추가」</b>를 누릅니다.</li><li>바탕화면에 생긴 <b>「세무 소통방」</b>을 눌러 엽니다. 거기서 「연결하기」를 누릅니다.</li></ol><button class="btn" id="here" style="width:100%;min-height:48px;margin-top:10px">설치하지 않고 이 화면에서 쓰기</button></div>';
      $('here').onclick = function () { sessionStorage.setItem('semubox_here', '1'); if (ib) ib.hidden = false; view(); }; return;
    }
    if (!ME) {
      $('bar').hidden = true;
      v.innerHTML = '<div class="box"><h2>' + esc(cfg.n || '세무사무실') + ' 소통방 연결</h2>' +
        '<p>이 휴대폰에서 세무 자료 사진과 글을 사무실로 보낼 수 있습니다. 보내는 글과 사진은 <b>이 휴대폰에서 잠근 뒤</b> 사무실로 가며, 열쇠는 사무실 서버와 이 휴대폰에만 있습니다. 휴대폰 화면 잠금을 꼭 걸어 주세요.</p>' + CONSENT.html({ office: cfg.n, box: true }) +
        '<button class="btn pri" id="go" style="width:100%;min-height:56px;font-size:20px">연결하기</button><p class="small muted" id="gm"></p></div>';
      $('go').onclick = register; return;
    }
    if (!ME.ok) {
      $('bar').hidden = true;
      v.innerHTML = '<div class="box"><h2>연결을 요청했습니다</h2><p>사무실 서버가 확인하면 이 화면이 저절로 바뀝니다. 사무실 서버가 꺼져 있으면 다음에 켜질 때 확인합니다.</p><p class="small muted">오래 바뀌지 않으면 사무실에 「휴대폰 연결」을 말씀해 주세요.</p></div>';
      return;
    }
    if (!CONSENT.ok(ME.consent)) {
      $('bar').hidden = true;
      v.innerHTML = '<div class="box"><h2>개인정보 동의를 다시 받습니다</h2><p class="small">' + (ME.consent ? '동의 내용이 바뀌어 다시 여쭙니다.' : '소통방을 계속 쓰시려면 동의가 필요합니다.') + '</p>' + CONSENT.html({ office: cfg.n, box: true }) + '<button class="btn pri" id="go2" style="width:100%;min-height:56px;font-size:20px">동의하고 계속</button><p class="small muted" id="gm"></p></div>';
      $('go2').onclick = function () { var CS = CONSENT.read(v); if (!CS) { $('gm').textContent = '[필수] 동의와 [확인]에 표시해 주세요.'; return; } putUp({ t: 'consent', consent: CS }).then(function () { ME.consent = CS; put('me', ME); view(); }, function (e) { $('gm').textContent = '보내지 못했습니다: ' + e.message; }); };
      return;
    }
    $('bar').hidden = false;
    var h = '<div class="two"><label class="big">사진 찍기<input type="file" accept="image/*,.pdf" capture="environment" hidden data-up=""></label><label class="big w">사진첩에서 고르기<input type="file" accept="image/*,.pdf" multiple hidden data-up=""></label></div><p class="tip">사진첩에서는 여러 장을 한꺼번에 고를 수 있어요.</p>';
    var pd = '', pk = '';
    MSGS.forEach(function (x, xi) {
      var dd = new Date(x.at), dk = dd.toDateString(), hm = (dd.getHours() < 12 ? '오전 ' : '오후 ') + ((dd.getHours() % 12) || 12) + ':' + String(dd.getMinutes()).padStart(2, '0');
      if (dk !== pd) { h += '<div class="day"><span>' + dd.getFullYear() + '년 ' + (dd.getMonth() + 1) + '월 ' + dd.getDate() + '일 ' + '일월화수목금토'[dd.getDay()] + '요일</span></div>'; pd = dk; pk = ''; }
      if (x.card) {
        pk = '';
        var c = x.card, its = c.items || [];
        h += '<div class="card"><div class="k">자료 요청 · ' + esc(x.who || '세무사무실') + ' · ' + hm + '</div><h3>' + esc(c.title || '보내 주실 자료') + '</h3>' + (c.due ? '<p class="small">기한: ' + esc(c.due) + '</p>' : '') +
          its.map(function (it, i) {
            var st = it.got ? '<span class="ok">' + (it.na ? '없음으로 처리됨' : '사무실이 받음') + '</span>' : it.sent ? '<span class="ok">보냄</span>' : it.none ? '<span class="ok">없다고 알림</span>' : '';
            return '<div class="it"><b>' + esc(it.t) + '</b>' + (it.got ? st : '<div class="row">' + (st ? st + ' ' : '') + '<label class="btn">사진 찍기<input type="file" accept="image/*,.pdf" capture="environment" hidden data-up="' + esc(x.id) + '" data-i="' + i + '"></label><label class="btn">사진첩<input type="file" accept="image/*,.pdf" multiple hidden data-up="' + esc(x.id) + '" data-i="' + i + '"></label>' + (it.none ? '' : '<button class="btn" data-none="' + esc(x.id) + '" data-i="' + i + '">없어요</button>') + '</div>') + '</div>';
          }).join('') + (x.text ? '<p class="small muted" style="white-space:pre-wrap">' + esc(x.text) + '</p>' : '') + '</div>';
        return;
      }
      var mine = x.from === 'client';
      var k = (mine ? 'me' : x.who || '') + hm, top = k !== pk; pk = k;
      h += '<div class="msg' + (mine ? ' me' : '') + (top ? ' top' : '') + '">' + (mine || !top ? '' : '<div class="who">' + esc(x.who || '세무사무실') + '</div>') + '<div class="ln"><div class="bub">' +
        (x.file ? (/^image\//.test(x.file.type) ? '<img data-f="' + esc(x.lid) + '" alt="' + esc(x.file.name) + '">' : '') + '<div class="fn">' + esc(x.file.name) + (x.file.nob64 ? ' — 사무실에서 받아 주세요' : '') + (x.file.type === 'application/pdf' && x.lid ? ' <a href="#" data-open="' + esc(x.lid) + '">열기</a>' : '') + '</div>' : '') +
        (x.text ? esc(x.text) : '') + '</div><div class="st' + (x.fail ? ' ng' : '') + '">' + (mine ? (x.fail ? '<b>보내지 못함</b><br>' : x.wait ? '보내는 중<br>' : '') : '') + hm + '</div></div>' + (x.fail ? '<div class="st ng">다시 보내 주세요</div>' : '') + '</div>';
    });
    h += '<p class="small muted" style="text-align:center;margin:18px 0 90px">개인정보 동의 ' + esc(hhmm(ME.consent.at)) + (ME.consent.opt ? ' · 안내 받기 동의' : '') + ' · <a href="#" id="wd">개인정보 동의 철회</a></p>';
    v.innerHTML = h;
    if ($('plus')) $('plus').onchange = function () { var fs = Array.prototype.slice.call(this.files || []); this.value = ''; if (fs.length) upFiles(fs, '', ''); };
    $('wd').onclick = function (e) { e.preventDefault(); withdraw(); };
    v.querySelectorAll('img[data-f]').forEach(function (im) { fget(im.getAttribute('data-f')).then(function (b) { if (b) im.src = URL.createObjectURL(b); }); });
    v.querySelectorAll('a[data-open]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); fget(a.getAttribute('data-open')).then(function (b) { if (b) window.open(URL.createObjectURL(b)); }); }; });
    v.querySelectorAll('input[data-up]').forEach(function (inp) { inp.onchange = function () { var fs = Array.prototype.slice.call(inp.files || []); inp.value = ''; if (!fs.length) return; upFiles(fs, inp.getAttribute('data-up'), inp.getAttribute('data-i')); }; });
    v.querySelectorAll('button[data-none]').forEach(function (b) { b.onclick = function () { cardSet(b.getAttribute('data-none'), +b.getAttribute('data-i'), true); }; });
    window.scrollTo(0, document.body.scrollHeight);
  }

  // 동의 철회(개인정보 보호법 제37조): 사무실에 알리고 이 휴대폰의 연결·글·사진을 지움
  function withdraw() {
    if (!confirm('개인정보 동의를 철회할까요?\n\n사무실에 알린 뒤 이 휴대폰의 소통방 연결과 주고받은 글·사진을 지웁니다. 다시 쓰려면 사무실에서 새 초대 링크를 받아야 합니다. 세법상 보관해야 하는 자료는 사무실에 보존 기간 동안 남습니다.')) return;
    var clear = function () { Object.keys(LS).forEach(function (k) { if (k.indexOf('semubox_') === 0) LS.removeItem(k); }); try { indexedDB.deleteDatabase('semubox'); } catch (e) {} ME = null; MSGS = []; $('bar').hidden = true; $('v').innerHTML = '<div class="box"><h2>동의를 철회했습니다</h2><p>사무실에 알렸고, 이 휴대폰의 연결과 글·사진을 지웠습니다. 앞으로 자료는 방문·우편 등으로 주시거나, 다시 쓰시려면 사무실에 새 초대 링크를 요청해 주세요.</p></div>'; };
    putUp({ t: 'withdraw' }).then(clear, function (e) { if (confirm('사무실에 알리지 못했습니다(' + e.message + '). 그래도 이 휴대폰에서 지울까요? 사무실에는 전화로 알려 주세요.')) clear(); });
  }

  function register() {
    var CS = CONSENT.read($('v')); if (!CS) { $('gm').textContent = '[필수] 동의와 [확인]에 표시해 주세요. 동의하지 않으시면 사무실에 방문·우편으로 자료를 주셔도 됩니다.'; return; }
    var b = $('go'); b.disabled = true; $('gm').textContent = '연결하는 중…';
    X.keys().then(function (k) {
      var me = { dev: X.rid(16), tok: X.rid(32), priv: k.priv, pub: k.pub, ok: false, at: new Date().toISOString(), consent: CS };
      var name = /iPhone|iPad/.test(navigator.userAgent) ? '아이폰' : /Android/.test(navigator.userAgent) ? '안드로이드 휴대폰' : '휴대폰';
      return X.sealFirst(cfg.p, { t: 'reg', code: cfg.c, devPub: k.pub, name: name, consent: CS }).then(function (body) {
        return rpc('box_put', { p_box: cfg.b, p_dir: 'up', p_dev: me.dev, p_tok: me.tok, p_body: body });
      }).then(function () { ME = me; put('me', me); if (location.hash) history.replaceState(null, '', location.pathname); view(); poll(); });
    }).catch(function (e) { b.disabled = false; $('gm').textContent = '연결하지 못했습니다: ' + e.message; });
  }
  var sealUp = function (o) { return X.seal(ME.priv, cfg.p, 'up', o); };
  var putUp = function (o) { return sealUp(o).then(function (body) { return rpc('box_put', { p_box: cfg.b, p_dir: 'up', p_dev: ME.dev, p_tok: ME.tok, p_body: body }); }); };

  function sendText() {
    var t = $('tx').value.trim(); if (!t) return;
    if (RRN.test(t)) { alert('주민등록번호 모양이 있어 보내지 않았습니다. 주민등록번호는 소통방으로 보내지 마세요.'); return; }
    var x = { id: 'l' + Date.now(), from: 'client', text: t, at: new Date().toISOString(), wait: true };
    MSGS.push(x); saveMsgs(); $('tx').value = ''; view();
    putUp({ t: 'msg', text: t }).then(function () { delete x.wait; }, function () { x.fail = true; delete x.wait; }).then(function () { saveMsgs(); view(); });
  }
  // 사진 줄이기(긴 쪽 2000픽셀, JPEG) — 글씨는 읽히고 보내는 양은 줄어듦
  function shrink(f) {
    if (!/^image\//.test(f.type) || /gif|svg/.test(f.type)) return Promise.resolve(f);
    if (!window.createImageBitmap) return Promise.resolve(f);
    return createImageBitmap(f).then(function (bm) {
      var s = Math.min(1, 2000 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
      c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return new Promise(function (ok) { c.toBlob(function (b) { ok(b && b.size < f.size ? new File([b], (f.name || '사진').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.85); });
    }).catch(function () { return f; });
  }
  var b64 = function (blob) { return blob.arrayBuffer().then(function (ab) { var u = new Uint8Array(ab), s = ''; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }); };
  function upFiles(files, mid, i) {
    var bad = files.filter(function (f) { return f.size > 20 * 1024 * 1024 || !/^(image\/|application\/pdf)/.test(f.type || '') && !/\.(jpe?g|png|heic|pdf)$/i.test(f.name || ''); });
    if (bad.length) alert('사진·PDF만, 한 장에 20MB까지 보낼 수 있습니다. ' + bad.length + '개는 빼고 보냅니다.');
    files = files.filter(function (f) { return bad.indexOf(f) < 0; }); if (!files.length) return;
    var label = mid && MSGS.filter(function (x) { return x.id === mid; })[0], it = label && label.card && label.card.items[+i];
    var p = Promise.resolve(), okN = 0;
    files.forEach(function (f0, n) {
      p = p.then(function () { return shrink(f0); }).then(function (f) {
        if (f.size > 8 * 1024 * 1024) throw new Error('너무 큼');
        var lid = 'p' + Date.now() + n, x = { id: lid, lid: lid, from: 'client', text: n === 0 && it ? '「' + it.t + '」 보냅니다.' : '', file: { name: f.name || '사진.jpg', type: f.type || 'image/jpeg', size: f.size }, at: new Date().toISOString(), wait: true };
        MSGS.push(x); saveMsgs(); return fput(lid, f).then(function () { view(); return b64(f); }).then(function (s) { return putUp({ t: 'file', name: x.file.name, type: x.file.type, b64: s, text: x.text }); })
          .then(function () { delete x.wait; okN++; }, function () { x.fail = true; delete x.wait; }).then(function () { saveMsgs(); });
      }).catch(function () { toast('보내지 못한 파일이 있습니다'); });
    });
    p.then(function () { if (okN && it) cardSet(mid, +i, false, true); view(); if (okN > 1) toast(okN + '장 보냈습니다'); });
  }
  function cardSet(mid, i, none, quiet) {
    var x = MSGS.filter(function (y) { return y.id === mid; })[0], it = x && x.card && x.card.items[i]; if (!it) return;
    if (none) { it.none = true; delete it.sent; } else { it.sent = true; delete it.none; }
    saveMsgs(); view();
    putUp({ t: 'card', mid: mid, i: i, none: !!none }).catch(function () { toast('사무실에 알리지 못했습니다. 잠시 뒤 다시 눌러 주세요'); });
    if (none && !quiet) putUp({ t: 'msg', text: '「' + it.t + '」 없어요.' }).then(function () { MSGS.push({ id: 'l' + Date.now(), from: 'client', text: '「' + it.t + '」 없어요.', at: new Date().toISOString() }); saveMsgs(); view(); });
  }

  // 사무실 → 이 휴대폰: 꺼내서 열고, 우편함에서 지움
  var POLLING = false;
  function poll() {
    if (!cfg || !ME || POLLING || document.hidden) return; POLLING = true;
    rpc('box_take', { p_box: cfg.b, p_dir: 'down', p_dev: ME.dev, p_tok: ME.tok, p_limit: 20 }).then(function (rows) {
      if (!rows || !rows.length) return;
      var ids = [], seq = Promise.resolve(), ch = false;
      rows.forEach(function (r) {
        seq = seq.then(function () { return X.open(ME.priv, cfg.p, 'down', r.body); }).then(function (o) {
          ids.push(r.id); ch = true;
          if (!ME.ok) { ME.ok = true; put('me', ME); }
          if (o.t === 'hello') { INFO = { office: o.office, cust: o.cust, staff: o.staff }; put('info', INFO); return; }
          if (o.t === 'card') { MSGS.forEach(function (y) { if (y.id === o.id) y.card = o.card; }); return; }
          if (o.t !== 'msg' || MSGS.some(function (y) { return y.id === o.id; })) return;
          var x = { id: o.id, from: o.from, who: o.who, text: o.text, at: o.at, card: o.card };
          if (o.file) { x.file = { name: o.file.name, type: o.file.type, size: o.file.size }; if (o.file.b64) { x.lid = 'o' + o.id; var s = atob(o.file.b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return fput(x.lid, new Blob([u], { type: o.file.type || '' })).then(function () { MSGS.push(x); }); } x.file.nob64 = true; }
          MSGS.push(x);
        }, function () { ids.push(r.id); /* 열 수 없는 글(다른 곳에서 온 것)은 버림 */ });
      });
      return seq.then(function () {
        MSGS.sort(function (a, b) { return a.at < b.at ? -1 : a.at > b.at ? 1 : 0; }); saveMsgs();
        return rpc('box_del', { p_box: cfg.b, p_dir: 'down', p_dev: ME.dev, p_tok: ME.tok, p_ids: ids });
      }).then(function () { if (ch) view(); });
    }).catch(function (e) { if (/받을 수 없습니다/.test(e.message)) { $('v').innerHTML = '<div class="box"><h2>연결이 끊겼습니다</h2><p>사무실에서 이 휴대폰 연결을 끊었습니다. 다시 쓰려면 사무실에 새 초대 링크를 받아 주세요.</p></div>'; $('bar').hidden = true; LS.removeItem('semubox_me'); ME = null; } })
      .then(function () { POLLING = false; });
  }
  $('send').onclick = sendText;
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
  // PC에서도 (2026-12-19 사장님 「거래처도 PC·휴대폰 둘 다」): 마우스 쓰는 기기면 단추 이름을 「파일 고르기」로, 파일 끌어다 놓기·Ctrl+V 붙여 넣기로도 보냄
  var PC = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (PC) {
    document.documentElement.classList.add('pc');
    var ren = function () { document.querySelectorAll('label.big, label.btn').forEach(function (l) { var t = l.firstChild; if (t && t.nodeType === 3) { if (t.nodeValue === '사진 찍기') t.nodeValue = '파일 고르기'; else if (t.nodeValue === '사진첩에서 고르기') t.nodeValue = '여러 파일 고르기'; else if (t.nodeValue === '사진첩') t.nodeValue = '여러 개'; } }); var tp = document.querySelector('.tip'); if (tp && !tp.dataset.pc) { tp.dataset.pc = 1; tp.textContent = '사진·PDF 파일을 이 화면에 끌어다 놓거나, 캡처한 그림을 Ctrl+V로 붙여 넣어도 보내집니다.'; } };
    new MutationObserver(ren).observe(document.body, { childList: true, subtree: true }); ren();
    var ok = function () { return document.querySelector('.bar') && !document.querySelector('.agree'); };
    document.addEventListener('dragover', function (e) { if (!ok()) return; e.preventDefault(); document.documentElement.classList.add('drop'); });
    document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) document.documentElement.classList.remove('drop'); });
    document.addEventListener('drop', function (e) { document.documentElement.classList.remove('drop'); if (!ok()) return; e.preventDefault(); var fs = Array.prototype.slice.call(e.dataTransfer && e.dataTransfer.files || []); if (fs.length) upFiles(fs); });
    document.addEventListener('paste', function (e) { if (!ok()) return; var fs = Array.prototype.slice.call(e.clipboardData && e.clipboardData.files || []); if (!fs.length) return; e.preventDefault(); fs = fs.map(function (f, i) { return f.name && f.name !== 'image.png' ? f : new File([f], '붙여넣은그림_' + Date.now() + '_' + (i + 1) + '.png', { type: f.type || 'image/png' }); }); upFiles(fs); });
  }
  setInterval(poll, 5000);
  view(); poll();
  window.SEMUBOX = { poll: poll, state: function () { return { cfg: !!cfg, me: !!ME, ok: !!(ME && ME.ok), n: MSGS.length }; } };
})();
