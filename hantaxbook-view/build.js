// 한택스북 VIEW 소개 페이지 만들기. 아래 DATA 만 고치고 `node hantaxbook-view/build.js` 를 실행하면 index.html 과 apply.html(출시 알림 신청)이 다시 만들어집니다.
// 본문, 비교표, 이용료, 문의 버튼, FAQ(화면과 구조화 데이터)가 모두 여기서 나옵니다.
const fs=require('fs'),path=require('path');

const DATA={
  a:{name:'한택스북 VIEW', who:'매출·매입과 예상 세금을 편하게 확인하고 싶은 회사'},
  b:{name:'한택스북 VIEW Plus', who:'매달 이익과 받을 돈, 자금까지 확인하고 싶은 회사'},
  price:'이용료가 정해지면 신청하신 분께 가장 먼저 알려 드립니다.',
  cta:{label:'출시 알림 신청하기', href:'apply.html'},
  demo:'https://book.hantax47.com/demo',
  // [항목, 쉬운 설명, VIEW, VIEW Plus]  y=포함  n=미포함  그 밖의 글자는 그대로 보입니다
  rows:[
    ['홈택스 자료 수집','세금계산서, 카드 매입, 현금영수증','y','y'],
    ['매출·매입 현황','달마다 얼마를 팔고 샀는지','y','y'],
    ['전년 동기 비교','작년 같은 달과 나란히','y','y'],
    ['예상 부가세','신고 전에 미리 보는 금액','y','y'],
    ['예상 법인세·종합소득세','','출시 때 확정','출시 때 확정'],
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
    ['한택스북 VIEW를 이용하려면 기존 세무사를 바꿔야 하나요?','아니요. 장부와 세금 신고는 지금처럼 기존 세무사에게 맡기시고, 한택스북 VIEW로는 우리 회사의 숫자를 확인하시면 됩니다. 한택스에 기장을 맡기지 않은 회사를 위한 서비스입니다.'],
    ['기존 세무사에게 따로 연락하거나 동의를 받아야 하나요?','아니요. 사장님이 우리 회사의 자료를 직접 확인하시는 것이라 기존 세무사의 동의를 받거나 따로 연락하실 필요가 없습니다. 자료를 모으는 데 필요한 동의는 사장님께 받습니다.'],
    ['한택스북을 이용하면 기존 세무사에게 알려지나요? 홈택스 수임관계도 바뀌나요?','한택스가 기존 세무사에게 이용 사실을 알리지 않습니다. 회사 본인의 홈택스 아이디로 자료를 모으는 방식이라, 홈택스에 세무대리인을 새로 등록하거나 기존 세무사와의 수임관계를 바꾸지 않습니다.'],
    ['매달 제가 직접 입력하거나 내야 하는 자료가 있나요?','VIEW는 홈택스에 올라온 자료를 모으므로 매달 입력하실 것이 없습니다. 다만 종이 계산서나 홈택스에 등록하지 않은 카드처럼 홈택스에 없는 거래는 화면에 나오지 않습니다. VIEW Plus는 매달 장부를 만들기 때문에 내용을 알기 어려운 거래와 급여, 재고, 대출 자료를 사장님께 여쭤볼 수 있습니다.'],
    ['사업용 통장을 연결하지 않아도 이용할 수 있나요?','네. VIEW는 통장을 연결하지 않고 홈택스 자료로 매출과 매입, 예상 부가세를 보여 드립니다. 미수금과 자금현황, 월별 손익까지 보는 VIEW Plus는 통장과 카드를 연결해야 합니다.'],
    ['여러 사업장을 한 계정에서 관리할 수 있나요?','네. 한택스북에는 대표자가 같은 여러 사업장이나 본점과 지점을 서로 연결해 두고, 한 계정에서 바꿔 가며 보는 기능이 있습니다.'],
    ['대표자 외에 경리 직원도 함께 이용할 수 있나요?','네. 회사 계정으로 함께 보실 수 있습니다. 다만 지금은 회사마다 계정이 하나여서 직원마다 볼 수 있는 화면을 나누지는 못합니다. 회사의 매출과 손익을 함께 보아도 괜찮은 분과 이용하시는 것이 좋습니다.'],
    ['개인사업자와 법인 모두 이용할 수 있나요?','한택스북은 지금 개인사업자와 법인이 함께 쓰고 있습니다. VIEW의 이용 대상은 출시 안내를 드릴 때 함께 알려 드립니다.'],
    ['예상 세금은 실제 납부세액과 같은가요?','다를 수 있습니다. 예상 세금은 지금까지 모인 자료로 계산한 금액입니다. 자료가 더 들어오거나 신고할 때 공제와 감면이 반영되면 실제로 내는 세금은 달라집니다. 미리 준비할 돈을 가늠하는 용도로 봐 주세요.'],
    ['한택스북의 자료는 얼마나 자주 업데이트되나요?','한택스북은 세금계산서와 카드 매입, 현금영수증을 홈택스에서 매일 모읍니다. 카드 매출처럼 홈택스에 한 달에 한 번 올라오는 자료는 그 뒤에 반영되므로, 실시간으로 바뀌는 화면은 아닙니다.'],
    ['한택스북 VIEW와 VIEW Plus는 무엇이 다른가요?','VIEW는 홈택스 자료를 모아 매출과 매입, 예상 세금을 보여 드립니다. VIEW Plus는 여기에 통장과 카드를 연결하고 매달 장부를 만들어 월별 손익과 재무제표, 미수금, 자금현황까지 보여 드립니다.'],
    ['한택스북의 재무제표가 기존 세무사의 재무제표와 다를 수 있나요?','네, 다를 수 있습니다. VIEW Plus의 장부는 경영 상황을 보기 위해 매달 따로 만드는 장부입니다. 비용을 나누는 방법이나 반영하는 시점이 달라 기존 세무사가 신고용으로 만든 재무제표와 금액이 같지 않을 수 있습니다. 세금 신고에는 기존 세무사의 장부를 쓰시면 됩니다.'],
    ['한택스에서 세금 신고와 세무상담도 해주나요?','한택스북 VIEW와 VIEW Plus에는 세금 신고와 전담 세무상담이 들어 있지 않습니다. 신고와 상담까지 필요하시면 [한택스 세무기장](../bookkeeping/)을 살펴봐 주세요.'],
    ['이용료와 해지 방법은 언제 알 수 있나요?','출시할 때 함께 안내합니다. [출시 알림](apply.html?from=faq)을 신청해 주시면 정해지는 대로 가장 먼저 알려 드리고, 이용을 신청하시기 전에 모두 확인하실 수 있습니다.'],
  ],
};

