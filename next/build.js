// 한택스 NEXT 페이지를 만듭니다. 내용을 고치고 저장소 맨 위에서 `node next/build.js` (`node assets/menu-build.js` 를 실행해도 함께 만들어집니다)
// 디자인은 공식 홈페이지의 style.css 를 그대로 쓰고, 메뉴와 바닥글은 NEXT 것을 따로 둡니다(아래 MENU, FOOT). next.css 에는 공식 홈페이지에 없는 것만 있습니다.
// 계산기 5개(tools/)와 상담 신청서(consult/), 설립 신청서(apply/)는 공식 페이지의 입력 칸과 글을 가져와 메뉴와 단추만 바꿔 만듭니다(아래 BORROW).
//   계산식과 화면 동작은 assets/page/ 의 같은 파일을 두 곳이 함께 씁니다. 공식 페이지의 글이나 입력 칸을 고쳤으면 이 파일을 한 번 실행해야 NEXT 에도 들어갑니다.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),C=require('../assets/incorporation-core.js'),{view}=C,{bars}=require('./next.js');
// 법인설립 가격 정책: 금액은 assets/setup-core.js, 문장과 자주 묻는 질문은 assets/setup-build.js
const SB=require('../assets/setup-build.js'),{S,W,QA,qa}=SB,PO=S.POLICY;

// ★ 기본 주소. 도메인을 따로 연결하면 여기만 바꿉니다 (예: https://next.hantax47.com/)
//   계산기와 신청서가 모두 NEXT 안에 있어 넣은 값을 넘기는 방식(sessionStorage, 같은 주소에서만 보임)은 그대로 됩니다.
//   그때 함께 볼 것: 포털 로그인과 진행현황, 접수 서버(GAS)의 들어온 곳 기록, 방문 통계(ga.js 의 도메인)와 광고 전환, 서치콘솔 등록과 sitemap, 공식 홈페이지에서 오는 링크
const BASE=process.env.NEXT_BASE||'https://www.hantax47.com/next/';
// ★ 공개 스위치. false: 검색 제외, 방문 통계 끔, 맨 아래에 미리보기 표시 / true: 모두 켜고 sitemap.xml 생성
const OPEN=process.env.NEXT_OPEN==='1'||false;
// ★ 세무사 검토. 전환 방법의 법 조문 설명은 검토자와 검토일을 적어야(예: ['한진식 세무사','2027-01-20']) 공개판에 나옵니다. 그 전에는 미리보기에만 보입니다
const LAW_REVIEW=null;
// ★ 계산기와 본문을 세무사가 모두 검토한 날. 적으면(예: '2027-01-20') 첫 화면의 세무사 이름 옆에 검토 기준일이 나옵니다. 실제로 검토를 마친 뒤에만 적습니다
const REVIEWED='';
const OUT=process.env.NEXT_OUT||__dirname;
const VER=7;   // next.css, next.js 를 고치면 1 올립니다
const CORE=2;  // assets/incorporation-core.js, incorporation-result.css 를 고치면 1 올립니다 (tools/incorporation.html 도 같이)

const ROOT=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(ROOT,f),'utf8').replace(/\r\n/g,'\n');
const V=Object.fromEntries([...read('assets/menu-build.js').match(/const V=\{([^}]+)\}/)[1].matchAll(/(\w+):(\d+)/g)].map(m=>[m[1],m[2]]));
const MAIN='https://www.hantax47.com/',KAKAO='http://pf.kakao.com/_xmsaxmV/chat',TEL='0507-1361-6622';
// 본문의 %M% 는 공식 홈페이지, %R% 는 NEXT 첫 화면까지의 주소로 바뀝니다. 공식 홈페이지로 가는 링크는 아래 OUT_OK 에 적은 곳만 되고, 새 창으로 열리며 ↗ 표시가 붙습니다.
// from 은 어느 페이지에서 넘어왔는지이며 %K% 가 그 페이지 이름으로 바뀝니다. 돌아가는 주소는 next.js 의 FROM 에 정해 둔 것만 씁니다
// 메뉴와 바닥글처럼 모든 페이지에 같이 나오는 곳은 %R%consult/, %R%apply/ 만 적으면 page() 가 그 페이지의 service 와 from 을 붙입니다
const consult=svc=>`%R%consult/?${svc?`service=${svc}&amp;`:''}from=next/%K%`;
const calc=()=>'%R%tools/conversion/';
const apply=()=>'%R%apply/?from=next/%K%';
const col=s=>`%M%column/${s}.html`;
const ext=(t,h,c='',a='')=>`<a${c?` class="${c}"`:''} href="${h}"${a}>${t}</a>`;
const svg=p=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
  build:svg('<path d="M5 21V5l8-2v18M13 9l6 2v10M3 21h18M8 8h2M8 12h2M8 16h2M16 14v0M16 17v0"/>'),
  swap:svg('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'),
  check:svg('<path d="M9 4h6v3H9zM9 5H6v16h12V5h-3M9 14l2 2 4-4"/>'),
  scale:svg('<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>'),
  doc:svg('<path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h4"/>'),
  flow:svg('<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><path d="M5 8v8M10 6h10M10 12h10M10 18h10"/>'),
  chart:svg('<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>'),
};
const BY=`<p class="n-by"><a href="#tax-accountant">한진식 세무사 · 여의도 한택스</a>${REVIEWED?`<span>세무 내용 검토 기준일 ${REVIEWED.replace(/-/g,'.')}</span>`:''}</p>`;
const strip=s=>s.replace(/<[^>]+>/g,'');

/* ---------- 간편 계산기 ---------- */
// full: 법인전환 페이지(감면·카드 매출·결과표까지), 아니면 첫 화면용(두 금액만)
const REDUCE=read('tools/incorporation.html').match(/<select id="i-reduce">([\s\S]*?)<\/select>/)[1].trim();
const LEGEND='<p class="n-leg"><span><i class="t"></i>세금</span><span><i class="i"></i>보험료</span><span><i class="c"></i>대표자가 받는 돈</span><span><i class="l"></i>회사에 남는 돈</span></p>';
const money=(k,t,s,v,max)=>`<div class="n-f"><label for="n-${k}">${t} <small>${s}</small></label><div class="n-unit"><input type="text" id="n-${k}" inputmode="numeric" autocomplete="off" value="${v.toLocaleString('ko-KR')}"><span>원</span></div><p class="n-kr" id="n-${k}-kr">${C.manwon(v)}</p><input type="range" id="n-${k}-s" aria-label="${t} 막대로 고르기" min="${k==='income'?10000000:5000000}" max="${max}" step="5000000" value="${v}"></div>`;
function calcBox(full){
  return `<div class="n-calc" id="calc-box">
    <div class="n-ch"><h2>개인·법인 간편 비교</h2><p>2027년 세율 기준 · 처음 금액은 예시입니다</p></div>${full?'<div class="n-undo" id="n-undo" hidden><p id="n-undo-t" tabindex="-1" role="status"></p><button type="button" id="n-undo-b">원래 금액으로 되돌리기</button></div>':''}
    ${money('income','연간 사업이익','매출에서 비용을 뺀 금액',150000000,1000000000)}
    ${money('salary','전환 후 대표자 예상 연봉','법인에서 받을 급여',60000000,150000000)}
${full?`    <div class="n-f"><label for="n-red">현재 세액감면</label><select id="n-red">${REDUCE}</select></div>
    <div class="n-f" id="n-redc-box" hidden><label for="n-redc">법인전환 후 세액감면</label><select id="n-redc"><option value="unknown">잘 모르겠습니다 (두 경우 모두 보기)</option><option value="same">같은 감면율을 받는다고 가정</option><option value="none">감면을 받지 못한다고 가정</option><option value="other">다른 감면율을 받는다고 가정</option></select>
      <div id="n-redo-box" hidden><label for="n-redo">법인에 적용할 감면율</label><select id="n-redo">${REDUCE}</select></div><p class="n-tiny">${C.RED_NOTE}</p></div>
    <details class="n-more" id="n-more"><summary>추가 조건 입력</summary><div class="n-f" id="n-red0-box"><label for="n-red0">법인전환 후 세액감면 <small>받을 수 있다고 가정할 때만</small></label><select id="n-red0">${REDUCE}</select></div><div class="n-f"><label for="n-card">1년 카드·현금영수증 매출 <small>부가세 포함, 소비자 상대 업종만</small></label><div class="n-unit"><input type="text" id="n-card" inputmode="numeric" autocomplete="off"><span>원</span></div><p class="n-kr" id="n-card-kr"></p></div>
      <div class="n-f"><label for="n-over">작년 전체 매출 <small>부가세 제외</small></label><select id="n-over"><option value="0">10억 원 이하</option><option value="1">10억 원 초과 (카드 매출 공제 대상 아님)</option></select></div></details>
`:''}    <p class="n-err" id="n-err" role="alert"></p>
    <button type="button" class="btn btn-primary n-see" id="n-see">결과 보기</button>
    <div id="n-out">
      <h3 class="n-oh">핵심 결과</h3>
      <div id="n-key" aria-live="polite"></div>
      <h3 class="n-oh">사업이익이 어디로 가는지</h3>
      <div class="n-vs"><div><p><span>개인사업자 유지</span><b id="n-p-total"></b></p><div id="n-p-bar"></div></div><div><p><span>법인전환</span><b id="n-c-total"></b></p><div id="n-c-bar"></div></div></div>
      ${LEGEND}
${full?`      <details class="n-more" data-wide><summary>세금과 보험료 비교표 보기</summary><table class="n-res"><thead><tr><th scope="col">1년 기준</th><th scope="col">개인 유지</th><th scope="col">법인전환</th></tr></thead><tbody>
        <tr><th scope="row">예상 세금</th><td id="n-p-tax"></td><td id="n-c-tax"></td></tr>
        <tr class="s"><th scope="row">법인세</th><td>없음</td><td id="n-c-corp"></td></tr>
        <tr class="s"><th scope="row">대표자 소득세</th><td>위 금액과 같음</td><td id="n-c-per"></td></tr>
        <tr><th scope="row">건강보험·국민연금</th><td id="n-p-ins"></td><td id="n-c-ins"></td></tr>
        <tr id="n-card-row" hidden><th scope="row">카드 매출 공제</th><td id="n-p-card"></td><td>없음</td></tr>
        <tr class="k"><th scope="row">대표자 실제 수령액</th><td id="n-p-cash"></td><td id="n-c-cash"></td></tr>
        <tr class="k"><th scope="row" id="n-left-t">법인에 남는 자금</th><td>없음</td><td id="n-c-left"></td></tr></tbody></table><p class="n-tiny" id="n-red-is"></p></details>
`:''}    </div>
    <ul class="n-warn"><li>넣으신 조건으로 계산한 <b>추정치</b>입니다.</li><li>법인에 남는 자금은 회사 돈이며, 대표님의 실수령액과 다릅니다.</li><li>법인으로 바꿀 때 한 번 드는 비용은 들어 있지 않아 따로 검토해야 합니다.</li><li>배당이나 퇴직금으로 받으실 때의 세금은 따로 붙습니다.</li><li>넣으신 금액은 서버로 전송되지 않고 이 브라우저 안에서만 계산합니다.</li></ul>
${full?`    <details class="n-more"><summary>계산에 쓴 기준 보기</summary><ul><li>다른 소득은 없다고 보았고 부양가족 같은 소득공제는 넣지 않았습니다.</li><li>보험료는 국민연금과 건강보험(장기요양 포함)입니다. 법인은 회사가 내는 몫까지 더했습니다.</li><li>개인사업자 건강보험료는 사업이익으로만 계산했습니다. 재산에 따라 더 나올 수 있습니다.</li><li>감면은 개인과 법인을 따로 계산합니다. 법인 감면을 모르겠다고 하시면 받지 못하는 경우로 계산하고, 같은 감면율을 받는 경우를 함께 보여 드립니다.</li><li>감면율은 비교를 위한 가정입니다. 감면을 많이 받아도 법에서 정한 최소한의 세금(최저한세)은 내야 할 수 있는데, 그 금액은 계산에 넣지 않았습니다.</li><li>법인에 남는 자금은 사업이익에서 급여, 회사 부담 보험료, 법인세를 뺀 금액입니다. 이익보다 많이 나가면 추가 필요 자금으로 보여 드립니다.</li></ul></details>
    ${ext('계산 과정까지 자세히 보기',calc('conversion'),'btn btn-ghost n-w',' data-svc="calc-incorporation" data-loc="next-calc"')}
`:`    ${ext('개인·법인 세금 비교하기','%R%conversion/#calc','btn btn-primary n-w',' data-svc="next-conversion" data-loc="home-calc"')}
`}  </div>`;
}

/* ---------- 누가 무엇을 하는지 ---------- */
const LANE={
  setup:[['검토','하시려는 사업과 생각하시는 지역을 알려 주세요.','사업자등록이 되는 주소와 업종인지, 창업감면 조건에 맞는지 먼저 봅니다.',''],
    ['견적 확인','설립 비용과 월 기장료를 확인하고 진행 여부를 정해 주세요. 진행하시면 공과금과 설립 수수료를 먼저 내 주세요.','공과금과 설립 수수료, 월 기장료를 나누어 견적을 보내 드립니다.',''],
    ['자료 준비','자본금 잔액증명서와 주주·임원 정보를 준비해 주세요.','','등기 서류를 만듭니다.'],
    ['전자서명','인증서로 서명해 주세요. 인증서가 없는 분은 인감 서류를 내시면 됩니다.','','전자서명을 요청하고 사람마다 필요한 서류를 안내합니다.'],
    ['등기 접수','','','등기소에 설립 등기를 접수합니다.'],
    ['등기 완료','법인 명의로 임대차계약서를 다시 써 주세요.','','정관, 주주명부, 등기부등본, 법인인감을 보내 드립니다.'],
    ['사업자등록 완료','홈택스에서 수임동의를 해 주세요. 인허가 업종은 허가증을 먼저 보내 주세요.','세무서에 사업자등록을 신청하고 사업자등록증 사본을 보내 드립니다.','']],
  conversion:[['사업 현황 확인','업종과 한 해 이익을 대략 알려 주세요.','지금 하시는 사업과 전환을 생각하신 이유를 듣습니다.',''],
    ['신고자료 및 자산 검토','요청드린 자료를 보내 주세요.','신고서, 직원, 자산, 계약, 감면을 확인합니다.',''],
    ['개인 유지·법인전환 비교 상담','생활비와 앞으로의 계획을 알려 주세요.','개인으로 남을 때와 법인으로 바꿀 때를 나란히 설명합니다.',''],
    ['전환 여부 및 방법 결정','전환, 개인 유지, 보류 가운데 정해 주세요.','비용과 일정을 정리해 드립니다.',''],
    ['법인설립과 사업 이전','서명하시고 거래처와 직원에게 알려 주세요.','사업을 넘기는 계약을 검토하고 사업자등록을 진행합니다.','법인설립 등기를 맡습니다.'],
    ['기존 사업자 정리 및 완료 확인','통장, 카드, 계약 명의가 바뀌었는지 확인해 주세요.','기존 사업자 정리와 남은 신고를 확인합니다.','']],
};
// 휴대폰에서 제목 아래에 먼저 보이는 한 줄
const GIST={setup:['주소, 업종, 창업감면 조건 보기','공과금과 수수료를 나눈 견적','잔액증명서와 주주·임원 정보','인증서나 인감 서류로 서명','등기소에 설립 등기 접수','등기부등본, 정관, 법인인감 받기','세무서에 신청하고 등록증 받기'],
  conversion:['업종과 한 해 이익 이야기하기','신고서, 직원, 자산, 감면 확인','개인으로 남을 때와 나란히 비교','전환, 유지, 보류 가운데 결정','등기, 사업을 넘기는 계약, 사업자등록','명의 변경과 남은 신고 확인']};
