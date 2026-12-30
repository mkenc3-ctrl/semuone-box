/* 세무ONE 거래처 개인정보 동의 (2026-12-21, 사장님 「거래처 로그인시 개인정보 동의받는 것도」)
 * 거래처 휴대폰 화면(box.html)과 앱 안 거래처 화면(#c/<id>)이 같이 씀. 바깥으로 보내는 것 없음.
 * 근거(받아 둔 본문 확인): 개인정보 보호법 제15조제2항(알릴 것: 목적·항목·보유 기간·거부할 권리와 불이익), 제22조제1항(동의 사항을 나눠 받기),
 *   제17조제1항제2호(법령에 따른 제공 — 세무 신고), 제26조제2항(위탁 알리기), 제37조(처리정지·동의 철회), 제24조의2(주민등록번호 처리 제한),
 *   국세기본법 제85조의3(장부·증빙 5년 보존).
 * 동의 문구를 바꾸면 V를 올림 — 예전 판에 동의한 거래처는 다시 묻게 됨(제15조제2항 「변경하는 경우에도 … 동의를 받아야 한다」).
 * 참고용 — 사무실 개인정보 처리방침·문구는 세무사(필요하면 법률 검토)가 정함.
 */
(function () {
  'use strict';
  var C = window.CONSENT = { V: '2026-12-25' };
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // 근거 법령 꼬리표 — 조문은 받아 둔 본문에서 확인(basis.js 「거래처 개인정보 동의」 칸, check-basis.mjs)
  var L = function (t) { return ' <span class="csl">근거: ' + t + '</span>'; };
  // o: { office: 사무실 이름, box: true면 인터넷 우편함(위탁) 안내 포함 }
  C.html = function (o) {
    o = o || {}; var off = e(o.office || '세무사무실');
    var row = function (k, v) { return '<tr><th>' + k + '</th><td>' + v + '</td></tr>'; };
    return '<div class="cs">' +
      '<h3>[필수] 개인정보 수집·이용 동의</h3>' +
      '<p class="csp">「개인정보 보호법」 제15조 제1항 제1호에 따라 동의를 받고, 같은 조 제2항에 따라 아래 내용을 알려 드립니다.</p>' +
      '<table class="cst">' +
      row('누가', off + '(세무 대리를 맡은 사무실)') +
      row('왜(목적)', '세무 신고·장부 작성 등 세무 대리, 신고에 필요한 자료 요청·받기, 상담과 연락') +
      row('무엇을(항목)', '대표자 이름·연락처, 이 소통방으로 보내 주시는 글·사진·서류에 담긴 정보(매출·매입·급여·통장 거래 등). 세무 대리에 필요한 것만 받으며, 필요 이상의 정보는 동의하지 않으실 수 있습니다.' + L('개인정보 보호법 제16조')) +
      row('언제까지(보유 기간)', '세무 대리 계약 동안. 계약이 끝나면 세법이 정한 장부·증빙 보존 기간(신고기한이 지난 날부터 5년) 동안 보관한 뒤 파기' + L('국세기본법 제85조의3 제2항, 개인정보 보호법 제21조')) +
      row('거부할 권리', '동의하지 않으셔도 됩니다. 이 경우 소통방은 쓸 수 없고, 자료는 방문·우편 등 다른 방법으로 주고받습니다. 세무 대리 계약 자체에는 영향이 없습니다.' + L('개인정보 보호법 제15조 제2항 제4호')) +
      '</table>' +
      '<label class="agree"><input type="checkbox" id="csNeed"><span><b>[필수]</b> 위 개인정보 수집·이용에 동의합니다.</span></label>' +
      '<h3>알려 드리는 것 (동의와 따로)</h3><ul class="csu">' +
      '<li><b>세무 신고</b>: 신고에 필요한 정보는 세법에 따라 국세청·지방자치단체에 신고합니다(법령에 따른 제공이라 따로 동의를 받지 않습니다).' + L('개인정보 보호법 제15조 제1항 제2호·제17조 제1항 제2호') + '</li>' +
      '<li><b>비밀 지킴</b>: 세무사와 사무직원은 일하면서 알게 된 비밀을 누설하지 않습니다. 그만둔 뒤에도 같습니다.' + L('세무사법 제11조') + '</li>' +
      (o.box ? '<li><b>처리 위탁(전달만)</b>: 글과 사진은 이 휴대폰에서 잠근 뒤 인터넷 우편함(수파베이스, 서울 지역 서버)을 거쳐 사무실로 갑니다. 우편함은 잠긴 것을 잠시 맡아 전달만 하며 내용을 볼 수 없고, 사무실이 가져가면 바로, 늦어도 14일 뒤 지웁니다.' + L('개인정보 보호법 제26조') + '</li>' : '') +
      '<li><b>주민등록번호·비밀번호</b>: 주민등록번호, 통장·카드·홈택스 비밀번호는 이 소통방으로 보내지 마세요. 필요한 경우 사무실이 따로 받습니다.' + L('개인정보 보호법 제24조의2') + '</li>' +
      '<li><b>내 권리</b>: 언제든지 내 정보를 보거나 고치거나 지워 달라고, 처리를 멈춰 달라고, 동의를 철회한다고 사무실에 말씀하실 수 있습니다. 소통방 아래 「개인정보 동의 철회」로도 됩니다. 다만 세법상 보관해야 하는 자료는 보존 기간 동안 남습니다.' + L('개인정보 보호법 제35조·제36조·제37조') + '</li>' +
      '<li><b>문의</b>: ' + off + ' 대표 세무사(개인정보 보호책임자)' + L('개인정보 보호법 제31조') + '</li></ul>' +
      '<label class="agree"><input type="checkbox" id="csRead"><span><b>[확인]</b> 위 안내를 읽었습니다.</span></label>' +
      '<h3>[선택]</h3><label class="agree"><input type="checkbox" id="csOpt"><span>신고 기한·세법 바뀜 안내를 소통방으로 받겠습니다. (안 하셔도 자료 요청·신고 결과는 받습니다)' + L('개인정보 보호법 제22조 제1항·제5항') + '</span></label>' +
      '</div>';
  };
  // 화면에서 고른 값 읽기 — 필수·확인이 다 되어야 결과, 아니면 null
  C.read = function (root) {
    var q = function (id) { var x = (root || document).querySelector('#' + id); return !!(x && x.checked); };
    if (!q('csNeed') || !q('csRead')) return null;
    return { v: C.V, at: new Date().toISOString(), need: true, opt: q('csOpt') };
  };
  C.ok = function (c) { return !!(c && c.need && c.v === C.V && !c.off); };
  C.css = '.csl{display:block;font-size:12.5px;opacity:.75;margin-top:2px}.csp{font-size:14px;margin:0 0 8px;line-height:1.6}.cs h3{font-size:16px;margin:14px 0 6px}.cst{width:100%;border-collapse:collapse;font-size:14px}.cst th{width:7.5em;text-align:left;vertical-align:top;padding:6px 6px;background:rgba(31,58,95,.06);font-weight:600}.cst td{padding:6px 6px;border-bottom:1px solid rgba(0,0,0,.07);word-break:keep-all;overflow-wrap:anywhere}.csu{padding-left:18px;font-size:14px;line-height:1.6}.cs .agree{display:flex;gap:8px;align-items:flex-start;margin:8px 0;font-size:15px}.cs .agree input{width:22px;height:22px;flex:none;margin-top:1px}';
  if (typeof document !== 'undefined') { var st = document.createElement('style'); st.textContent = C.css; (document.head || document.documentElement).appendChild(st); }
})();

