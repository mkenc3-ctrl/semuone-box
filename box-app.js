// 세무ONE 거래처 휴대폰 화면 — 「바탕화면에 앱으로 설치」 한 번 누르기
(function () {
  'use strict';
  var E = window.SEMUBOX_ENV || {};
  if ('serviceWorker' in navigator && !E.KAKAO) navigator.serviceWorker.register('box-sw.js').catch(function () { });
  if (E.STANDALONE || E.KAKAO) return;
  if (E.IOS) { var ml = document.querySelector('link[rel=manifest]'); if (ml) ml.remove(); } // 아이폰은 지금 주소(초대 링크 포함)로 홈 화면에 추가되게
  var deferred = null, bar = document.createElement('div');
  bar.className = 'inst';
  bar.innerHTML = '<button class="btn pri" id="instGo">휴대폰 바탕화면에 앱으로 설치</button><div id="instHelp" hidden></div>';
  var hd = document.querySelector('header'); hd.parentNode.insertBefore(bar, hd.nextSibling);
  var help = function (h) { var d = document.getElementById('instHelp'); d.innerHTML = h; d.hidden = false; };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', function () { bar.remove(); });
  document.getElementById('instGo').onclick = function () {
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') bar.remove(); deferred = null; }); return; }
    if (E.IOS) {
      var linked = false; try { linked = !!(JSON.parse(localStorage.getItem('semubox_me')) || {}).ok; } catch (e) { }
      help('<ol><li>화면 아래 가운데 <b>공유 단추</b>(네모에 위 화살표)를 누릅니다.</li><li>목록을 올려 <b>「홈 화면에 추가」</b>를 누르고, 오른쪽 위 <b>「추가」</b>를 누릅니다.</li><li>바탕화면에 생긴 <b>「세무 소통방」</b>을 눌러 엽니다.' + (linked ? '' : ' 그 앱에서 「연결하기」를 누르세요.') + '</li></ol>' +
        (linked ? '<p class="small ng">아이폰은 바탕화면 앱이 따로 저장됩니다. 이미 이 화면에서 연결했다면 바탕화면 앱에서는 사무실에 새 초대 링크를 받아 한 번 더 연결해야 합니다.</p>' : ''));
      return;
    }
    help('<ol><li>인터넷 앱 메뉴(오른쪽 위 점 세 개, 삼성 인터넷은 아래 줄 메뉴)를 누릅니다.</li><li><b>「앱 설치」</b> 또는 <b>「홈 화면에 추가」</b>를 누릅니다.</li><li>바탕화면에 생긴 <b>「세무 소통방」</b>을 눌러 엽니다.</li></ol>');
  };
})();
