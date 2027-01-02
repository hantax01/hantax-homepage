/* 법인설립 가격 정책과 비용 계산식. 아래 POLICY 만 고치면 모든 페이지에 같이 반영됩니다
     한택스 NEXT(첫 화면, 법인설립, 상담 신청), 법인설립 안내, 설립비용 계산기, 설립 신청서, 자주 묻는 질문과 검색용 자료
   고친 뒤에는 저장소 맨 위에서 `node assets/menu-build.js` 를 실행하고 올립니다.
   ★ 누구나 볼 수 있는 파일입니다. 법무법인 지급 원가나 내부 정산 내용은 여기에 적지 마세요 */
var HXSetup=(function(){
  var POLICY={
    id:'2027-01',          // 정책 이름. 금액이나 조건을 바꿀 때마다 새로 적습니다. 신청서에 함께 남아 어느 조건으로 신청하셨는지 알 수 있습니다
    on:true,               // 기장료 할인 혜택 적용 여부. false 면 할인 안내가 모두 빠지고 수수료만 나옵니다
    fee:200000,            // 법인설립 수수료 (선납)
    off:50000,             // 한 달 할인금액
    months:4,              // 할인 개월 수
    cap:200000,            // 할인 한도
    start:'기장 시작 후',   // 할인을 시작하는 때
    vat:'',                // 수수료와 할인금액의 부가세. '' 아직 정하지 않음 / 'excluded' 별도(계산기 합계에는 10%를 더해 보여 줍니다) / 'included' 포함
    needBook:true,         // 세무기장 계약 필수
    keep:0,                // 기장 의무 유지기간(개월). needBook 이나 keep 을 바꾸면 문장도 달라져야 해서, 만들 때 멈추고 알려 줍니다
    sample:150000          // 할인 그래프에 쓰는 가상의 월 기장료
  };
  // m 번째 달 할인, m 달까지 받은 할인
  function offAt(m){ return POLICY.on&&m<=POLICY.months?Math.max(0,Math.min(POLICY.off,POLICY.cap-POLICY.off*(m-1))):0; }
  function offSum(m){ var s=0; for(var i=1;i<=Math.min(m,POLICY.months);i++) s+=offAt(i); return s; }
  // 별도 견적 대상: 자본금 10억 원 이상이거나(정관 공증 필요) 주주를 모집해 세우는 경우
  var BIG=1e9;
  function apart(capital,open){ return capital>=BIG||!!open; }
  // 처음 내는 돈과 할인까지 받은 뒤의 돈 (pub: 세금과 공과금). 별도 견적 대상이면 수수료와 할인, 합계를 내지 않습니다
  function bill(pub,sep){
    if(sep) return {pub:pub,apart:true};
    var v=function(n){ return POLICY.vat==='excluded'?n+f10(n*VAT):n; },fee=v(POLICY.fee),off=v(offSum(POLICY.months));
    return {pub:pub,fee:fee,first:pub+fee,off:off,net:pub+fee-off};
  }
  // 부가세 안내. 카드와 표에 붙이는 짧은 말(tag), 계산기 금액 옆(sum), 문장(text)
  var VATS={'':['','','부가세 적용 기준은 견적에서 안내해 드립니다.'],excluded:['부가세 별도','부가세 포함','수수료'+(POLICY.on?'와 할인금액은':'는')+' 부가세를 뺀 금액이며 부가세는 별도입니다.'],included:['부가세 포함','부가세 포함','수수료'+(POLICY.on?'와 할인금액은':'는')+' 부가세를 포함한 금액입니다.']},vat=VATS[POLICY.vat]||VATS[''];
  // 20만 원처럼 읽는 금액
  function man(n){ return n%1e4?n.toLocaleString('ko-KR')+'원':(n/1e4).toLocaleString('ko-KR')+'만 원'; }
  // 신청서에 함께 남기는 조건 한 줄
  function terms(){ return '정책 '+POLICY.id+', 설립 수수료 '+man(POLICY.fee)+' 선납'+(POLICY.on?', 기장료 할인 월 '+man(POLICY.off)+'씩 '+POLICY.months+'개월(최대 '+man(offSum(POLICY.months))+')':'')+(vat[0]?', '+vat[0]:'')+', 기장 의무기간 없음'; }

  // 등록면허세: 자본금의 0.4%(최저 112,500원), 과밀억제권역(산업단지·중과 제외 업종 빼고) 3배, 지방교육세 20% (지방세법 제28조)
  var REG_RATE=0.004, REG_MIN=112500, HEAVY=3, EDU=0.2, VAT=0.1;
  // 공과금 (전자신청 기준)
  var FEES=[['등기신청 공과금','전자신청',20000],['등기부등본 발급','',5000],['인감증명 발급','',5000],['전자증명서 발급','',4000]];
  var f10=function(x){ return Math.floor(x/10+1e-9)*10; };

  function calcSetup(c){
    const ov=c.ov||{}, has=k=>ov[k]!=null;             // 견적서에서 직접 고친 금액
    const heavy=c.metro&&!c.exempt;
    const base=Math.max(f10(c.capital*REG_RATE),REG_MIN);
    const regAuto=base*(heavy?HEAVY:1);
    const reg=has('reg')?ov.reg:regAuto;               // 등록면허세
    const edu=has('edu')?ov.edu:f10(reg*EDU);          // 지방교육세 (고치지 않으면 등록면허세의 20%)
    const feeVals=FEES.map((f,i)=>has('f'+i)?ov['f'+i]:f[2]);
    const fees=feeVals.reduce((a,b)=>a+b,0);
    const pub=reg+edu+fees+c.notary+c.stamp;           // 공과금 소계 ①
    const feeVat=f10(c.fee*VAT), dcVat=f10(c.dc*VAT);
    const pro=c.fee+feeVat-c.dc-dcVat;                 // 법무사 보수 소계 ②
    const plain=Math.max(f10(c.capital*REG_RATE),REG_MIN);
    const heavyExtra=heavy?(regAuto-plain)+(f10(regAuto*EDU)-f10(plain*EDU)):0;   // 중과로 더 내는 세금
    return {heavy,regAuto,reg,edu,feeVals,ov,fees,pub,feeVat,dcVat,pro,total:pub+pro,heavyExtra,tax:reg+edu};
  }

  // 과밀억제권역 판단: 주소 검색 결과(시도·시군구·법정동)로 봅니다 (수도권정비계획법 시행령 별표1)
  // 결과: area(metro·other), check(동 단위 경계라 확인 필요), hint(산업단지일 수 있음)
  const IC_WEST_OUT=['대곡동','불로동','마전동','금곡동','오류동','왕길동','당하동','원당동'];
  const IC_YEONGJONG=['운서동','중산동','운남동','운북동','덕교동','을왕동','남북동','무의동'];
  const GG_METRO=['의정부시','구리시','하남시','고양시','수원시','성남시','안양시','부천시','광명시','과천시','의왕시','군포시'];
  const NYJ_METRO=['호평동','평내동','금곡동','일패동','이패동','삼패동','가운동','수석동','지금동','도농동'];
  function judgeArea(a){
    const sd=a.sido||'', sg=a.sigungu||'', b=a.bname||'', city=sg.split(' ')[0];
    const M=(why,x)=>Object.assign({area:'metro',why},x), O=(why,x)=>Object.assign({area:'other',why},x);
    if(/^서울/.test(sd)){
      const g=(sg==='구로구'&&b==='구로동')||(sg==='금천구'&&b==='가산동');
      return M('서울 전역은 과밀억제권역이라 등록면허세가 3배입니다.',g?{hint:'서울디지털산업단지(구로·가산디지털단지) 안이면 중과에서 빠집니다. 건물이 산업단지 안인지 확인한 뒤 아래 체크를 해 주세요.'}:{});
    }
    if(/^인천/.test(sd)){
      if(/강화군|옹진군/.test(sg)) return O('강화군·옹진군은 과밀억제권역이 아닙니다.');
      if(sg==='서구'&&IC_WEST_OUT.includes(b)) return O('인천 서구 검단 일대 8개 동은 과밀억제권역에서 빠집니다.');
      if((sg==='서구'&&b==='청라동')||(sg==='연수구'&&b==='송도동')||(sg==='중구'&&IC_YEONGJONG.includes(b)))
        return O('인천경제자유구역(송도·청라·영종)은 과밀억제권역에서 빠집니다.');
      if(sg==='서구'&&['경서동','원창동','연희동'].includes(b)) return M('과밀억제권역이지만, 청라 인천경제자유구역 안이면 중과에서 빠집니다.',{check:1});
      if(sg==='남동구'&&['고잔동','남촌동','논현동'].includes(b)) return M('과밀억제권역이지만, 남동국가산업단지 안이면 중과에서 빠집니다.',{check:1});
      return M('인천의 이 지역은 과밀억제권역이라 등록면허세가 3배입니다.');
    }
    if(/^경기/.test(sd)){
      if(GG_METRO.includes(city)) return M(city+' 전역은 과밀억제권역이라 등록면허세가 3배입니다.');
      if(city==='남양주시') return NYJ_METRO.includes(b)?M('남양주시 '+b+'은 과밀억제권역이라 등록면허세가 3배입니다.'):O('남양주시는 호평·평내·도농 등 10개 동만 과밀억제권역이고, 이 지역은 아닙니다.');
      if(city==='시흥시') return b==='정왕동'?O('시흥시 정왕동 일대는 반월특수지역이라 과밀억제권역에서 빠집니다.',{check:1}):M('시흥시는 반월특수지역을 빼면 과밀억제권역이라 등록면허세가 3배입니다.');
      return O('경기 '+city+'는 과밀억제권역이 아닙니다.');
    }
    return O('수도권 과밀억제권역 밖이라 중과가 없습니다.');
  }

  // 주소 검색(카카오 우편번호). 누르셨을 때만 불러옵니다
  let pcReady=null;
  function loadPostcode(){
    if(window.daum&&daum.Postcode) return Promise.resolve();
    if(pcReady) return pcReady;
    pcReady=new Promise((res,rej)=>{ const sc=document.createElement('script'); sc.src='https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
      sc.onload=res; sc.onerror=()=>{ pcReady=null; rej(); }; document.head.appendChild(sc); });
    return pcReady;
  }

  return {POLICY:POLICY,offAt:offAt,offSum:offSum,bill:bill,apart:apart,vat:{tag:vat[0],sum:vat[1],text:vat[2]},man:man,terms:terms,EDU:EDU,FEES:FEES,f10:f10,calcSetup:calcSetup,judgeArea:judgeArea,loadPostcode:loadPostcode,
    // 고객 화면용: 세금과 공과금만
    pub:function(capital,metro,exempt){ return calcSetup({capital:capital,metro:metro,exempt:exempt,notary:0,stamp:0,fee:0,dc:0}); }};
})();
if(typeof module!=='undefined') module.exports=HXSetup;
