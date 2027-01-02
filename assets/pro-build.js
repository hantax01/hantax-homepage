// 전문 세무서비스 소개 페이지 3개(tax-review, tax-audit, property-tax)를 만듭니다.
// 문구는 아래 PAGES 만 고치고 저장소 맨 위에서 `node assets/pro-build.js`. 만들어진 html 은 직접 고치지 마세요.
// 공개·비공개는 assets/menu-build.js 의 PRO 로 정합니다.
const fs=require('fs'),path=require('path');
const K='http://pf.kakao.com/_xmsaxmV/chat', SITE='https://www.hantax47.com/';
const kakao=(t,loc,cls='btn-primary')=>`<a href="${K}" target="_blank" rel="noopener" class="btn ${cls}" data-loc="${loc}">${t}</a>`;
const call=(t,svc,loc,cls='btn-ghost')=>`<a href="../consult/?service=${svc}" class="btn ${cls}" data-loc="${loc}">${t}</a>`;
const li=a=>a.map(x=>`<li>${x}</li>`).join('\n          ');
const ic=p=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const nw=t=>`<span class="nw">${t}</span>`;
const steps=a=>`<ol class="steps">${a.map(([b,p])=>`\n      <li><b>${b}</b><p>${p}</p></li>`).join('')}\n    </ol>`;
const more=a=>`<div class="more">${a.map(([k,h,t,s])=>`\n      <a href="../${h}"${s?` data-svc="${s}"`:''} data-loc="related"><span>${k}</span><b>${t}</b></a>`).join('')}\n    </div>`;
const C='세무 칼럼',T='세금계산기',V='서비스';

