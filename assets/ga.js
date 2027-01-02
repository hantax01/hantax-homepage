/* 구글 애널리틱스(GA4) 방문 통계. 계산기에 입력한 금액이나 이름·연락처는 보내지 않습니다 */
(function(){
  var ID='G-5LED4Y7MVY';
  if(!/(^|\.)hantax47\.com$/.test(location.hostname)) return;   // 내 PC·미리보기·캡처 검증은 세지 않습니다
  var s=document.createElement('script');
  s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
  document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments);};
  gtag('js',new Date());
  gtag('config',ID);
  // 어느 서비스 페이지에서 눌렀는지. 상담 신청서 링크는 주소의 ?service= 를 먼저 봅니다
  var page=document.documentElement.getAttribute('data-page')||({'bookkeeping':'book','company-setup':'setup','hantaxbook':'hb','hantaxbook-one':'one','hantaxbook-view':'view','year-end':'link','tax-review':'review','tax-audit':'audit','property-tax':'property','tools':'calc','column':'column'})[location.pathname.split('/')[1]]||'home';
  // 상담으로 이어지는 클릭과 한택스북 샘플 클릭만 따로 셉니다 (상담 신청 완료는 consult 페이지에서 generate_lead로, 들어온 곳(from)과 함께 보냅니다)
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a,button');
    if(!a) return;
    var h=a.getAttribute('href')||'', p=h.split(/[?#]/)[0];   // ?from= 같은 꼬리표가 붙어도 같은 링크로 봅니다
    var loc=a.getAttribute('data-loc')||((a.closest('section[id]')||{}).id)||'page';
    if(a.getAttribute('data-svc')) gtag('event','service_click',{service:a.getAttribute('data-svc'),loc:loc});   // 메뉴·메인 카드·배너에서 어느 서비스를 눌렀는지
    if(h.indexOf('pf.kakao.com')>=0) gtag('event','kakao_click',{loc:loc,service:page});
    else if(h.indexOf('tel:')===0) gtag('event','phone_click',{loc:loc,service:page});
    else if(p.indexOf('book.hantax47.com/demo')>=0) gtag('event','sample_click',{loc:loc});
    else if(/(^|\/)consult\/?$/.test(p)) gtag('event','consult_click',{loc:loc,service:(h.match(/[?&]service=([a-z,]+)/)||[])[1]||page});
    else if(page!=='column'&&/(^|\/)column\/[a-z0-9-]+\.html$/.test(p)) gtag('event','column_click',{column:p.split('/').pop().replace('.html',''),loc:loc,service:page});
    else if(a.id==='calc'&&e.isTrusted) gtag('event','calc_run');
  },true);
})();
