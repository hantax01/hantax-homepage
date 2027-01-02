// 한택스북 VIEW 소개 페이지 만들기. 아래 DATA 만 고치고 `node hantaxbook-view/build.js` 를 실행하면 index.html 이 다시 만들어집니다.
// 본문, 비교표, 이용료, 문의 버튼, FAQ(화면과 구조화 데이터)가 모두 여기서 나옵니다.
const fs=require('fs'),path=require('path');

const DATA={
  a:{name:'한택스북 VIEW', who:'매출·매입과 예상 세금을 편하게 확인하고 싶은 회사'},
  b:{name:'한택스북 VIEW Plus', who:'매달 이익과 받을 돈, 자금까지 확인하고 싶은 회사'},
  price:'이용료는 출시할 때 확정해 안내합니다.',
  cta:{label:'VIEW 사전 문의하기', href:'http://pf.kakao.com/_xmsaxmV/chat'},
  demo:'https://book.hantax47.com/demo',
  // [항목, 쉬운 설명, VIEW, VIEW Plus]  y=포함  n=미포함  그 밖의 글자는 그대로 보입니다
  rows:[
    ['홈택스 자료 수집','세금계산서, 카드 매입, 현금영수증','y','y'],
    ['매출·매입 현황','달마다 얼마를 팔고 샀는지','y','y'],
    ['전년 동기 비교','작년 같은 달과 나란히','y','y'],
    ['예상 부가세','신고 전에 미리 보는 금액','y','y'],
    ['예상 법인세·종합소득세','','출시할 때 안내','출시할 때 안내'],
    ['통장·카드 연동','','n','y'],
    ['매월 장부 작성','','n','y'],
    ['월별 재무제표','그달의 이익과 자산, 빚','n','y'],
    ['거래처별 미수금','아직 받지 못한 돈','n','y'],
    ['자금일보·자금현황','들어오고 나간 돈, 고정비를 몇 달 낼 수 있는지','n','y'],
    ['세금 신고대행','','n','n'],
    ['전담 세무상담','','n','n'],
    ['기존 세무사','','그대로 유지','그대로 유지'],
  ],
  // 답의 [글자](주소) 는 화면에서 링크가 되고, 구조화 데이터에는 글자만 들어갑니다
  faq:[
    ['한택스북 VIEW를 이용하려면 기존 세무사를 바꿔야 하나요?','아니요. 한택스북 VIEW는 지금 이용하시는 세무사를 그대로 유지하면서 쓰시는 서비스로 준비하고 있습니다. 장부와 세금 신고는 지금처럼 기존 세무사에게 맡기시면 됩니다.'],
    ['한택스에 기장을 맡기지 않아도 이용할 수 있나요?','네. 한택스에 기장을 맡기지 않은 회사를 위해 따로 준비하는 서비스입니다.'],
    ['홈택스에 등록된 기존 세무사와의 수임관계에 영향이 있나요?','기존 세무사와의 수임관계를 해지하거나 바꾸지 않아도 되도록 준비하고 있습니다. 정확한 연결 방법과 동의 절차는 이용을 신청하실 때 먼저 안내해 드립니다.'],
    ['개인사업자와 법인 모두 이용할 수 있나요?','한택스북은 지금도 개인사업자와 법인이 함께 쓰고 있습니다. VIEW를 이용하실 수 있는 사업자 유형과 업종은 출시할 때 확정해 안내합니다.'],
    ['예상 세금은 실제 납부세액과 같은가요?','다를 수 있습니다. 예상 세금은 지금까지 모인 자료로 계산한 금액입니다. 자료가 더 들어오거나 신고할 때 공제와 감면이 반영되면 실제로 내는 세금은 달라집니다. 미리 준비할 돈을 가늠하는 용도로 봐 주세요.'],
    ['한택스북의 자료는 얼마나 자주 업데이트되나요?','자료마다 다르며, 실시간으로 바뀌는 화면은 아닙니다. 한택스북은 세금계산서와 카드 매입, 현금영수증을 홈택스에서 매일 모읍니다. 카드 매출처럼 홈택스에 한 달에 한 번 올라오는 자료는 그 뒤에 반영됩니다. VIEW의 업데이트 주기는 출시할 때 확정해 안내합니다.'],
    ['한택스북 VIEW와 VIEW Plus는 무엇이 다른가요?','VIEW는 홈택스 자료를 모아 매출과 매입, 예상 세금을 보여 드립니다. VIEW Plus는 여기에 통장과 카드를 연결하고 매달 장부를 만들어 월별 손익과 재무제표, 미수금, 자금현황까지 보여 드립니다.'],
    ['한택스북의 재무제표가 기존 세무사의 재무제표와 다를 수 있나요?','네, 다를 수 있습니다. VIEW Plus의 장부는 경영 상황을 보기 위해 매달 따로 만드는 장부입니다. 비용을 나누는 방법이나 반영하는 시점이 달라 기존 세무사가 신고용으로 만든 재무제표와 금액이 같지 않을 수 있습니다. 세금 신고에는 기존 세무사의 장부를 쓰시면 됩니다.'],
    ['한택스에서 세금 신고와 세무상담도 해주나요?','한택스북 VIEW와 VIEW Plus에는 세금 신고와 전담 세무상담이 들어 있지 않습니다. 신고와 상담까지 필요하시면 [한택스 세무기장](../bookkeeping/)을 살펴봐 주세요.'],
    ['이용료는 얼마인가요?','아직 정해지지 않았습니다. 이용 범위와 함께 출시할 때 확정해 안내합니다. 사전 문의를 남겨 주시면 정해지는 대로 알려 드립니다.'],
    ['이용을 중단하고 싶으면 어떻게 하나요?','해지 방법과 해지한 뒤의 자료 처리 기준은 출시 전에 확정해, 신청하시기 전에 보실 수 있게 하겠습니다.'],
  ],
};

