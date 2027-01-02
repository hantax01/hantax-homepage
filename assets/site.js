/* 모든 페이지 공용: ① 맨 위 안내 배너 ② 메뉴 펼침.
   배너는 아래 BANNERS 만 고치면 됩니다. 위에서부터 보고, 켜져 있고 기간 안인 첫 번째 배너 하나만 보입니다.
   고친 뒤에는 assets/menu-build.js 의 V.site 숫자를 1 올리고 `node assets/menu-build.js` 를 실행하세요. */
var BANNERS = [
  {
    id: 'link-2027-01',          // 배너마다 다르게. 방문자가 닫으면 이 이름으로 기억하니, 내용을 바꾸면 이름도 바꾸세요
    on: true,                    // 보이기 true / 숨기기 false
    from: '2027-01-02',          // 보이기 시작하는 날 (한국 시간 0시)
    to: '2027-01-31',            // 마지막으로 보이는 날 (그날 밤 12시까지)
    badge: 'LINK',               // 배지 글자. 빼려면 ''
    color: 'link',               // 배지 색: one · view · link · navy
    text: '직원 연말정산, 인사팀은 연락처만 넘겨주세요',
    url: '/year-end/'
  },
  {
    id: 'one-2027-02',
    on: true,
    from: '2027-02-01',
    to: '2027-03-25',
    badge: 'ONE',
    color: 'one',
    text: '법인세 신고, 1년 치 장부부터 한 번에',
    url: '/hantaxbook-one/'
  }
];

(function () {
  var root = location.hostname.slice(-11) === 'github.io' ? '/hantax-homepage' : (location.protocol === 'file:' ? (window.SITE_ROOT || '') : '');
  var today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);   // 한국 날짜
  var closed = function (id) { try { return localStorage.getItem('banner:' + id) === '1'; } catch (e) { return false; } };
  var b = BANNERS.filter(function (x) { return x.on && x.from <= today && today <= x.to && !closed(x.id); })[0];
  if (b) {
    var bar = document.createElement('div'), a = document.createElement('a'), x = document.createElement('button');
    bar.className = 'topbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '안내');
    a.href = /^https?:/.test(b.url) ? b.url : root + b.url;
    a.setAttribute('data-svc', (b.badge || b.id).toLowerCase()); a.setAttribute('data-loc', 'banner');
    if (b.badge) { var g = document.createElement('i'); g.className = 'bdg ' + b.color; g.textContent = b.badge; a.appendChild(g); }
    var t = document.createElement('span'); t.textContent = b.text; a.appendChild(t);
    x.type = 'button'; x.setAttribute('aria-label', '안내 닫기'); x.textContent = '×';
    x.onclick = function () { bar.remove(); try { localStorage.setItem('banner:' + b.id, '1'); } catch (e) { } };
    bar.appendChild(a); bar.appendChild(x);
    document.currentScript.parentNode.insertBefore(bar, document.currentScript);
  }

  // 정한 날부터 글자 바꾸기: <b data-on="2027-02-01|접수 중">2월 접수</b> 는 2월 1일 0시(한국)부터 '접수 중'으로 보입니다.
  // 여러 번 바꾸려면 날짜 순서대로 ; 로 잇습니다: data-on="2027-02-01|접수 중;2027-03-26|접수 마감"
  window.since = function (d) { return d <= today; };
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('[data-on]'), function (e) {
      e.getAttribute('data-on').split(';').forEach(function (step) {
        var v = step.split('|');
        if (since(v[0])) e.textContent = v[1];
      });
    });
  });

  // 메뉴: 마우스를 올리면 펼쳐지는 것은 style.css, 누르기·키보드·휴대폰 접이식은 여기
  var subs = function () { return [].slice.call(document.querySelectorAll('.has-sub>button')); };
  var shut = function (but) { subs().forEach(function (k) { if (k !== but) k.setAttribute('aria-expanded', 'false'); }); };
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var k = e.target.closest('.has-sub>button');
    if (k) { shut(k); k.setAttribute('aria-expanded', k.getAttribute('aria-expanded') !== 'true'); return; }
    var m = document.querySelector('.menu-btn');
    if (e.target.closest('.menu-btn')) {   // 배너가 보일 때도 메뉴가 화면 아래로 넘치지 않게 시작 위치를 잽니다
      document.documentElement.style.setProperty('--navtop', Math.round(document.querySelector('.nav').getBoundingClientRect().bottom) + 'px');
      shut(); return;
    }
    if (e.target.closest('.nav-links a') && m) { document.body.classList.remove('menu-open'); m.setAttribute('aria-expanded', 'false'); if (document.activeElement) document.activeElement.blur(); }
    if (!document.body.classList.contains('menu-open')) shut();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var k = document.querySelector('.has-sub>button[aria-expanded="true"]');
    if (k) { k.setAttribute('aria-expanded', 'false'); k.focus(); }
    else if (document.body.classList.contains('menu-open')) { var m = document.querySelector('.menu-btn'); m.click(); m.focus(); }
  });
})();