const PAGES={
'tax-review':{
  svc:'review', crumb:'세무진단·경정청구', serviceType:'세무진단 및 경정청구 대행',
  title:'여의도 세무진단·경정청구 | 놓친 세액공제와 감면 검토 | 한택스',
  desc:'과거 법인세와 종합소득세 신고자료를 바탕으로 놓친 세액공제와 감면, 이월공제 및 세무상 위험을 검토합니다. 신규 기장 고객의 과거 신고내용도 함께 살펴봅니다.',
  og:'지난 신고서까지 다시 살펴봅니다',
  faq:[
    ['경정청구란 무엇인가요?','이미 신고한 세금이 실제로 내야 할 금액보다 많았을 때, 세무서에 바로잡아 달라고 청구하는 절차입니다. 빠뜨린 세액공제나 감면을 뒤늦게 적용받을 때 주로 이용합니다.'],
    ['몇 년 전 신고내용까지 검토할 수 있나요?','경정청구는 보통 법정신고기한이 지난 뒤 5년 안에 할 수 있습니다. 예를 들어 12월에 결산하는 법인의 2021년분 법인세는 보통 2027년 3월 31일까지 청구할 수 있습니다. 세무서가 세금을 다시 결정한 경우처럼 기간이 다른 때도 있어 상담 때 먼저 확인합니다.'],
    ['한택스에 기장을 맡기지 않아도 상담할 수 있나요?','네. 지금 세무사무소를 그대로 이용하시면서 지난 신고내용만 검토를 맡기실 수 있습니다. 신고서와 세무조정계산서처럼 검토에 필요한 자료는 상담 때 안내해 드립니다.'],
    ['자동으로 예상 환급금을 확인할 수 있나요?','아니요. 한택스는 환급금을 자동으로 조회해 드리지 않습니다. 담당자와 세무사가 실제 신고서와 증빙을 보고 공제 요건에 맞는지 확인한 뒤 말씀드립니다.'],
    ['기존 세무사에게 연락하거나 세무사를 변경해야 하나요?','세무사를 바꾸지 않으셔도 됩니다. 신고서는 홈택스에서도 받을 수 있지만, 공제를 계산한 내역처럼 기존 사무실에만 있는 자료가 필요하면 먼저 말씀드리고 어떻게 받을지 함께 정합니다.'],
    ['검토 결과 환급금이 없을 수도 있나요?','네. 이미 공제를 빠짐없이 받았거나 요건에 맞지 않으면 돌려받을 세금이 없습니다. 반대로 잘못 받은 공제가 보여 세금을 더 내야 할 수도 있습니다. 어느 쪽이든 확인한 그대로 말씀드립니다.'],
    ['경정청구를 하면 세무조사를 받게 되나요?','경정청구를 했다고 해서 반드시 세무조사를 받는 것은 아닙니다. 다만 세무서가 청구 내용을 확인하면서 자료를 더 요청할 수 있습니다. 그래서 청구하기 전에 불리한 내용이 없는지도 함께 살펴봅니다.'],
    ['경정청구 수수료는 어떻게 정하나요?','검토할 연도와 항목, 확인할 자료의 양에 따라 다릅니다. 검토 범위를 정한 뒤 진행하시기 전에 비용을 안내해 드립니다.'],
    ['신규 기장 고객은 어떤 항목을 검토받을 수 있나요?','지난 신고서에서 공제와 감면을 빠뜨리지 않았는지, 아직 쓰지 못하고 넘긴 공제와 결손금이 있는지, 받은 공제를 다시 낼 위험이 있는지를 기본으로 살펴봅니다. 경정청구까지 진행하는 일은 별도로 안내해 드립니다.'],
    ['이미 다른 곳에서 경정청구를 진행했어도 검토할 수 있나요?','네. 어떤 연도의 어떤 항목을 청구했고 결과가 어땠는지 먼저 확인합니다. 이미 결론이 난 항목인지, 다시 살펴볼 내용이 남아 있는지 나눠서 말씀드립니다.'],
  ],
  body:F=>`<section class="page-head">
  <div class="wrap oh">
    <div>
      <span class="eyebrow">여의도 한택스 · 세무진단 및 경정청구</span>
      <h1>지난 신고서까지<br>다시 살펴봅니다.</h1>
      <p class="lead">그동안 납부한 세금에서 놓친 공제와 감면은 없는지, 앞으로 주의해야 할 세무상 위험은 없는지 확인합니다.</p>
      <p class="lead2">한택스에 새로 기장을 맡기시면 지난 신고내용도 함께 검토합니다. 지금 이용하시는 세무사무소를 그대로 두고 세무진단만 따로 받아보실 수도 있습니다.</p>
      <div class="btns">
        ${call('세무진단 상담하기','review','review-top','btn-primary')}
        <a href="#items" class="btn btn-ghost">검토 항목 살펴보기</a>
      </div>
    </div>
    <figure class="paper">
      <div class="pp">
        <div class="pp-h"><b>지난 신고서 검토표</b><span>예시</span></div>
        <ul>
          <li class="ok"><b>고용 관련 세액공제</b><span>연도별 직원 수와 신고서 비교</span></li>
          <li class="ok"><b>이월세액공제</b><span>못 쓰고 넘긴 금액이 이어졌는지</span></li>
          <li class="ask"><b>창업 세액감면</b><span>창업 당시 업종과 주소 확인 필요</span></li>
          <li class="ask"><b>세액공제 사후관리</b><span>직원이 줄어든 해가 있는지</span></li>
          <li><b>이월결손금</b><span>적자가 난 해의 신고서 대기</span></li>
        </ul>
      </div>
      <figcaption>검토 순서를 보여 드리려고 만든 예시입니다. 환급금을 자동으로 조회하는 화면이 아닙니다.</figcaption>
    </figure>
  </div>
</section>

<section class="sec first">
  <div class="wrap"><div class="cs">
    <h2>이런 고민이 있으신가요?</h2>
    <ul class="talks">
          ${li(['직원을 채용했는데 받을 수 있는 세액공제를 모두 받았을까요?','창업 당시 받을 수 있었던 세금 감면을 놓치지는 않았을까요?','적자가 발생했던 해의 세무상 혜택이 남아 있을까요?','기존 세무사무소에서 신고한 내용을 다시 검토받을 수 있을까요?','과거에 받은 세액공제를 앞으로 다시 납부할 가능성은 없을까요?'])}
    </ul>

    <h2 id="items">지난 신고서에서 무엇을 확인하나요?</h2>
    <p class="sub">법인세와 종합소득세 신고서, 세무조정계산서를 놓고 아래 항목을 하나씩 맞춰 봅니다.</p>
    <dl class="tb">
      <div><dt>창업 관련 세액감면</dt><dd>창업 당시 업종과 사업장, 적용 요건 및 신고내역 <a class="in" href="../column/startup-tax-reduction.html">자세히</a></dd></div>
      <div><dt>고용 관련 세액공제</dt><dd>연도별 직원 수와 기존 공제 적용 여부 <a class="in" href="../column/tonghap-goyong-2026.html">자세히</a></dd></div>
      <div><dt>중소기업 관련 감면</dt><dd>사업 규모와 업종별 적용 가능성 <a class="in" href="../column/sme-special-tax-reduction.html">자세히</a></dd></div>
      <div><dt>투자 관련 세액공제</dt><dd>설비와 사업용 자산에 투자한 내역</dd></div>
      <div><dt>연구·인력개발비</dt><dd>대상이 되는 비용인지, 관련 증빙이 있는지</dd></div>
      <div><dt>이월세액공제</dt><dd>과거에 사용하지 못한 공제금액과 남은 금액</dd></div>
      <div><dt>이월결손금</dt><dd>적자가 난 해와 그 뒤에 공제한 내역</dd></div>
      <div><dt>세액공제 사후관리</dt><dd>받은 공제·감면의 유지 요건과 다시 낼 위험</dd></div>
      <div><dt>기타 신고 오류</dt><dd>누락되거나 중복 반영된 항목 등</dd></div>
    </dl>
    <p class="say">모든 회사에 해당하는 항목이 아닙니다. 회사의 사업내용과 과거 신고자료에 따라 검토 범위가 달라집니다.</p>

    <h2>돌려받을 세금과 앞으로 주의할 세금을 함께 확인합니다.</h2>
    <div class="two">
      <div class="pane blue"><h3>놓친 세금 혜택</h3><ul>
          ${li(['누락된 세액공제와 감면','사용하지 못한 이월세액공제','과다 납부 가능성이 있는 세금','경정청구 가능 여부'])}
      </ul></div>
      <div class="pane"><h3>앞으로 관리해야 할 사항</h3><ul>
          ${li(['세액공제 사후관리 요건','직원 수 변동에 따른 영향','감면 종료 시점','증빙 및 신고내용 보완사항'])}
      </ul></div>
    </div>
    <p class="say">검토하다 보면 추가로 내야 할 세금이나 보완할 사항이 나올 수도 있습니다. 좋은 소식만 골라 말씀드리지 않습니다.</p>

    <h2>진행 절차</h2>
    ${steps([
      ['상담 및 검토 범위 확인','업종과 사업 이력, 검토를 희망하시는 사항을 확인합니다.'],
      ['과거 자료 확인','법인세·종합소득세 신고서와 세무조정계산서 등 필요한 자료를 확인합니다.'],
      ['세무진단','담당자와 세무사가 기존 신고내용과 적용 요건을 비교하고, 추가 증빙이 필요한 사항을 확인합니다.'],
      ['검토 결과 안내','환급 가능성과 예상 금액, 세무상 위험과 진행 비용을 설명해 드립니다.'],
      ['경정청구 진행','진행을 결정하시면 서류를 준비해 경정청구를 하고, 세무서가 추가로 묻는 내용에도 대응합니다. 세무서는 보통 청구를 받은 날부터 2개월 안에 결과를 알려 주며, 더 걸리면 진행 상황을 통지합니다.'],
    ])}
    <p class="say">환급 여부와 금액은 관할 세무서의 검토 결과 등에 따라 달라질 수 있습니다.</p>

    <div class="navy">
      <h2>기장을 처음 맡기실 때도 지난 신고서를 확인합니다.</h2>
      <p>한택스는 새롭게 기장을 맡기신 회사의 과거 신고자료와 공제·감면 내역을 기본적으로 검토합니다. 지난 신고에서 놓친 사항과 앞으로 관리해야 할 내용을 확인해 이후 세무관리에 반영합니다.</p>
      <p class="sm">기본 검토와 별도의 심층 세무진단 또는 경정청구 대행은 업무 범위와 비용이 달라질 수 있습니다.</p>
      <a href="../bookkeeping/" class="btn btn-w" data-svc="book" data-loc="review-book">한택스 세무기장 알아보기</a>
    </div>

    ${F}
  </div></div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>지난 신고내용이<br><em>궁금하시다면</em></h2>
    <p>업종과 사업을 시작한 시기, 검토를 원하시는 내용을 알려 주세요. 필요한 자료와 검토 범위를 먼저 안내해 드립니다.</p>
    <div class="btns">
      ${kakao('카카오톡으로 상담하기','review-bottom')}
      ${call('전화 상담 신청하기','review','review-bottom')}
    </div>
  </div>
</section>`,
  more:[[V,'bookkeeping/','세무기장, 지난 신고서 검토부터 시작하는 기장 서비스','book'],[V,'tax-audit/','세무조사·소명 대응, 세무서에서 연락을 받았다면','audit'],[T,'tools/startup-tax-credit.html','창업중소기업 세액감면 자가진단'],[C,'column/startup-tax-reduction.html','창업중소기업 세액감면, 누가 얼마나 몇 년 동안 받을 수 있나요?'],[C,'column/tonghap-goyong-2026.html','통합고용세액공제, 2026년에 무엇이 바뀌나요?'],['세무사 소개','about/','검토를 맡는 한진식 대표 세무사 소개']],
},

'tax-audit':{
  svc:'audit', crumb:'세무조사·소명 대응', serviceType:'세무조사 대응 및 해명자료 제출 대행',
  title:'여의도 세무조사 대응 세무사 | 세무서 해명자료·소명 상담 | 한택스',
  desc:'세무조사 통지와 세무서 해명자료 제출 요청에 대해 기존 신고내용과 거래자료를 검토하고 필요한 증빙과 대응 절차를 안내합니다.',
  og:'세무서에서 연락이 왔다면, 먼저 함께 확인하겠습니다',
  faq:[
    ['해명자료 제출 요청과 세무조사는 같은 건가요?','다릅니다. 해명자료 제출 요청은 신고내용 가운데 특정 부분을 설명해 달라는 안내입니다. 세무조사는 대상 세금과 기간, 사유를 정해 통지하고 장부와 거래를 확인하는 절차입니다. 받으신 문서의 이름부터 확인하시면 구분할 수 있습니다.'],
    ['세무서에서 연락이 오면 가장 먼저 무엇을 확인해야 하나요?','문서 이름, 받은 날짜, 답해야 하는 기한, 확인하려는 세금과 기간 네 가지입니다. 전화로만 들으셨다면 담당자 이름과 부서, 요청 내용을 적어 두세요. 내용을 확인하기 전에 서둘러 답하지 않으시는 것이 좋습니다.'],
    ['기존 세무사가 있어도 대응을 별도로 맡길 수 있나요?','네. 다만 신고 당시의 사정은 기존 세무사가 잘 알고 있으므로, 어떤 자료를 넘겨받고 누가 무엇을 맡을지 먼저 정하고 시작합니다.'],
    ['이미 조사가 진행 중이어도 상담할 수 있나요?','네. 지금까지 낸 자료와 답한 내용, 남은 조사 기간을 먼저 확인합니다. 납세자는 조사를 받을 때 세무사를 참여하게 하거나 의견을 말하게 할 수 있습니다.'],
    ['과거 장부나 증빙이 남아 있지 않으면 어떻게 하나요?','통장 거래내역, 카드 사용내역, 세금계산서, 거래처가 가진 자료로 거래를 다시 확인해 봅니다. 모든 거래를 확인할 수 있는 것은 아니어서, 설명할 수 있는 부분과 어려운 부분을 나눠 말씀드립니다.'],
    ['세무조사 대응 비용은 어떻게 결정되나요?','확인 대상 세금과 기간, 살펴볼 자료의 양, 맡으실 범위에 따라 다릅니다. 받으신 안내문을 확인한 뒤 일을 시작하기 전에 안내해 드립니다.'],
    ['세무조사가 끝난 후에도 검토가 가능한가요?','네. 조사 결과 통지를 받은 날부터 30일 안에는 과세전적부심사를, 고지를 받은 날부터 90일 안에는 심판청구 같은 절차를 이용할 수 있는 경우가 있습니다. 기한이 짧으니 통지서를 받으신 날짜부터 알려 주세요.'],
  ],
  body:F=>`<section class="page-head">
  <div class="wrap oh">
    <div>
      <span class="eyebrow">여의도 한택스 · 세무조사 및 소명 대응</span>
      <h1>세무서에서 연락이 왔다면,<br>먼저 함께 확인하겠습니다.</h1>
      <p class="lead">세무조사 통지서를 받았거나 신고내용에 대한 해명자료 제출을 요청받으셨나요? 어떤 내용을 확인하려는 것인지, 언제까지 무엇을 준비해야 하는지부터 살펴봅니다.</p>
      <div class="urgent">
        <b>이미 세무서에서 안내문을 받으셨나요?</b>
        <p>문서 제목과 제출기한을 확인하신 뒤 연락해 주세요. 제출기한이 얼마 남지 않았다면 전화 상담을 권해 드립니다.</p>
        <div class="btns">
          <a href="tel:0507-1361-6622" class="btn btn-primary" data-loc="audit-top">전화 바로 연결</a>
          ${call('상담 신청하기','audit,explanation','audit-top')}
        </div>
        <span class="tel">전화 0507-1361-6622</span>
      </div>
      <p class="hint"><a class="in" href="#letters">받으신 안내문별 대응 방법 보기</a></p>
    </div>
    <div class="first4">
      <b>받으신 문서에서 이것부터 보세요</b>
      <ol>
        <li><strong>문서 이름</strong><span>사전통지인지, 해명 안내인지</span></li>
        <li><strong>받은 날짜</strong><span>기한을 세는 기준이 됩니다</span></li>
        <li><strong>답할 기한</strong><span>언제까지 무엇을 내야 하는지</span></li>
        <li><strong>세금과 기간</strong><span>어느 해의 무슨 세금인지</span></li>
      </ol>
    </div>
  </div>
</section>

<section class="sec first">
  <div class="wrap"><div class="cs">
    <h2 id="letters">어떤 연락을 받으셨나요?</h2>
    <p class="sub">받으신 문서의 종류에 따라 준비할 것과 기한이 다릅니다.</p>
    <dl class="tb">
      <div><dt>세무조사</dt><dd><b>세무조사 사전통지 또는 조사 관련 연락을 받았습니다.</b><br>조사 대상 세금과 기간, 시작하는 날을 확인하고 지난 신고서부터 살펴봅니다. <a class="in" href="#audit">대응 내용 보기</a></dd></div>
      <div><dt>해명자료 제출</dt><dd><b>매출이나 비용, 신고내용에 대한 설명을 요청받았습니다.</b><br>어떤 거래를 묻는지 찾아 설명과 증빙을 준비합니다. <a class="in" href="#explanation">대응 내용 보기</a></dd></div>
      <div><dt>신고내용 확인</dt><dd><b>신고자료의 특정 항목에 대한 확인을 요청받았습니다.</b><br>신고서의 숫자가 어떻게 나왔는지 확인하고, 맞으면 근거를, 틀리면 고칠 방법을 정리합니다.</dd></div>
      <div><dt>수정신고 안내</dt><dd><b>기존 신고내용의 수정이 필요하다는 안내를 받았습니다.</b><br>안내 내용이 실제와 맞는지 먼저 확인한 뒤 수정신고를 할지 정합니다.</dd></div>
      <div><dt>기타 세무서 안내</dt><dd><b>받은 문서의 의미와 대응 방법을 알고 싶습니다.</b><br>답해야 하는 문서인지, 참고만 하면 되는 안내인지부터 말씀드립니다.</dd></div>
    </dl>

    <h2 id="audit">회사의 거래와 신고 이력부터 살펴봅니다.</h2>
    <p class="sub">세무조사는 보통 시작하기 20일 전에 대상 세금과 기간, 사유를 적어 미리 통지합니다. 미리 알리면 조사가 어려워진다고 볼 때는 통지 없이 시작하기도 합니다.</p>
    ${steps([
      ['조사 대상 세금과 기간 확인','통지서에 적힌 세금, 기간, 사유를 확인하고 일정을 정리합니다. 질병이나 재해처럼 정해진 사유가 있으면 조사를 미뤄 달라고 신청할 수 있습니다.'],
      ['지난 신고서와 거래 검토','기존 신고서와 세무조정계산서를 살펴보고, 주요 거래의 사실관계와 계약서, 증빙을 확인합니다.'],
      ['제출자료 준비','요청받은 자료를 모으고, 설명이 필요한 거래는 배경을 함께 정리합니다.'],
      ['조사 대응','세무대리인으로서 조사에 참여해 질문에 답하고 의견을 전합니다.'],
      ['결과 검토와 후속 안내','조사 결과가 사실과 맞는지 확인하고, 이후 선택하실 수 있는 절차와 기한을 안내해 드립니다.'],
    ])}
    <p class="say">의뢰하시는 업무와 조사 진행 상황에 따라 대응 범위와 비용이 달라질 수 있습니다. 범위와 비용은 시작하기 전에 안내해 드립니다.</p>
    <p class="go">${call('세무조사 상담 신청하기','audit','audit-section','btn-primary')}<a class="in" href="tel:0507-1361-6622" data-loc="audit-section">전화로 바로 상담하기</a></p>

    <h2 id="explanation">해명자료를 요청받으셨다면</h2>
    <p class="sub">어떤 거래를 확인하려는지 파악하고, 신고자료와 실제 거래내용을 비교해 필요한 설명과 증빙을 준비합니다.</p>
    <div class="two">
      <div class="pane"><h3>매출과 비용</h3><ul>
          ${li(['매출 신고금액과 세무서가 모은 자료의 차이','매입 및 비용 증빙 확인','인건비 지급내역'])}
      </ul></div>
      <div class="pane"><h3>공제와 특수한 거래</h3><ul>
          ${li(['세액공제 및 감면 적용 여부','가족이나 관계회사와의 거래','가지급금 및 가수금 관련 거래'])}
      </ul></div>
    </div>
    <p class="go">${call('해명자료 소명 상담 신청하기','explanation','explanation-section','btn-primary')}<a class="in" href="tel:0507-1361-6622" data-loc="explanation-section">전화로 바로 상담하기</a></p>

    <h2>그동안의 기록이 필요한 순간입니다.</h2>
    <p class="sub">한택스는 회사마다 상담내용, 신고 이력, 검토사항을 기록하고 관리합니다.</p>
    <div class="rec">
      <figure><img src="../assets/crm/crm_log-900.webp" width="900" height="563" loading="lazy" alt="한택스 상담일지 화면: 전화·방문·카카오톡 상담 내용이 날짜, 담당자와 함께 기록된 모습 (예시 데이터)"><figcaption>한택스 상담일지 화면 (예시 데이터)</figcaption></figure>
      <div>
        <p><b>기장 고객은</b> 쌓아 둔 상담일지와 신고 기록으로 거래가 생긴 배경과 신고할 때의 상황을 확인합니다.</p>
        <p><b>다른 세무사무소를 이용하셨다면</b> 상담하면서 어떤 지난 자료가 필요한지, 무엇을 더 확인해야 하는지 안내해 드립니다.</p>
        <p><a class="in" href="../#record">고객기록 시스템 보기</a></p>
      </div>
    </div>

    <h2>처음 상담할 때 준비할 사항</h2>
    <ul class="chk">
          ${li(['세무서에서 받은 문서의 명칭','문서를 받은 날짜','자료 제출 또는 대응 기한','확인 대상 세금과 기간','현재 진행 상황'])}
    </ul>
    <p class="say"><b>문서 사진은 아직 보내지 마세요.</b> 주민등록번호나 계좌번호가 적힌 문서는 상담 신청서나 카카오톡 문의창에 바로 올리지 마시고, 상담 후 안내해 드리는 방법으로 전달해 주세요.</p>

    ${F}
  </div></div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>답변을 준비하기 전에,<br><em>받은 안내부터 확인하세요.</em></h2>
    <p>안내문의 종류와 제출 기한을 알려 주시면 현재 상황에 필요한 검토와 대응 범위를 안내해 드립니다.</p>
    <div class="btns">
      ${call('세무조사 상담 신청하기','audit','audit-bottom','btn-primary')}
      ${call('해명자료 소명 상담 신청하기','explanation','audit-bottom')}
    </div>
    <p class="cta-sub" style="margin:20px 0 0"><a href="${K}" target="_blank" rel="noopener" data-loc="audit-bottom">카카오톡으로 문의하기 →</a></p>
  </div>
</section>`,
  more:[[V,'bookkeeping/','세무기장, 상담과 신고 기록이 이어지는 기장 서비스','book'],[V,'tax-review/','세무진단·경정청구, 지난 신고서를 다시 살펴보기','review'],[C,'column/fund-source.html','집 살 때 자금출처, 얼마까지 소명해야 하나요?'],[C,'column/gajigeupgeum-interest.html','가지급금 인정이자, 왜 12월 31일까지 입금해야 하나요?'],[C,'column/freelancer-misclassification.html','일용직·상용직을 프리랜서로 신고하면 어떤 문제가 생기나요?'],['세무사 소개','about/','한진식 대표 세무사 소개']],
},

'property-tax':{
  svc:'property', crumb:'양도·상속·증여', serviceType:'양도소득세·상속세·증여세 상담 및 신고 대행',
  title:'여의도 양도소득세·상속세·증여세 상담 및 신고 | 한택스',
  desc:'부동산 양도와 가족 간 재산 이전, 상속·증여에 필요한 예상 세금 검토와 신고 업무를 상담합니다.',
  og:'재산을 양도하거나 물려주고, 상속받을 때 필요한 세무관리',
  faq:[
    {h:'양도소득세'},
    ['부동산 계약 전에 상담받는 것이 좋은가요?','네. 계약 뒤에는 잔금일이나 파는 순서를 바꾸기 어려워 세금을 줄일 방법이 적습니다. 비과세가 되는지, 세금을 내고 얼마가 남는지는 계약 전에 확인하시는 것이 좋습니다.'],
    ['양도소득세를 계산하려면 어떤 자료가 필요한가요?','살 때와 팔 때의 계약서, 취득세와 중개수수료 영수증, 수리비 증빙, 거주한 기간을 알 수 있는 자료가 필요합니다. 계약서가 없어도 상담은 하실 수 있고, 무엇으로 대신할 수 있는지 안내해 드립니다.'],
    ['여러 채의 주택을 보유하고 있어도 상담할 수 있나요?','네. 어느 집을 먼저 파는지에 따라 세금이 달라질 수 있어, 가지고 계신 주택과 취득한 날, 거주한 기간을 모두 놓고 살펴봅니다.'],
    {h:'상속세'},
    ['상속이 발생하면 언제 상담해야 하나요?','상속세는 원칙적으로 돌아가신 날이 속하는 달의 말일부터 6개월 안에 신고합니다. 돌아가신 분이 외국에 주소를 두었거나, 상속인 중에 외국에 주소를 둔 분이 있으면 9개월입니다. 재산을 확인하고 나누는 데 시간이 걸리니, 마음을 추스르신 뒤 두세 달 안에 한 번 상담하시면 여유 있게 준비하실 수 있습니다.'],
    ['상속재산이 정확히 파악되지 않아도 상담할 수 있나요?','네. 알고 계신 부동산과 금융재산부터 정리하고, 나머지를 확인하는 방법을 안내해 드립니다. 정부의 상속재산 조회 서비스를 이용하시면 금융재산과 부동산, 세금 내역을 한 번에 확인하실 수 있습니다.'],
    ['상속세가 발생하지 않아도 신고 검토가 필요한가요?','살펴보시는 것이 좋습니다. 상속받은 부동산을 나중에 팔 때는 상속 당시 평가한 금액이 취득가액이 됩니다. 낼 상속세가 없더라도 어떤 금액으로 신고하는지가 나중의 양도소득세에 영향을 줄 수 있습니다.'],
    {h:'증여세'},
    ['과거에 부모님께 받은 돈도 확인해야 하나요?','네. 이번 증여일 전 10년 안에 같은 사람에게 증여받은 재산을 합친 금액이 1,000만 원 이상이면 원칙적으로 이번 증여재산과 합산합니다. 부모님이 서로 배우자이면 두 분에게 받은 재산을 함께 확인합니다. 그래서 이번에 받을 금액이 적어도 예전에 받은 내역을 먼저 여쭤봅니다.'],
    ['부동산을 증여하는 경우 다른 세금도 함께 검토하나요?','네. 부동산을 받는 사람은 증여세 말고 취득세도 냅니다. 대출이나 보증금을 함께 넘기는 부담부증여라면 주는 사람에게 양도소득세가 생길 수 있어 세 가지를 같이 살펴봅니다.'],
    ['가족 간 매매와 증여 중 어떤 방법이 유리한가요?','집값과 처음 산 금액, 자녀가 가진 돈, 예전에 받은 재산에 따라 다릅니다. 매매는 실제로 돈이 오간 사실을 보여 줄 수 있어야 합니다. 두 방법의 세금을 모두 계산해 비교해 드립니다.'],
    {h:'비용'},
    ['상담료와 신고 수수료는 어떻게 결정되나요?','재산의 종류와 개수, 평가할 재산이 있는지, 과거 거래를 얼마나 확인해야 하는지에 따라 다릅니다. 상황을 여쭤본 뒤 진행하시기 전에 안내해 드립니다.'],
  ],
  body:F=>`<section class="page-head">
  <div class="wrap">
    <span class="eyebrow">여의도 한택스 · 양도소득세·상속세·증여세</span>
    <h1>재산을 양도하거나 물려주고,<br>${nw('상속받을 때')} ${nw('필요한 세무관리.')}</h1>
    <p class="lead">거래 전 세금 검토부터 상속·증여재산의 평가와 신고까지 한택스가 함께합니다.</p>
    <p class="lead2">세금은 거래하는 시기와 방법, 가지고 계신 재산과 과거 거래에 따라 달라질 수 있습니다. 아직 계획만 있으셔도, 이미 상속이 시작됐어도 상담하실 수 있습니다.</p>
    <nav class="three" aria-label="세금별 바로가기">
      <a href="#transfer">${ic('<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>')}<b>양도소득세</b><span>부동산을 팔기 전과 판 뒤</span></a>
      <a href="#inheritance">${ic('<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6"/>')}<b>상속세</b><span>가족이 준비할 자료와 신고</span></a>
      <a href="#gift">${ic('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M14 20a4 4 0 0 1 7.5-2"/>')}<b>증여세</b><span>가족에게 재산을 주기 전</span></a>
    </nav>
  </div>
</section>

<section class="sec first">
  <div class="wrap"><div class="cs">
    <h2 id="transfer"><i>양도소득세</i>부동산을 팔기 전에 얼마가 남는지 확인하세요.</h2>
    <p class="sub">매매계약을 체결하기 전에 예상 세금과 세금을 내고 남는 돈을 확인하고, 판 뒤에는 필요한 자료를 준비해 신고합니다. 부동산은 보통 판 날이 속한 달의 말일부터 2개월 안에 신고합니다.</p>
    <div class="two">
      <div class="pane blue"><h3>맡아서 하는 일</h3><ul>
          ${li(['주택 비과세 요건 검토','집이 여러 채일 때 주택 양도 검토','상가 및 토지 양도','취득가액과 필요경비 검토','장기보유특별공제 등 적용 검토','가족 간 부동산 거래 검토','양도소득세 계산 및 신고'])}
      </ul></div>
      <div class="pane"><h3>상담 전 확인할 사항</h3><ul>
          ${li(['부동산 소재지 및 종류','취득일과 취득금액','양도 예정일과 매매금액','보유 주택과 거주 이력','사고 보유하면서 쓴 관련 비용'])}
      </ul></div>
    </div>
    <p class="go">${call('양도소득세 상담 신청하기','transfer','property-transfer','btn-primary')}<a class="in" href="../tools/low-price-transfer.html">가족에게 싸게 팔 때 세금 계산하기</a><a class="in" href="../column/low-price-transfer.html">부동산 저가양도 칼럼 읽기</a></p>

    <h2 id="inheritance"><i>상속세</i>상속이 발생했다면 무엇부터 준비해야 할까요?</h2>
    <p class="sub">가족이 준비해야 할 자료와 신고 일정을 안내하고, 상속재산과 채무, 과거 증여 내역을 함께 검토합니다. 상속세는 원칙적으로 돌아가신 날이 속하는 달의 말일부터 6개월 안에 신고합니다. 돌아가신 분이 외국에 주소를 두었거나, 상속인 중에 외국에 주소를 둔 분이 있으면 9개월입니다.</p>
    <div class="two">
      <div class="pane blue"><h3>맡아서 하는 일</h3><ul>
          ${li(['상속재산 및 채무 검토','부동산과 금융재산 평가 검토','비상장주식 평가 검토','돌아가시기 전에 증여한 재산 확인','상속공제 적용 검토','재산을 나누는 방법에 따른 세금 검토','상속세 신고와 납부 방법 검토'])}
      </ul></div>
      <div class="pane"><h3>상담 전 확인할 사항</h3><ul>
          ${li(['상속이 발생한 날짜','가족관계와 상속인 구성','주요 부동산과 금융재산','채무 및 관련 비용','과거 가족 간 증여 내역'])}
      </ul></div>
    </div>
    <p class="go">${call('상속세 상담 신청하기','inheritance','property-inheritance','btn-primary')}<a class="in" href="../tools/inheritance-tax.html">상속세 계산하기</a><a class="in" href="../column/family-business-inheritance.html">가업상속공제 칼럼 읽기</a></p>

    <h2 id="gift"><i>증여세</i>가족에게 재산을 이전하기 전에</h2>
    <p class="sub">증여하려는 재산의 종류와 금액, 가족관계, 과거 증여 내역을 확인해 예상 세금과 신고 방법을 검토합니다. 신고는 증여받은 날이 속한 달의 말일부터 3개월 안에 합니다.</p>
    <div class="two">
      <div class="pane blue"><h3>맡아서 하는 일</h3><ul>
          ${li(['부모와 자녀 간 증여','배우자 간 증여','현금 및 부동산 증여','대출이나 보증금을 함께 넘기는 부담부증여 검토','비상장주식 증여','가족 간 매매와 증여 비교','과거 증여 내역과 합산 여부 검토','증여세 계산 및 신고'])}
      </ul></div>
      <div class="pane"><h3>상담 전 확인할 사항</h3><ul>
          ${li(['줄 재산의 종류와 대략적인 금액','주는 사람과 받는 사람의 관계','지난 10년 동안 주고받은 재산','재산에 딸린 대출이나 보증금','언제쯤 줄 계획인지'])}
      </ul></div>
    </div>
    <p class="go">${call('증여세 상담 신청하기','gift','property-gift','btn-primary')}<a class="in" href="../tools/gift-tax.html">증여세 계산하기</a><a class="in" href="../tools/low-price-transfer.html">가족 간 부동산 거래 계산하기</a><a class="in" href="../tools/stock-value.html">비상장주식 평가 계산하기</a></p>

    <h2>상담하기 전에 먼저 계산해 보세요.</h2>
    <p class="sub">회원가입 없이 쓰실 수 있습니다.</p>
    <div class="calc">
      <a href="../tools/gift-tax.html" data-loc="property-calc"><b>증여세 계산기</b><span>10년 안에 받은 재산과 혼인·출산 공제까지</span></a>
      <a href="../tools/inheritance-tax.html" data-loc="property-calc"><b>상속세 계산기</b><span>배우자·자녀 공제까지 넣어 계산</span></a>
      <a href="../tools/low-price-transfer.html" data-loc="property-calc"><b>가족 간 부동산 거래 계산기</b><span>시가보다 싸게 팔 때 양도세와 증여세</span></a>
      <a href="../tools/stock-value.html" data-loc="property-calc"><b>비상장주식 평가 계산기</b><span>우리 회사 주식이 대략 얼마인지</span></a>
      <a href="../tools/stock-transfer.html" data-loc="property-calc"><b>주식 양도세 계산기</b><span>상장·비상장·해외주식</span></a>
      <a href="../tools/fund-source.html" data-loc="property-calc"><b>주택 자금출처 점검</b><span>증여로 추정될 수 있는 금액 확인</span></a>
    </div>
    <p class="say">간편 계산기의 결과는 입력한 내용만으로 계산한 금액이라 실제 신고할 세금과 다를 수 있습니다.</p>

    ${F}
  </div></div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>재산을 이전하기 전,<br><em>우리 가족의 상황부터 살펴보세요.</em></h2>
    <p>재산의 종류와 대략적인 금액, 예정하고 있는 거래를 알려 주시면 필요한 검토사항을 안내해 드립니다.</p>
    <div class="btns">
      ${call('양도소득세 상담','transfer','property-bottom')}
      ${call('상속세 상담','inheritance','property-bottom')}
      ${call('증여세 상담','gift','property-bottom')}
    </div>
    <p class="cta-sub" style="margin:20px 0 0"><a href="${K}" target="_blank" rel="noopener" data-loc="property-bottom">카카오톡으로 먼저 물어보기 →</a></p>
  </div>
</section>`,
  more:[[C,'column/low-price-transfer.html','부동산 저가양도, 시가보다 30% 낮게 팔면 세금 문제가 없나요?'],[C,'column/fund-source.html','집 살 때 자금출처, 얼마까지 소명해야 하나요?'],[C,'column/child-listed-stock-gift.html','미성년 자녀에게 상장주식을 증여하면, 증여세는 어떻게 계산하나요?'],[C,'column/family-business-inheritance.html','가업상속공제, 병원도 받을 수 있나요?'],[C,'column/company-sale-tax.html','회사를 매각하면 세금은 얼마나 나오나요?'],['세무사 소개','about/','한진식 대표 세무사 소개']],
}};