const acc=(t,s)=>`<button type="button" class="n-acc">${t}<small>${s}</small></button>`;
const lane=k=>`<table class="n-lane"><thead><tr><th scope="col">순서</th><th scope="col">고객</th><th scope="col">한택스</th><th scope="col">협력 법무법인</th></tr></thead><tbody>${LANE[k].map(([t,...w],i)=>`<tr><th scope="row"><i>${i+1}</i>${acc(t,GIST[k][i])}</th>${w.map((x,j)=>x?`<td data-w="${['고객','한택스','협력 법무법인'][j]}">${x}</td>`:'<td class="e"></td>').join('')}</tr>`).join('')}</tbody></table>`;
const DAYS='전자서명을 마친 뒤 등기까지 보통 2~3일, 등기가 끝난 뒤 사업자등록까지 2~3일 걸립니다. 자료를 준비하는 기간까지 더하면 영업일로 7~10일입니다. 업종이나 현장 확인에 따라 더 걸릴 수 있습니다.';
const HOLD='비교한 뒤 개인으로 남기로 하시거나 나중으로 미루셔도 됩니다. 그때는 4번에서 상담을 마칩니다.';

/* ---------- 진행현황 예시 (가상) ---------- */
// 로그인, 자료 제출, 알림은 아직 없습니다. 연동할 때는 이 자료 모양(단계, 지금 하실 일, 담당자가 하는 일, 자료, 이력)을 포털 값으로 바꿉니다
const CASE={
  setup:{kind:'법인설립',name:'(주)한택스샘플',now:4,who:['한택스','고객','고객','고객','협력 법무법인','협력 법무법인','한택스'],
    me:'협력 법무법인에서 보낸 전자서명 요청을 확인해 주세요.',due:'1월 15일까지',staff:'법무법인이 서명 여부를 확인하고 있습니다. 모두 서명하시면 등기를 접수합니다.',
    docs:[['잔액증명서','확인 완료'],['주주·임원 정보','확인 완료'],['임대차계약서','등기 뒤 제출']],log:['1월 12일 전자서명 요청','1월 8일 자료 확인','1월 5일 견적 확인'],
    next:'등기는 협력 법무법인 담당자가, 사업자등록은 한택스 담당자가 맡습니다. 서명이 끝나면 등기 접수로 넘어갑니다.',talk:'설립 서류 준비가 끝났습니다. 협력 법무법인에서 보내드린 전자서명 요청을 확인해 주세요.'},
  conversion:{kind:'법인전환',name:'한택스샘플상점',now:2,who:['한택스','고객','한택스','고객','한택스·법무법인','한택스'],
    me:'사업용 차량이 할부인지 리스인지 확인해 알려 주세요.',due:'1월 20일까지',staff:'보내 주신 신고서로 개인으로 남을 때와 법인으로 바꿀 때를 비교할 준비를 하고 있습니다.',
    docs:[['지난해 신고서','확인 완료'],['직원 명단','확인 완료'],['차량 계약서','요청 중']],log:['1월 13일 추가 자료 요청','1월 11일 신고서 확인','1월 6일 현황 상담'],
    next:'한택스 담당자가 맡습니다. 자료를 확인하면 개인 유지와 법인전환을 비교하는 상담 날짜를 잡습니다.',talk:'업무 진행에 필요한 추가 확인 사항이 있습니다. 요청 목록과 제출 방법을 확인해 주세요.'},
};
function app(k,full){
  const d=CASE[k],st=LANE[k],n=st.length;
  return `<div class="shot n-app"><div class="shot-bar"><i></i><i></i><i></i><span>한택스 NEXT 진행현황</span><em>가상 예시</em></div>
    <div class="n-ab"><div class="n-ah"><div><b>${d.name}</b><span>${d.kind}</span></div><p><b>${n}단계 중 ${d.now}단계</b><span>${st[d.now-1][0]}</span></p></div>
      <div class="n-pg" role="img" aria-label="${n}단계 중 ${d.now}단계 진행 중">${st.map((_,i)=>`<i${i+1<d.now?' class="d"':i+1===d.now?' class="n"':''}></i>`).join('')}</div>
      <div class="n-ag"><ol class="n-tl">${st.map((s,i)=>`<li${i+1<d.now?' class="d"':i+1===d.now?' class="n" aria-current="step"':''}><b>${s[0]}</b><span>${i+1<d.now?'완료':i+1===d.now?'진행 중':d.who[i]}</span></li>`).join('')}</ol>
        <div><div class="n-me"><h3>지금 하실 일</h3><p>${d.me}</p><span>${d.due}</span></div>
          <div class="n-st"><h3>담당자가 하는 일</h3><p>${d.staff}</p></div>${full?`
          <div class="n-st"><h3>자료 제출 내역</h3><ul>${d.docs.map(([a,b])=>`<li><span>${a}</span><b${b==='확인 완료'?' class="ok"':''}>${b}</b></li>`).join('')}</ul></div>
          <div class="n-st"><h3>진행 이력</h3><ul>${d.log.map(x=>`<li><span>${x}</span></li>`).join('')}</ul></div>`:''}</div></div></div></div>`;
}
const SOON='가상 회사로 만든 예시 화면입니다. 고객별 진행현황, 자료 제출, 알림은 아직 준비하고 있습니다.';

/* ---------- 담당 세무사 ---------- */
const prof=(h,ps)=>`<section class="sec" id="tax-accountant"><div class="wrap row n-prof">
  <figure><img src="%M%assets/photo1.png" alt="한진식 세무사" width="446" height="441" loading="lazy"><figcaption><b>한진식 세무사</b><span>나이스원세무법인 스마트지점 대표</span></figcaption></figure>
  <div><span class="eyebrow">담당 세무사</span><h2>${h}</h2><p>${ps[0]}</p>
    <details class="n-fold n-pf" data-wide><summary>담당 세무사 소개 더 보기</summary>${ps.slice(1).map(p=>`<p>${p}</p>`).join('')}
    <ul class="n-cv"><li>2010년 제47회 세무사시험 합격</li><li>연세대학교 법무대학원 조세전공 수료</li><li>서울 여의도에서 500여 회사의 세무를 맡고 있습니다</li></ul></details>
    ${ext('담당 세무사 자세히 보기','%M%about/','btn btn-ghost',' data-loc="next-profile"')}</div></div></section>`;

/* ---------- 한택스북 (실제 화면, 가상 업체 자료) ---------- */
const HB=[['sales','매출과 매입 관리','홈택스에서 조회되는 매출과 지출을 작년 같은 달과 비교합니다.','biz','대시보드'],
  ['pnl','월별 손익 확인','매달 결산한 손익계산서로 그달에 남은 이익을 봅니다.','pnl-detail','재무제표',1],
  ['tax','예상 세금 확인','부가세와 법인세로 얼마를 준비해야 하는지 계산 근거와 함께 봅니다.','tax','예상세금'],
  ['ar','미수금 관리','거래처별로 받지 못한 금액과 오래된 외상을 봅니다.','ar','외상잔액',1],
  ['pay','직원 및 급여 관리','직원 명부와 이달 급여, 급여대장을 확인합니다.','pay','이달급여'],
  ['due','세무일정과 준비사항 안내','다가오는 신고와 담당자가 요청한 자료를 첫 화면에서 안내합니다.','home','홈']];
const HBN='한택스에 기장을 맡기신 회사가 쓰는 화면입니다. <b>매달 결산</b> 표시가 있는 화면은 통장과 카드를 연결해 매달 결산까지 맡기신 회사가 보실 수 있습니다. 기장료는 설립·전환 비용과 별도입니다.';
const HBB=from=>`<div class="btns">${ext('한택스북 자세히 보기','%M%hantaxbook/','btn btn-primary',` data-svc="hb" data-loc="next-${from}"`)}${ext('세무기장 서비스 보기','%M%bookkeeping/','btn btn-ghost',` data-svc="book" data-loc="next-${from}"`)}</div>`;
const phone=(f,t,hide)=>`<figure class="n-ph" id="hb-${f}"${hide?' hidden':''}><img src="%M%assets/htb/${f}.webp" alt="한택스북 ${t} 화면, 가상 업체의 예시 자료" width="600" height="1298" loading="lazy"></figure>`;
const wide=(f,t)=>`<div class="shot"><div class="shot-bar"><i></i><i></i><i></i><span>한택스북 · ${t}</span></div><img src="%M%assets/hero/hb_${f}-1120.webp" srcset="%M%assets/hero/hb_${f}-480.webp 480w,%M%assets/hero/hb_${f}-800.webp 800w,%M%assets/hero/hb_${f}-1120.webp 1120w" sizes="(max-width:880px) 92vw,520px" alt="한택스북 ${t} 화면, 가상 업체의 예시 자료" width="1120" height="592" loading="lazy"></div>`;
const hbRow=(h,lead,pics,l,from)=>`<section class="sec soft" id="after"><div class="wrap"><div class="n-hd"><span class="eyebrow">설립 이후</span><h2>${h}</h2><p class="lead">${lead}</p></div>
  <div class="n-duo">${pics.map(([f,t])=>wide(f,t)).join('')}</div><p class="shot-note">실제 한택스북 화면이며 가상 업체의 예시 자료입니다</p>
  <details class="n-fold" data-wide><summary>이 화면들에서 볼 수 있는 것</summary><dl class="n-dl">${l.map(([t,d,m])=>`<div><dt>${t}${m?' <em>매달 결산</em>':''}</dt><dd>${d}</dd></div>`).join('')}</dl><p class="n-note">${HBN}</p></details>${HBB(from)}</div></section>`;

/* ---------- 법인전환: 확인할 것, 방법, 사례 ---------- */
const CHECK=[['직원이 있습니다','직원 승계','근로관계 이전과 퇴직금, 4대보험 처리 검토'],
  ['기존 거래처 계약이 있습니다','거래처 계약','계약서 명의와 세금계산서를 발행하는 사업자가 바뀌는 날 확인'],
  ['사업용 차량이 있습니다','사업용 차량','명의변경 비용과 할부·리스 계약 승계 검토'],
  ['사업용 부동산이 있습니다','사업용 부동산','옮길 때 생기는 양도소득세와 취득세, 세금을 미루는 특례 검토'],
  ['사업자 대출이 있습니다','사업자 대출','금융기관의 승계 가능 여부와 필요 조건 확인'],
  ['임대차보증금이 있습니다','임대차보증금','건물 주인의 동의와 법인 명의 계약서 다시 쓰기 확인'],
  ['창업 관련 감면을 받고 있습니다','창업감면','법인이 남은 감면 기간을 이어받을 수 있는지 확인'],
  ['고용 관련 세액공제가 있습니다','고용 관련 세액공제','아직 쓰지 못한 공제와 직원 수 유지 조건 확인'],
  ['인허가가 필요한 업종입니다','인허가','법인 명의로 넘길 수 있는지, 새로 받아야 하는지 확인'],
  ['재고자산이나 기계장치가 있습니다','재고와 기계장치','넘기는 금액과 부가세 처리 검토'],
  ['영업권 평가를 검토하고 싶습니다','영업권','평가 방법과 대가를 받을 때의 세금 검토']];
const WAY=[['전환 방식','사업을 법인으로 어떻게 옮길지',[
    ['신규 법인설립 후 사업 이전|새 계약부터 법인으로 옮기는 방법','법인을 먼저 세우고 새 계약부터 법인으로 옮깁니다. 기존 사업은 차례로 정리합니다.','자산과 계약이 많지 않은 사업, 새로 시작하는 사업이 섞여 있는 경우','재고나 설비를 하나씩 넘기면 부가세가 붙습니다. 두 사업자가 함께 있는 동안 매출을 나누지 않도록 기준을 정해야 합니다.'],
    ['사업양수도 방식|자산, 부채, 계약을 계약서로 넘기는 방법','개인사업자와 법인이 계약을 맺고 자산, 부채, 계약을 넘깁니다.','거래처, 직원, 설비를 그대로 이어 가야 하는 경우','대표님과 법인 사이의 거래라 가격을 시세에 맞게 정해야 합니다. 대금을 언제 어떻게 줄지도 계약서에 적습니다.'],
    ['포괄적 사업양수도 검토|사업을 통째로 넘겨 부가세 없이 옮기는 방법','사업양수도 가운데 그 사업의 권리와 의무를 통째로 넘기는 경우입니다. 요건에 맞으면 부가세 없이 넘깁니다.','사업 전체를 한 번에 옮기려는 경우','직원이나 대출처럼 빼고 넘기는 것이 있으면 인정되지 않을 수 있습니다. 계약서를 쓰기 전에 확인해야 합니다.'],
    ['현물출자 방식|부동산이나 설비를 자본금으로 넣는 방법','부동산이나 설비를 돈 대신 자본금으로 넣어 법인을 세웁니다.','부동산처럼 금액이 큰 자산이 있는 경우','재산을 평가하고 확인받는 절차가 있어 시간과 비용이 더 듭니다.']]],
  ['세제 특례','옮길 때 생기는 세금을 줄이거나 미룰 수 있는지',[
    ['조특법상 법인전환 특례 검토|부동산 양도소득세를 나중으로 미루는 제도','사업용 부동산을 법인으로 옮길 때 생기는 양도소득세를 지금 내지 않고 미루는 제도입니다.','사업용 토지나 건물이 있는 경우','법인의 자본금과 넘기는 방법, 기한이 정해져 있습니다. 전환한 뒤 몇 년 동안 지켜야 할 조건도 있습니다.']]],
  ['영업권 평가','그동안 쌓은 사업의 가치를 얼마로 볼지',[
    ['영업권 평가 및 이전 검토|쌓아 온 사업의 가치를 대가로 받는 방법','단골과 거래처, 인지도 같은 사업의 가치를 평가해 법인에 넘기고 대가를 받습니다.','이익이 꾸준히 나는 사업','평가액은 최근 이익에 따라 달라지고 나오지 않을 수도 있습니다. 대표님이 받는 대가에는 소득세가 붙습니다. 감정평가가 필요하면 감정평가법인이 진행합니다.']]]];