const URL='https://www.hantax47.com/hantaxbook-view/';
const TITLE='한택스북 VIEW | 세무사 변경 없이 매출·손익·예상 세금 확인';
const DESC='기존 세무사를 유지하면서 우리 회사의 매출과 지출, 예상 부가세와 경영상황을 확인하세요. 한택스가 직접 개발한 사업자용 경영관리 서비스 한택스북 VIEW를 소개합니다.';
const DEF='한택스북 VIEW는 한택스가 직접 개발한 사업자용 세금·경영관리 서비스로, 기존 세무사를 유지하면서 매출과 지출, 예상 세금 등을 확인할 수 있도록 제공하는 서비스입니다.';
const plain=s=>s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
const html=s=>s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a class="in" href="$2">$1</a>');
const ld=o=>'<script type="application/ld+json">\n'+JSON.stringify(o,null,1)+'\n</script>';
const cta=(loc,cls='btn btn-primary',label=DATA.cta.label)=>`<a href="${DATA.cta.href}?from=${loc}" class="${cls}" data-loc="${loc}">${label}</a>`;
const demo=(loc,label='무료로 체험하기',cls='btn btn-ghost')=>`<a href="${DATA.demo}" target="_blank" rel="noopener" class="${cls}" data-loc="${loc}">${label}</a>`;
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
.say p{margin:0}
.say p+p{margin-top:8px}
.made{margin-top:76px;padding:34px 36px 32px;border-radius:18px;background:#1B365D;color:#fff}
.cs .made h2{margin:0 0 16px;color:#fff}
.made p{margin:0 0 12px;font-size:16px;line-height:1.85;color:#DCE6F2}
.made dl{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:26px 0 0;padding-top:24px;border-top:1px solid rgba(255,255,255,.22)}
.made dl div{display:flex;flex-direction:column-reverse;justify-content:flex-end}
.made dt{font-size:14.5px;color:#DCE6F2}
.made dd{margin:0 0 2px;font-size:24px;font-weight:800;line-height:1.4}
.made small{display:block;margin-top:18px;font-size:13px;line-height:1.7;color:#B9C9DC}
.why{display:grid;grid-template-columns:1.1fr 1fr;gap:20px;align-items:start}
.sum{width:100%;border-collapse:collapse;border-top:2px solid var(--ink)}
.sum th,.sum td{padding:11px 14px;border-bottom:1px solid var(--line);font-size:15px;line-height:1.6;color:var(--char);font-weight:400;text-align:left}
.sum td{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.sum .mid th,.sum .mid td{background:var(--blue-soft);color:var(--blue);font-weight:800}
.sum .end th,.sum .end td{background:#1B365D;color:#fff;font-weight:800}
.why .pane+.pane{margin-top:14px}
.pane ul{margin:0;padding:0 0 0 18px}
.pane li{list-style:disc;font-size:15px;line-height:1.75;color:var(--char)}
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
@media(max-width:720px){.made{margin-top:56px;padding:26px 22px}.made dl{gap:10px}.made dd{font-size:18px}.made dt{font-size:13px}.two,.feat,.ask,.why{grid-template-columns:1fr}.cs h2,.try h2{font-size:21px}.cs h2{margin-top:56px}.cs .faq{margin-top:56px}.try{margin-top:56px;padding:48px 0}.ask li{font-size:16px;padding:16px 18px}.cmp th,.cmp td{padding:12px 8px;font-size:14px}.cmp thead th{width:28%}.ask-price .btn{width:100%;justify-content:center}}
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
        ${cta('view-top')}
        ${demo('view-top-demo')}
      </div>
      <p class="hint">회원가입 없이 가상 회사의 관리 화면을 체험하실 수 있습니다.</p>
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
    <div class="say"><p>${DEF.replace(DATA.a.name,`<b>${DATA.a.name}</b>`)}</p>
    <p>한택스가 기장 고객을 위해 직접 개발한 한택스북을 이제 더 많은 사업자분들이 이용하실 수 있도록 준비하고 있습니다. 지금 출시 알림 신청을 받고 있으며, 출시 일정과 이용료가 확정되면 가장 먼저 안내드립니다.</p></div>

    <h2>기장은 맡기고 있지만, <span class="nw">궁금한 건 여전히 많습니다.</span></h2>
    <p class="sub">사장님들이 평소에 자주 떠올리시는 질문입니다.</p>
    <ul class="ask">
      <li>지난달보다 매출이 얼마나 늘었을까?${AUTO}</li>
      <li>이번 부가세는 얼마나 준비해야 할까?${AUTO}</li>
      <li>올해 들어 우리 회사에 얼마가 남았을까?${PLUS}</li>
      <li>매출은 늘었는데 왜 통장에 돈이 없을까?${PLUS}</li>
    </ul>
    <p class="txt">사업을 하다 보면 신고일보다 훨씬 자주 회사의 숫자가 필요합니다. 한택스북은 그때마다 바로 열어 보실 수 있게 만들었습니다. 통장과 장부까지 봐야 답할 수 있는 질문에는 <b>VIEW Plus 전용</b>이라고 적었습니다.</p>

    <section class="made">
      <h2>세무사가 직접 만든 경영관리 서비스</h2>
      <p>매출은 늘었는데 통장에 돈이 남지 않는 이유, 다음 달에 준비해야 할 세금, 거래처에서 아직 받지 못한 돈. 한택스는 사장님들과 상담하면서 되풀이해 듣는 질문에 주목했습니다.</p>
      <p>궁금할 때마다 직접 확인하실 수 있도록, 세무 업무를 맡고 있는 사람들이 프로그램을 설계하고 개발했습니다. 그렇게 만든 서비스가 한택스북입니다.</p>
      <dl>
        <div><dt>함께하는 회사</dt><dd>500여 곳</dd></div>
        <div><dt>쌓아 온 상담 기록</dt><dd>10년 이상</dd></div>
        <div><dt>세무·경영관리 시스템</dt><dd>직접 개발</dd></div>
      </dl>
      <small>500여 곳은 한택스에 세무를 맡기신 전체 고객 수입니다.</small>
    </section>

    <h2 id="features">우리 회사의 숫자를 직접 확인하세요.</h2>
    <p class="sub">한택스북에서 실제로 쓰고 있는 화면입니다. 금액은 모두 가상 업체의 예시입니다.</p>
    <div class="feat">
${feats.map(([t,tag,q,f,alt,y,li])=>`      <article>${win(f,alt,y)}<div class="bd"><div class="hd"><h3>${t}</h3>${tag}</div><p class="q">${q}</p><ul>${li.map(x=>`<li>${x}</li>`).join('')}</ul></div></article>`).join('\n')}
    </div>
    <p class="note">예상 세금은 지금까지 모인 자료로 계산한 금액이라 실제로 내는 세금과 다를 수 있습니다.</p>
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
    <p class="go">${demo('view-try-demo','무료로 체험하기','btn btn-primary')}</p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
  <div class="cs">
    <h2 id="profit">매출에서 매입을 빼면 우리 회사의 이익일까요?</h2>
    <p class="sub">한 달 동안 이런 거래가 있었던 회사를 예로 들어 보겠습니다.</p>
    <div class="why">
      <table class="sum">
        <tbody>
          <tr><th>매출</th><td>5,000만원</td></tr>
          <tr><th>세금계산서와 카드로 확인되는 비용</th><td>− 3,000만원</td></tr>
          <tr class="mid"><th>매출에서 매입을 뺀 금액</th><td>2,000만원</td></tr>
          <tr><th>직원 급여</th><td>− 800만원</td></tr>
          <tr><th>대출이자</th><td>− 100만원</td></tr>
          <tr><th>감가상각비</th><td>− 200만원</td></tr>
          <tr><th>그 밖의 비용</th><td>− 100만원</td></tr>
          <tr class="end"><th>월결산을 마친 이익</th><td>800만원</td></tr>
        </tbody>
      </table>
      <div>
        <div class="pane"><h3>${DATA.a.name}</h3><ul><li>매출과 매입의 흐름을 봅니다</li><li>홈택스에서 모은 자료가 중심입니다</li><li>지금 상황을 간편하게 파악합니다</li></ul></div>
        <div class="pane"><h3>${DATA.b.name}</h3><ul><li>월결산을 거쳐 실제 손익을 봅니다</li><li>급여와 이자, 통장 거래까지 반영합니다</li><li>채용이나 투자처럼 구체적인 결정에 씁니다</li></ul></div>
      </div>
    </div>
    <p class="note">이해를 돕기 위한 가상 사례입니다. 부가세를 빼고, 각 비용이 겹치지 않는다고 가정했습니다. 감가상각비는 차량이나 장비를 산 돈을 쓰는 기간에 나눠 비용으로 잡는 금액입니다.</p>

    <h2 id="plans">어디까지 확인하고 싶으신가요?</h2>
    <p class="sub">지금 준비하고 있는 제공 범위입니다.</p>
    <table class="cmp">
      <thead><tr><th>서비스</th><th>${DATA.a.name}</th><th>${DATA.b.name}</th></tr></thead>
      <tbody>
        <tr class="who"><th>추천 대상</th><td>${DATA.a.who}</td><td>${DATA.b.who}</td></tr>
${DATA.rows.map(([t,s,a,b])=>`        <tr><th>${t}${s?` <small>${s}</small>`:''}</th>${cell(a)}${cell(b)}</tr>`).join('\n')}
      </tbody>
    </table>
    <div class="ask-price"><p>${DATA.price}</p>${cta('view-price','btn btn-primary','이용료 확정 시 안내받기')}</div>
    <p class="note">VIEW Plus의 장부는 경영 상황을 보기 위한 장부입니다. 기존 세무사가 세금 신고를 위해 만드는 장부와 금액이 다를 수 있습니다.</p>

    <h2 id="start">한택스북 VIEW는 이렇게 시작합니다.</h2>
    <p class="sub">출시한 뒤에 이용하시는 순서입니다.</p>
    <ol class="steps">
      <li><b>이용 신청</b><p>출시 안내를 받으신 뒤 업종과 사업자 유형, 궁금한 숫자를 알려 주세요.</p></li>
      <li><b>이용 범위 확인</b><p>VIEW와 VIEW Plus 가운데 어느 쪽이 맞는지, 어떤 자료가 필요한지 안내해 드립니다.</p></li>
      <li><b>자료 연결</b><p>모으는 자료와 이용 목적을 확인하고 동의해 주시면 자료를 연결합니다. VIEW Plus는 통장과 카드도 연결합니다.</p></li>
      <li><b>한택스북 확인</b><p>자료가 모이면 PC나 휴대폰에서 로그인해 우리 회사 화면을 보시면 됩니다.</p></li>
    </ol>

    <h2 id="safety">우리 회사의 자료, 어떻게 관리되나요?</h2>
    <p class="sub">회사의 세무·금융 자료를 다루는 서비스입니다. 현재 한택스북에 적용하고 있는 보호 기준을 바탕으로 운영합니다.</p>
    <div class="two">
      <div class="pane"><h3>회사별 접근 권한 관리</h3><p>회사마다 접근 권한을 구분합니다. 로그인한 회사의 자료만 열람할 수 있으며, 다른 회사의 계정으로는 조회할 수 없습니다.</p></div>
      <div class="pane"><h3>로그인 정보 및 데이터 보호</h3><p>모든 통신 구간을 HTTPS로 암호화합니다. 로그인 비밀번호는 암호화하여 저장하므로 한택스 직원도 원문을 확인할 수 없습니다.</p></div>
      <div class="pane"><h3>이용자 동의 기반 자료 수집</h3><p>수집하는 자료의 종류와 이용 목적을 먼저 안내하고, 동의하신 범위에서만 수집합니다. VIEW와 VIEW Plus는 수집 범위가 다릅니다.</p></div>
      <div class="pane"><h3>개인정보 보관 및 파기 정책</h3><p>보유 기간이 지난 자료는 다시 볼 수 없게 삭제합니다. 삭제를 요청하시면 본인 확인 후 10일 안에 처리하며, 법령이 보존을 정한 자료는 그 기간 동안 보관합니다.</p></div>
    </div>
    <p class="note">자세한 기준은 <a class="in" href="https://book.hantax47.com/privacy" target="_blank" rel="noopener">한택스북 개인정보처리방침</a>에서 확인하실 수 있습니다.</p>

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
    <p>휴대폰 번호만 남겨 주시면 출시 일정과 이용료가 정해지는 대로 안내해 드립니다.</p>
    <div class="btns">
      ${cta('view-bottom')}
      ${demo('view-bottom-demo')}
    </div>
    <p class="cta-sub" style="margin:20px 0 0"><a href="../consult/?service=view">원하는 시간에 전화 상담 신청하기 →</a></p>
  </div>
</section>
</main>

@@FOOT@@`;

// 출시 알림 신청 화면. 머리말과 메뉴는 위 page 의 것을 그대로 씁니다
const cs=fs.readFileSync(path.join(__dirname,'../consult/index.html'),'utf8').replace(/\r\n/g,'\n');
const css=cs.slice(cs.indexOf('<style>'),cs.indexOf('</style>'));
const gas=cs.match(/const GAS_URL='([^']+)'/)[1];
const opts=(type,name,list)=>list.map(t=>`          <label><input type="${type}" name="${name}" value="${t}">${t}</label>`).join('\n');
const apply=`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>한택스북 VIEW 출시 알림 신청 | 한택스</title>
<meta name="description" content="휴대폰 번호를 남겨 주시면 한택스북 VIEW의 출시 일정과 이용료가 정해지는 대로 안내해 드립니다.">
<link rel="canonical" href="${URL}apply.html">
<meta property="og:title" content="한택스북 VIEW 출시 알림 신청">
<meta property="og:description" content="출시 일정과 이용료가 정해지는 대로 가장 먼저 안내해 드립니다.">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL}apply.html">
<meta property="og:image" content="https://www.hantax47.com/assets/og/page-hantaxbook-view.png">
${page.slice(page.indexOf('<link rel="icon"'),page.indexOf('<script type="application/ld+json">'))}${page.slice(page.indexOf('<link rel="preconnect"'),page.indexOf('<style>'))}${css}
.cform fieldset{border:0;margin:0 0 26px;padding:0;min-width:0}
.cform legend{font-weight:700;font-size:15.5px;color:var(--ink);margin-bottom:8px;padding:0}
.cform legend small{font-weight:400;color:var(--mute);font-size:13px;margin-left:6px}
.topics.t3{grid-template-columns:repeat(3,1fr)}
.cform .agree{display:flex}
.cform .agree input{flex:none}
.agree+.agree{margin-top:10px}
.agree span{font-weight:500;line-height:1.7}
.agree em{display:block;font-style:normal;color:var(--mute);font-size:13px}
.cform :focus-visible{outline:2px solid var(--blue);outline-offset:2px}
@media(max-width:560px){.topics,.topics.t3{display:flex;flex-wrap:wrap;gap:8px}.topics label{padding:12px 13px}}
</style>
<script src="../assets/ga.js?v=2" async></script>
</head>
${page.slice(page.indexOf('<body>'),page.indexOf('<main>'))}<main>
<section class="page-head">
  <div class="wrap">
    <span class="eyebrow">출시 알림 신청</span>
    <h1>한택스북 VIEW <span style="white-space:nowrap">출시 소식을</span> <span class="nw" style="white-space:nowrap">가장 먼저 받아보세요.</span></h1>
    <p class="lead">출시 일정과 이용료가 확정되면 카카오톡이나 문자로 안내드립니다. 휴대폰 번호만 남겨 주셔도 됩니다.</p>
  </div>
</section>

<section class="sec" style="padding-top:36px">
  <div class="wrap">
    <form class="cform" id="vform" novalidate>
      <div class="fld">
        <label for="v-phone">휴대폰 번호 <span class="req">*</span></label>
        <input type="tel" id="v-phone" name="phone" maxlength="20" required autocomplete="tel" inputmode="tel" placeholder="010-0000-0000">
      </div>
      <fieldset>
        <legend>사업자 유형 <small>선택사항</small></legend>
        <div class="topics t3">
${opts('radio','kind',['개인사업자','법인','예비창업자'])}
        </div>
      </fieldset>
      <fieldset>
        <legend>관심 있는 서비스 <small>선택사항</small></legend>
        <div class="topics t3">
${opts('radio','want',['VIEW','VIEW Plus','아직 모르겠음'])}
        </div>
      </fieldset>
      <fieldset>
        <legend>가장 궁금한 숫자 <small>선택사항 · 여러 개 고르셔도 됩니다</small></legend>
        <div class="topics">
${opts('checkbox','topic',['예상 세금','손익','미수금','자금관리'])}
        </div>
      </fieldset>
      <div class="hp" aria-hidden="true"><label>웹사이트<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="agree"><input type="checkbox" id="v-agree"><span>(필수) 개인정보 수집·이용에 동의합니다.<em>항목: 휴대폰 번호, 선택하신 사업자 유형·관심 서비스·궁금한 숫자 / 목적: 출시 안내와 수요 파악 / 보유 기간: 출시 안내를 마칠 때까지, 길어도 신청일부터 1년. 동의하지 않으실 수 있으며, 그 경우 출시 알림을 보내 드리지 못합니다. <a href="../privacy/" target="_blank" rel="noopener">개인정보처리방침 보기</a></em></span></label>
      <label class="agree"><input type="checkbox" id="v-ad"><span>(필수) 출시 소식과 이용료 안내를 카카오톡이나 문자로 받는 데 동의합니다.<em>광고성 정보가 들어갈 수 있으며, 언제든 받지 않겠다고 알려 주시면 바로 멈추고 번호를 지웁니다.</em></span></label>
      <button type="submit" class="btn btn-primary csubmit" id="v-submit">출시 알림 신청하기</button>
      <div class="err" id="v-err" role="alert"></div>
    </form>

    <div class="done" id="vdone" tabindex="-1">
      <h2>출시 알림을 신청하셨습니다</h2>
      <p>출시 일정과 이용료가 정해지면 남겨 주신 번호로 안내해 드리겠습니다.<br>그동안 가상 회사의 화면을 둘러보셔도 좋습니다.</p>
      ${demo('view-apply-done','무료로 체험하기','btn btn-primary')}
    </div>
  </div>
</section>
</main>

@@FOOT@@`;
const js=`<script>
const GAS_URL='${gas}';
const vf=document.getElementById('vform'),ve=document.getElementById('v-err'),vb=document.getElementById('v-submit');
const from=(new URLSearchParams(location.search).get('from')||'direct').replace(/[^a-z0-9-]/gi,'').slice(0,30);
const say=(m,el)=>{ve.textContent=m;ve.style.display='block';if(el)el.focus();};
vf.addEventListener('submit',async e=>{
  e.preventDefault(); ve.style.display='none';
  const n=vf.phone.value.replace(/\\D/g,'');
  if(!/^01[016789]\\d{7,8}$/.test(n)) return say('휴대폰 번호를 다시 확인해 주세요. 예: 010-1234-5678',vf.phone);
  if(!document.getElementById('v-agree').checked) return say('개인정보 수집·이용에 동의해 주세요.',document.getElementById('v-agree'));
  if(!document.getElementById('v-ad').checked) return say('출시 안내를 받는 데 동의해 주세요.',document.getElementById('v-ad'));
  const phone=n.replace(/^(\\d{3})(\\d{3,4})(\\d{4})$/,'$1-$2-$3');
  const kind=vf.kind.value||'선택 안 함', want=vf.want.value||'선택 안 함';
  const topic=[...vf.querySelectorAll('input[name=topic]:checked')].map(c=>c.value).join(', ')||'선택 안 함';
  vb.disabled=true;vb.textContent='신청하는 중...';
  try{
    const res=await fetch(GAS_URL,{method:'POST',body:JSON.stringify({name:'VIEW 출시 알림 ('+kind+')',phone,time:'출시 때 안내',topics:['VIEW 출시 알림'],detail:'사업자 유형: '+kind+' / 관심 서비스: '+want+' / 궁금한 숫자: '+topic+' / 개인정보·광고성 정보 수신 동의함 / 들어온 곳: '+from,website:vf.website.value})});
    const out=await res.json();
    if(!out.ok) throw new Error('fail');
    vf.style.display='none';const d=document.getElementById('vdone');d.style.display='block';d.focus();
    if(window.gtag)gtag('event','generate_lead',{from});
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(ex){say('신청이 전송되지 않았습니다. 잠시 후 다시 눌러 주세요. 계속 안 되면 카카오톡이나 전화 0507-1361-6622로 알려 주세요.');vb.disabled=false;vb.textContent='출시 알림 신청하기';}
});
</script>
`;

// 바닥글과 메뉴 스크립트는 세무기장 페이지의 것을 그대로 씁니다
const bk=fs.readFileSync(path.join(__dirname,'../bookkeeping/index.html'),'utf8').replace(/\r\n/g,'\n');
const foot=bk.slice(bk.indexOf('<footer class="foot">'));
const write=(f,t,extra='')=>{const o=t.replace('@@FOOT@@',()=>foot.replace('</body>',()=>extra+'</body>'));fs.writeFileSync(path.join(__dirname,f),o);console.log('만들었습니다',f,o.length);};
write('index.html',page);
write('apply.html',apply,js);
// 메뉴와 바닥글을 전체 페이지와 같게 맞춥니다
require('../assets/menu-build.js');