const CSS=`
.nw{white-space:nowrap}
.first{padding-top:64px}
.page-head .lead2{margin:12px 0 0;max-width:34em;font-size:16px;line-height:1.8;color:var(--char)}
.page-head .btns{margin-top:26px}
.oh{display:grid;grid-template-columns:1fr 390px;gap:56px;align-items:center}
.urgent{margin-top:26px;padding:22px 24px;border:1px solid var(--blue-line);border-left:5px solid var(--blue);border-radius:6px 14px 14px 6px;background:#fff}
.urgent>b{font-size:18px;color:var(--ink)}
.urgent p{margin:6px 0 0;font-size:15.5px;line-height:1.75;color:var(--char)}
.page-head .urgent .btns{margin-top:16px}
.urgent .tel{display:block;margin-top:10px;font-size:14px;color:var(--mute)}
.hint{margin:14px 0 0;font-size:14.5px;color:var(--mute)}
.in{color:var(--blue);font-weight:700;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.cs{max-width:900px;margin:0 auto}
.cs h2{font-family:var(--sans);font-size:24px;font-weight:800;letter-spacing:-.01em;line-height:1.45;margin:80px 0 12px}
.cs h2:first-child{margin-top:0}
.cs h2[id]{scroll-margin-top:24px}
.cs h2 i{display:block;margin-bottom:4px;font-style:normal;font-size:15px;color:var(--blue)}
.cs .sub{margin:0 0 22px;font-size:15.5px;line-height:1.8;color:var(--mute)}
.paper{margin:0}
.pp{padding:24px 26px 14px;background:#fff;border:1px solid var(--line);border-top:5px solid var(--navy);border-radius:6px 6px 14px 14px;box-shadow:0 22px 44px -22px rgba(11,30,63,.35)}
.pp-h{display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line)}
.pp-h b{font-size:17px;color:var(--ink)}
.pp-h span{padding:2px 10px;border-radius:99px;background:var(--soft);font-size:12.5px;font-weight:700;color:var(--mute)}
.pp ul{margin:0;padding:0;list-style:none}
.pp li{position:relative;padding:13px 0 13px 34px;border-bottom:1px solid var(--line)}
.pp li:last-child{border-bottom:0}
.pp li::before{content:"";position:absolute;left:2px;top:16px;width:18px;height:18px;border:1.8px solid #B9C3D3;border-radius:5px}
.pp .ok::before{content:"✓";border-color:var(--blue);background:var(--blue);color:#fff;font-size:13px;font-weight:800;line-height:18px;text-align:center}
.pp .ask::before{content:"?";border-color:var(--blue);color:var(--blue);font-size:12.5px;font-weight:800;line-height:18px;text-align:center}
.pp li b{display:block;font-size:15px;color:var(--ink)}
.pp li span{font-size:13.5px;color:var(--mute)}
.paper figcaption{margin-top:12px;font-size:13px;line-height:1.6;color:var(--mute)}
.talks{margin:20px 0 0;padding:0;list-style:none;border-top:1px solid var(--line)}
.talks li{padding:16px 4px;border-bottom:1px solid var(--line);font-size:16.5px;font-weight:600;line-height:1.6;color:var(--ink)}
.tb{margin:0;border-top:2px solid var(--ink)}
.tb>div{display:grid;grid-template-columns:190px 1fr;gap:20px;padding:16px 4px;border-bottom:1px solid var(--line)}
.tb dt{font-weight:800;font-size:15.5px;line-height:1.7;color:var(--ink)}
.tb dd{margin:0;font-size:15px;line-height:1.75;color:var(--char)}
.tb dd b{color:var(--ink)}
.say{margin:20px 0 0;padding:16px 20px;border-left:4px solid var(--blue);background:var(--soft);font-size:15px;line-height:1.75;color:var(--char)}
.say b{color:var(--ink)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.pane{padding:24px 26px;border:1px solid var(--line);border-radius:14px;background:#fff}
.pane.blue{background:var(--blue-soft);border-color:var(--blue-line)}
.pane h3{margin:0 0 10px;font-family:var(--sans);font-size:17px;font-weight:800;color:var(--ink)}
.pane ul{margin:0;padding:0 0 0 18px}
.pane li{list-style:disc;margin-bottom:6px;font-size:15px;line-height:1.75;color:var(--char)}
.steps{list-style:none;margin:24px 0 0;padding:0;counter-reset:st}
.steps li{position:relative;padding:0 0 22px 52px;counter-increment:st}
.steps li::before{content:counter(st);position:absolute;left:0;top:0;width:34px;height:34px;border-radius:50%;background:var(--blue-soft);color:var(--blue);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:15px}
.steps li::after{content:"";position:absolute;left:16.5px;top:38px;bottom:4px;width:1px;background:var(--line)}
.steps li:last-child{padding-bottom:0}
.steps li:last-child::after{display:none}
.steps b{display:block;padding-top:5px;margin-bottom:4px;font-size:16px;color:var(--ink)}
.steps p{margin:0;font-size:15px;line-height:1.75;color:var(--char)}
.navy{margin-top:80px;padding:42px 44px;border-radius:18px;background:var(--navy);color:rgba(255,255,255,.84)}
.navy h2{margin:0 0 12px;color:#fff}
.navy p{margin:0 0 12px;font-size:15.5px;line-height:1.8;color:inherit}
.navy .sm{font-size:14px;color:rgba(255,255,255,.66)}
.btn-w{margin-top:12px;background:#fff;color:var(--navy)}
.btn-w:hover{background:var(--blue-soft)}
.first4{padding:28px 30px 20px;border:1px solid var(--blue-line);border-radius:16px;background:#fff}
.first4>b{display:block;margin-bottom:8px;font-size:16.5px;color:var(--ink)}
.first4 ol{margin:0;padding:0;list-style:none;counter-reset:f}
.first4 li{display:grid;grid-template-columns:30px 1fr;padding:13px 0;border-top:1px solid var(--line);counter-increment:f}
.first4 li::before{content:counter(f);grid-row:1/3;font-weight:800;font-size:17px;color:var(--blue)}
.first4 strong{font-size:15.5px;color:var(--ink)}
.first4 span{font-size:14px;color:var(--mute)}
.rec{display:grid;grid-template-columns:1.1fr 1fr;gap:32px;align-items:center}
.rec figure{margin:0}
.rec img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:12px}
.rec figcaption{margin-top:8px;font-size:13px;color:var(--mute)}
.rec p{margin:0 0 14px;font-size:15.5px;line-height:1.8;color:var(--char)}
.rec b{color:var(--ink)}
.chk{margin:18px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.chk li{position:relative;padding:14px 16px 14px 46px;border:1px solid var(--line);border-radius:12px;font-size:15px;font-weight:600;color:var(--ink)}
.chk li::before{content:"";position:absolute;left:17px;top:17px;width:16px;height:16px;border:1.8px solid var(--blue);border-radius:4px}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:34px;max-width:900px}
.three a{display:block;padding:24px 24px 22px;border:1px solid var(--blue-line);border-radius:16px;background:#fff;transition:border-color .15s}
.three a:hover{border-color:var(--blue)}
.three svg{display:block;margin-bottom:12px;color:var(--blue)}
.three b{display:block;font-size:18px;color:var(--ink)}
.three b::after{content:" ↓";color:var(--blue)}
.three span{font-size:14px;color:var(--mute)}
.go{display:flex;flex-wrap:wrap;align-items:center;gap:12px 22px;margin:22px 0 0;font-size:15px}
.calc{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.calc a{display:block;padding:20px;border:1px solid var(--line);border-radius:14px;background:#fff}
.calc a:hover,.more a:hover{border-color:var(--blue-line)}
.calc b{display:block;margin-bottom:4px;font-size:16px;color:var(--ink)}
.calc span{font-size:13.5px;line-height:1.6;color:var(--mute)}
.cs .faq{margin-top:80px}
.cs .faq h2{margin:16px 0 4px}
.faq h3{margin:26px 0 2px;font-family:var(--sans);font-size:14.5px;font-weight:800;color:var(--blue)}
.more{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:900px;margin:0 auto}
.more a{display:block;padding:18px 20px;border:1px solid var(--line);border-radius:14px;background:#fff}
.more span{display:block;margin-bottom:6px;font-size:12.5px;font-weight:700;color:var(--mute)}
.more b{display:block;font-size:16px;line-height:1.5;color:var(--ink)}
@media(max-width:940px){.oh{grid-template-columns:1fr;gap:36px}.paper,.first4{max-width:460px}}
@media(max-width:720px){
.cs h2{font-size:21px;margin-top:60px}
.two,.rec,.more,.chk{grid-template-columns:1fr}
.tb>div{grid-template-columns:1fr;gap:2px}
.navy{margin-top:60px;padding:30px 24px}
.cs .faq{margin-top:60px}
.calc{grid-template-columns:1fr}
.three{grid-template-columns:1fr;gap:10px}
.three a{display:grid;grid-template-columns:38px 1fr;padding:16px 18px}
.three svg{grid-row:1/3;margin:4px 0 0}
.go .btn{width:100%;justify-content:center}
.oh h1{font-size:min(27px,6.8vw)}
.urgent{padding:20px 18px}
.page-head .urgent .btns{flex-wrap:nowrap;gap:8px}
.urgent .btn{flex:1;justify-content:center;padding:14px 8px;white-space:nowrap}
}`;

