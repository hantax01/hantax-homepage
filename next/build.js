// 한택스 NEXT 페이지를 만듭니다. 내용을 고치고 저장소 맨 위에서 `node next/build.js`
// 폴더 안 링크는 모두 상대 주소라, next/ 폴더를 통째로 다른 저장소나 주소로 옮겨도 그대로 움직입니다.
const fs=require('fs'),path=require('path');

// ★ 기본 주소. 도메인을 연결하면 여기와 assets/site.js 의 NEXT 두 곳을 바꿉니다 (예: https://next.hantax47.com/)
const BASE=process.env.NEXT_BASE||'https://www.hantax47.com/next/';
// ★ 공개 스위치. false: 검색 제외, 방문 통계 끔, 맨 위에 미리보기 표시 / true: 모두 켜고 sitemap.xml 생성
const OPEN=process.env.NEXT_OPEN==='1'||false;
const OUT=process.env.NEXT_OUT||__dirname;
const VER=1;   // next.css, next.js 를 고치면 1 올립니다

const MAIN='https://www.hantax47.com/',KAKAO='http://pf.kakao.com/_xmsaxmV/chat',TEL='0507-1361-6622';
// 기존 홈페이지에서 그대로 쓰는 화면. from 은 어느 페이지에서 넘어왔는지이며, 돌아오는 주소는 홈페이지 쪽에 정해 둔 것만 씁니다
const consult=(svc,from)=>`${MAIN}consult/?service=${svc}&amp;from=next/${from}`;
const calc=from=>`${MAIN}tools/incorporation.html?from=next/${from}`;
const apply=from=>`${MAIN}company-setup/apply.html?from=next/${from}`;
const col=s=>`${MAIN}column/${s}.html`;
const ext=(t,h,c='',a='')=>`<a${c?` class="${c}"`:''} href="${h}"${a}>${t}</a>`;

/* ---------- 진행 예시 자료 (가상) ---------- */
const WHO={c:'고객',h:'한택스',l:'협력 법무법인'};
const CASE={
  setup:{m:'',label:'법인설립 예시',name:'(주)한택스샘플',now:4,
    steps:[['검토','h'],['견적 확인','c'],['자료 준비','c'],['전자서명','c'],['등기 접수','l'],['등기 완료','l'],['사업자등록 완료','h']],
    me:'협력 법무법인에서 보낸 전자서명 요청을 확인해 주세요.',due:'1월 15일까지 (예시)',
    staff:'법무법인이 서명 여부를 확인하고 있습니다. 모두 서명하시면 등기를 접수합니다.'},
  conversion:{m:' m',label:'법인전환 예시',name:'한택스샘플상점',now:2,
    steps:[['현황 확인','h'],['자료 검토','c'],['유지·전환 비교 상담','h'],['진행 여부 결정','c'],['설립과 이전 업무','l'],['완료 확인','h']],
    me:'사업용 차량이 할부인지 리스인지 확인해 알려 주세요.',due:'1월 20일까지 (예시)',
    staff:'보내 주신 신고서로 개인으로 남을 때와 법인으로 바꿀 때를 비교할 준비를 하고 있습니다.'},
};
function board(k){
  const d=CASE[k],n=d.steps.length,row={c:0,h:1,l:2},x=i=>(i+.5)/n*100,y=i=>(row[d.steps[i][1]]*52+25)/156*100,st=i=>i+1<d.now?'d':i+1===d.now?'n':'';
  return `<div class="bhead"><b>${d.name}</b><span class="fake">가상 사례</span><span class="now">${n}단계 중 ${d.now}단계, ${d.steps[d.now-1][0]}</span></div>
      <div class="lanes" aria-hidden="true"><div class="lnames"><span>고객</span><span>한택스</span><span>협력 법무법인</span></div>
        <div class="track"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${d.steps.slice(1).map((_,i)=>`<line x1="${x(i).toFixed(2)}" y1="${y(i).toFixed(2)}" x2="${x(i+1).toFixed(2)}" y2="${y(i+1).toFixed(2)}"${i+1<d.now?' class="d"':''}/>`).join('')}</svg>${d.steps.map((_,i)=>`<span class="dot ${st(i)}" style="left:${x(i).toFixed(2)}%;top:${y(i).toFixed(2)}%">${i+1}</span>`).join('')}</div></div>
      <ol class="names">${d.steps.map((s,i)=>`<li${st(i)==='n'?' class="n" aria-current="step"':''}>${i+1}. ${s[0]}</li>`).join('')}</ol>
      <div class="todo"><div class="me"><h3>지금 하실 일</h3><p>${d.me}</p></div><div><h3>담당자가 하는 일</h3><p>${d.staff}</p></div></div>`;
}

