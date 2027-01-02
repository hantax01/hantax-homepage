/* 모든 페이지 공용: ① 맨 위 안내 배너 ② 메뉴 펼침.
   배너는 아래 BANNERS 만 고치면 됩니다. 위에서부터 보고, 켜져 있고 기간 안인 첫 번째 배너 하나만 보입니다.
   고친 뒤에는 assets/menu-build.js 의 V.site 숫자를 1 올리고 `node assets/menu-build.js` 를 실행하세요. */
var BANNERS = [
  {
    id: 'link-2027-01b',         // 배너마다 다르게. 방문자가 닫으면 이 이름으로 기억하니, 내용을 바꾸면 이름도 바꾸세요
    on: true,                    // 보이기 true / 숨기기 false
    from: '2027-01-02',          // 보이기 시작하는 날 (한국 시간 0시)
    to: '2027-01-31',            // 마지막으로 보이는 날 (그날 밤 12시까지)
    badge: 'LINK',               // 배지 글자. 빼려면 ''
    color: 'link',               // 배지 색: one · view · link · navy
    text: '직원 연말정산, 자료 수집부터 직원 응대까지 한택스가 맡습니다',
    url: '/year-end/'
  },
  {
    id: 'one-2027',              // ONE 배너는 날짜 대신 아래 ONE 의 접수 상태를 따릅니다 (접수 중, 마감 임박일 때만)
    on: true,
    one: true,
    badge: 'ONE',
    color: 'one',
    url: '/hantaxbook-one/'
  }
];

/* 한택스북 ONE 접수 상태. 날짜가 되면 저절로 넘어가고, 배너·메뉴·메인 카드·ONE 페이지 문구가 함께 바뀝니다.
   신청이 많아 일찍 닫을 때는 now 에 'full' 을 적습니다. 마감 임박을 먼저 띄우려면 'soon', 바로 다음 신고 알림으로 넘기려면 'over'.
   now 는 앞당기기만 합니다 (접수 시작일을 미루려면 open 날짜를 바꿉니다). 다음 해에는 날짜 네 개와 ONE 페이지의 기간 문구를 고칩니다 */
var ONE = {
  now: '',
  open: '2027-02-01',            // 접수 시작하는 날
  soon: '2027-03-15',            // '마감 임박' 으로 바뀌는 날
  last: '2027-03-25',            // 마지막으로 접수받는 날
  over: '2027-04-01'             // '다음 신고 알림 신청' 으로 바뀌는 날
};