const URL='https://www.hantax47.com/hantaxbook-view/';
const TITLE='한택스북 VIEW | 세무사 변경 없이 매출·손익·예상 세금 확인';
const DESC='기존 세무사를 유지하면서 우리 회사의 매출과 지출, 예상 부가세와 경영상황을 확인하세요. 한택스가 직접 개발한 사업자용 경영관리 서비스 한택스북 VIEW를 소개합니다.';
const DEF='한택스북 VIEW는 한택스가 직접 개발한 사업자용 세금·경영관리 서비스로, 기존 세무사를 유지하면서 매출과 지출, 예상 세금 등을 확인할 수 있도록 제공하는 서비스입니다.';
const plain=s=>s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
const html=s=>s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a class="in" href="$2">$1</a>');
const ld=o=>'<script type="application/ld+json">\n'+JSON.stringify(o,null,1)+'\n</script>';
const cta=(loc,cls='btn btn-primary',label=DATA.cta.label)=>`<a href="${DATA.cta.href}" target="_blank" rel="noopener" class="${cls}" data-loc="${loc}">${label}</a>`;
const demo=(loc,label='실제 화면 체험하기',cls='btn btn-ghost')=>`<a href="${DATA.demo}" target="_blank" rel="noopener" class="${cls}" data-loc="${loc}">${label}</a>`;
const cell=v=>v==='y'?'<td class="y">포함</td>':v==='n'?'<td class="n">미포함</td>':`<td class="o">${v}</td>`;
const AUTO='<span class="tag">VIEW</span>', PLUS='<span class="tag p">VIEW Plus 전용</span>';
const img=(f,alt,extra='')=>`<img src="../assets/htb/${f}.webp" width="600" height="1298" alt="${alt}"${extra}>`;
const lazy=' loading="lazy"';
// 화면 일부만 잘라 보여 주는 창. y 는 원본(높이 1298)에서 자르기 시작하는 위치, h 는 자를 높이
const win=(f,alt,y,h=430)=>`<div class="win">${img(f,alt,` loading="lazy" style="aspect-ratio:600/${h};object-position:0 ${(y/(1298-h)*100).toFixed(1)}%"`)}</div>`;