/* ---------- 자주 묻는 질문 ---------- */
const Q={
  home:[
    ['법인 이름만 정했는데 상담할 수 있나요?','네. 하시려는 사업과 생각하시는 지역만 알려 주셔도 됩니다. 상호나 자본금을 정하지 않으셨다면 상담에서 함께 정리합니다.'],
    ['등기와 사업자등록은 누가 맡나요?','법인등기는 협력 법무법인이 맡고, 한택스는 등기 전 세무 검토와 사업자등록을 맡습니다. 맡기실 범위와 비용은 시작하기 전에 견적으로 확인하십니다.'],
    ['개인사업자인데 새로 법인을 세우는 것과 법인전환은 다른가요?','다릅니다. 지금 하시는 사업을 법인으로 옮기면 거래처 계약, 직원, 차량과 대출까지 함께 옮길지 정해야 합니다. 지금 사업은 그대로 두고 다른 사업을 법인으로 시작하시면 법인설립 쪽을 보시면 됩니다.'],
    ['법인에 남는 돈도 제가 쓸 수 있나요?','회사 돈과 대표님 개인 돈은 나누어 보셔야 합니다. 대표님은 급여나 배당으로 받으셔야 하고, 그때 세금이 붙습니다. 생활비로 필요한 금액부터 정하시면 비교하기 쉽습니다.'],
  ],
  start:[
    ['상호를 아직 정하지 못했는데 상담할 수 있나요?','네. 상담에서 함께 정리하시면 됩니다. 같은 시·군에 비슷한 업종의 같은 상호가 있으면 등기가 거부될 수 있어, 신청서를 쓰실 때는 후보를 2~3개 준비해 주세요.'],
    ['본점 주소는 집 주소로 해도 되나요?','할 수 있지만 업종에 따라 다릅니다. 제조업이나 건설업은 집 주소로 사업자등록이 거부될 수 있습니다. 본점 지역에 따라 설립할 때 내는 세금과 창업감면도 달라지므로 등기 전에 먼저 확인합니다.'],
    ['공동인증서가 없어 전자서명이 어려우면 어떻게 하나요?','인증서가 없는 분은 인감도장과 인감증명서 같은 서류를 협력 법무법인에 내는 방법으로 진행합니다. 사람마다 필요한 서류를 따로 안내해 드립니다.'],
    ['견적에는 어떤 업무가 들어가나요?','등록면허세 같은 공과금, 협력 법무법인의 등기 보수, 한택스 업무 보수를 나누어 적습니다. 견적에 들어간 업무와 빠진 업무를 확인하신 뒤에 시작합니다.'],
    ['설립하면 기장도 꼭 맡겨야 하나요?','기장은 법인설립과 따로 맺는 계약입니다. 설립 비용에 월 기장료가 들어 있지 않고, 설립을 신청하셨다고 기장 계약이 저절로 맺어지지 않습니다. 기장 범위와 비용은 상담에서 따로 안내해 드립니다.'],
  ],
  conversion:[
    ['법인으로 바꾸기 좋은 때가 정해져 있나요?','매출 하나로 정해지지 않습니다. 한 해 이익, 대표님이 생활비로 가져가실 돈, 받고 있는 감면이 언제 끝나는지를 함께 봅니다. 지금은 개인으로 두는 편이 나을 수도 있습니다.'],
    ['법인을 만들면 개인사업자는 바로 폐업하나요?','바로 폐업하지 마시고 순서를 먼저 정하세요. 거래처 계약, 임대차, 직원, 인허가를 언제 옮기는지에 따라 폐업 시점과 세금계산서를 발행하는 사업자가 달라집니다.'],
    ['대표자 급여는 얼마로 해야 하나요?','생활비로 필요한 금액부터 정하시는 것이 좋습니다. 급여가 늘면 법인세는 줄지만 대표님 소득세와 4대보험은 늘어납니다. 계산기에서 연봉을 바꿔 가며 비교해 보실 수 있습니다.'],
    ['쓰고 있는 차량과 대출은 어떻게 되나요?','차량은 명의를 옮길 때 드는 세금과 할부·리스를 넘겨받을 수 있는지를 봅니다. 대출은 은행이 법인으로 넘기는 데 동의해야 하고, 은행이 요구하는 자본금이 있는지도 미리 확인하셔야 합니다.'],
    ['지금 받는 세금 감면은 법인이 되어도 이어지나요?','감면 종류와 전환 방법에 따라 다릅니다. 창업감면, 고용 관련 공제처럼 이어받는 데 조건이 있는 것이 있어, 전환 방법을 정하기 전에 신고서로 먼저 확인합니다.'],
  ],
};
const faq=k=>`<div class="faq">${Q[k].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div>`;

const flow=l=>`<ol class="flow">${l.map(([t,w,a,c],i)=>`<li><i>${i+1}</i><h3>${t}</h3><p><b>${w}</b>${a}</p><p><b>고객이 하실 일</b>${c}</p></li>`).join('\n')}</ol>`;
const guideChecks=(legend,l)=>`<fieldset class="checks one"><legend>${legend}</legend>${l.map(([t,g])=>`<div><label><input type="checkbox"><span>${t}</span></label><p class="guide-line">${g}</p></div>`).join('\n')}</fieldset>`;