(function () {
  var root = location.hostname.slice(-11) === 'github.io' ? '/hantax-homepage' : (location.protocol === 'file:' ? (window.SITE_ROOT || '') : '');
  var today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);   // 한국 날짜
  var closed = function (id) { try { return localStorage.getItem('banner:' + id) === '1'; } catch (e) { return false; } };

  // ONE 상태와 상태별 문구. 접수 전(before) 문구는 각 페이지 html 에 적혀 있는 그대로입니다
  var order = ['before', 'open', 'soon', 'full', 'over'];
  var auto = today >= ONE.over ? 4 : today > ONE.last ? 3 : today >= ONE.soon ? 2 : today >= ONE.open ? 1 : 0;
  var state = order[Math.max(auto, order.indexOf(ONE.now))];
  var d = ONE.last.split('-'), last = +d[1] + '월 ' + +d[2] + '일';
  var apply = '카카오톡 채팅창에 「ONE 신청」이라고 보내 주시면 신청 방법을 안내해 드립니다. 우리 회사도 되는지 먼저 물어보셔도 됩니다.';
  var shut1 = '올해 접수는 마감했습니다. 신고가 급하시거나 궁금한 점이 있으시면 카카오톡으로 물어봐 주세요.';
  var next = '올해 접수는 끝났습니다. 카카오톡 채팅창에 「ONE 알림」이라고 보내 주시면 다음 신고 접수가 시작될 때 알려 드립니다.';
  var T = {
    open: { banner: '법인세 신고, 1년 치 장부부터 한 번에', badge: '접수 중', button: '카카오톡으로 신청하기', guide: apply, title: last + '까지 신청하세요' },
    soon: { banner: '법인세 신고 접수, ' + last + '에 마감합니다', badge: '접수 마감 임박', button: '카카오톡으로 신청하기', guide: apply, title: last + '에 접수를 마감합니다' },
    full: { badge: '올해 접수 마감', button: '카카오톡으로 물어보기', guide: shut1, title: '접수를 마감했습니다', term: '올해 접수는 마감했습니다' },
    over: { badge: '다음 신고 알림 신청', button: '다음 신고 알림 신청하기', guide: next, title: '접수를 마감했습니다', term: '올해 접수는 마감했습니다' }
  }[state] || {};
  window.oneText = function (key, before) { return T[key] || before; };

  var b = BANNERS.filter(function (x) { return x.on && (x.one ? T.banner : x.from <= today && today <= x.to) && !closed(x.id); })[0];
  if (b && !document.documentElement.hasAttribute('data-nobanner')) {   // 한택스 NEXT 는 전용 페이지라 배너를 띄우지 않습니다
    var bar = document.createElement('div'), a = document.createElement('a'), x = document.createElement('button');
    bar.className = 'topbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '안내');
    a.href = /^https?:/.test(b.url) ? b.url : root + b.url;
    a.setAttribute('data-svc', (b.badge || b.id).toLowerCase()); a.setAttribute('data-loc', 'banner');
    if (b.badge) { var g = document.createElement('i'); g.className = 'bdg ' + b.color; g.textContent = b.badge; a.appendChild(g); }
    var t = document.createElement('span'); t.textContent = b.one ? T.banner : b.text; a.appendChild(t);
    x.type = 'button'; x.setAttribute('aria-label', '안내 닫기'); x.textContent = '×';
    x.onclick = function () { bar.remove(); try { localStorage.setItem('banner:' + b.id, '1'); } catch (e) { } };
    bar.appendChild(a); bar.appendChild(x);
    document.currentScript.parentNode.insertBefore(bar, document.currentScript);
  }

  // <b data-one="badge">2월 1일 접수 시작</b> 처럼 적어 둔 곳의 글자를 지금 상태의 문구로 바꿉니다
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('[data-one]'), function (e) {
      var t = T[e.getAttribute('data-one')];
      if (t) e.textContent = t;
    });
  });

  // 메뉴: 마우스를 올리면 펼쳐지는 것은 style.css, 누르기·키보드·휴대폰 접이식은 여기
  var subs = function () { return [].slice.call(document.querySelectorAll('.has-sub>button')); };
  var shut = function (but) { subs().forEach(function (k) { if (k !== but) k.setAttribute('aria-expanded', 'false'); }); };
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest('.col>button');   // 휴대폰: 세무서비스 안의 묶음 접기
    if (c) { c.setAttribute('aria-expanded', c.getAttribute('aria-expanded') !== 'true'); return; }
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

/* 한택스 NEXT(법인설립·법인전환 전용 사이트)에서 넘어온 분께만 돌아가는 길을 보여 줍니다.
   주소의 ?from=next/… 는 넘어왔다는 표시로만 쓰고, 돌아가는 주소는 아래에 정해 둔 세 곳뿐입니다. 도메인을 연결하면 NEXT 만 바꿉니다 (next/build.js 의 BASE 와 같게) */