const LAW=[['포괄적 사업양수도','사업장별로 그 사업에 관한 모든 권리와 의무를 넘기면 부가세를 매기는 거래로 보지 않습니다. 일반 거래 밖에서 생긴 미수금과 미지급금은 빼고 넘겨도 됩니다.','부가가치세법 제10조, 시행령 제23조'],
  ['양도소득세 이월과세','새 법인의 자본금이 기존 사업장의 순자산가액 이상이어야 하고, 사업양수도라면 법인설립일부터 3개월 안에 모두 넘겨야 합니다. 주택과 소비성서비스업은 대상이 아닙니다. 설립등기일부터 5년 안에 사업을 그만두거나 주식을 절반 이상 처분하면 미룬 세금을 냅니다.','조세특례제한법 제32조, 시행령 제29조'],
  ['남은 감면과 공제','위 이월과세 요건에 맞게 전환하면 창업감면의 남은 기간과 아직 쓰지 못한 세액공제를 법인이 이어받을 수 있는 경우가 있습니다.','조세특례제한법 제32조 제4항, 제31조 제4항~제6항'],
  ['취득세 감면','위 이월과세 대상인 사업용 고정자산은 2027년 말까지 취득세를 줄여 주는 규정이 있습니다. 부동산 임대업과 공급업은 빠지고, 5년 안에 사업을 그만두거나 자산이나 주식을 처분하면 다시 냅니다.','지방세특례제한법 제57조의2 제4항'],
  ['영업권 대가의 세금','영업권만 넘기고 받은 대가는 기타소득이며 받은 금액의 60%를 경비로 빼 줍니다. 사업용 부동산과 함께 넘기면 양도소득세로 봅니다.','소득세법 제21조·제94조, 시행령 제87조']];
const ways=()=>`<table class="n-ways"><thead><tr><th scope="col">방법</th><th scope="col">특징</th><th scope="col">검토 대상</th><th scope="col">주의사항</th></tr></thead>${WAY.map(([g,s,l],i)=>`<tbody><tr class="g"><th colspan="4" scope="colgroup"><b>${i+1}. ${g}</b><span>${s}</span></th></tr>${l.map(([t,a,b,c])=>`<tr><th scope="row">${acc(...t.split('|'))}</th><td data-w="특징">${a}</td><td data-w="검토 대상">${b}</td><td data-w="주의사항">${c}</td></tr>`).join('')}</tbody>`).join('')}</table>
  <div class="n-tools">${ext('포괄양수도 점검하기','%R%tools/business-transfer/','',' data-svc="calc-transfer" data-loc="next-ways"')}${ext('영업권 계산하기','%R%tools/goodwill/','',' data-svc="calc-goodwill" data-loc="next-ways"')}</div>${LAW_REVIEW||!OPEN?`
  <details class="n-law"><summary>요건과 근거 법령 보기${LAW_REVIEW?'':' <em>세무사 검토 전 초안, 공개판에는 나오지 않음</em>'}</summary><dl>${LAW.map(([t,d,s])=>`<div><dt>${t}</dt><dd>${d}<small>${s}</small></dd></div>`).join('')}</dl><p>${LAW_REVIEW?`${LAW_REVIEW[0]} 검토 · ${LAW_REVIEW[1]}`:'2027년 1월 시행 법령을 기준으로 정리했습니다.'}</p></details>`:''}`;
// 가상 사례. 금액은 페이지를 만들 때 계산기와 같은 계산식으로 냅니다 (r2: 법인에 적용하는 감면)
const won=C.manwon;
const SNAME=['생활비 중심','재투자 중심','창업감면 적용'];
const SAMPLE=[['이익을 대부분 생활비로 쓰는 경우',100000000,90000000,0,0,(p,c)=>`이익을 거의 다 급여로 받으면 1년 차이가 약 ${won(p.total-c.total)}입니다. 전환 비용과 법인 기장료까지 빼고 나면 남는 것이 크지 않을 수 있습니다.`],
  ['이익을 회사에 남겨 재투자하는 경우',300000000,80000000,0,0,(p,c)=>`세금과 보험료는 많이 줄지만 대표님이 받는 돈도 ${won(p.cash)}에서 ${won(c.cash)}으로 줄어듭니다. ${won(c.left)}은 회사 돈이라, 사업에 다시 쓸 계획이 있을 때 의미가 있습니다.`],
  ['창업감면을 받고 있는 개인사업자',100000000,60000000,50,0,(p,c)=>`법인이 감면을 이어받지 못하면 세금만 놓고는 ${won(c.tax-p.tax)} 더 냅니다. 감면이 끝나는 해와 이어받는 조건을 먼저 확인해야 합니다.`]];
const sample=()=>`<div class="n-tabs n-only" data-pick="case-list" role="group" aria-label="가상 사례 고르기">${SNAME.map((t,i)=>`<button type="button" aria-pressed="${!i}"><span>사례 ${i+1}</span>${t}</button>`).join('')}</div><div class="n-cases" id="case-list">${SAMPLE.map(([t,inc,sal,r1,r2,say],i)=>{const p=view(C.incorporation(inc,r1,sal,true,0)[0]),c=view(C.incorporation(inc,r2,sal,true,0)[1]),w=n=>won(n).replace(/ 원$/,''),
  tr=(n,a,b)=>`<tr><th scope="row">${n}</th><td>${a}</td><td>${b}</td></tr>`;
  return `<article${i?'':' class="on"'}><p class="n-tag">가상 사례 ${i+1}</p><h3>${t}</h3><p class="n-as">사업이익 ${won(inc)} · 전환 후 연봉 ${won(sal)} · ${r1?`개인 창업감면 ${r1}%, 법인은 감면 없음`:'감면 없음'}</p>
    <div class="n-vs"><div><p><span>개인 유지</span></p>${bars(p)}</div><div><p><span>법인전환</span></p>${bars(c)}</div></div>
    <table class="n-res"><thead><tr><th scope="col">1년, 원</th><th scope="col">개인 유지</th><th scope="col">법인전환</th></tr></thead><tbody>${tr('세금',w(p.tax),w(c.tax))}${tr('보험료',w(p.ins),w(c.ins))}${tr('실제 수령액',w(p.cash),w(c.cash))}${tr('회사에 남음','없음',w(c.left))}</tbody></table><p class="n-say">${say(p,c)}</p><button type="button" class="btn btn-ghost n-w" data-case="${[inc,sal,r1,r1&&!r2?'none':'same']}" data-n="가상 사례 ${i+1}" data-loc="case${i+1}">이 조건으로 직접 계산하기</button></article>`;}).join('')}</div>${LEGEND}
  <p class="n-note">이해를 돕기 위한 <b>가상 사례</b>이며 실제 고객의 사례가 아닙니다. 2027년 세율과 보험료율로 위 계산기와 같은 방식으로 계산했습니다. 다른 소득과 소득공제, 전환 비용, 배당이나 퇴직금으로 꺼낼 때의 세금은 넣지 않았습니다.</p>`;

/* ---------- 법인설립: 세금과 공과금 예 ---------- */
// 계산식은 assets/setup-core.js 한 곳. 표는 만들 때 계산해 적습니다
const CAP=30000000,w0=n=>(n<0?'-':'')+Math.abs(Math.round(n)).toLocaleString('ko-KR')+'원',mw=n=>n%1e4?n.toLocaleString('ko-KR')+'원':n/1e4+'만 원';
function costTable(){
  const a=[0,1].map(h=>S.bill(S.pub(CAP,!!h,false).pub)),tr=(t,f,c='')=>`<tr${c?` class="${c}"`:''}><th scope="row">${t}</th>${a.map(x=>`<td>${w0(f(x))}</td>`).join('')}</tr>`;
  return `<table class="n-res n-ct"><caption>자본금 ${won(CAP)}으로 세울 때 · 2027년 기준</caption><thead><tr><th scope="col">구분</th><th scope="col">과밀억제권역 밖</th><th scope="col">과밀억제권역 안</th></tr></thead><tbody>${tr('세금과 공과금',x=>x.pub)}${tr('법인설립 수수료'+(S.vat.sum?` <small>${S.vat.sum}</small>`:''),x=>x.fee)}${tr('최초 부담액',x=>x.first,'k')}${PO.on?tr('기장료 할인 혜택',x=>-x.off,'m')+tr('할인 적용 후 설립 관련 순부담',x=>x.net,'k'):''}</tbody></table>`;
}
// 간편 계산기 (계산은 next.js, 계산식은 assets/setup-core.js)
const setupBox=()=>`<div class="n-calc" id="setup-box"><div class="n-ch"><h3>우리 회사는 얼마일까요?</h3><p>처음 금액은 예시입니다</p></div>
    <div class="n-f"><label for="s-cap">자본금</label><div class="n-unit"><input type="text" id="s-cap" inputmode="numeric" autocomplete="off" value="${CAP.toLocaleString('ko-KR')}"><span>원</span></div><p class="n-kr" id="s-cap-kr">${won(CAP)}</p></div>
    <div class="n-f"><label for="s-area">본점 지역</label><select id="s-area"><option value="1">과밀억제권역 안 (서울 전역, 인천·경기 일부)</option><option value="0">과밀억제권역 밖</option></select>
      <button type="button" class="n-find" id="s-find" aria-expanded="false">잘 모르겠어요, 주소로 찾기</button><div class="n-pop" id="s-pop" hidden></div><p class="n-judge" id="s-judge" role="status" hidden></p></div>
    <label class="n-one" id="s-ex-row"><input type="checkbox" id="s-ex"><span>산업단지 안이거나 중과 제외 업종입니다<small>해당하는지 애매하면 표시하지 마세요. 상담에서 확인해 드립니다</small></span></label>
    <p class="n-err" id="s-err" role="alert"></p>
    <div id="s-out" aria-live="polite"><table class="n-res"><tbody>
      <tr><th scope="row">등록면허세</th><td id="s-reg"></td></tr><tr><th scope="row">지방교육세</th><td id="s-edu"></td></tr><tr><th scope="row">등기신청·증명서 공과금</th><td id="s-fees"></td></tr>
      <tr class="k" data-ap hidden><th scope="row">세금과 공과금 소계</th><td id="s-pub"></td></tr><tr data-ap hidden><th scope="row">정관 공증료</th><td>별도 안내</td></tr>
      <tr><th scope="row">법인설립 수수료${S.vat.sum?` <small>${S.vat.sum}</small>`:''}</th><td id="s-fee"></td></tr>
      <tr class="k" data-nm><th scope="row">최초 예상 부담액</th><td id="s-first"></td></tr>${PO.on?'<tr class="m"><th scope="row">기장료 할인 예정액</th><td id="s-off"></td></tr><tr class="k" data-nm><th scope="row">할인 적용 후 설립 관련 순부담</th><td id="s-net"></td></tr>':''}</tbody></table>
      <p class="n-tiny" id="s-note" hidden>자본금이 10억 원 이상이면 정관 공증을 받아야 하고 설립 수수료도 따로 견적을 드립니다. 정해지지 않은 금액이 있어 전체 합계는 보여 드리지 않습니다.</p></div>
    ${ext('법인설립 상담 신청하기',consult('setup'),'btn btn-primary n-w',' id="s-go" data-loc="setup-box"')}${ext('설립비용 산출 내역 자세히 보기','%R%tools/setup/','btn btn-ghost n-w n-w2',' data-svc="calc-setup" data-loc="next-start"')}<p class="n-tiny">${S.vat.text} 넣으신 금액은 서버로 전송되지 않고, 상담 신청서에도 자동으로 들어가지 않습니다.</p></div>`;
// 기장료 할인 그래프. 할인 뒤 두 달을 더 보여 줍니다
function offChart(){
  const n=PO.months+2,f=PO.sample;
  return `<table class="n-off6"><caption>월 기장료 ${mw(f)}을 가정한 예시</caption><thead><tr><th scope="col">기간</th><th scope="col">정상 기장료 ${mw(f)}, 옅은 칸이 할인</th><th scope="col">실제 납부액</th></tr></thead><tbody>${Array.from({length:n},(_,i)=>{const o=S.offAt(i+1);return `<tr><th scope="row">${i+1}개월 차</th><td><div><i style="flex:${f-o}"></i>${o?`<b style="flex:${o}">${mw(o)}<span> 할인</span></b>`:''}</div></td><td>${mw(f-o)}</td></tr>`;}).join('')}</tbody></table>`;
}
const quitTable=()=>`<table class="n-res"><thead><tr><th scope="col">기장 유지기간</th><th scope="col">누적 할인액</th><th scope="col">추가 반환금</th></tr></thead><tbody>${Array.from({length:PO.months},(_,i)=>`<tr><th scope="row">${i+1}개월${i+1===PO.months?' 이상':''}</th><td>${mw(S.offSum(i+1))}</td><td>0원</td></tr>`).join('')}</tbody></table>`;