/* ---------- 가이드 ---------- */
// 새 글은 실제 검토자와 검토일을 적어야(review:['한진식 세무사','2027-01-15']) 공개판 목록에 나옵니다. 그 전에는 미리보기에만 「검토 전 초안」으로 보입니다
const ART=[
  {slug:'name-and-address',cat:0,review:null,title:'상호·주소를 정하기 전 확인할 점',desc:'법인 상호가 겹치는지, 본점 주소로 사업자등록이 되는지 등기 전에 확인할 내용을 정리했습니다.',
   act:['설립 비용 상담 신청',consult('setup','start'),'setup'],
   body:`<div class="sum"><p>상호와 본점 주소는 등기부에 올라가는 내용이라, 나중에 바꾸면 변경 등기를 다시 해야 합니다. 상호는 후보를 2~3개, 주소는 사업자등록이 되는 곳인지까지 확인하고 정하세요.</p></div>
<h2>상호는 후보를 2~3개 준비하세요</h2>
<ul><li>같은 시·군에 비슷한 업종의 같은 상호가 있으면 등기가 거부될 수 있습니다. 업종이 다르면 같은 상호도 쓸 수 있습니다.</li><li>원하는 상호가 이미 있으면 앞뒤에 단어를 붙이는 방법이 있습니다.</li><li>한글 상호 뒤에 영문을 함께 적을 수 있지만 영문만으로는 등기할 수 없습니다.</li></ul>
<h2>주소는 사업자등록까지 생각해 정하세요</h2>
<ul><li>층과 호수까지 정확히 적어야 사업자등록을 할 수 있습니다.</li><li>집 주소로도 설립할 수 있지만 제조업이나 건설업처럼 집 주소로 사업자등록이 거부될 수 있는 업종이 있습니다.</li><li>빌린 사무실을 다시 빌려 쓰는 경우에는 건물 주인의 동의서가 필요합니다.</li></ul>
<h2>본점 지역에 따라 세금이 달라집니다</h2>
<p>수도권 과밀억제권역에 법인을 세우면 등록면허세가 무거워집니다. 창업감면도 과밀억제권역 안인지 밖인지에 따라 달라지고, 설립한 뒤에 주소를 옮겨도 되돌릴 수 없는 경우가 있습니다.</p>
<h2>정하지 못하셨어도 괜찮습니다</h2>
<p>생각하시는 업종과 지역만 알려 주시면 사업자등록이 되는지부터 함께 확인합니다.</p>`},
  {slug:'reading-the-comparison',cat:1,review:null,title:'개인과 법인 비교표 읽는 법',desc:'법인전환 계산기 결과에서 대표자가 쓸 돈, 회사에 남길 돈, 전환할 때 한 번 드는 비용을 나누어 읽는 방법입니다.',
   act:['법인전환 상담 신청',consult('conversion','conversion'),'conversion'],
   body:`<div class="sum"><p>비교표에서 세금 합계만 보시면 안 됩니다. 대표자가 쓸 돈, 회사에 남길 돈, 전환할 때 한 번 드는 비용 순서로 나누어 보세요.</p></div>
<h2>1. 대표자가 쓸 돈</h2>
<p>개인사업자는 세금을 내고 남은 돈을 모두 쓰실 수 있습니다. 법인은 대표님이 급여로 받은 돈에서 소득세와 4대보험을 뺀 금액이 쓸 수 있는 돈입니다. 한 해 생활비로 필요한 금액을 먼저 정하고, 그 금액이 나오도록 연봉을 바꿔 가며 비교해 보세요.</p>
<h2>2. 회사에 남길 돈</h2>
<p>법인 쪽 세금이 적게 나오는 이유는 이익의 일부가 회사에 남기 때문인 경우가 많습니다. 이 돈은 회사 돈입니다. 나중에 배당이나 퇴직금으로 꺼내면 그때 세금이 다시 붙습니다. 회사에 남겨 두고 쓸 계획이 있는지 함께 생각하세요.</p>
<h2>3. 전환할 때 한 번 드는 비용</h2>
<p>설립 등기 비용, 차량이나 부동산을 옮길 때 내는 세금, 평가 비용은 첫해에만 듭니다. 해마다 줄어드는 세금과 나누어 보셔야 몇 해 만에 돌아오는 돈인지 알 수 있습니다.</p>
<h2>계산기에 들어 있지 않은 것</h2>
<p>아래 내용은 계산기가 계산하지 않으므로 상담에서 따로 확인합니다.</p>
<ul><li>설립 등기 비용과 자산을 옮길 때 드는 세금</li><li>배당이나 퇴직금으로 꺼낼 때의 세금</li><li>영업권, 직원 승계, 인허가</li><li>가족의 다른 소득과 재산에 따른 건강보험료</li></ul>`},
  {slug:'first-month',cat:2,review:null,title:'법인 첫 달의 통장·급여·신고 일정',desc:'법인을 세운 첫 달에 챙길 통장과 카드, 대표자 급여, 첫 신고 일정을 순서대로 정리했습니다.',
   act:['설립 비용 상담 신청',consult('setup','start'),'setup'],
   body:`<div class="sum"><p>첫 달에는 회사 돈과 개인 돈을 나누는 것이 먼저입니다. 법인 통장을 만들고, 대표자 급여를 언제부터 얼마로 할지 정한 뒤, 급여 다음 달 10일부터 돌아오는 신고 날짜를 적어 두세요.</p></div>
<h2>통장과 카드</h2>
<ul><li>사업자등록증이 나오면 법인 통장을 만듭니다. 은행마다 요구하는 서류가 다르니 가시기 전에 지점에 확인하세요.</li><li>매출은 법인 통장으로 받고, 회사 비용은 법인 통장과 법인카드로 쓰세요.</li><li>대표님 개인 돈을 회사에 넣거나 회사 돈을 가져가실 때는 이유를 적어 두세요. 이유 없이 나간 돈은 대표님이 회사에서 빌린 돈으로 봅니다.</li></ul>
<h2>대표자 급여</h2>
<ul><li>급여를 언제부터, 얼마로 할지 정합니다. 임원 보수는 정관이나 주주총회에서 정한 한도 안에서 지급합니다.</li><li>급여를 받기 시작하면 국민연금과 건강보험 직장가입 신고가 필요합니다. 보험마다 기한이 다르니 첫 급여 전에 알려 주세요.</li></ul>
<h2>첫 신고 일정</h2>
<table class="tbl"><tr><th>원천세</th><td>급여를 준 달의 다음 달 10일까지 신고하고 냅니다.</td></tr><tr><th>부가세</th><td>법인은 보통 1월, 4월, 7월, 10월의 25일까지 신고합니다. 설립한 달에 따라 첫 신고 달이 달라집니다.</td></tr><tr><th>법인세</th><td>사업연도가 끝난 달의 말일부터 3개월 안에 신고합니다. 12월에 끝나는 회사는 다음 해 3월 말까지입니다.</td></tr></table>
<p>신고 마지막 날이 토요일이나 공휴일이면 다음 평일까지입니다.</p>
<p>세금계산서는 법인이면 매출 크기와 상관없이 전자로 발행해야 합니다. 첫 거래 전에 발행용 인증서를 준비해 두세요.</p>`},
];
const CATS=['설립 전','법인전환','설립 후'];
const COLS=[[['법인 설립 전에 세무사랑 먼저 상담해야 하는 이유는?','company-setup-check'],['창업중소기업 세액감면, 누가 얼마나 몇 년 동안 받을 수 있나요?','startup-tax-reduction']],
  [['매출 5억 음식점, 법인으로 바꾸면 세금이 얼마나 달라지나요?','restaurant-incorporation'],['사업 포괄양수도, 직원은 어떻게 넘기나요?','business-transfer-staff']],
  [['법인사업자가 꼭 알아야 할 세무 관리, 개인사업자와 무엇이 다른가요?','corporate-basics'],['가지급금 인정이자, 왜 12월 31일까지 입금해야 하나요?','gajigeupgeum-interest']]];