(function () {
  var NEXT = '/next/';
  var m = /[?&]from=next\/([a-z-]*)/.exec(location.search);
  if (!m) return;
  var conv = m[1] === 'conversion', to = NEXT + (conv ? 'conversion/' : m[1] === 'start' ? 'start/' : '');
  document.addEventListener('DOMContentLoaded', function () {
    var link = function (href, title, text) { var a = document.createElement('a'), b = document.createElement('b'); a.href = href; b.textContent = title; a.appendChild(b); if (text) { var s = document.createElement('span'); s.textContent = text; a.appendChild(s); } return a; };
    var head = document.querySelector('main .page-head .wrap') || document.querySelector('main .wrap');
    if (head) { var p = document.createElement('p'), back = link(to, '← 한택스 NEXT로 돌아가기'); back.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;color:var(--blue)'; p.appendChild(back); head.insertBefore(p, head.firstChild); }
    // NEXT 에서 적어 둔 것(sessionStorage, 이 브라우저 탭에만 있음)을 꺼냅니다. 주소에는 금액이나 고른 항목을 넣지 않습니다
    var got = function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } };
    // 법인전환 계산기: 간편 계산기에서 넣은 금액을 이어서 계산하고, 결과 아래에 상담하기와 결과 해석 가이드를 둡니다
    var box = /\/tools\/incorporation(\.html)?$/.test(location.pathname) && document.querySelector('.calc-svc');
    if (box) {
      var v = got('next-calc'), put = function (id, x) { document.getElementById(id).value = x; }, won = function (x) { return x ? (+x).toLocaleString('ko-KR') : ''; };
      if (v && v.income > 0) {
        put('i-income', won(v.income)); put('i-salary', won(v.salary)); put('i-reduce', String(+v.red || 0)); put('i-redc', v.mode || 'unknown'); put('i-redo', String(+v.rate || 0));
        document.getElementById('i-reduce').dispatchEvent(new Event('change'));   // 법인 감면 칸 보이기
        if (v.card > 0) { document.getElementById('i-hascard').checked = true; document.getElementById('w-card').hidden = document.getElementById('w-over').hidden = false; put('i-card', won(v.card)); put('i-over', v.over ? '1' : '0'); }
        if (v.salary > 0 && v.salary <= v.income) document.getElementById('calc').click();
      }
      box.textContent = '';
      var h = document.createElement('p'); h.textContent = '결과를 보신 다음에는'; box.appendChild(h);
      var c = link('../consult/?service=conversion&from=next/conversion', '법인전환 상담하기', '넣으신 금액은 전달되지 않으니 상담 때 말씀해 주세요'); c.setAttribute('data-loc', 'calc-incorporation'); box.appendChild(c);
      box.appendChild(link(NEXT + 'conversion/#read', '결과 해석 가이드', '쓸 돈, 남길 돈, 한 번 드는 비용 순서로 읽기'));
    }
    // 상담 신청서: 전환 전 체크리스트에서 고른 항목. 동의에 표시하신 경우에만 상세 내용 칸에 적혀 함께 접수됩니다
    var list = got('next-check'), area = document.getElementById('f-detail');
    if (area && conv && list && list.length) {
      var text = '[전환 전에 확인할 항목] ' + list.slice(0, 11).map(function (x) { return String(x).slice(0, 30); }).join(', ');
      var w = document.createElement('div'), t = document.createElement('p'), lb = document.createElement('label'), ck = document.createElement('input'), sp = document.createElement('span');
      w.id = 'next-check'; w.style.cssText = 'margin:0 0 20px;padding:16px 18px;border:1px solid var(--blue-line);border-radius:12px;background:var(--blue-soft)';
      t.textContent = '한택스 NEXT에서 고르신 항목: ' + list.slice(0, 11).join(', '); t.style.cssText = 'font-size:15px;line-height:1.7;color:var(--ink)';
      lb.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:44px;margin-top:6px;font-size:15px;font-weight:700;color:var(--ink);cursor:pointer'; ck.type = 'checkbox'; ck.style.cssText = 'width:20px;height:20px;flex:none;accent-color:var(--blue)';
      sp.textContent = '이 내용을 상담 신청에 함께 보내는 데 동의합니다 (선택)'; lb.appendChild(ck); lb.appendChild(sp); w.appendChild(t); w.appendChild(lb);
      ck.addEventListener('change', function () { var rest = area.value.split(text).join('').trim(); area.value = ck.checked ? (text + (rest ? '\n' + rest : '')) : rest; });
      area.closest('.fld').parentNode.insertBefore(w, area.closest('.fld'));
    }
  });
})();