/* ===== 사무실 앱 안에서만 (APP 있을 때) =====
 * ① 거래처 화면 미리보기(#c/<id>): 동의 전이면 동의 화면 먼저. 이 PC 미리보기의 동의는 진짜 거래처 동의가 아니므로 S에 남기지 않고 이 창(sessionStorage)에만.
 * ② 거래처 개요(#cust/<id>): 「개인정보 동의」 줄 — 휴대폰으로 받은 동의(서버가 적음, 직원이 못 고침)·종이로 받은 동의 적기·철회 표시.
 */
(function () {
  'use strict';
  if (!window.APP || !APP.routes) return;
  var C = window.CONSENT, e = window.esc;
  C.prevKey = function (cid) { return 'semu_csprev_' + cid; };
  C.prev = function (cid) { try { return JSON.parse(sessionStorage.getItem(C.prevKey(cid)) || 'null'); } catch (x) { return null; } };
  C.of = function (cid) { return (window.S && S.consent && S.consent[cid]) || null; };
  C.label = function (c) {
    if (!c) return '<span class="ng">받은 기록 없음</span>';
    var d = function (t) { return t ? (window.korDateY ? korDateY(String(t).slice(0, 10)) : String(t).slice(0, 10)) : ''; };
    if (c.off) return '<span class="ng">' + d(c.off) + ' 철회</span> (' + e(c.how || '') + ')';
    return (C.ok(c) ? '' : '<span class="ng">예전 판 동의 — 다시 받아야 함</span> ') + d(c.at) + ' 받음 · ' + e(c.how || '') + (c.opt ? ' · 안내 받기(선택) 동의' : '');
  };
  // 종이 동의서로 받은 경우 직원이 적기(휴대폰 기록은 서버가 막아 바꾸지 못함)
  C.paper = function (cid) {
    var cur = C.of(cid); if (cur && cur.how === '휴대폰' && !cur.off) return alert('휴대폰으로 받은 동의가 있어 따로 적지 않아도 됩니다.');
    var d = dlg('<h3>종이로 받은 개인정보 동의 적기</h3><p class="small">거래처가 종이 동의서(같은 내용)에 서명한 경우에만 적어 주세요. 동의서 원본은 서류함에 넣고 종이는 사무실에 보관합니다.</p>' +
      '<label class="fl">서명한 날 <input type="date" id="csd" value="' + (window.ymd ? ymd(new Date()) : '') + '"></label><label class="fl"><input type="checkbox" id="cso"> [선택] 안내 받기에도 동의함</label>' +
      '<div class="row"><button class="btn pri" id="csOk">적기</button></div>');
    d.querySelector('#csOk').onclick = function () {
      var day = d.querySelector('#csd').value; if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return alert('서명한 날을 넣어 주세요.');
      S.consent = S.consent || {}; var old = S.consent[cid] || {};
      S.consent[cid] = { v: C.V, at: day + 'T09:00:00', need: true, opt: d.querySelector('#cso').checked, how: '종이 동의서', by: S.me, hist: (old.hist || []).concat([{ at: new Date().toISOString(), what: '종이 동의 적음', by: S.me }]).slice(-20) };
      save(); d.close(false); route();
    };
  };
  C.paperOff = function (cid) {
    var cur = C.of(cid); if (!cur || cur.off) return;
    if (!confirm('이 거래처가 개인정보 동의를 철회했다고 적을까요?\n\n세법상 보관해야 하는 자료 외에는 지체 없이 처리(파기 등)해야 합니다 — 개인정보 보호법 제37조.')) return;
    S.consent[cid] = Object.assign({}, cur, { off: new Date().toISOString(), hist: (cur.hist || []).concat([{ at: new Date().toISOString(), what: '철회 적음', by: S.me }]).slice(-20) });
    save(); route();
  };
  var addRow = function (cid) {
    var v = document.getElementById('view'); if (!v || v.querySelector('#csRow')) return;
    var dl = v.querySelector('dl.kv'); if (!dl) return;
    var c = C.of(cid), btn = '';
    if (!c || c.off || !C.ok(c)) btn = ' <button class="btn sm" onclick="CONSENT.paper(\'' + cid + '\')">종이로 받음 적기</button>';
    if (c && !c.off && c.how !== '휴대폰') btn += ' <button class="btn sm" onclick="CONSENT.paperOff(\'' + cid + '\')">철회 적기</button>';
    dl.insertAdjacentHTML('beforeend', '<dt id="csRow">개인정보 동의</dt><dd>' + C.label(c) + btn + (c ? '' : '<div class="small muted">휴대폰 연결 때 거래처가 직접 동의하면 저절로 적힙니다.</div>') + '</dd>');
  };
  var wrap = function () {
    var c0 = APP.routes.cust;
    if (c0 && !c0._cs) { APP.routes.cust = function (a) { var x = c0.apply(this, arguments); var cid = a && a[0]; if (cid && (!a[1] || a[1] === 'ov') && window.cust && cust(cid)) setTimeout(function () { addRow(cid); }, 0); return x; }; APP.routes.cust._cs = 1; }
    var k0 = APP.routes.c;
    if (k0 && !k0._cs) {
      APP.routes.c = function (a) {
        var x = k0.apply(this, arguments), cid = a && a[0], cu = cid && window.cust && cust(cid), v = document.getElementById('view');
        if (!cu || !v) return x;
        if (!C.ok(C.prev(cid))) {
          var keep = v.querySelector('.clbar'); keep = keep ? keep.outerHTML : '';
          v.innerHTML = keep + '<div class="panel" style="max-width:640px;margin:0 auto;padding:14px 16px"><h2 style="margin-top:0">' + e(cu.name) + ' 소통방 — 개인정보 동의</h2><p class="small muted">미리보기입니다. 실제로는 거래처 대표님이 휴대폰에서 처음 연결할 때 이 화면을 보고 동의합니다. 여기서 누른 동의는 기록에 남지 않습니다.</p>' + C.html({ office: window.OFF && OFF.oname ? OFF.oname() : '세무사무실', box: true }) + '<button class="btn pri" id="csGo" style="width:100%;min-height:52px;font-size:18px">동의하고 시작</button><p class="small ng" id="csMsg"></p></div>';
          var b = document.getElementById('csGo'); if (b) b.onclick = function () { var r = C.read(v); if (!r) { document.getElementById('csMsg').textContent = '[필수] 동의와 [확인]에 표시해 주세요.'; return; } sessionStorage.setItem(C.prevKey(cid), JSON.stringify(r)); route(); };
          return x;
        }
        if (!v.querySelector('#csWd')) v.insertAdjacentHTML('beforeend', '<p class="small muted" style="text-align:center;margin:18px 0 80px">개인정보 동의함(미리보기) · <a href="#" id="csWd">개인정보 동의 철회</a></p>');
        var w = document.getElementById('csWd'); if (w) w.onclick = function (ev) { ev.preventDefault(); if (confirm('미리보기 동의를 철회할까요? (실제 거래처는 철회하면 사무실에 알림이 가고 휴대폰 연결이 끊깁니다)')) { sessionStorage.removeItem(C.prevKey(cid)); route(); } };
        return x;
      };
      APP.routes.c._cs = 1;
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(wrap, 0); }); else wrap();
})();