const live=ART.filter(a=>!OPEN||a.review);

/* ---------- 페이지 ---------- */
// dir, 메뉴 표시, 분위기(conv=민트), 제목, 설명, 휴대폰 아래 버튼, 본문. R 은 NEXT 첫 화면까지의 상대 주소입니다
const P=[
{dir:'',title:'한택스 NEXT | 법인설립·개인사업자 법인전환',desc:'처음 법인을 만드는 분과 개인사업을 법인으로 옮길지 고민하는 분을 위한 한택스의 법인설립·법인전환 안내입니다. 비용과 절차, 세금 비교부터 확인하세요.',
 faq:'home',bar:['상담 신청','contact/'],body:R=>`<section class="hero"><div class="wrap split">
  <div><p class="tag">한택스 | 법인설립 · 법인전환</p><h1>사업의 다음 단계,<br><em>한택스 NEXT</em></h1><p>처음 법인을 준비하시나요? 개인사업을 법인으로 옮길지 고민하시나요? 지금 상황에 맞는 곳부터 시작하세요.</p></div>
  <div class="ways">
    <a class="way" href="start/" data-svc="next-setup" data-loc="home"><small>법인설립</small><strong>처음 법인을<br>만들어요</strong><span>비용과 절차 보기 →</span></a>
    <a class="way m" href="conversion/" data-svc="next-conversion" data-loc="home"><small>법인전환</small><strong>법인으로 바꾸면 유리할까요?</strong><span>개인·법인 비교하기 →</span></a>
  </div></div></section>
<section class="sec" id="progress"><div class="wrap">
  <h2>지금 어디까지 왔는지,<br>다음에 무엇을 하면 되는지.</h2>
  <p class="lead">지금 누구 차례인지 나누어 보여 드리려고 합니다. 아래는 가상 회사로 만든 예시이며, 고객별 진행현황 화면은 준비하고 있습니다.</p>
  <div class="tabs" role="group" aria-label="예시 고르기"><button type="button" aria-pressed="true" data-for="ex-setup">법인설립 예시</button><button type="button" aria-pressed="false" data-for="ex-conversion">법인전환 예시</button></div>
  <div class="board" id="ex-setup">${board('setup')}</div>
  <div class="board m" id="ex-conversion" hidden>${board('conversion')}</div>
  <p><a class="tlink" href="progress/">진행 예시 자세히 보기</a></p>
</div></section>
<section class="sec w" id="who"><div class="wrap">
  <h2>누가 어떤 일을 맡나요?</h2>
  <div class="three">
    <div class="card"><h3>한택스</h3><p>등기 전에 지분, 임원, 주소, 업종을 세금 기준으로 검토하고 사업자등록을 진행합니다. 법인전환은 개인으로 남을 때와 비교하는 일부터 맡습니다.</p></div>
    <div class="card"><h3>협력 법무법인</h3><p>등기 서류 작성, 전자서명 요청, 법인설립 등기 접수를 맡습니다.</p></div>
    <div class="card"><h3>고객</h3><p>상호와 주소 같은 내용을 정하고, 견적과 서류를 확인한 뒤 서명합니다.</p></div>
  </div></div></section>
<section class="sec" id="first-month"><div class="wrap split">
  <div><h2>법인으로 시작하는<br>첫 달</h2><p class="lead">사업자등록증이 나오면 바로 챙길 세 가지입니다. 누르시면 무엇을 볼지 알려 드립니다.</p>
    <p class="note"><b>기장은 법인설립과 따로 맺는 계약입니다.</b> 기장을 맡기시면 한택스북에서 낼 세금과 회사 숫자를 보실 수 있습니다.</p>
    <div class="acts">${ext('세무기장 안내',MAIN+'bookkeeping/','btn2 ext',' data-svc="book" data-loc="next-home"')}${ext('한택스북 둘러보기',MAIN+'hantaxbook/','btn2 ext',' data-svc="hb" data-loc="next-home"')}</div></div>
  ${guideChecks('준비하신 것에 표시해 보세요',[['대표자 급여를 정했어요','급여를 시작하면 4대보험 가입과 다음 달 10일 원천세 신고가 이어집니다. 첫 급여 날짜를 담당자에게 알려 주세요.'],['법인 통장과 카드를 만들었어요','매출과 회사 비용은 법인 통장과 카드로만 쓰세요. 개인 돈과 섞이면 나중에 이유를 설명해야 합니다.'],['첫 신고 일정을 적어 두었어요','원천세는 급여 다음 달 10일, 부가세는 설립한 달에 따라 첫 신고 달이 다릅니다.']])}
</div></section>
<section class="sec w" id="faq"><div class="wrap"><h2>자주 묻는 질문</h2>${faq('home')}</div></section>
<section class="sec end"><div class="wrap"><h2>아직 정하지 못하셨어도 괜찮습니다.</h2><p>상담에서 지금 상황부터 함께 정리합니다. 회원가입은 필요 없습니다.</p>
  <div class="acts">${ext('법인설립 상담 신청',consult('setup','home'),'btn',' data-loc="end"')}${ext('법인전환 상담 신청',consult('conversion','home'),'btn2',' data-loc="end"')}</div></div></section>`},

{dir:'start/',nav:'start/',title:'법인설립 비용·절차와 사업자등록 | 한택스 NEXT',desc:'법인설립 비용이 무엇으로 나뉘는지, 검토부터 전자서명, 등기, 사업자등록까지 누가 무엇을 하는지 순서대로 안내합니다.',crumb:'법인설립',
 faq:'start',bar:['설립 비용 상담',consult('setup','start')],body:R=>`<section class="hero"><div class="wrap split">
  <div><p class="tag">법인설립</p><h1>법인을 만들기 전에<br><em>비용과 순서부터.</em></h1><p>예정 지역과 자본금을 알려 주시면 비용을 항목별로 나누어 안내합니다. 아직 정하지 못한 것은 상담에서 함께 정합니다.</p>
    <div class="acts">${ext('설립 비용 상담 신청',consult('setup','start'),'btn',' data-loc="hero"')}${ext('설립 신청서 작성',apply('start'),'btn2',' data-svc="setup-apply" data-loc="next-start-hero"')}</div></div>
  <div class="card"><h2>견적서는 이렇게 나누어 적습니다</h2>
    <div class="row"><b>공과금</b><span>본점 지역과 자본금에 따라 정해지는 세금과 수수료</span></div>
    <div class="row"><b>협력 법무법인 보수</b><span>등기 서류 작성과 등기 접수</span></div>
    <div class="row"><b>한택스 업무 보수</b><span>맡기시는 세무 검토와 사업자등록 범위</span></div>
    <div class="row"><b>설립 후 기장료</b><span>설립과 따로 맺는 계약</span></div>
    <p class="note">공과금은 ${ext('설립 세금 계산기',MAIN+'tools/company-setup.html?from=next/start','tlink',' data-svc="calc-setup" data-loc="next-start"')}로 먼저 계산해 보실 수 있습니다.</p></div>
</div></section>
<section class="sec" id="ready-sec"><div class="wrap"><h2>어디까지 정하셨나요?</h2><p class="lead">정하신 것만 눌러 보세요. 내용은 적지 않으셔도 되고, 고르신 것은 이 화면에만 보입니다.</p>
  <form id="ready"><fieldset class="checks"><legend>정하신 항목</legend>${['상호','본점 주소','목적사업','자본금','주주와 임원','희망 날짜'].map(t=>`<label><input type="checkbox" value="${t}"><span>${t}</span></label>`).join('')}</fieldset></form>
  <p class="says" id="ready-out" role="status">정하지 않은 항목이 있어도 상담을 신청하실 수 있습니다.</p>
  <div class="acts">${ext('설립 비용 상담 신청',consult('setup','start'),'btn',' data-loc="ready"')}</div>
</div></section>
<section class="sec w" id="steps"><div class="wrap"><h2>진행 순서</h2><p class="lead">전자서명을 마친 뒤 등기까지 보통 2~3일, 등기가 끝난 뒤 사업자등록까지 2~3일 걸립니다. 자료를 준비하는 기간까지 더하면 영업일로 7~10일입니다. 업종이나 현장 확인에 따라 더 걸릴 수 있습니다.</p>
${flow([['검토','한택스','사업자등록이 되는 주소와 업종인지, 창업감면 조건에 맞는지 먼저 봅니다.','하시려는 사업과 생각하시는 지역을 알려 주세요.'],
['견적 확인','한택스','공과금과 보수를 나누어 견적서를 보내 드립니다.','포함된 업무를 확인하고 진행 여부를 정해 주세요.'],
['자료 준비','협력 법무법인','등기 서류를 만듭니다.','자본금 잔액증명서와 주주·임원 정보를 준비해 주세요.'],
['전자서명 또는 서면 진행','협력 법무법인','전자서명을 요청하거나 필요한 서류를 사람마다 안내합니다.','인증서로 서명하시고, 인증서가 없는 분은 인감 서류를 내 주세요.'],
['등기 접수','협력 법무법인','등기소에 설립 등기를 접수합니다.','따로 하실 일이 없습니다.'],
['등기 완료','협력 법무법인','정관, 주주명부, 등기부등본, 법인인감을 보내 드립니다.','법인 명의로 임대차계약서를 다시 써 주세요.'],
['사업자등록 완료','한택스','세무서에 사업자등록을 신청하고 사업자등록증 사본을 보내 드립니다.','홈택스에서 수임동의를 해 주세요. 인허가 업종은 허가증을 먼저 보내 주세요.']])}
  <p><a class="tlink" href="${R}progress/">가상 회사로 보는 진행 예시</a></p></div></section>
<section class="sec" id="faq"><div class="wrap"><h2>자주 묻는 질문</h2>${faq('start')}</div></section>
<section class="sec end"><div class="wrap"><h2>비용부터 확인하고 시작하세요.</h2><p>기본 사항을 정하셨다면 신청서를 바로 작성하셔도 됩니다. 신청서에는 주주와 임원의 정보를 적는 칸이 있습니다.</p>
  <div class="acts">${ext('설립 비용 상담 신청',consult('setup','start'),'btn',' data-loc="end"')}${ext('설립 신청서 작성',apply('start'),'btn2',' data-svc="setup-apply" data-loc="next-start-end"')}</div></div></section>`},

{dir:'conversion/',nav:'conversion/',conv:1,title:'개인사업자 법인전환 세금 비교와 전환 상담 | 한택스 NEXT',desc:'개인사업자로 남을 때와 법인으로 바꿀 때의 세금을 비교하고, 직원과 거래처, 차량, 대출, 감면까지 전환 전에 확인할 내용을 안내합니다.',crumb:'법인전환',
 faq:'conversion',bar:['세금 비교하기',calc('conversion')],body:R=>`<section class="hero"><div class="wrap split">
  <div><p class="tag">개인사업자 법인전환</p><h1>법인으로 바꾸면<br><em>내게 남는 돈은?</em></h1><p>같은 이익이라도 대표자 급여와 회사에 남길 돈에 따라 결과가 달라집니다. 먼저 세금부터 비교해 보세요.</p>
    <div class="acts">${ext('개인·법인 세금 비교하기',calc('conversion'),'btn main',' data-svc="calc-incorporation" data-loc="next-conversion-hero"')}${ext('바로 상담하기',consult('conversion','conversion'),'btn2',' data-loc="hero"')}</div></div>
  <div class="card"><h2>계산기에 넣을 세 가지</h2>
    <div class="row"><b>연 소득금액</b><span>매출에서 비용을 뺀 이익</span></div>
    <div class="row"><b>대표자 예상 연봉</b><span>법인에서 받으실 급여</span></div>
    <div class="row"><b>감면과 카드 매출</b><span>해당하시는 경우에만</span></div>
    <p class="note">회원가입 없이 비교하실 수 있습니다. 결과는 넣으신 조건으로 계산한 추정치이고, 넣으신 금액은 한택스로 전송되지 않습니다.</p></div>
</div></section>
<section class="sec" id="read"><div class="wrap"><h2>결과는 이 순서로 읽으세요</h2><p class="lead">세금 합계만 보면 중요한 것을 놓칠 수 있습니다.</p>
  <ol class="three">
    <li class="card"><h3>대표자가 쓸 돈</h3><p>급여에서 세금과 4대보험을 뺀 금액입니다. 생활비로 필요한 금액이 되는지 먼저 보세요.</p></li>
    <li class="card"><h3>회사에 남길 돈</h3><p>회사 돈이라 바로 꺼내 쓸 수 없습니다. 배당이나 퇴직금으로 받을 때 세금이 다시 붙습니다.</p></li>
    <li class="card"><h3>전환할 때 한 번 드는 비용</h3><p>등기 비용과 자산을 옮길 때 내는 세금입니다. 계산기에 들어 있지 않아 상담에서 따로 확인합니다.</p></li>
  </ol>
  ${live.some(a=>a.slug==='reading-the-comparison')?`<p><a class="tlink" href="${R}guide/reading-the-comparison/">개인과 법인 비교표 읽는 법</a></p>`:''}</div></section>
<section class="sec w" id="check"><div class="wrap split"><div><h2>우리 사업에 해당하는 것을 골라 보세요</h2><p class="lead">고르시면 상담에서 함께 확인할 내용을 보여 드립니다. 고르신 것은 이 화면에만 보입니다.</p><p class="note">이 목록으로 전환이 유리한지까지 판단하지는 않습니다. 결과는 자료를 확인한 뒤에 말씀드립니다.</p></div>
  ${guideChecks('해당하는 항목',[['직원이 있어요','급여 지급일과 근로관계 이전 일정을 함께 확인합니다.'],['이어 갈 거래처 계약이 있어요','계약서 명의를 바꾸는 날과 세금계산서를 발행하는 사업자가 바뀌는 날을 맞춥니다.'],['차량이나 부동산이 있어요','명의를 옮길 때 드는 세금과 할부·리스를 넘겨받을 수 있는지 확인합니다.'],['대출이나 보증금이 있어요','은행과 건물 주인의 동의가 필요한지 먼저 확인합니다.'],['감면을 받고 있거나 인허가 업종이에요','감면이 이어지는 조건과 인허가를 새로 받아야 하는지 확인합니다.']])}
</div></section>
<section class="sec" id="steps"><div class="wrap"><h2>진행 순서</h2><p class="lead">비교한 뒤 개인으로 남기로 하시거나 나중으로 미루셔도 됩니다. 그때는 4번에서 상담을 마칩니다.</p>
${flow([['현황 확인','한택스','지금 하시는 사업과 전환을 생각하신 이유를 듣습니다.','업종과 한 해 이익을 대략 알려 주세요.'],
['자료 검토','한택스','신고서, 직원, 자산, 계약, 감면을 확인합니다.','요청드린 자료를 보내 주세요.'],
['유지·전환 비교 상담','한택스','개인으로 남을 때와 법인으로 바꿀 때를 나란히 설명합니다.','생활비와 앞으로의 계획을 알려 주세요.'],
['진행 여부 결정','한택스','비용과 일정을 정리해 드립니다.','전환, 개인 유지, 보류 가운데 정해 주세요.'],
['설립과 이전 업무','한택스와 협력 법무법인','법무법인이 등기를, 한택스가 사업을 넘기는 계약 검토와 사업자등록을 맡습니다.','서명하시고 거래처와 직원에게 알려 주세요.'],
['완료 확인','한택스','기존 사업자 정리와 남은 신고를 확인합니다.','통장, 카드, 계약 명의가 바뀌었는지 확인해 주세요.']])}
  <p><a class="tlink" href="${R}progress/conversion/">가상 사업자로 보는 진행 예시</a></p></div></section>
<section class="sec w" id="faq"><div class="wrap"><h2>자주 묻는 질문</h2>${faq('conversion')}</div></section>
<section class="sec end"><div class="wrap"><h2>바꾸는 게 나은지부터 확인하세요.</h2><p>상담 결과 개인으로 남으시는 것이 나으면 그렇게 말씀드립니다.</p>
  <div class="acts">${ext('법인전환 상담하기',consult('conversion','conversion'),'btn',' data-loc="end"')}${ext('개인·법인 세금 비교하기',calc('conversion'),'btn2',' data-svc="calc-incorporation" data-loc="next-conversion-end"')}</div></div></section>`},

{dir:'guide/',nav:'guide/',title:'법인 가이드: 설립 전, 법인전환, 설립 후 | 한택스 NEXT',desc:'법인을 만들기 전에 정할 것, 개인사업자가 법인으로 바꿀 때 볼 것, 설립한 첫 달에 챙길 것을 나누어 정리했습니다.',crumb:'법인 가이드',
 bar:['상담 신청','../contact/'],body:R=>`<section class="sec"><div class="wrap art"><h1>법인 가이드</h1><p>지금 단계에 맞는 글부터 읽어 보세요. 한택스 칼럼은 공식 홈페이지에서 열립니다.</p>
${CATS.map((c,i)=>`  <div class="cat"><h2>${c}</h2><ul class="glist">${live.filter(a=>a.cat===i).map(a=>`<li><a href="${a.slug}/"><span>${a.title}</span><small>${a.review?'가이드':'검토 전 초안'}</small></a></li>`).join('')}${COLS[i].map(([t,s])=>`<li><a href="${col(s)}"><span>${t}</span><small class="ext">한택스 칼럼</small></a></li>`).join('')}</ul></div>`).join('\n')}
</div></section>`},

...live.map(a=>({dir:`guide/${a.slug}/`,nav:'guide/',title:`${a.title} | 한택스 NEXT`,desc:a.desc,crumb:a.title,up:['법인 가이드','guide/'],draft:!a.review,bar:[a.act[0],a.act[1]],
 body:R=>`<article class="sec"><div class="wrap art"><p class="crumb"><a href="${R}guide/">법인 가이드</a> · ${CATS[a.cat]}</p><h1>${a.title}</h1>
<p>${a.review?`<b>${a.review[0]}</b> 검토 · ${a.review[1]}`:'<span class="draft">검토 전 초안입니다. 세무사 검토를 마친 뒤 공개합니다.</span>'}</p>
${a.body}
<div class="acts">${ext(a.act[0],a.act[1],'btn',' data-loc="guide"')}</div></div></article>`})),

...['setup','conversion'].map(k=>{const s=k==='setup',d=CASE[k];return {dir:s?'progress/':'progress/conversion/',nav:'progress/',title:`${s?'법인설립':'법인전환'} 진행 예시 | 한택스 NEXT`,desc:`가상 사례로 보는 ${s?'법인설립':'법인전환'} 진행 화면입니다. 지금 하실 일과 담당자가 하는 일을 나누어 보여 드립니다.`,crumb:`${s?'법인설립':'법인전환'} 진행 예시`,
 bar:s?['전자서명 방법 보기','#how']:['요청 항목 보기','#how'],body:R=>`<section class="sec"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">${s?'전자서명을 기다리고 있어요':'확인할 자료가 있어요'}</h1>
  <p class="lead" style="margin-top:14px">가상 사례로 만든 예시 화면입니다. 고객별 진행현황, 자료 제출, 알림 기능은 아직 준비하고 있습니다.</p>
  <nav class="tabs" aria-label="예시 고르기"><a href="${R}progress/"${s?' aria-current="page"':''}>법인설립 예시</a><a href="${R}progress/conversion/"${s?'':' aria-current="page"'}>법인전환 예시</a></nav>
  <div class="board${d.m}">${board(k)}
    <p class="note"><b>기한</b> ${d.due}</p></div>
  <div class="three" style="margin-top:16px">
    <div class="card"><h3>담당자와 다음 단계</h3><p>${s?'등기는 협력 법무법인 담당자가, 사업자등록은 한택스 담당자가 맡습니다. 서명이 끝나면 등기 접수로 넘어갑니다.':'한택스 담당자가 맡습니다. 자료를 확인하면 개인 유지와 법인전환을 비교하는 상담 날짜를 잡습니다.'}</p></div>
    <div class="card"><h3>자료 제출 내역</h3><p>${s?'잔액증명서: 확인 완료<br>주주·임원 정보: 확인 완료<br>임대차계약서: 등기 뒤 제출':'지난해 신고서: 확인 완료<br>직원 명단: 확인 완료<br>차량 계약서: 요청 중'}</p></div>
    <div class="card"><h3>진행 이력</h3><p>${s?'1월 5일 견적 확인<br>1월 8일 자료 확인<br>1월 12일 전자서명 요청':'1월 6일 현황 상담<br>1월 11일 신고서 확인<br>1월 13일 추가 자료 요청'}</p></div>
  </div>
</div></section>
<section class="sec w" id="how"><div class="wrap split"><div>${s?`<h2>전자서명은 이렇게 준비하세요</h2><p>주주와 임원 모두 공동인증서나 금융인증서가 있으면 인감 서류 없이 진행할 수 있습니다. 인증서가 없는 분이 있으면 그분만 인감도장과 인감증명서 같은 서류를 협력 법무법인에 내시면 됩니다.</p>`:`<h2>이 예시에서 요청한 항목</h2><p>사업용 차량이 할부인지, 리스인지, 완납했는지에 따라 법인으로 옮기는 방법과 비용이 달라집니다. 차량 계약서에서 계약 종류와 남은 기간을 확인하시면 됩니다.</p>`}</div>
  <div><h3 style="margin-bottom:12px">알림 문구 예시</h3><div class="talk"><b>[한택스 NEXT]</b><p>${s?'설립 서류 준비가 끝났습니다. 협력 법무법인에서 보내드린 전자서명 요청을 확인해 주세요.':'업무 진행에 필요한 추가 확인 사항이 있습니다. 요청 목록과 제출 방법을 확인해 주세요.'}</p><small>준비 중인 문구이며 아직 보내지 않습니다.</small></div></div></div></section>
<section class="sec"><div class="wrap"><h2>하실 일이 없을 때는 이렇게 보입니다</h2><div class="card" style="max-width:640px"><p><b>현재 담당자가 검토 중입니다.</b><br>지금 제출하실 자료는 없습니다.</p></div>
  <div class="acts">${s?ext('설립 비용 상담 신청',consult('setup','progress'),'btn',' data-loc="progress"'):ext('법인전환 상담 신청',consult('conversion','progress'),'btn',' data-loc="progress"')}</div></div></section>`};}),

{dir:'contact/',nav:'contact/',title:'법인설립·법인전환 상담 신청 | 한택스 NEXT',desc:'법인설립과 법인전환 가운데 필요한 상담을 고르시면 주제가 선택된 상담 신청서로 이어집니다.',crumb:'상담 신청',
 bar:['전화 상담','tel:'+TEL],body:R=>`<section class="sec"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">어떤 상담이 필요하세요?</h1>
  <p class="lead" style="margin-top:14px">고르시면 주제가 선택된 한택스 상담 신청서가 열립니다. 신청서를 보내셔야 접수됩니다.</p>
  <div class="ways" style="max-width:760px">
    <a class="way" href="${consult('setup','contact')}" data-loc="contact"><small>법인설립</small><strong>처음 법인을<br>만들어요</strong><span>설립 상담 신청 →</span></a>
    <a class="way m" href="${consult('conversion','contact')}" data-loc="contact"><small>법인전환</small><strong>법인으로 바꿀지 고민이에요</strong><span>전환 상담 신청 →</span></a>
  </div>
  <p class="note"><a class="tlink" href="${consult('setup,conversion','contact')}" data-loc="contact">어느 쪽인지 잘 모르겠어요</a></p>
  <p class="note">급하시면 전화 <a class="tlink" href="tel:${TEL}" data-loc="contact">${TEL}</a> 또는 <a class="tlink" href="${KAKAO}" target="_blank" rel="noopener" data-loc="contact">카카오톡</a>으로 연락 주세요. 주민등록번호나 통장 사본은 상담 신청서에 적지 마세요.</p>
</div></section>`},
];