const ld=o=>`<script type="application/ld+json">\n${JSON.stringify(o,null,1)}\n</script>`;
for(const [slug,p] of Object.entries(PAGES)){
  const url=SITE+slug+'/', qa=p.faq.filter(Array.isArray);
  const faq=`<section class="faq">
      <h2 id="faq">자주 묻는 질문</h2>${p.faq.map(x=>x.h?`\n      <h3>${x.h}</h3>`:`\n      <details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('')}
    </section>`;
  const html=`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${p.og}">
<meta property="og:description" content="${p.desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}assets/og/page-${slug}.png">
<meta property="og:site_name" content="한택스">
<link rel="icon" href="../assets/favicon.png?v=4">
${ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['홈',SITE],[p.crumb,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))})}
${ld({'@context':'https://schema.org','@type':'Service',name:'한택스 '+p.crumb,serviceType:p.serviceType,description:p.desc,url,areaServed:{'@type':'Country',name:'대한민국'},provider:{'@type':'AccountingService',name:'한택스 (나이스원세무법인 스마트지점)',url:SITE,telephone:'0507-1361-6622'}})}
${ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:qa.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))})}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="../style.css?v=1">
<style>${CSS}
</style>
<script src="../assets/ga.js?v=1" async></script>
</head>
<body>

<header class="nav"></header>

<main>
${p.body(faq)}
<section class="sec" style="padding:56px 0">
  <div class="wrap">
    ${more(p.more)}
  </div>
</section>
</main>

<footer class="foot"></footer>

<script>
const mb=document.querySelector(".menu-btn"),nl=document.getElementById("nav-links");
mb.addEventListener("click",()=>{const open=document.body.classList.toggle("menu-open");mb.setAttribute("aria-expanded",open);mb.setAttribute("aria-label",open?"메뉴 닫기":"메뉴 열기");});
</script>
</body>
</html>
`;
  fs.mkdirSync(path.join(__dirname,'..',slug),{recursive:true});
  fs.writeFileSync(path.join(__dirname,'..',slug,'index.html'),html);
  console.log('만들었습니다',slug,html.length);
}
require('./menu-build.js');