const feats=[
  ['매출과 지출',AUTO,'올해 매출은 작년보다 얼마나 늘었을까요?','home','한택스북 첫 화면의 월별 매출 그래프: 올해와 작년을 겹쳐 비교 (가상 업체)',392,['월별 매출과 매입','작년 같은 달과 비교','매출이 늘고 줄어드는 흐름']],
  ['예상 세금',AUTO,'다음에 낼 세금은 얼마나 될까요?','tax-paid','한택스북 세금납부 화면: 앞으로 낼 세금의 이름과 납부 기한, 예상 금액 (가상 업체)',638,['신고 전에 보는 예상 부가세','세금별 납부 일정','자료가 더 모이면 금액도 다시 계산']],
  ['월별 손익',PLUS,'매출에서 비용을 빼면 얼마나 남을까요?','pnl','한택스북 재무제표 화면: 손익계산서의 매출과 지출, 이익 (가상 업체)',440,['손익계산서와 재무상태표','비용 항목별 금액','지난 기간과 비교']],
  ['받을 돈과 자금현황',PLUS,'거래처에서 아직 받지 못한 돈은 얼마일까요?','ar','한택스북 외상잔액 화면: 거래처별로 아직 받지 못한 금액과 지난 날짜 (가상 업체)',338,['거래처별 미수금과 오래된 미수금','어제 들어오고 나간 돈을 보는 자금일보','지금 쓸 수 있는 돈과 매달 나가는 고정비']],
];
const shots=[
  ['biz','매출·지출 대시보드',AUTO,'한택스북 대시보드: 월별 매출을 작년과 비교한 그래프 (가상 업체)'],
  ['tax','예상 세금과 계산 근거',AUTO,'한택스북 예상세금: 2기 부가세 예상 금액과 지난 기간 비교 (가상 업체)'],
  ['pnl-detail','월별 손익',PLUS,'한택스북 재무제표 자세히 보기: 계정별 손익계산서 (가상 업체)'],
  ['ar','거래처별 미수금',PLUS,'한택스북 외상잔액: 거래처별 못 받은 금액 (가상 업체)'],
  ['biz-cash','자금현황',PLUS,'한택스북 자금현황: 가용자금으로 고정비를 낼 수 있는 기간 (가상 업체)'],
];