/* ---------- 공통 틀 ---------- */
const NAV=[['법인설립','start/'],['법인전환','conversion/'],['법인 가이드','guide/'],['진행 예시','progress/']];   // 로그인 연결 뒤 「진행 예시」를 「내 진행현황」으로 바꿉니다
const ld=o=>`<script type="application/ld+json">${JSON.stringify(o)}</script>\n`;
function page(p){
  const R='../'.repeat(p.dir.split('/').length-1),url=BASE+p.dir,hide=!OPEN||p.draft;
  const [bt,bh]=p.bar,strip=s=>s.replace(/<[^>]+>/g,'');
  return `<!DOCTYPE html>
<html lang="ko" data-page="${p.conv||/conversion/.test(p.dir)?'next-conversion':/start|^progress/.test(p.dir)?'next-setup':'next'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
${hide?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="한택스 NEXT"><meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}og.png">
<meta name="theme-color" content="#091F3D">
<link rel="icon" href="${MAIN}assets/favicon.png?v=4">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${R}next.css?v=${VER}">
${OPEN?`<script src="${MAIN}assets/ga.js?v=6"></script>\n`:''}${p.dir?ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['한택스 NEXT',''],...(p.up?[p.up]:[]),[p.crumb,p.dir]].map(([n,d],i)=>({'@type':'ListItem',position:i+1,name:n,item:BASE+d}))}):ld({'@context':'https://schema.org','@type':'WebSite',name:'한택스 NEXT',alternateName:'HANTAX NEXT',url:BASE,publisher:{'@type':'AccountingService',name:'나이스원세무법인 스마트지점 (한택스)',url:MAIN,telephone:TEL}})}${p.faq?ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:Q[p.faq].map(([q,a])=>({'@type':'Question',name:strip(q),acceptedAnswer:{'@type':'Answer',text:strip(a)}}))}):''}</head>
<body${p.conv?' class="conv"':''}>
<a class="skip" href="#main">본문으로 바로가기</a>
<header class="nhead"><div class="wrap">
  <a class="logo" href="${R||'./'}" aria-label="한택스 NEXT 첫 화면">HANTAX <i>NEXT</i></a>
  <button class="mbtn" type="button" aria-expanded="false" aria-controls="links">메뉴</button>
  <nav class="links" id="links" aria-label="주 메뉴">${NAV.map(([t,h])=>`<a href="${R+h}"${p.nav===h?' aria-current="page"':''}>${t}</a>`).join('')}<a class="btn" href="${R}contact/">상담 신청</a></nav>
</div></header>
<main id="main">
${p.body(R)}
</main>
<footer class="foot"><div class="wrap"><div class="fgrid">
  <div><p><b>한택스 NEXT</b> · 법인설립 · 개인사업자 법인전환</p><p>한택스는 나이스원세무법인 스마트지점의 브랜드명입니다.</p><p>담당 세무사 한진식 · 사업자등록번호 394-85-01876<br>서울특별시 영등포구 63로 32(여의도동 61-4), 1211호 라이프콤비빌딩<br>전화 ${TEL}</p></div>
  <div><b>업무 구분</b><p>세무 검토와 사업자등록은 나이스원세무법인 스마트지점이, 법인등기는 협력 법무법인이 맡습니다. 감정평가가 필요하면 감정평가법인이 진행합니다.</p></div>
  <ul><li><a href="${MAIN}">한택스 공식 홈페이지</a></li><li><a href="${MAIN}about/">담당 세무사 소개</a></li><li><a href="${MAIN}privacy/">개인정보처리방침</a></li><li><a href="${KAKAO}" target="_blank" rel="noopener" data-loc="footer">카카오톡 상담</a></li></ul>
</div><p class="copy">${OPEN?'':'공개 전 미리보기입니다. '}일반적인 안내이며, 실제 세금과 절차는 사실관계에 따라 달라질 수 있습니다. © 2027 HanTax</p></div></footer>
<div class="bar"><a class="btn main" href="${bh}" data-loc="bar">${bt}</a></div>
<script src="${R}next.js?v=${VER}"></script>
</body>
</html>
`;}

for(const p of P){const f=path.join(OUT,p.dir,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,page(p).replace(/<!DOCTYPE html>\n/,'<!DOCTYPE html>\n<!-- next/build.js 가 만든 파일입니다. 직접 고치지 마세요 -->\n'));}
const sm=path.join(OUT,'sitemap.xml'),day=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
if(OPEN) fs.writeFileSync(sm,`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${P.filter(p=>!p.draft).map(p=>`  <url><loc>${BASE+p.dir}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
else fs.rmSync(sm,{force:true});
console.log(`한택스 NEXT ${OPEN?'공개판':'미리보기'} ${P.length}쪽 → ${OUT} (${BASE})`);