/* ---------- 자주 묻는 질문 ---------- */
const Q={
  home:[
    ['법인 이름만 정했는데 상담할 수 있나요?','네. 하시려는 사업과 생각하시는 지역만 알려 주셔도 됩니다. 상호나 자본금을 정하지 않으셨다면 상담에서 함께 정리합니다.'],
    ['등기와 사업자등록은 누가 맡나요?','법인등기는 협력 법무법인이 맡고, 한택스는 등기 전 세무 검토와 사업자등록을 맡습니다. 맡기실 범위와 비용은 시작하기 전에 견적으로 확인하십니다.'],
    ['개인사업자인데 새로 법인을 세우는 것과 법인전환은 다른가요?','다릅니다. 지금 하시는 사업을 법인으로 옮기면 거래처 계약, 직원, 차량과 대출까지 함께 옮길지 정해야 합니다. 지금 사업은 그대로 두고 다른 사업을 법인으로 시작하시면 법인설립 쪽을 보시면 됩니다.'],
    ['법인에 남는 돈도 제가 쓸 수 있나요?','회사 돈과 대표님 개인 돈은 나누어 보셔야 합니다. 대표님은 급여나 배당으로 받으셔야 하고, 그때 세금이 붙습니다. 생활비로 필요한 금액부터 정하시면 비교하기 쉽습니다.'],
  ],
  start:[
    ...qa('fee','first','keep','quit','only','book','zero','conv'),
    ['상호를 아직 정하지 못했는데 상담할 수 있나요?','네. 상담에서 함께 정리하시면 됩니다. 같은 시·군에 비슷한 업종의 같은 상호가 있으면 등기가 거부될 수 있어, 신청서를 쓰실 때는 후보를 2~3개 준비해 주세요.'],
    ['본점 주소는 집 주소로 해도 되나요?','할 수 있지만 업종에 따라 다릅니다. 제조업이나 건설업은 집 주소로 사업자등록이 거부될 수 있습니다. 본점 지역에 따라 설립할 때 내는 세금과 창업감면도 달라지므로 등기 전에 먼저 확인합니다.'],
    ['공동인증서가 없어 전자서명이 어려우면 어떻게 하나요?','인증서가 없는 분은 인감도장과 인감증명서 같은 서류를 협력 법무법인에 내는 방법으로 진행합니다. 사람마다 필요한 서류를 따로 안내해 드립니다.'],
    ['견적에는 어떤 업무가 들어가나요?','등록면허세 같은 공과금과 법인설립 수수료, 월 기장료를 나누어 적습니다. 인허가나 사용인감처럼 추가 업무가 있으면 금액을 따로 적습니다. 견적에 들어간 업무와 빠진 업무를 확인하신 뒤에 시작합니다.'],
  ],
  conversion:[
    ['법인으로 바꾸기 좋은 때가 정해져 있나요?','매출 하나로 정해지지 않습니다. 한 해 이익, 대표님이 생활비로 가져가실 돈, 받고 있는 감면이 언제 끝나는지를 함께 봅니다. 지금은 개인으로 두는 편이 나을 수도 있습니다.'],
    ['법인을 만들면 개인사업자는 바로 폐업하나요?','바로 폐업하지 마시고 순서를 먼저 정하세요. 거래처 계약, 임대차, 직원, 인허가를 언제 옮기는지에 따라 폐업 시점과 세금계산서를 발행하는 사업자가 달라집니다.'],
    ['대표자 급여는 얼마로 해야 하나요?','생활비로 필요한 금액부터 정하시는 것이 좋습니다. 급여가 늘면 법인세는 줄지만 대표님 소득세와 4대보험은 늘어납니다. 계산기에서 연봉을 바꿔 가며 비교해 보실 수 있습니다.'],
    ['쓰고 있는 차량과 대출은 어떻게 되나요?','차량은 명의를 옮길 때 드는 세금과 할부·리스를 넘겨받을 수 있는지를 봅니다. 대출은 은행이 법인으로 넘기는 데 동의해야 하고, 은행이 요구하는 자본금이 있는지도 미리 확인하셔야 합니다.'],
    ['지금 받는 세금 감면은 법인이 되어도 이어지나요?','감면 종류와 전환 방법에 따라 다릅니다. 창업감면, 고용 관련 공제처럼 이어받는 데 조건이 있는 것이 있어, 전환 방법을 정하기 전에 신고서로 먼저 확인합니다.'],
    ['기장 없이 법인전환만 맡길 수 있나요?','아니요. 한택스의 법인전환은 전환한 뒤 세무기장까지 함께 맡기시는 분께 해 드립니다. 기장료는 전환 비용에 들어 있지 않으며, 전환 견적과 함께 미리 안내해 드립니다.'],
  ],
};
/* ---------- 가이드 ---------- */
// 새 글은 실제 검토자와 검토일을 적어야(review:['한진식 세무사','2027-01-15']) 공개판 목록에 나옵니다. 그 전에는 미리보기에만 「검토 전 초안」으로 보입니다
const ART=[
  {slug:'name-and-address',cat:0,review:null,title:'상호·주소를 정하기 전 확인할 점',desc:'법인 상호가 겹치는지, 본점 주소로 사업자등록이 되는지 등기 전에 확인할 내용을 정리했습니다.',
   act:['설립 비용 상담 신청',consult('setup'),'setup'],
   body:`<div class="answer"><b>먼저 보실 내용</b>상호와 본점 주소는 등기부에 올라가는 내용이라, 나중에 바꾸면 변경 등기를 다시 해야 합니다. 상호는 후보를 2~3개, 주소는 사업자등록이 되는 곳인지까지 확인하고 정하세요.</div>
<h2>상호는 후보를 2~3개 준비하세요</h2>
<ul><li>같은 시·군에 비슷한 업종의 같은 상호가 있으면 등기가 거부될 수 있습니다. 업종이 다르면 같은 상호도 쓸 수 있습니다.</li><li>원하는 상호가 이미 있으면 앞뒤에 단어를 붙이는 방법이 있습니다.</li><li>한글 상호 뒤에 영문을 함께 적을 수 있지만 영문만으로는 등기할 수 없습니다.</li></ul>
<h2>주소는 사업자등록까지 생각해 정하세요</h2>
<ul><li>층과 호수까지 정확히 적어야 사업자등록을 할 수 있습니다.</li><li>집 주소로도 설립할 수 있지만 제조업이나 건설업처럼 집 주소로 사업자등록이 거부될 수 있는 업종이 있습니다.</li><li>빌린 사무실을 다시 빌려 쓰는 경우에는 건물 주인의 동의서가 필요합니다.</li></ul>
<h2>본점 지역에 따라 세금이 달라집니다</h2>
<p>수도권 과밀억제권역에 법인을 세우면 등록면허세가 무거워집니다. 창업감면도 과밀억제권역 안인지 밖인지에 따라 달라지고, 설립한 뒤에 주소를 옮겨도 되돌릴 수 없는 경우가 있습니다.</p>
<h2>정하지 못하셨어도 괜찮습니다</h2>
<p>생각하시는 업종과 지역만 알려 주시면 사업자등록이 되는지부터 함께 확인합니다.</p>`},
  {slug:'reading-the-comparison',cat:1,review:null,title:'개인과 법인 비교표 읽는 법',desc:'법인전환 계산기 결과에서 대표자가 쓸 돈, 회사에 남길 돈, 전환할 때 한 번 드는 비용을 나누어 읽는 방법입니다.',
   act:['법인전환 상담 신청',consult('conversion'),'conversion'],
   body:`<div class="answer"><b>먼저 보실 내용</b>비교표에서 세금 합계만 보시면 안 됩니다. 대표자가 쓸 돈, 회사에 남길 돈, 전환할 때 한 번 드는 비용 순서로 나누어 보세요.</div>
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
   act:['설립 비용 상담 신청',consult('setup'),'setup'],
   body:`<div class="answer"><b>먼저 보실 내용</b>첫 달에는 회사 돈과 개인 돈을 나누는 것이 먼저입니다. 법인 통장을 만들고, 대표자 급여를 언제부터 얼마로 할지 정한 뒤, 급여 다음 달 10일부터 돌아오는 신고 날짜를 적어 두세요.</div>
<h2>통장과 카드</h2>
<ul><li>사업자등록증이 나오면 법인 통장을 만듭니다. 은행마다 요구하는 서류가 다르니 가시기 전에 지점에 확인하세요.</li><li>매출은 법인 통장으로 받고, 회사 비용은 법인 통장과 법인카드로 쓰세요.</li><li>대표님 개인 돈을 회사에 넣거나 회사 돈을 가져가실 때는 이유를 적어 두세요. 이유 없이 나간 돈은 대표님이 회사에서 빌린 돈으로 봅니다.</li></ul>
<h2>대표자 급여</h2>
<ul><li>급여를 언제부터, 얼마로 할지 정합니다. 임원 보수는 정관이나 주주총회에서 정한 한도 안에서 지급합니다.</li><li>급여를 받기 시작하면 국민연금과 건강보험 직장가입 신고가 필요합니다. 보험마다 기한이 다르니 첫 급여 전에 알려 주세요.</li></ul>
<h2>첫 신고 일정</h2>
<table><tr><th>원천세</th><td>급여를 준 달의 다음 달 10일까지 신고하고 냅니다.</td></tr><tr><th>부가세</th><td>법인은 보통 1월, 4월, 7월, 10월의 25일까지 신고합니다. 설립한 달에 따라 첫 신고 달이 달라집니다.</td></tr><tr><th>법인세</th><td>사업연도가 끝난 달의 말일부터 3개월 안에 신고합니다. 12월에 끝나는 회사는 다음 해 3월 말까지입니다.</td></tr></table>
<p>신고 마지막 날이 토요일이나 공휴일이면 다음 평일까지입니다.</p>
<p>세금계산서는 법인이면 매출 크기와 상관없이 전자로 발행해야 합니다. 첫 거래 전에 발행용 인증서를 준비해 두세요.</p>`},
];
const CATS=['설립 전','법인전환','설립 후'];
const COLS=[[['법인 설립 전에 세무사랑 먼저 상담해야 하는 이유는?','company-setup-check'],['창업중소기업 세액감면, 누가 얼마나 몇 년 동안 받을 수 있나요?','startup-tax-reduction']],
  [['매출 5억 음식점, 법인으로 바꾸면 세금이 얼마나 달라지나요?','restaurant-incorporation'],['사업 포괄양수도, 직원은 어떻게 넘기나요?','business-transfer-staff']],
  [['법인사업자가 꼭 알아야 할 세무 관리, 개인사업자와 무엇이 다른가요?','corporate-basics'],['가지급금 인정이자, 왜 12월 31일까지 입금해야 하나요?','gajigeupgeum-interest']]];
const live=ART.filter(a=>!OPEN||a.review);

const faq=k=>`<div class="faq">${Q[k].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div>`;
const faqSec=k=>`<section class="sec" id="faq"><div class="wrap n-mid"><h2>자주 묻는 질문</h2>${faq(k)}</div></section>`;
const cta=(h,p,b)=>`<section class="cta"><div class="wrap"><h2>${h}</h2><p>${p}</p><div class="btns">${b}</div></div></section>`;
const two=(name,a,b)=>`<div class="n-tabs" data-tabs role="group" aria-label="${name}"><button type="button" aria-pressed="true" data-for="${a[0]}">${a[1]}</button><button type="button" aria-pressed="false" data-for="${b[0]}">${b[1]}</button></div><div id="${a[0]}">${a[2]}</div><div id="${b[0]}" hidden>${b[2]}</div>`;
const pick=(u1,u2,t1,t2,g1,g2,off='')=>`<div class="n-pick">
    <a href="${u1}" data-svc="next-setup" data-loc="pick"><i>${I.build}</i><span>법인설립</span><b>${t1[0]}</b><small>${t1[1]}</small>${off}<em>${g1} →</em></a>
    <a href="${u2}" data-svc="next-conversion" data-loc="pick"><i>${I.swap}</i><span>법인전환</span><b>${t2[0]}</b><small>${t2[1]}</small><em>${g2} →</em></a>
  </div>`;
const CARD=`<p class="n-off"><strong>${W.card[0]}</strong>${W.card[1]}<br>${W.card[2]}</p>`;
const head=(eb,h,l)=>`<section class="page-head"><div class="wrap"><span class="eyebrow">${eb}</span><h1>${h}</h1><p class="lead">${l}</p></div></section>`;
const hd=(eb,h,l='')=>`<div class="n-hd"><span class="eyebrow">${eb}</span><h2>${h}</h2>${l?`<p class="lead">${l}</p>`:''}</div>`;
const steps=l=>`<ol class="n-read">${l.map(([t,d])=>`<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol>`;
const FIRST=[['대표자 급여를 정했어요','급여를 시작하면 4대보험 가입과 다음 달 10일 원천세 신고가 이어집니다. 첫 급여 날짜를 담당자에게 알려 주세요.'],['법인 통장과 카드를 만들었어요','매출과 회사 비용은 법인 통장과 카드로만 쓰세요. 개인 돈과 섞이면 나중에 이유를 설명해야 합니다.'],['첫 신고 일정을 적어 두었어요','원천세는 급여 다음 달 10일, 부가세는 설립한 달에 따라 첫 신고 달이 다릅니다.']];

/* ---------- 계산기 (공식 홈페이지와 함께 쓰는 다섯 개) ---------- */
// src: 공식 페이지, conv: 0 설립 1 전환, go: 결과 아래 단추 (상담 신청과 돌아가기는 모두 붙습니다)
// 공식 페이지를 빌려 오기 전에 법인설립 가격부터 맞춥니다 (순서가 바뀌면 NEXT 신청서와 계산기에 예전 금액이 남습니다)
if(!process.env.NEXT_OUT) SB.stamp();
const TOOL=[
  {src:'company-setup',dir:'tools/setup/',svc:'calc-setup',conv:0,name:'법인설립 비용 계산기',say:'자본금과 주소로 처음 내실 금액 계산하기',go:[['설립 신청서 작성하기',apply()]],
   title:'법인설립 비용 계산기: 세금, 공과금과 수수료',desc:'자본금과 본점 주소로 등록면허세와 지방교육세, 등기 공과금, 한택스 설립 수수료와 기장료 할인까지 계산합니다.'},
  {src:'startup-tax-credit',dir:'tools/startup/',svc:'calc-startup',conv:0,name:'창업감면 자가진단',say:'창업중소기업 세액감면을 받을 수 있는지 확인하기',go:[],
   title:'창업감면 자가진단: 법인을 세우기 전에 확인하기',desc:'업종과 지역, 대표자 나이 같은 질문에 답하면 창업중소기업 세액감면을 받을 수 있는지와 막힐 수 있는 부분을 알려 드립니다.'},
  {src:'incorporation',dir:'tools/conversion/',svc:'calc-incorporation',conv:1,name:'법인전환 계산기',say:'개인사업자와 법인의 세금, 보험료, 받는 돈 비교하기',go:[['계산 결과 해석하기','%R%conversion/#read']],
   title:'법인전환 계산기: 개인사업자와 법인 비교',desc:'개인사업자로 남을 때와 법인으로 바꿔 대표 연봉을 정할 때의 세금과 4대보험, 실수령액을 계산 과정까지 보여 드립니다.'},
  {src:'business-transfer',dir:'tools/business-transfer/',svc:'calc-transfer',conv:1,name:'포괄양수도 자가진단',say:'사업을 통째로 넘길 때 놓친 것이 없는지 점검하기',go:[],
   title:'포괄양수도 자가진단: 법인으로 사업을 넘길 때',desc:'개인사업을 법인으로 넘길 때 부가세 없이 넘길 수 있는지, 직원과 영업권은 어떻게 처리할지 질문에 답하며 점검합니다.'},
  {src:'goodwill',dir:'tools/goodwill/',svc:'calc-goodwill',conv:1,name:'영업권 계산기',say:'사업의 영업권 가치와 넘길 때의 세금 계산하기',go:[],
   title:'영업권 계산기: 법인전환 전에 가치와 세금 보기',desc:'최근 3년 이익과 재산으로 영업권 평가액을 계산하고, 법인에 넘길 때 대표자 소득세와 법인세 절감액을 함께 봅니다.'},
];

// dir, 메뉴 표시(nav), 통계 이름(pg), 제목, 설명, 휴대폰 아래 버튼(bar), 본문
const P=[
{dir:'',pg:'next',title:'한택스 NEXT | 여의도 한택스의 법인설립·법인전환',desc:'법인을 만들기 전 세금 검토부터 설립과 전환, 이후 세무관리까지. 여의도 한택스의 법인설립·개인사업자 법인전환 안내입니다.',
 faq:'home',bar:['상담 신청하기',consult('')],body:`<section class="hero n-hero"><div class="wrap"><span class="eyebrow">여의도 한택스 · 법인설립 및 법인전환</span><h1>사업의 다음 단계,<br><em>한택스 NEXT</em></h1><p class="lead">법인을 만들기 전 세금 검토부터<br>설립과 전환, 이후 세무관리까지 함께합니다.</p>${BY}
  ${pick('%R%start/','%R%conversion/',['처음 법인을 만들고 싶어요.','설립 비용과 절차, 준비사항을 확인해 보세요.'],['법인으로 바꾸면 유리할까요?','개인사업자와 법인사업자의 세금을 비교해 보세요. 전환 비용은 사업 내용을 확인한 뒤 따로 견적을 드립니다.'],'법인설립 알아보기','법인전환 진단하기',CARD)}
</div></section>
<section class="sec" id="why"><div class="wrap n-why"><div>${hd('왜 한택스 NEXT인가요','법인을 만드는 과정부터<br><em>법인을 운영하는 과정까지</em> 생각합니다.')}</div>
  <ul><li>${I.check}<div><b>설립 전 세무 검토</b><p>업종, 사업장 주소, 창업감면 가능성을 등기하기 전에 미리 확인합니다.</p></div></li>
  <li>${I.scale}<div><b>개인사업자와 법인사업자 비교</b><p>대표자 급여와 예상 세금, 보험료, 실제로 쓸 수 있는 돈까지 비교합니다.</p></div></li>
  <li>${I.doc}<div><b>법인설립 및 사업자등록</b><p>협력 법무법인의 등기와 한택스의 사업자등록이 이어지도록 진행합니다.</p></div></li>
  <li>${I.flow}<div><b>체계적인 진행관리</b><p>신청부터 완료까지 단계를 나누어 담당자가 다음에 할 일을 안내합니다. 고객이 직접 보시는 진행현황 화면은 준비하고 있습니다.</p></div></li>
  <li>${I.chart}<div><b>설립 이후 세무관리</b><p>기장을 맡기시면 한택스가 직접 개발한 한택스북에서 매출, 손익, 예상 세금을 보실 수 있습니다.</p></div></li></ul></div></section>
<section class="sec soft" id="calc"><div class="wrap n-try"><div>${hd('간편 계산기','개인사업자에서 법인으로,<br><em>세금이 얼마나 달라질까요?</em>','연간 사업이익과 받고 싶은 연봉을 넣어 보세요. 세금만이 아니라 대표님이 받는 돈과 회사에 남는 돈까지 나누어 보여 드립니다.')}</div>${calcBox(false)}</div></section>
<section class="sec" id="steps"><div class="wrap">${hd('진행 절차','누가 어떤 일을 하는지<br><em>단계마다 나누어</em> 안내합니다.')}
  ${two('절차 고르기',['lane-setup','법인설립',`${lane('setup')}<p class="n-note">${DAYS}</p>`],['lane-conversion','법인전환',`${lane('conversion')}<p class="n-note">${HOLD}</p>`])}</div></section>
<section class="sec soft" id="progress"><div class="wrap">${hd('진행현황 미리보기','지금 어디까지 진행됐는지,<br><em>다음에 무엇을 하면 되는지.</em>',SOON)}
  ${two('예시 고르기',['ex-setup','법인설립 예시',app('setup')],['ex-conversion','법인전환 예시',app('conversion')])}
  <p class="toolall"><a href="%R%progress/">진행 예시 자세히 보기</a></p></div></section>
<section class="sec" id="after"><div class="wrap n-hb"><div>${hd('설립 이후 관리','법인설립이 끝나면,<br><em>본격적인 세무관리가 시작됩니다.</em>')}
  <div class="n-hbl" data-tabs role="group" aria-label="한택스북 화면 고르기">${HB.map(([k,t,d,f,,m],i)=>`<button type="button" aria-pressed="${!i}" data-for="hb-${f}"><b>${t}${m?' <em>매달 결산</em>':''}</b><span>${d}</span></button>`).join('')}</div>
  </div><div class="n-hbp">${HB.map(([,,,f,t],i)=>phone(f,t,i)).join('')}<p class="shot-note">실제 한택스북 화면 · 가상 업체 자료</p></div><div class="n-hbn"><p class="n-note">${HBN}</p>${HBB('home')}</div></div></section>
${prof('대표님에게 실질적인<br>도움이 되고 싶습니다.',['세무사 일을 하며 오래 고민한 것은 하나였습니다. 어떻게 하면 사장님들에게 실질적인 도움이 될 수 있을까.','법인을 만드는 일도 마찬가지입니다. 등기를 마치는 것보다, 왜 법인이 필요한지와 만든 뒤에 회사를 어떻게 꾸려 가실지를 먼저 여쭤봅니다.']).replace('class="sec"','class="sec soft"')}
${faqSec('home')}
${cta('아직 정하지 못하셨어도<br><em>괜찮습니다.</em>','상담에서 지금 상황부터 함께 정리합니다. 회원가입은 필요 없습니다.',ext('법인설립 상담 신청',consult('setup'),'btn btn-primary',' data-loc="end"')+ext('법인전환 상담 신청',consult('conversion'),'btn btn-ghost',' data-loc="end"'))}`},

{dir:'start/',nav:'start/',pg:'next-setup',title:'법인설립 비용·절차와 사업자등록 | 여의도 한택스 NEXT',desc:`법인설립 수수료 ${W.FEE}${PO.on?`, 기장료에서 매월 ${W.ONE}씩 ${PO.months}개월 할인`:''}. 기장 의무기간은 없습니다. 지역별 설립 비용과 등기 전 세무 검토, 사업자등록까지의 순서를 안내합니다.`,crumb:'법인설립',
 faq:'start',svc:['법인설립 세무 지원','법인설립 전 세무 검토와 사업자등록. 법인등기는 협력 법무법인이 진행'],bar:['법인설립 상담 신청하기',consult('setup')],body:`<section class="hero n-split n-mix"><div class="wrap"><div><span class="eyebrow">여의도 한택스 · 신규 법인설립</span><h1>법인의 시작부터,<br><em>세무사가 함께합니다.</em></h1><p class="lead">창업감면 검토부터 법인등기, 사업자등록, 설립 이후 세무관리까지 함께합니다.</p>
  <div class="btns">${ext('법인설립 상담 신청하기',consult('setup'),'btn btn-primary',' data-loc="hero"')}${ext('설립 신청서 작성하기',apply(),'btn btn-ghost',' data-svc="setup-apply" data-loc="next-start-hero"')}</div>${BY}</div>
  <div class="n-calc n-deal"><p class="n-badge">한택스 기장계약 고객${PO.on?' 혜택':''}</p><h2>${W.slogan.join('<br>')}</h2>
    <ul>${W.list.map(x=>`<li>${x}</li>`).join('')}</ul>
    <p class="how">${PO.on?`설립 수수료 ${W.FEE}을 먼저 납부하시면 기장계약 유지기간에 따라 매월 기장료에서 ${W.ONE}씩 할인해 드립니다.`:W.how}</p><p><b>등록면허세 등 공과금과 월 기장료는 별도입니다.</b></p><p class="n-tiny">자본금 10억 원 이상 등 별도 견적 대상은 수수료${PO.on?'와 할인 조건이':'가'} 달라질 수 있습니다.</p>
    ${PO.on?ext('할인 혜택 자세히 보기','#discount','btn btn-ghost n-w',' data-loc="next-start-deal"'):ext('설립 비용 보기','#cost','btn btn-ghost n-w',' data-loc="next-start-deal"')}</div>
</div></section>
<section class="sec" id="cost"><div class="wrap">${hd('예상 비용','법인설립,<br><em>얼마가 필요할까요?</em>','법인설립 비용은 국가에 납부하는 세금과 공과금, 설립 업무 수수료로 나뉩니다. 자본금과 본점 주소에 따라 달라지는 비용을 미리 확인해 보세요.')}
  <div class="n-try"><div>${costTable()}
    <p class="n-note">${{'':'부가세와 추가 업무비용은 넣지 않은 구성 예시입니다.',excluded:'수수료와 할인금액에 부가세 10%를 더한 금액이며, 추가 업무비용은 넣지 않은 구성 예시입니다.',included:'수수료와 할인금액은 부가세를 포함한 금액이며, 추가 업무비용은 넣지 않은 구성 예시입니다.'}[PO.vat]} <b>월 기장료와 세무조정료는 들어 있지 않습니다.</b>${PO.on?` 순부담은 기장을 ${PO.months}개월 이어 가며 할인을 모두 받으셨을 때의 금액입니다.`:''}</p>
    <details class="n-fold n-kind" data-wide><summary>비용 항목 설명 보기</summary><dl class="n-dl one"><div><dt>세금과 공과금</dt><dd>등록면허세, 지방교육세, 등기신청과 증명서 발급 비용. 서울 전역 같은 과밀억제권역 안에 세우면 등록면허세가 3배입니다. 산업단지나 정해진 업종은 예외입니다.</dd></div><div><dt>법인설립 수수료</dt><dd>일반적인 신규 법인설립 기준 ${W.FEE}이며, 설립을 진행하실 때 먼저 납부하십니다.</dd></div><div><dt>따로 드는 비용</dt><dd>월 기장료와 세무조정료, 그리고 인허가나 특수한 지분구조처럼 추가 업무가 있을 때의 비용입니다. 시작하기 전에 견적으로 안내해 드립니다.</dd></div></dl></details></div>
  ${setupBox()}</div></div></section>
${PO.on?`<section class="sec soft" id="discount"><div class="wrap">${hd('기장료 할인',`${S.offSum(PO.months)===PO.fee?'설립 수수료만큼':`최대 ${W.ALL}까지`}<br><em>기장료를 할인해 드립니다.</em>`,`법인설립 수수료 ${W.FEE}을 먼저 납부하시면, ${PO.start} 매월 ${W.ONE}씩 최대 ${PO.months}개월간 기장료에서 할인해 드립니다.`)}
  <div class="n-give"><div><h3>${PO.months}개월 동안 모두 <em>${W.ALL}</em>을 할인받습니다</h3><p class="n-eg">월 기장료를 ${mw(PO.sample)}으로 가정하면 처음 ${PO.months}개월은 매월 <b>${mw(PO.sample-S.offAt(1))}</b>, 그다음 달부터 <b>${mw(PO.sample)}</b>을 내십니다.</p><details class="n-fold" data-wide><summary>월별 할인 그래프 보기</summary>${offChart()}</details><p class="n-tiny">월 ${mw(PO.sample)}은 설명을 위한 가상의 금액입니다. 실제 기장료는 업종과 업무 범위에 따라 달라집니다.${S.vat.tag?` 할인금액은 ${S.vat.tag}입니다.`:''}</p></div>
  <div><h3>중간에 기장을 해지하면 어떻게 되나요?</h3><p>이미 적용받은 할인금액은 반환하지 않습니다. 아직 적용되지 않은 할인 혜택만 종료되며, 별도의 중도해지 위약금은 없습니다.</p><details class="n-fold" data-wide><summary>유지기간별 할인금액 보기</summary>${quitTable()}</details></div></div>
  <div class="n-brand"><p>의무기간 없이,<br><em>한택스의 세무관리를 경험해 보세요.</em></p><span>기장계약은 필요하지만 6개월, 12개월처럼 정해 둔 유지기간은 없습니다. 직접 경험해 보시고 계속 함께할지 결정하세요.</span></div>
  <p class="n-note">${W.note} 일반적인 신규 법인설립에 적용하며, 법인전환은 따로 견적을 드립니다.</p></div></section>
`:''}<section class="sec" id="service"><div class="wrap"><div class="n-why"><div>${hd('한택스 세무기장','법인을 설립한 이후가<br><em>더 중요하니까요.</em>','법인을 설립하면 매출과 비용을 관리하고, 대표자 급여를 정하고, 각종 세금을 신고해야 합니다. 한택스는 직접 개발한 세무관리 시스템으로 대표님이 회사의 경영상황을 이해하고 미리 준비하실 수 있도록 돕습니다.')}
    <div class="n-pic">${wide('biz','경영 대시보드')}<p class="shot-note">실제 한택스북 화면이며 가상 업체의 예시 자료입니다</p></div></div>
  <ul><li>${I.chart}<details class="n-li" data-wide><summary>한택스북을 통한 경영관리</summary><p>매출과 매입, 손익, 예상 세금, 미수금을 대표님이 직접 확인하실 수 있습니다.</p></details></li>
  <li>${I.scale}<details class="n-li" data-wide><summary>신고 전 예상 세금 안내</summary><p>각종 신고에 앞서 예상 세금과 확인할 사항을 안내합니다.</p></details></li>
  <li>${I.doc}<details class="n-li" data-wide><summary>체계적인 고객기록 관리</summary><p>상담 내용과 신고 이력, 회사의 주요 변경사항을 이어서 기록하고 관리합니다.</p></details></li>
  <li>${I.build}<details class="n-li" data-wide><summary>대표자 급여와 초기 세무관리</summary><p>설립 초기부터 대표자 급여, 법인카드, 사업용 계좌 등 필요한 사항을 안내합니다.</p></details></li>
  <li>${I.check}<details class="n-li" data-wide><summary>세액공제와 감면 검토</summary><p>업종과 사업장 소재지, 고용 현황에 따라 검토할 수 있는 공제와 감면을 확인합니다.</p></details></li></ul></div>
  <p class="n-note">월별 손익과 미수금은 통장과 카드를 연결해 <b>매달 결산</b>까지 맡기신 회사가 보실 수 있습니다. 맡기시는 범위에 따라 기장료가 달라집니다.</p>
  <div class="btns">${ext('한택스 기장서비스 자세히 보기','%M%bookkeeping/','btn btn-primary',' data-svc="book" data-loc="next-start-service"')}${ext('한택스북 실제 화면 체험하기','https://book.hantax47.com/demo','btn btn-ghost',' target="_blank" rel="noopener" data-svc="hb" data-loc="next-start-demo"')}</div></div></section>
<section class="sec soft" id="review"><div class="wrap">${hd('설립 전 세무 검토','등기한 뒤에 바꾸면<br><em>늦는 것들이 있습니다.</em>','주소와 대표자는 등기한 뒤에도 바꿀 수 있지만, 그때 놓친 감면은 되돌리기 어렵습니다. 그래서 등기보다 먼저 봅니다.')}
  <dl class="n-dl"><div><dt>본점 주소</dt><dd>그 주소로 사업자등록이 되는지, 과밀억제권역 안인지에 따라 설립 세금과 창업감면이 달라집니다.</dd></div><div><dt>업종과 목적사업</dt><dd>등기부의 목적사업에 있어야 사업자등록에 업종을 넣을 수 있고, 업종에 따라 감면 대상인지가 갈립니다.</dd></div><div><dt>대표자와 지분</dt><dd>청년 창업감면은 대표자의 나이와 지분을 함께 봅니다. 가족 지분까지 더해 50%를 넘는 주주가 질 수 있는 책임도 확인합니다.</dd></div><div><dt>인허가</dt><dd>허가증이 있어야 사업자등록이 되는 업종인지, 정해진 자본금 요건이 있는지 확인합니다.</dd></div></dl>
  <div class="qa"><p><b>창업감면도 함께 검토합니다</b></p><p>창업중소기업에 해당하면 법인세를 5년 동안 감면받을 수 있습니다. 받을 수 있는지와 감면율은 설립할 때 정한 업종과 주소, 대표자에 따라 달라집니다. 하시던 개인사업을 법인으로 바꾸거나 다른 사업을 이어받는 경우는 창업으로 보지 않을 수 있습니다. <a href="%R%tools/startup/" data-svc="calc-startup" data-loc="next-start">창업감면 자가진단 해 보기</a></p></div></div></section>
<section class="sec" id="decide"><div class="wrap n-mid">${hd('설립 전에 정할 것','자본금, 지분, 임원은<br><em>이렇게 정하세요.</em>')}
  <div class="faq"><details open><summary>자본금은 얼마로 할까요?</summary><p>법으로 정한 최저 금액은 없지만, 건설업이나 여행업처럼 인허가에 자본금 기준이 있는 업종은 그 금액을 맞춰야 합니다. 보통 2천만~3천만 원으로 설립하고, 1천만 원 미만이면 은행에 따라 법인계좌를 만들기 어려울 수 있습니다. 나중에 늘리면 수수료와 세금이 다시 들어 처음에 필요한 만큼 정하시는 것이 좋습니다.</p></details>
  <details><summary>지분은 어떻게 나눌까요?</summary><p>한 명이 모두 가져도 됩니다. 회사에 이익이 쌓인 뒤 지분을 넘기면 증여세나 양도소득세가 붙을 수 있어, 나중에 나눌 계획이 있으시면 설립할 때 함께 정하세요. 가족 등 특수관계인의 지분까지 더해 50%를 넘으면, 회사가 내지 못한 세금을 대신 낼 책임이 주주에게 생길 수 있습니다.</p></details>
  <details><summary>임원은 몇 명이 필요한가요?</summary><p>자본금 10억 원 미만이면 대표이사 한 명으로 설립할 수 있고 감사는 두지 않아도 됩니다. 다만 임원이 모두 주주이면 공증인이 조사하는 절차가 더해져 비용이 늘어납니다. 지분이 없는 이사를 한 명 두면 피할 수 있습니다.</p></details>
  <details><summary>등기 임원이 되면 달라지는 것이 있나요?</summary><p>등기된 임원은 대체로 고용 관련 지원금과 세액공제 대상에서 빠집니다. 꼭 필요한 분만 올리시는 것이 좋습니다. 이름과 생년월일은 등기부등본으로 누구나 볼 수 있습니다.</p></details></div></div></section>
<section class="sec soft" id="ready-sec"><div class="wrap n-mid">${hd('준비사항 확인','어디까지 정하셨나요?','정하신 것만 눌러 보세요. 내용은 적지 않으셔도 되고, 고르신 것은 이 화면에만 보입니다.')}
  <form id="ready"><fieldset class="n-chk"><legend>정하신 항목</legend>${['상호','본점 주소','목적사업','자본금','주주와 임원','희망 날짜'].map(t=>`<label><input type="checkbox" value="${t}"><span>${t}</span></label>`).join('')}</fieldset></form>
  <p class="n-says" id="ready-out" role="status">정하지 않은 항목이 있어도 상담을 신청하실 수 있습니다.</p>
  <div class="btns">${ext('법인설립 상담 신청하기',consult('setup'),'btn btn-primary',' data-loc="ready"')}${ext('설립 신청서 작성하기',apply(),'btn btn-ghost',' data-svc="setup-apply" data-loc="next-start-ready"')}</div></div></section>
<section class="sec" id="steps"><div class="wrap">${hd('진행 절차','상담부터 사업자등록증까지<br><em>일곱 단계입니다.</em>',DAYS)}${lane('setup')}
  <details class="n-fold n-gap2" data-wide><summary>진행현황 예시 화면 보기</summary>${app('setup')}<p class="shot-note">${SOON}</p></details>
  <p class="toolall"><a href="%R%progress/">진행 예시 자세히 보기</a></p></div></section>
${prof('만들고 나서가 아니라<br>만들기 전에 함께 정합니다.',['법인은 세우는 날 정한 것들이 오래 갑니다. 주소와 지분, 대표자를 어떻게 정하느냐에 따라 받을 수 있는 감면과 앞으로 낼 세금이 달라집니다.','서둘러 등기부터 하시기 전에, 지금 생각하시는 사업 이야기를 먼저 들려 주세요.'])}
${hbRow('설립한 다음 달부터<br><em>신고와 관리가 시작됩니다.</em>','법인은 첫 급여를 준 다음 달부터 신고할 일이 생깁니다. 낼 세금과 회사 숫자를 한 화면에서 확인하실 수 있습니다.',[['paid','세금납부'],['home','홈']],[['세금 납부','낼 세금과 납부 날짜, 이미 낸 세금을 한곳에서 봅니다.'],['할 일','담당자가 물어본 거래와 준비할 내용이 첫 화면에 나옵니다.'],['급여 관리','직원 명부와 이달 급여, 급여대장을 확인합니다.'],['서류와 자료 요청','신고서와 접수증을 내려받고, 요청받은 자료를 올립니다.']],'start').replace('</div></section>',`<div class="n-first"><h3>법인으로 시작하는 첫 달, 준비하신 것에 표시해 보세요</h3><fieldset class="n-chk one"><legend>첫 달 준비</legend>${FIRST.map(([t,g])=>`<div><label><input type="checkbox"><span>${t}</span></label><p>${g}</p></div>`).join('')}</fieldset></div></div></section>`)}
${faqSec('start')}
${cta('비용부터 확인하고<br><em>시작하세요.</em>',`${W.card[0]}${PO.on?`, ${W.card[1]}`:''}. ${W.card[2]}<br>기본 사항을 정하셨다면 신청서를 바로 작성하셔도 됩니다. 신청서에는 주주와 임원의 정보를 적는 칸이 있습니다.`,ext('법인설립 상담 신청하기',consult('setup'),'btn btn-primary',' data-loc="end"')+ext('설립 신청서 작성하기',apply(),'btn btn-ghost',' data-svc="setup-apply" data-loc="next-start-end"'))}`},

{dir:'conversion/',nav:'conversion/',pg:'next-conversion',title:'개인사업자 법인전환 세금 비교와 상담 | 여의도 한택스 NEXT',desc:'개인사업자로 남을 때와 법인으로 바꿀 때의 소득세와 법인세, 건강보험료, 대표자가 받는 돈을 바로 비교하고 전환 방법과 확인할 내용을 안내합니다.',crumb:'법인전환',
 faq:'conversion',svc:['개인사업자 법인전환 검토','개인사업자 유지와 법인전환의 세금 비교, 전환 방법 검토, 사업양수도와 사업자등록. 법인등기는 협력 법무법인이 진행'],bar:['법인전환 상담 신청',consult('conversion')],body:`<section class="hero n-split" id="calc"><div class="wrap"><div><span class="eyebrow">개인사업자 법인전환</span><h1>법인으로 바꾸면<br><em>정말 유리할까요?</em></h1><p class="lead">소득세와 법인세, 대표자 급여, 건강보험료, 회사에 남는 자금까지 함께 비교합니다.</p>
  <div class="btns">${ext('개인·법인 세금 비교하기','#calc-box','btn btn-primary',' data-loc="hero"')}${ext('법인전환 상담 신청하기',consult('conversion'),'btn btn-ghost',' data-loc="hero"')}</div>${BY}</div>
  ${calcBox(true)}</div></section>
<section class="sec" id="read"><div class="wrap">${hd('결과 읽는 법','세금이 얼마나 줄어드는지,<br><em>내게 얼마나 남는지.</em>','대표자가 실제로 사용할 수 있는 금액과 회사에 남는 자금, 전환 과정에서 드는 비용까지 함께 확인하세요.')}
  ${steps([['대표자가 쓸 돈','급여에서 세금과 보험료를 뺀 금액입니다. 생활비로 필요한 금액이 되는지 먼저 보세요.'],['회사에 남길 돈','회사 돈이라 바로 꺼내 쓸 수 없습니다. 배당이나 퇴직금으로 받을 때 세금이 다시 붙습니다.'],['전환할 때 한 번 드는 비용','등기 비용과 자산을 옮길 때 내는 세금입니다. 계산기에 들어 있지 않아 상담에서 따로 확인합니다.']])}
  ${live.some(a=>a.slug==='reading-the-comparison')?'<p class="toolall"><a href="%R%guide/reading-the-comparison/">개인과 법인 비교표 읽는 법</a></p>':''}</div></section>
<section class="sec soft" id="fit"><div class="wrap">${hd('전환하기 전에','법인전환이 모든 사업자에게<br><em>유리한 것은 아닙니다.</em>')}
  <div class="n-fit"><div><h3>법인전환을 검토할 만한 경우</h3><ul><li>사업이익이 계속 늘고 있습니다</li><li>이익의 상당 부분을 회사에 남길 수 있습니다</li><li>사업 확장이나 재투자 계획이 있습니다</li><li>투자를 받거나 지분 구조를 설계해야 합니다</li></ul></div>
  <div><h3>개인사업자 유지도 함께 검토할 경우</h3><ul><li>이익의 대부분을 생활비로 쓰고 있습니다</li><li>지금 받고 있는 세금 감면이 큽니다</li><li>법인을 유지하는 데 드는 비용이 부담스럽습니다</li><li>앞으로의 사업 규모와 계획이 확실하지 않습니다</li></ul></div></div>
  <p class="n-note">소득금액 하나만 보고 전환할 때가 되었다고 말씀드리지 않습니다. 같은 이익이라도 돈을 어떻게 쓰실지에 따라 결론이 달라집니다.</p></div></section>
<section class="sec" id="check"><div class="wrap">${hd('전환 전 체크리스트','우리 사업에 해당하는 것을<br><em>골라 보세요.</em>','고르신 항목으로 전환 전에 확인할 내용을 모아 드립니다. 전환이 유리한지까지 판단하지는 않습니다.')}
  <div class="n-ck"><form id="check-form" autocomplete="off"><fieldset class="n-chk"><legend>해당하는 항목</legend>${CHECK.map(([t,a,d])=>`<label><input type="checkbox" data-t="${a}" data-d="${d}"><span>${t}</span></label>`).join('')}</fieldset></form>
  <div class="n-sum" aria-live="polite"><h3 id="check-n">해당하는 항목을 골라 주세요.</h3><p id="check-hint">고르시면 상담에서 함께 확인할 내용이 여기에 정리됩니다.</p><ol id="check-out"></ol>
    ${ext('법인전환 상담 신청하기',consult('conversion'),'btn btn-primary',' id="check-go" data-loc="check"')}<p class="n-tiny">고르신 항목은 상담 신청서에서 함께 보내는 데 동의하신 경우에만 한택스에 전달됩니다.</p></div></div></div></section>
<section class="sec soft" id="ways"><div class="wrap">${hd('전환 방법 검토','우리 사업에 맞는<br><em>법인전환 방법을 검토합니다.</em>','사업을 어떻게 옮길지, 세금을 줄이는 특례를 쓸 수 있는지, 영업권을 평가할지는 서로 다른 문제입니다. 세 가지를 나누어 살펴봅니다.')}${ways()}</div></section>
<section class="sec" id="cases"><div class="wrap">${hd('가상 사례','사업이익과 자금 사용 계획에 따라<br><em>법인전환의 효과는 달라집니다.</em>')}${sample()}</div></section>
<section class="sec soft" id="steps"><div class="wrap">${hd('진행 절차와 비용','비교부터 완료까지<br><em>여섯 단계입니다.</em>',HOLD)}${lane('conversion')}
  <p class="toolall"><a href="%R%progress/conversion/">가상 사업자로 보는 진행 예시</a></p>
  <details class="n-fold n-cost" data-wide><summary>비용은 이렇게 정해집니다</summary><dl class="n-dl"><div><dt>세무 검토 및 컨설팅</dt><dd>사업 규모, 살펴볼 자산과 감면, 맡기시는 범위</dd></div><div><dt>법인설립 등기</dt><dd>자본금과 주주·임원 수에 따른 협력 법무법인 보수</dd></div><div><dt>등록 관련 공과금</dt><dd>본점 지역과 자본금에 따라 정해지는 세금과 수수료</dd></div><div><dt>감정평가</dt><dd>부동산이나 영업권 평가가 필요한 경우에만, 감정평가법인 견적으로</dd></div><div><dt>자산 이전</dt><dd>부동산이나 차량 명의를 옮길 때 내는 세금, 자산의 종류와 금액</dd></div><div><dt>전환 이후 기장관리</dt><dd>매출 규모, 거래 건수, 직원 수, 맡기실 범위. 전환 비용과 별도입니다</dd></div></dl></details>
  <p class="n-note">금액은 자료를 확인한 뒤 항목별로 나누어 견적으로 안내해 드립니다. 한택스의 법인전환은 전환한 뒤 세무기장까지 함께 맡기시는 분께 해 드립니다.${PO.on?' 신규 법인설립의 기장료 할인 혜택은 법인전환에 적용되지 않습니다.':''}</p></div></section>
${prof('법인전환을 권하기 전에,<br>개인사업자로 남는 경우부터 비교합니다.',['법인전환은 사업이 성장하면서 한 번쯤 고민하게 되는 중요한 결정입니다.','현재의 세금 부담과 앞으로의 사업 계획, 대표님이 실제로 사용하실 자금까지 함께 살펴보고 전환 여부와 시기를 제안합니다.','법인으로 바꾸는 것이 유리하지 않다면 개인사업자를 유지하는 방향도 함께 안내해 드립니다.'])}
${hbRow('법인으로 전환한 이후에는<br><em>회사의 돈을 더 체계적으로</em><br>관리해야 합니다.','회사 통장의 돈은 대표님 개인 돈이 아닙니다. 낼 세금과 남은 이익, 쓸 수 있는 돈을 나누어 보셔야 합니다.',[['biz','대시보드'],['cash','자금현황']],[['매출과 지출, 이익','작년 같은 달과 비교하며 사업이 나아지고 있는지 봅니다.'],['예상 세금','부가세와 법인세로 준비할 금액을 계산 근거와 함께 봅니다.'],['쓸 수 있는 돈','지금 가진 돈으로 매달 나가는 비용을 몇 달 낼 수 있는지 봅니다.',1],['미수금','거래처별로 받지 못한 금액과 오래된 외상을 봅니다.',1]],'conversion')}
${faqSec('conversion')}
${cta('바꾸는 게 나은지부터<br><em>확인하세요.</em>','상담 결과 개인으로 남으시는 것이 나으면 그렇게 말씀드립니다.',ext('법인전환 상담 신청하기',consult('conversion'),'btn btn-primary',' data-loc="end"')+ext('세금 다시 비교하기','#calc-box','btn btn-ghost',' data-loc="end"'))}`},

{dir:'guide/',nav:'guide/',pg:'next',title:'법인 가이드: 설립 전, 법인전환, 설립 후 | 한택스 NEXT',desc:'법인을 만들기 전에 정할 것, 개인사업자가 법인으로 바꿀 때 볼 것, 설립한 첫 달에 챙길 것을 나누어 정리했습니다.',crumb:'법인 가이드',
 bar:['상담 신청하기',consult('')],body:`${head('법인 가이드','지금 단계에 맞는 글부터<br>읽어 보세요.','한택스 칼럼은 공식 홈페이지에서 새 창으로 열립니다.')}
<section class="sec n-top"><div class="wrap">${CATS.map((c,i)=>`<h2 class="n-cat">${c}</h2><div class="more">${live.filter(a=>a.cat===i).map(a=>`<a href="${a.slug}/"><span>${a.review?'NEXT 가이드':'NEXT 가이드 · 검토 전 초안'}</span><b>${a.title}</b></a>`).join('')}${COLS[i].map(([t,s])=>`<a href="${col(s)}"><span>한택스 칼럼</span><b>${t}</b></a>`).join('')}</div>`).join('\n')}
  <div class="btns n-mt">${ext('상담 신청하기',consult(''),'btn btn-primary',' data-loc="guide"')}</div></div></section>`},

...live.map(a=>({dir:`guide/${a.slug}/`,nav:'guide/',pg:'next',title:`${a.title} | 한택스 NEXT`,desc:a.desc,crumb:a.title,up:['법인 가이드','guide/'],draft:!a.review,ask:a.act[2],bar:[a.act[0],a.act[1]],
 body:`<article class="article"><p class="crumb"><a href="%R%guide/">법인 가이드</a> › ${CATS[a.cat]}</p><h1>${a.title}</h1>
<div class="meta">${a.review?`<span>${a.review[0]} 검토</span><span>${a.review[1]}</span>`:'<span class="n-draft">검토 전 초안입니다. 세무사 검토를 마친 뒤 공개합니다.</span>'}</div>
${a.body}
<div class="art-cta"><p>우리 회사 상황으로 확인하고 싶으시면 상담을 신청해 주세요.</p>${ext(a.act[0],a.act[1],'btn btn-primary',' data-loc="guide"')}</div></article>`})),

...['setup','conversion'].map(k=>{const s=k==='setup',d=CASE[k];return {dir:s?'progress/':'progress/conversion/',nav:'progress/',pg:s?'next-setup':'next-conversion',title:`${s?'법인설립':'법인전환'} 진행현황 예시 | 한택스 NEXT`,desc:`가상 사례로 보는 ${s?'법인설립':'법인전환'} 진행현황 화면입니다. 지금 하실 일과 담당자가 하는 일을 나누어 보여 드립니다.`,crumb:`${s?'법인설립':'법인전환'} 진행현황 예시`,
 bar:[s?'설립 비용 상담 신청':'법인전환 상담 신청',consult(k)],body:`${head('진행현황 예시',s?'전자서명을 기다리고 있어요':'확인할 자료가 있어요',SOON)}
<section class="sec n-top"><div class="wrap"><nav class="n-tabs" aria-label="예시 고르기"><a href="%R%progress/"${s?' aria-current="page"':''}>법인설립 예시</a><a href="%R%progress/conversion/"${s?'':' aria-current="page"'}>법인전환 예시</a></nav>
  ${app(k,1)}<p class="n-note"><b>담당자와 다음 단계</b> ${d.next}</p></div></section>
<section class="sec soft" id="how"><div class="wrap row"><div>${s?`<h2>전자서명은<br>이렇게 준비하세요</h2><p>주주와 임원 모두 공동인증서나 금융인증서가 있으면 인감 서류 없이 진행할 수 있습니다. 인증서가 없는 분이 있으면 그분만 인감도장과 인감증명서 같은 서류를 협력 법무법인에 내시면 됩니다.</p>`:`<h2>이 예시에서<br>요청한 항목</h2><p>사업용 차량이 할부인지, 리스인지, 완납했는지에 따라 법인으로 옮기는 방법과 비용이 달라집니다. 차량 계약서에서 계약 종류와 남은 기간을 확인하시면 됩니다.</p>`}</div>
  <div class="n-talk"><p>알림 문구 예시</p><div><b>[한택스 NEXT]</b><span>${d.talk}</span></div><small>준비 중인 문구이며 아직 보내지 않습니다.</small></div></div></section>
<section class="sec"><div class="wrap n-mid"><h2>하실 일이 없을 때는 이렇게 보입니다</h2><div class="n-me calm"><h3>현재 담당자가 검토 중입니다</h3><p>지금 제출하실 자료는 없습니다.</p></div>
  <div class="btns n-mt">${ext(s?'설립 비용 상담 신청':'법인전환 상담 신청',consult(k),'btn btn-primary',' data-loc="progress"')}</div></div></section>`};}),

{dir:'tools/',nav:'tools/',pg:'calc',title:'법인설립·법인전환 계산기와 자가진단 | 한택스 NEXT',desc:'법인설립 비용과 법인전환 세금을 계산하고 창업감면, 포괄양수도, 영업권을 직접 점검하는 한택스 NEXT의 계산기 모음입니다.',crumb:'계산기·자가진단',
 bar:['상담 신청하기',consult('')],body:`${head('계산기·자가진단','먼저 계산해 보시고<br>상담하셔도 됩니다.','넣으신 금액과 답은 서버로 전송되지 않고 이 브라우저 안에서만 계산합니다.')}
<section class="sec n-top"><div class="wrap">${[['법인설립을 준비하신다면',0],['법인전환을 고민하신다면',1]].map(([t,g])=>`<h2 class="n-cat">${t}</h2><div class="more">${TOOL.filter(x=>x.conv===g).map(x=>`<a href="%R%${x.dir}" data-svc="${x.svc}" data-loc="tools"><span>${x.name}</span><b>${x.say}</b></a>`).join('')}</div>`).join('\n')}
  <div class="btns n-mt">${ext('상담 신청하기',consult(''),'btn btn-primary',' data-loc="tools"')}</div></div></section>`},
];

/* ---------- 공통 틀 (공식 홈페이지와 같은 머리말·바닥글) ---------- */
// NEXT 안에서만 움직입니다. 공식 홈페이지는 바닥글에만 둡니다. 계산기 이름과 주소는 위 TOOL 을 따릅니다
const MENU=[
  ['법인설립',[['법인설립 안내','start/','비용부터 설립 이후까지'],PO.on?['설립비용 및 할인 혜택','start/#cost','수수료와 기장료 할인']:['설립비용','start/#cost','수수료와 세금, 공과금'],['법인설립 신청','apply/','정하신 내용으로 신청서 쓰기']]],
  ['법인전환',[['법인전환 안내','conversion/','개인으로 남을 때와 비교'],['법인전환 방법','conversion/#ways','사업을 옮기는 방법과 특례'],['법인전환 분석 사례','conversion/#cases','가상 사례로 보는 차이']]],
  ['계산기·자가진단',[0,1].flatMap(g=>TOOL.filter(x=>x.conv===g)).map(x=>[x.name,x.dir])],
  ['법인 가이드','guide/'],
  ['진행현황 <em class="n-ex">예시</em>','progress/'],
];
const navHtml=p=>MENU.map(([t,l],i)=>typeof l==='string'?`<a href="%R%${l}" data-loc="menu"${p.nav===l?' aria-current="page"':''}>${t}</a>`
  :`<div class="has-sub${l.some(x=>x[1]===p.nav)||(i===2&&p.nav==='tools/')?' on':''}"><button type="button" aria-expanded="false" aria-controls="sub-${i}">${t}</button>
        <div class="sub" id="sub-${i}">${l.map(([n,h,d])=>`<a href="%R%${h}" data-loc="menu"${p.dir===h?' aria-current="page"':''}><b>${n}</b>${d?`<small>${d}</small>`:''}</a>`).join('')}</div></div>`).join('\n      ');
const ld=o=>`<script type="application/ld+json">${JSON.stringify(o)}</script>\n`;
const base=read('company-setup/index.html');
// 바닥글: 운영 주체와 사업자 정보는 공식 홈페이지 것을 그대로 가져오고 메뉴만 NEXT 것으로 바꿉니다
const FOOT=base.match(/<footer class="foot">[\s\S]*?<\/footer>/)[0].replace(/(href|src)="\.\.\//g,'$1="%M%')
  .replace(/(<div class="foot-cols">)[\s\S]*?<\/div>\n    <\/div>/,()=>`<div class="foot-cols">
      ${[['서비스',[['법인설립','%R%start/'],['법인전환','%R%conversion/'],['진행현황 예시','%R%progress/']]],['알아보기',[['계산기·자가진단','%R%tools/'],['법인 가이드','%R%guide/'],['한택스 공식 홈페이지','%M%']]],['문의',[['상담 신청','%R%consult/'],['법인설립 신청','%R%apply/'],['카카오톡 상담',KAKAO],['전화 상담','tel:'+TEL],['개인정보처리방침','%M%privacy/']]]].map(([t,l])=>`<div><b>${t}</b>${l.map(([a,h])=>`<a href="${h}"${h===KAKAO?' target="_blank" rel="noopener"':''} data-loc="footer">${a}</a>`).join('')}</div>`).join('\n      ')}
    </div>`)
  .replace(/(사업자등록번호[^<]*)<\/p>/,'$1<br>등기 전 세무 검토와 사업자등록은 한택스가, 법인등기는 협력 법무법인이 맡습니다.</p>')
  .replace('<div class="copy">','<div class="copy">'+(OPEN?'':'공개 전 미리보기입니다. ')+'일반적인 안내이며, 실제 세금과 절차는 사실관계에 따라 달라질 수 있습니다.<br>');
if(!FOOT.includes('협력 법무법인')||FOOT.includes('%M%tools')) throw new Error('공식 홈페이지 바닥글 모양이 바뀌었습니다. next/build.js 의 FOOT 을 맞춰 주세요');
const FONTS=base.match(/<link rel="preconnect"[\s\S]*?pretendard[^>]*>/)[0];
const FIRM={'@type':'AccountingService',name:'나이스원세무법인 스마트지점 (한택스)',url:MAIN,telephone:TEL,address:{'@type':'PostalAddress',addressCountry:'KR',addressRegion:'서울특별시',addressLocality:'영등포구',streetAddress:'63로 32, 1211호 (여의도동, 라이프콤비빌딩)'}};

/* ---------- 공식 페이지에서 가져오는 것: 계산기 5개, 상담 신청서, 설립 신청서 ---------- */
// 공식 페이지의 <main> 과 모양, 스크립트를 가져와 아래 링크만 NEXT 것으로 바꿉니다. 모르는 링크가 남으면 만들지 않고 멈춥니다
const verOf=n=>crypto.createHash('md5').update(read(`assets/page/${n}.js`)).digest('hex').slice(0,8);
// 짝이 맞는 </div> 까지 잘라 냅니다
function cutDiv(h,open,to=''){const a=h.indexOf(open);if(a<0||h.indexOf(open,a+1)>=0) throw new Error('잘라 낼 자리가 하나가 아닙니다: '+open);
  let n=0;for(const m of h.slice(a).matchAll(/<div\b|<\/div>/g)){n+=m[0]==='</div>'?-1:1;if(!n) return h.slice(0,a)+to+h.slice(a+m.index+6);}throw new Error('</div> 가 모자랍니다: '+open);}
function borrow(file,edit,to){
  const h=read(file),fix=x=>x.replace(/(href|src)="\.\.\/(assets|column|privacy)\//g,'$1="%M%$2/');
  const main=edit(h.match(/<main>([\s\S]*?)<\/main>/)[1].trim()),tail=h.slice(h.indexOf('</footer>')+9,h.indexOf('</body>')).replace(/<script>\nconst mb=[\s\S]*?<\/script>\n/,'').replace(/<script>\n\/\* ── 견적서 \(직원용\)[\s\S]*?<\/script>\n/,'').replace(/<div id="print-area"><\/div>\n?/,'').trim();
  // 직원용 견적서의 모양과 인쇄 규칙은 가져오지 않습니다
  const css=[...h.slice(0,h.indexOf('</head>')).matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('').replace(/@media print\{\n[\s\S]*?\n\}\n/,'').replace(/^(\.rpt|\.qform|\.qsec|\.qreset|\.qacct|#print-area|\.pst|\.qt-)[^\n]*\n(?:  [^\n]*\n)*/gm,'');
  const more=[...h.matchAll(/<link rel="stylesheet" href="(\.\.\/assets\/[^"]+)">/g)].map(m=>`<link rel="stylesheet" href="${m[1]}">\n`).join('');
  const out={body:fix(main),css:fix(more)+'<style>'+css+'</style>\n',tail:`<script>window.NEXT_TO=${JSON.stringify(to||{})};</script>\n`+fix(tail).replace(/page\/([\w-]+)\.js\?v=\w+/g,(_,n)=>`page/${n}.js?v=${verOf(n)}`).replace(/setup-core\.js\?v=\w+/,'setup-core.js?v='+SB.VER)};
  const all=out.body+out.css+out.tail,bad=all.match(/직원용|법무사 보수|SEALED|(?:href|src)="\.\.?\/[^"]*"|href="[\w-]+\.html[^"]*"/);
  if(bad) throw new Error(`${file}: NEXT 로 가져올 수 없는 내용이 남았습니다: ${bad[0]}`);
  return out;
}
const backLink=(h,t)=>`<p class="n-back"><a href="%R%${h}" id="n-back">← <span>${t}</span></a></p>`;
const HOMES=[['start/','법인설립 안내'],['conversion/','법인전환 안내']];
for(const t of TOOL){
  const [back,bn]=HOMES[t.conv],from=t.dir.slice(0,-1),svc=t.conv?'conversion':'setup',say=t.conv?'법인전환 상담 신청하기':'법인설립 상담 신청하기';
  const btns=`<a href="${consult(svc)}" class="btn btn-primary" id="n-ask" data-loc="${from.replace('/','-')}">${say}</a>${t.go.map(([a,u])=>`<a href="${u}" class="btn btn-ghost" data-loc="${from.replace('/','-')}">${a}</a>`).join('')}<a href="%R%${back}" class="btn btn-ghost" data-loc="${from.replace('/','-')}">${bn}로 돌아가기</a>`;
  P.push({dir:t.dir,nav:t.dir,pg:'calc',tool:from.slice(6),canon:MAIN+`tools/${t.src}.html`,title:`${t.title} | 한택스 NEXT`,desc:t.desc,up:['계산기·자가진단','tools/'],crumb:t.name,bar:[say,consult(svc)],
    ...borrow(`tools/${t.src}.html`,h=>{
      h=h.replace(/ *<!--svc-->[\s\S]*?<!--\/svc-->\n\n?/,'').replace('<span class="eyebrow">',m=>backLink(back,bn+'로 돌아가기')+m);
      if(t.src==='company-setup') h=cutDiv(h,'<div class="rpt" id="rpt">');
      if(h.includes('<div class="ask">')) h=h.replace(/(<div class="ask">[\s\S]*?<div class="btns">)[\s\S]*?<\/div>/,(_,a)=>a+btns+'</div>');
      else h=cutDiv(h,'<div class="art-cta" style="margin-top:34px">').replace('<div class="faq">',m=>`<div class="n-after"><p>결과를 보신 다음에는</p><div class="btns">${btns}</div></div>\n\n      ${m}`);
      return h.replace(/<div class="morelinks">[\s\S]*?<\/div>/,`<div class="morelinks">${TOOL.filter(x=>x!==t).map(x=>`<a href="%R%${x.dir}">${x.name}</a>`).join('')}<a href="%R%tools/" class="all">계산기 모두 보기</a></div>`);
    },{startup:'../startup/',goodwill:'../goodwill/'})});
}
const DONE=`<div class="btns"><a href="%R%" class="btn btn-primary" id="n-done">한택스 NEXT 첫 화면으로</a><a href="${KAKAO}" target="_blank" rel="noopener" class="btn btn-ghost" data-loc="done">카카오톡으로 문의하기</a></div>`;
const swap=(h,...l)=>{for(const [a,b] of l){if(h.split(a).length!==2) throw new Error('공식 신청서의 모양이 바뀌었습니다: '+a);h=h.replace(a,()=>b);}return h;};
const KA='<a href="http://pf.kakao.com/_xmsaxmV/chat" target="_blank" rel="noopener" class="btn btn-primary">카카오톡으로 문의하기</a>';
P.push({dir:'consult/',nav:'consult/',pg:'next',hide:1,title:'법인설립·법인전환 상담 신청 | 여의도 한택스 NEXT',desc:'신규 법인설립과 개인사업자 법인전환 상담 신청서. 통화 가능한 시간을 남겨 주시면 담당자가 연락드립니다.',crumb:'상담 신청',
  ...borrow('consult/index.html',h=>{
    const lab=(k,v,t)=>`          <label><input type="checkbox" name="topics" data-key="${k}" value="${v}"><span>${t}</span></label>\n`;
    for(const k of ['setup" value="법인설립"','conversion" value="개인사업자 법인전환"']) if(!h.includes(`data-key="${k}`)) throw new Error('공식 상담 신청서의 항목 이름이 바뀌었습니다: '+k);
    h=h.replace(/<div class="tg" id="tg-0">[\s\S]*?<div class="fld">\s*<label for="f-detail">/,`<div class="topics n-one-col" role="group" aria-label="문의하실 항목">\n${lab('setup','법인설립','신규 법인설립')}${lab('conversion','개인사업자 법인전환','개인사업자 법인전환')}${lab('other','기타 법인설립·전환 상담','기타 법인설립·전환 관련 상담')}        </div>\n      </div>\n      <div class="fld">\n        <label for="f-detail">`);
    return swap(h,['<span class="eyebrow">상담 신청</span>',backLink('','한택스 NEXT 첫 화면으로 돌아가기')+'<span class="eyebrow">상담 신청</span>'],['<h1>세무상담 신청서</h1>','<h1>법인설립·법인전환<br>상담 신청</h1>'],
      ['<form class="cform" id="cform" novalidate>',`<form class="cform" id="cform" novalidate>\n      <div class="n-terms"><p><b>${W.card[0]}</b>${W.card[1]}. ${W.card[2]}</p><p>법인설립과 법인전환은 이후 세무기장까지 함께 맡기시는 분께 해 드립니다. 법인전환 비용은 사업 내용을 확인한 뒤 따로 견적을 드리며, 상담을 신청하셔도 계약이 맺어지는 것은 아닙니다.</p></div>`],
      ['<textarea id="f-detail"','<p class="hint">계산기에 넣으신 금액은 자동으로 들어가지 않습니다. 필요하시면 직접 적어 주세요. 주민등록번호나 통장 사본은 적지 마세요.</p>\n        <textarea id="f-detail"'],[KA,DONE]);
  })},
 {dir:'apply/',nav:'apply/',pg:'next-setup',hide:1,title:'법인설립 신청서 | 여의도 한택스 NEXT',desc:'상호와 자본금, 본점 주소, 주주와 임원, 목적사업을 남겨 주시면 담당자가 확인한 뒤 견적과 함께 연락드립니다.',crumb:'법인설립 신청',up:['법인설립','start/'],
  ...borrow('company-setup/apply.html',h=>swap(h,['<span class="eyebrow">법인설립</span>',backLink('start/','법인설립 안내로 돌아가기')+'<span class="eyebrow">법인설립</span>'],['<a href="./" style=','<a href="%R%start/" style='],['<a href="./#conversion" id="solo-go"','<a href="%R%conversion/" id="solo-go"'],[KA,DONE]))});
// 옛 상담 고르기 주소로 들어오셔도 신청서로 이어지게 합니다
const MOVED={'contact/':'consult/'};
// 공식 홈페이지로 나가는 링크는 여기 적은 곳만. 새 창으로 열고 ↗ 를 붙입니다
const OUT_OK=/^(about\/|bookkeeping\/|hantaxbook\/|privacy\/|column\/[\w-]+\.html)?$/;
const outLinks=h=>h.replace(/<a\b([^>]*?) href="(%M%|https:\/\/book\.hantax47\.com\/)([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g,(m,a,root,u,b,t)=>{
  if(root==='%M%'&&!OUT_OK.test(u)) throw new Error('공식 홈페이지로 나가는 링크가 허용 목록에 없습니다: '+u);
  const at=a+b;return `<a${a} href="${root+u}"${b}${/target=/.test(at)?'':' target="_blank" rel="noopener"'}>${t}<sup class="n-out" role="img" aria-label="새 창으로 열림">↗</sup></a>`;});
const FROM_KEYS=[...read('next/next.js').match(/FROM=\{([\s\S]*?)\};/)[1].matchAll(/'?([\w\/-]+)'?:\[/g)].map(m=>m[1]);
function page(p){
  const R='../'.repeat(p.dir.split('/').length-1),M=BASE.startsWith(MAIN)?R+'../'.repeat(BASE.slice(MAIN.length).split('/').length-1):MAIN,url=BASE+p.dir,hide=!OPEN||p.draft||p.hide,svcOf=p.ask||{'next-setup':'setup','next-conversion':'conversion'}[p.pg]||(p.tool?(TOOL.find(t=>t.dir===p.dir).conv?'conversion':'setup'):''),key=p.dir.slice(0,-1)||'home';
  if(!p.dir.match(/^(consult|apply)\/$/)&&!FROM_KEYS.includes(key)) throw new Error('next.js 의 FROM 에 돌아갈 곳이 없습니다: '+key);
  return outLinks(`<!DOCTYPE html>
<!-- next/build.js 가 만든 파일입니다. 직접 고치지 마세요 -->
<html lang="ko" data-page="${p.pg}" data-nobanner>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
${hide?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${p.canon||url}">`}
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}og.png?v=${VER}">
<meta property="og:site_name" content="한택스">
<link rel="icon" href="%M%assets/favicon.png?v=4">
${FONTS}
<link rel="stylesheet" href="%M%style.css?v=${V.css}">
<link rel="stylesheet" href="%R%next.css?v=${VER}">
${p.body.includes('id="calc-box"')?`<link rel="stylesheet" href="%M%assets/incorporation-result.css?v=${CORE}">\n`:''}${p.css||''}${OPEN?`<script src="%M%assets/ga.js?v=${V.ga}" async></script>\n`:''}${p.dir?ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['한택스 NEXT',''],...(p.up?[p.up]:[]),[p.crumb,p.dir]].map(([n,d],i)=>({'@type':'ListItem',position:i+1,name:n,item:BASE+d}))}):ld({'@context':'https://schema.org','@type':'WebSite',name:'한택스 NEXT',url:BASE,publisher:FIRM})}${p.svc?ld({'@context':'https://schema.org','@type':'Service',name:'한택스 NEXT '+p.svc[0],serviceType:p.svc[0],description:p.svc[1],url,areaServed:{'@type':'Country',name:'대한민국'},provider:FIRM}):''}${p.faq?ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:Q[p.faq].map(([q,a])=>({'@type':'Question',name:strip(q),acceptedAnswer:{'@type':'Answer',text:strip(a)}}))}):''}</head>
<body class="n-next"${p.tool?` data-tool="${p.tool}"`:''}>
<a class="n-skip" href="#main">본문으로 바로가기</a>
<script src="%M%assets/site.js?v=${V.site}"></script>
<header class="nav">
  <div class="wrap">
    <a href="${R||'./'}" class="logo" aria-label="한택스 NEXT 첫 화면"><img src="%M%assets/logo.png?v=2" alt="HanTax Story" width="150" height="46"><i class="n-logo">NEXT</i></a>
    <button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nav-links"><span></span><span></span><span></span></button>
    <nav class="nav-links" id="nav-links" aria-label="주 메뉴">
      ${navHtml(p)}
      <a href="%R%consult/" class="btn btn-primary" data-loc="menu"${p.dir==='consult/'?' aria-current="page"':''}>상담 신청</a>
    </nav>
  </div>
</header>
<main id="main">
${p.body}
</main>

${FOOT}
${p.bar?`<div class="n-mbar"><a class="btn btn-primary" href="${p.bar[1]}" data-loc="bar">${p.bar[0]}</a></div>\n`:''}${p.tail?p.tail+'\n':''}${p.body.includes('id="calc-box"')?`<script src="%M%assets/incorporation-core.js?v=${CORE}"></script>\n`:''}${p.body.includes('id="setup-box"')?`<script src="%M%assets/setup-core.js?v=${SB.VER}"></script>\n`:''}<script src="%R%next.js?v=${VER}"></script>
</body>
</html>
`).replace(/href="%R%(consult|apply)\/"/g,(m,d)=>p.dir===d+'/'?m:`href="${d==='apply'?apply():consult(svcOf)}"`).replace(/%K%/g,key).replace(/href="%R%"/g,`href="${R||'./'}"`).replace(/%R%/g,R).replace(/%M%/g,M);}

if(!process.env.NEXT_OUT){
  for(const f of [...TOOL.map(t=>`tools/${t.src}.html`),'consult/index.html','company-setup/apply.html']){const o=read(f),n=o.replace(/page\/([\w-]+)\.js\?v=\w+/g,(_,k)=>`page/${k}.js?v=${verOf(k)}`);if(n!==o) fs.writeFileSync(path.join(ROOT,f),n);}
}
for(const [a,b] of Object.entries(MOVED)){const f=path.join(OUT,a,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,`<!DOCTYPE html>\n<html lang="ko"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=../${b}"><title>상담 신청서로 이동합니다</title></head><body><a href="../${b}">상담 신청서로 이동</a></body></html>\n`);}
for(const p of P){const f=path.join(OUT,p.dir,'index.html'),s=page(p);fs.mkdirSync(path.dirname(f),{recursive:true});if(!fs.existsSync(f)||fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')!==s) fs.writeFileSync(f,s);}
const sm=path.join(OUT,'sitemap.xml'),day=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
if(OPEN) fs.writeFileSync(sm,`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${P.filter(p=>!p.draft&&!p.hide&&!p.canon).map(p=>`  <url><loc>${BASE+p.dir}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
else fs.rmSync(sm,{force:true});
console.log(`한택스 NEXT ${OPEN?'공개판':'미리보기'} ${P.length}쪽 → ${OUT} (${BASE})`);
