/* 세무ONE 잠긴 우편함 — 잠그기·열기 (휴대폰 화면과 사무실 서버가 같이 씀)
 * 방식: 타원곡선 키 맞추기(ECDH P-256) → 키 늘리기(HKDF-SHA256) → AES-256-GCM
 *  - 첫 연결(reg): 한 번 쓰는 키로 사무실 공개 키에 맞춰 잠금. 안에 대표님 기기 공개 키가 들어 있음
 *  - 그 뒤(s): 대표님 기기 비밀 키 × 사무실 공개 키로 만든 열쇠로 잠금
 *    → 사무실은 등록된 기기가 보낸 것인지 저절로 확인됨(다른 기기는 같은 열쇠를 만들 수 없음)
 *  - 사무실 → 대표님: 사무실 비밀 키 × 대표님 기기 공개 키 (방향마다 다른 열쇠)
 * 우편함(바깥 서버)에는 잠긴 글자만 머뭅니다. 열쇠는 사무실 서버와 대표님 휴대폰에만 있습니다. */
(function (g) {
  var C = g.crypto, SUB = C.subtle, TE = new TextEncoder(), TD = new TextDecoder();
  var EC = { name: 'ECDH', namedCurve: 'P-256' };
  var b64u = function (u8) { var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var unb64u = function (s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  var pubJwk = function (j) { return { kty: 'EC', crv: 'P-256', x: j.x, y: j.y }; };
  var X = {
    b64u: b64u, unb64u: unb64u,
    // 새 열쇠 한 쌍 { pub, priv } (둘 다 JWK — 비밀 키는 만든 쪽에만 보관)
    keys: function () { return SUB.generateKey(EC, true, ['deriveBits']).then(function (k) { return Promise.all([SUB.exportKey('jwk', k.publicKey), SUB.exportKey('jwk', k.privateKey)]); }).then(function (a) { return { pub: pubJwk(a[0]), priv: a[1] }; }); },
    // 공개 키 지문(짧은 확인용)
    thumb: function (pub) { return SUB.digest('SHA-256', TE.encode(pub.x + '.' + pub.y)).then(function (h) { return b64u(new Uint8Array(h)).slice(0, 16); }); },
    _aes: function (privJwk, pubJ, info) {
      return Promise.all([SUB.importKey('jwk', privJwk, EC, false, ['deriveBits']), SUB.importKey('jwk', pubJwk(pubJ), EC, false, [])]).then(function (k) {
        return SUB.deriveBits({ name: 'ECDH', public: k[1] }, k[0], 256);
      }).then(function (bits) { return SUB.importKey('raw', bits, 'HKDF', false, ['deriveKey']); }).then(function (hk) {
        return SUB.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: TE.encode('semuone-box-v1'), info: TE.encode(info) }, hk, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      });
    },
    _enc: function (key, obj) { var iv = C.getRandomValues(new Uint8Array(12)); return SUB.encrypt({ name: 'AES-GCM', iv: iv }, key, TE.encode(JSON.stringify(obj))).then(function (ct) { return { iv: b64u(iv), ct: b64u(new Uint8Array(ct)) }; }); },
    _dec: function (key, e) { return SUB.decrypt({ name: 'AES-GCM', iv: unb64u(e.iv) }, key, unb64u(e.ct)).then(function (pt) { return JSON.parse(TD.decode(pt)); }); },
    // 첫 연결: 한 번 쓰는 키로 사무실에 잠가 보냄
    sealFirst: function (officePub, obj) {
      return X.keys().then(function (eph) { return X._aes(eph.priv, officePub, 'reg').then(function (k) { return X._enc(k, obj); }).then(function (e) { return JSON.stringify({ v: 1, m: 'reg', epk: eph.pub, iv: e.iv, ct: e.ct }); }); });
    },
    openFirst: function (officePriv, str) { var e = JSON.parse(str); if (e.m !== 'reg') throw new Error('첫 연결 글이 아님'); return X._aes(officePriv, e.epk, 'reg').then(function (k) { return X._dec(k, e); }); },
    // 그 뒤: 내 비밀 키 × 상대 공개 키, 방향 dir = 'up'(대표님→사무실) / 'down'(사무실→대표님)
    seal: function (myPriv, theirPub, dir, obj) { return X._aes(myPriv, theirPub, 'semu-' + dir).then(function (k) { return X._enc(k, obj); }).then(function (e) { return JSON.stringify({ v: 1, m: 's', iv: e.iv, ct: e.ct }); }); },
    open: function (myPriv, theirPub, dir, str) { var e = JSON.parse(str); if (e.m !== 's') throw new Error('잠긴 글 모양이 아님'); return X._aes(myPriv, theirPub, 'semu-' + dir).then(function (k) { return X._dec(k, e); }); },
    kind: function (str) { try { return JSON.parse(str).m; } catch (e) { return ''; } },
    rid: function (n) { return b64u(C.getRandomValues(new Uint8Array(n || 16))); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = X;
  g.BOXC = X;
})(typeof window !== 'undefined' ? window : globalThis);