const page=`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>${TITLE}</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="${URL}">
<meta property="og:title" content="세무사는 그대로, 우리 회사는 더 잘 보이게">
<meta property="og:description" content="${DESC}">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL}">
<meta property="og:image" content="https://www.hantax47.com/assets/og/page-hantaxbook-view.png">
<meta property="og:site_name" content="한택스">
<link rel="icon" href="../assets/favicon.png?v=4">
${ld({'@context':'https://schema.org','@type':'Service',name:DATA.a.name,serviceType:'사업자용 세금·경영관리 서비스',description:DEF+' 현재 출시를 준비하고 있습니다.',url:URL,areaServed:{'@type':'Country',name:'대한민국'},audience:{'@type':'BusinessAudience',audienceType:'개인사업자와 법인'},provider:{'@type':'AccountingService',name:'한택스',legalName:'나이스원세무법인 스마트지점',url:'https://www.hantax47.com/',telephone:'0507-1361-6622',address:{'@type':'PostalAddress',streetAddress:'63로 32, 1211호 라이프콤비빌딩',addressLocality:'영등포구',addressRegion:'서울특별시',addressCountry:'KR'}}})}
${ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'홈',item:'https://www.hantax47.com/'},{'@type':'ListItem',position:2,name:DATA.a.name,item:URL}]})}
${ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:DATA.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:plain(a)}}))})}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="../style.css?v=34">
<style>
.cs{max-width:900px;margin:0 auto}
.cs h2{font-family:var(--sans);font-size:24px;font-weight:800;letter-spacing:-.01em;margin:76px 0 10px;line-height:1.45;scroll-margin-top:96px}
.cs>h2:first-child{margin-top:0}
.cs .sub{color:var(--mute);font-size:15.5px;margin:0 0 22px;line-height:1.75}
.cs a.in{color:var(--blue);font-weight:700}
.nw{white-space:nowrap}
.page-head .lead{margin-bottom:24px}
.page-head .btns{margin-top:0}
.hint{margin:12px 0 0;font-size:14px;line-height:1.7;color:var(--mute)}
.facts{display:flex;flex-wrap:wrap;gap:10px 26px;margin:24px 0 0;padding:0;list-style:none;font-size:15px;font-weight:700;color:var(--ink)}
.facts li{display:flex;align-items:center;gap:7px}
.facts svg{color:var(--blue);flex:none}
.say{margin:0;padding:16px 20px;border-left:4px solid var(--blue);background:var(--soft);font-size:15px;line-height:1.75;color:var(--char)}
.say b{color:var(--ink)}
.oh{display:grid;grid-template-columns:1fr 390px;gap:48px;align-items:center}
.oh h1{font-size:42px;line-height:1.36}
.phones{margin:0}
.pair{position:relative;height:540px}
.fr{border:7px solid #1B365D;border-radius:30px;overflow:hidden;background:#F4F6F9;box-shadow:0 26px 50px -18px rgba(11,30,63,.35)}
.fr img{display:block;width:100%;height:auto}
.pair .fr{position:absolute}
.fr.bk{width:226px;height:430px;right:0;top:0}
.fr.ft{width:252px;height:490px;left:0;bottom:0}
.phones figcaption{margin-top:14px;text-align:center;font-size:13.5px;color:var(--mute)}
.phones figcaption b{display:block;font-size:14.5px;color:var(--ink);margin-bottom:2px}
.tag{display:inline-block;padding:3px 10px;border-radius:999px;background:var(--blue-soft);color:var(--blue);font-size:12.5px;font-weight:800;line-height:1.5;white-space:nowrap}
.tag.p{background:#1B365D;color:#fff}
.ask{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 22px;padding:0;list-style:none}
.ask li{display:flex;flex-direction:column;align-items:flex-start;gap:10px;border:1px solid var(--line);border-radius:14px;background:#fff;padding:20px 22px;font-size:17px;font-weight:700;line-height:1.55;color:var(--ink)}
.cs .txt{margin:0;font-size:16px;line-height:1.85;color:var(--char)}
.feat{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.feat article{border:1px solid var(--line);border-radius:16px;background:#fff;overflow:hidden}
.win{background:#F4F6F9;border-bottom:1px solid var(--line);padding:0 14px}
.win img{display:block;width:100%;height:auto;object-fit:cover}
.feat .bd{padding:20px 24px 24px}
.feat .hd{display:flex;align-items:center;justify-content:space-between;gap:10px}
.feat h3{font-family:var(--sans);font-size:19px;font-weight:800;color:var(--ink);margin:0}
.feat .q{margin:8px 0 10px;font-size:15.5px;font-weight:700;line-height:1.6;color:var(--blue)}
.feat ul{margin:0;padding:0 0 0 18px}
.feat li{list-style:disc;font-size:15px;line-height:1.75;color:var(--char)}
.note{margin:16px 0 0;font-size:14px;line-height:1.75;color:var(--mute)}
.try{margin-top:76px;padding:64px 0;background:var(--blue-soft)}
.try h2{font-family:var(--sans);font-size:24px;font-weight:800;line-height:1.45;margin:0 0 10px;text-align:center}
.try .sub{max-width:640px;margin:0 auto 32px;text-align:center;font-size:15.5px;line-height:1.75;color:var(--char)}
.row{display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin:0;padding:0;list-style:none}
.row li{text-align:center}
.row .fr{border-width:5px;border-radius:22px;aspect-ratio:600/980;box-shadow:0 16px 30px -16px rgba(11,30,63,.35);margin-bottom:14px}
.row b{display:block;font-size:15px;line-height:1.5;color:var(--ink);margin-bottom:6px}
.try .tag:not(.p){background:#fff}
.try .go{margin:34px 0 0;text-align:center}
.cmp{width:100%;border-collapse:collapse;border-top:2px solid var(--ink)}
.cmp th,.cmp td{padding:13px 16px;border-bottom:1px solid var(--line);font-size:15px;line-height:1.6;text-align:center}
.cmp tr>:first-child{text-align:left;font-weight:600;color:var(--ink)}
.cmp thead th{font-weight:800;color:var(--ink);width:27%}
.cmp thead th:first-child{width:auto}
.cmp tr>:last-child{background:var(--blue-soft)}
.cmp small{display:block;font-size:13px;font-weight:400;color:var(--mute)}
.cmp .y{color:var(--blue);font-weight:800}
.cmp .n{color:var(--mute);font-size:14px}
.cmp .o{font-weight:700;color:var(--ink);font-size:14px}
.cmp .who td{font-size:14px;color:var(--char);line-height:1.6}
.ask-price{display:flex;align-items:center;justify-content:space-between;gap:16px 24px;flex-wrap:wrap;margin-top:18px}
.ask-price p{margin:0;font-size:15.5px;font-weight:700;color:var(--ink)}
.steps{list-style:none;margin:0;padding:0;counter-reset:st}
.steps li{position:relative;padding:0 0 22px 52px;counter-increment:st}
.steps li::before{content:counter(st);position:absolute;left:0;top:0;width:34px;height:34px;border-radius:50%;background:var(--blue-soft);color:var(--blue);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:15px}
.steps li::after{content:"";position:absolute;left:16.5px;top:38px;bottom:4px;width:1px;background:var(--line)}
.steps li:last-child{padding-bottom:0}
.steps li:last-child::after{display:none}
.steps b{display:block;font-size:16px;color:var(--ink);margin-bottom:4px;padding-top:5px}
.steps p{margin:0;font-size:15px;color:var(--char);line-height:1.75}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.pane{border:1px solid var(--line);border-radius:14px;background:#fff;padding:22px 24px}
.pane h3{font-family:var(--sans);font-size:17px;font-weight:800;color:var(--ink);margin:0 0 8px}
.pane p{margin:0;font-size:15px;color:var(--char);line-height:1.75}
a.pane{display:block;transition:border-color .15s}
a.pane:hover{border-color:var(--blue)}
a.pane span{display:block;margin-top:10px;font-size:14.5px;font-weight:700;color:var(--blue)}
.cs .faq{margin-top:76px}
.cs .faq h2{margin:16px 0 4px}
.sec.z{padding-top:0}
@media(max-width:940px){.oh{grid-template-columns:1fr;gap:40px}.oh h1{font-size:31px}.phones{max-width:330px;width:100%;margin:0 auto}.pair{height:440px}.fr.bk{width:182px;height:350px}.fr.ft{width:206px;height:400px}
.row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -24px;padding:0 24px 14px}.row li{flex:0 0 210px;scroll-snap-align:center}}
@media(max-width:720px){.two,.feat,.ask{grid-template-columns:1fr}.cs h2,.try h2{font-size:21px}.cs h2{margin-top:56px}.cs .faq{margin-top:56px}.try{margin-top:56px;padding:48px 0}.ask li{font-size:16px;padding:16px 18px}.cmp th,.cmp td{padding:12px 8px;font-size:14px}.cmp thead th{width:28%}.ask-price .btn{width:100%;justify-content:center}}
</style>
<script src="../assets/ga.js?v=2" async></script>
</head>
<body>

<header class="nav">
  <div class="wrap">
    <a href="../" class="logo" aria-label="한택스 홈"><img src="../assets/logo.png?v=2" alt="HanTax Story" width="150" height="46"></a>
    <button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nav-links"><span></span><span></span><span></span></button>
    <nav class="nav-links" id="nav-links">
      <a href="../">홈</a>
      <a href="../tools/">세금계산기</a>
      <a href="../company-setup/">법인설립</a>
      <a href="../column/">세무칼럼</a>
      <a href="../faq/">FAQ</a>
      <a href="http://pf.kakao.com/_xmsaxmV/chat" target="_blank" rel="noopener" class="btn btn-primary" data-loc="view-menu">카카오톡 문의</a>
    </nav>
  </div>
</header>

<main>
<section class="page-head">
  <div class="wrap oh">
    <div>
      <span class="eyebrow">${DATA.a.name} · 사업자를 위한 세금과 경영관리</span>
      <h1>세무사는 그대로,<br><span class="nw">우리 회사는</span> <span class="nw">더 잘 보이게.</span></h1>
      <p class="lead">지금 이용하는 세무사무소를 유지하면서도 우리 회사의 매출과 지출, 예상 세금을 직접 확인하실 수 있습니다. 세금 신고는 지금처럼 맡기시고, 궁금한 숫자는 한택스북에서 보세요.</p>
      <div class="btns">
        ${demo('view-top-demo','실제 화면 체험하기','btn btn-primary')}
        ${cta('view-top-ask','btn btn-ghost')}
      </div>
      <p class="hint">회원가입 없이 가상 회사의 관리 화면을 체험하실 수 있습니다. ${DATA.a.name}는 출시를 준비하고 있습니다.</p>
      <ul class="facts">
${['기존 세무사 유지 가능','한택스 직접 개발','PC와 모바일에서 확인'].map(t=>`        <li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t}</li>`).join('\n')}
      </ul>
    </div>
    <figure class="phones"><div class="pair"><div class="fr bk">${img('biz','한택스북 대시보드 화면: 올해와 작년의 월별 매출을 겹쳐 그린 그래프 (가상 업체)')}</div><div class="fr ft">${img('tax-paid','한택스북 세금납부 화면: 3달 안에 납부할 세금과 세금별 예상 금액 (가상 업체)')}</div></div><figcaption><b>한택스북 실제 화면</b>가상 업체의 예시 자료입니다</figcaption></figure>
  </div>
</section>

<section class="sec" style="padding-top:56px;padding-bottom:0">
  <div class="wrap">
  <div class="cs">
    <p class="say">${DEF.replace(DATA.a.name,`<b>${DATA.a.name}</b>`)} 한택스에 기장을 맡기지 않은 회사를 위해 준비하고 있습니다.</p>

    <h2>기장은 맡기고 있지만, <span class="nw">궁금한 건 여전히 많습니다.</span></h2>
    <p class="sub">사장님들이 평소에 자주 떠올리시는 질문입니다.</p>
    <ul class="ask">
      <li>지난달보다 매출이 얼마나 늘었을까?${AUTO}</li>
      <li>이번 부가세는 얼마나 준비해야 할까?${AUTO}</li>
      <li>올해 들어 우리 회사에 얼마가 남았을까?${PLUS}</li>
      <li>매출은 늘었는데 왜 통장에 돈이 없을까?${PLUS}</li>
    </ul>
    <p class="txt">사업을 하다 보면 신고일보다 훨씬 자주 회사의 숫자가 필요합니다. 한택스북은 그때마다 바로 열어 보실 수 있게 만들었습니다. 통장과 장부까지 봐야 답할 수 있는 질문에는 <b>VIEW Plus 전용</b>이라고 적었습니다.</p>

    <h2 id="features">우리 회사의 숫자를 직접 확인하세요.</h2>
    <p class="sub">한택스북에서 실제로 쓰고 있는 화면입니다. 금액은 모두 가상 업체의 예시입니다.</p>
    <div class="feat">
${feats.map(([t,tag,q,f,alt,y,li])=>`      <article>${win(f,alt,y)}<div class="bd"><div class="hd"><h3>${t}</h3>${tag}</div><p class="q">${q}</p><ul>${li.map(x=>`<li>${x}</li>`).join('')}</ul></div></article>`).join('\n')}
    </div>
    <p class="note">예상 세금은 지금까지 모인 자료로 계산한 금액이라 실제로 내는 세금과 다를 수 있습니다. 한택스북 화면에는 법인세와 종합소득세 예상 금액도 있지만, VIEW에서 어디까지 보여 드릴지는 출시할 때 안내합니다.</p>
  </div>
  </div>
</section>

<section class="try" id="try">
  <div class="wrap">
    <h2>설명보다 직접 확인해 보세요.</h2>
    <p class="sub">가상 회사의 한택스북을 그대로 눌러 보실 수 있습니다. 체험 화면은 매달 결산까지 이용하는 회사를 예로 들어 VIEW에서 제공하는 것보다 더 많은 기능이 보입니다.</p>
    <ul class="row" tabindex="0" aria-label="한택스북 화면 다섯 가지">
${shots.map(([f,t,tag,alt])=>`      <li><div class="fr">${img(f,alt,lazy)}</div><b>${t}</b>${tag}</li>`).join('\n')}
    </ul>
    <p class="go">${demo('view-try-demo','한택스북 실제 화면 체험하기','btn btn-primary')}</p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
  <div class="cs">
    <h2 id="plans">어디까지 확인하고 싶으신가요?</h2>
    <p class="sub">출시를 준비하며 정리한 제공 범위입니다. 출시할 때 조금 달라질 수 있습니다.</p>
    <table class="cmp">
      <thead><tr><th>서비스</th><th>${DATA.a.name}</th><th>${DATA.b.name}</th></tr></thead>
      <tbody>
        <tr class="who"><th>추천 대상</th><td>${DATA.a.who}</td><td>${DATA.b.who}</td></tr>
${DATA.rows.map(([t,s,a,b])=>`        <tr><th>${t}${s?` <small>${s}</small>`:''}</th>${cell(a)}${cell(b)}</tr>`).join('\n')}
      </tbody>
    </table>
    <div class="ask-price"><p>${DATA.price}</p>${cta('view-price-ask','btn btn-primary','이용료 문의하기')}</div>
    <p class="note">VIEW Plus의 장부는 경영 상황을 보기 위한 장부입니다. 기존 세무사가 세금 신고를 위해 만드는 장부와 금액이 다를 수 있습니다.</p>

    <h2 id="start">한택스북 VIEW는 이렇게 시작합니다.</h2>
    <p class="sub">출시하면 아래 순서로 진행할 예정입니다. 지금은 사전 문의를 받고 있습니다.</p>
    <ol class="steps">
      <li><b>이용 신청</b><p>업종과 사업자 유형, 궁금한 숫자를 카카오톡으로 알려 주세요.</p></li>
      <li><b>이용 범위 확인</b><p>VIEW와 VIEW Plus 가운데 어느 쪽이 맞는지, 어떤 자료가 필요한지 안내해 드립니다.</p></li>
      <li><b>자료 연결</b><p>모으는 자료와 이용 목적을 확인하고 동의해 주시면 자료를 연결합니다. VIEW Plus는 통장과 카드도 연결합니다.</p></li>
      <li><b>한택스북 확인</b><p>자료가 모이면 PC나 휴대폰에서 로그인해 우리 회사 화면을 보시면 됩니다.</p></li>
    </ol>

    <h2 id="safety">우리 회사의 자료, 어떻게 관리되나요?</h2>
    <p class="sub">지금 운영하는 한택스북의 관리 방식과, VIEW를 위해 출시 전에 정할 내용을 나눠 적었습니다.</p>
    <div class="two">
      <div class="pane"><h3>우리 회사 계정으로만 봅니다</h3><p>로그인해야 볼 수 있고, 회사 계정으로는 그 회사의 자료만 보입니다.</p></div>
      <div class="pane"><h3>비밀번호는 암호로 바꿔 보관합니다</h3><p>한택스북 로그인 비밀번호는 알아볼 수 없게 바꿔 저장해서 한택스 직원도 볼 수 없습니다. 주고받는 내용도 암호화합니다.</p></div>
      <div class="pane"><h3>동의하신 자료만 모읍니다</h3><p>VIEW와 VIEW Plus는 모으는 자료가 다릅니다. 어떤 자료를 왜 모으는지 신청하실 때 먼저 보여 드리고 동의를 받겠습니다.</p></div>
      <div class="pane"><h3>보관과 해지 기준은 미리 알려 드립니다</h3><p>보관 기간과 해지한 뒤의 자료 처리 기준은 출시 전에 확정해, 신청하시기 전에 보실 수 있게 하겠습니다.</p></div>
    </div>
    <p class="note">지금 운영하는 한택스북의 기준은 <a class="in" href="https://book.hantax47.com/privacy" target="_blank" rel="noopener">한택스북 개인정보처리방침</a>에서 보실 수 있습니다. VIEW에 맞춘 내용은 출시 전에 더하겠습니다.</p>

    <section class="faq">
      <h2 id="faq">자주 묻는 질문</h2>
${DATA.faq.map(([q,a])=>`      <details><summary>${q}</summary><p>${html(a)}</p></details>`).join('\n')}
    </section>

    <h2>세금 신고와 관리까지 필요하신가요?</h2>
    <p class="sub">한택스북 VIEW에는 세금 신고가 들어 있지 않습니다. 신고까지 맡기고 싶으시면 아래 서비스를 살펴봐 주세요.</p>
    <div class="two">
      <a class="pane" href="../bookkeeping/" data-loc="view-bookkeeping"><h3>한택스 세무기장</h3><p>매달 장부와 세금 신고, 세무 상담을 맡기는 서비스입니다. 한택스북도 함께 쓰실 수 있습니다.</p><span>세무기장 보기</span></a>
      <a class="pane" href="../hantaxbook-one/" data-loc="view-one"><h3>한택스북 ONE</h3><p>매달 기장은 맡기지 않고, 1년 치 장부와 법인세 신고를 한 번에 맡기는 법인용 서비스입니다.</p><span>한택스북 ONE 보기</span></a>
    </div>
  </div>
  </div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>우리 회사의 숫자가 궁금하다면,<br><em>한택스북 VIEW로 시작하세요.</em></h2>
    <p>사전 문의를 남겨 주시면 출시 일정과 이용료가 정해지는 대로 안내해 드립니다.</p>
    <div class="btns">
      ${cta('view-bottom-ask')}
      ${demo('view-bottom-demo')}
    </div>
  </div>
</section>
</main>

@@FOOT@@`;

// 바닥글과 메뉴 스크립트는 세무기장 페이지의 것을 그대로 씁니다
const bk=fs.readFileSync(path.join(__dirname,'../bookkeeping/index.html'),'utf8').replace(/\r\n/g,'\n');
const out=page.replace('@@FOOT@@',()=>bk.slice(bk.indexOf('<footer class="foot">')));
fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('만들었습니다',out.length);
