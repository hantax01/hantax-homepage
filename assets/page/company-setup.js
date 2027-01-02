/* tools/company-setup.html 와 next/tools/setup/ (한택스 NEXT) 가 함께 쓰는 화면 동작입니다. 여기만 고치면 두 곳에 같이 반영됩니다.
   고친 뒤에는 저장소 맨 위에서 `node next/build.js` 를 실행하고, 바뀐 파일을 모두 함께 올립니다 (주소 뒤 ?v= 와 NEXT 화면을 맞춥니다) */
/* ── 법인설립 비용: 가격 정책과 계산식은 assets/setup-core.js ── */
const {POLICY,FEES,EDU,f10,calcSetup,judgeArea,loadPostcode,bill,apart,vat,man}=HXSetup;
// 직원용 견적서는 공식 계산기(tools/company-setup.html)에만 있습니다. NEXT 에는 그 칸이 없습니다
const STAFF=!!document.getElementById('rpt'), NX=window.NEXT_TO||{};

/* ── 입력 ─────────────────────────────────── */
const $=id=>document.getElementById(id);
const won=n=>Math.round(n).toLocaleString('ko-KR');
const r4=v=>Math.round(v/1e4)*1e4;
const manwon=v=>{ if(Math.abs(v)<1e6) return won(v)+'원'; const a=Math.abs(r4(v)), e=Math.floor(a/1e8), m=a%1e8/1e4;
  return (v<0?'-':'')+(e?e.toLocaleString('ko-KR')+'억'+(m?' ':''):'')+(m?m.toLocaleString('ko-KR')+'만':'')+' 원'; };
const num=s=>Number(String(s).replace(/[^0-9]/g,''))||0;
const OV=[['q-reg','reg'],['q-edu','edu'],['q-f0','f0'],['q-f1','f1'],['q-f2','f2'],['q-f3','f3']];
// 직접 고친 칸은 표시해 두고, 자본금이나 지역이 바뀌어도 그 금액을 지킵니다
if(STAFF) OV.forEach(([id])=>$(id).addEventListener('input',()=>{ $(id).dataset.edited='1'; $(id).classList.add('edited'); }));
if(STAFF) $('q-reset').addEventListener('click',()=>{ OV.forEach(([id])=>{ delete $(id).dataset.edited; $(id).classList.remove('edited'); }); if(shown()&&read().capital) render(); });
['i-cap','q-fee','q-dc','q-notary','q-stamp','q-reg','q-edu','q-f0','q-f1','q-f2','q-f3'].forEach(id=>{
  const el=$(id); if(el) el.addEventListener('input',()=>{ const v=num(el.value); el.value=v?v.toLocaleString('ko-KR'):(/0/.test(el.value)?'0':''); });
});
// 주소를 고르기 전(또는 직접 고르기 전)에는 중과 제외 체크를 감춥니다
const areaKnown=()=>!!$('i-addr').value||!$('area-row').hidden;
function syncArea(){ const on=areaKnown()&&$('i-area').value==='metro'; $('ex-row').hidden=!on; if(!on) $('i-exempt').checked=false; }
// 지역을 바꾸거나 주소를 새로 찾으면 중과 제외는 처음부터 다시 확인합니다
function newArea(){ $('i-exempt').checked=false; syncArea(); }
$('i-area').addEventListener('change',newArea);
syncArea();

$('addr-btn').addEventListener('click',async()=>{
  const pop=$('addr-pop');
  if(!pop.hidden){ pop.hidden=true; return; }
  try{ await loadPostcode(); }catch(e){ $('area-row').hidden=false; syncArea(); alert('주소 검색을 불러오지 못했습니다. 아래 본점 지역을 직접 골라 주세요.'); return; }
  pop.hidden=false; pop.innerHTML='';
  new daum.Postcode({oncomplete:onAddr,width:'100%',height:'100%'}).embed(pop);
});
let autoPlace='';
function onAddr(d){
  $('addr-pop').hidden=true;
  $('i-addr').value=(d.roadAddress||d.address)+(d.buildingName?' ('+d.buildingName+')':'');
  const j=judgeArea(d);
  $('i-area').value=j.area; newArea();
  const jd=$('addr-judge');
  jd.hidden=false; jd.className='addr-judge'+(j.check||j.hint?' warn':'');
  jd.innerHTML='<b>'+(j.area==='metro'?'과밀억제권역':'과밀억제권역 밖')+'</b> · '+j.why+(j.check?' 정확한 위치는 확인이 필요합니다.':'')+(j.hint?' '+j.hint:'');
  // 견적서 지역 칸도 채웁니다 (직접 고친 값은 그대로 둡니다)
  const place=(d.sido==='서울'?'서울시':d.sido)+' '+d.sigungu;
  if(STAFF&&(!$('q-place').value||$('q-place').value===autoPlace)){ $('q-place').value=place; autoPlace=place; }
  if(shown()&&read().capital) render();
}
$('i-area').addEventListener('change',()=>{ $('addr-judge').hidden=true; });

function read(){
  return {capital:num($('i-cap').value),metro:$('i-area').value==='metro',exempt:$('i-exempt').checked,
    notaryNeed:$('i-notary-need').checked,
    ...Object.fromEntries(['fee','dc','notary','stamp'].map(k=>[k,STAFF?num($('q-'+k).value):0])),
    ov:readOv()};
}
// 견적서가 열렸을 때만 직접 고친 금액을 씁니다
function readOv(){
  const ov={};
  if(!ACCT) return ov;
  for(const [id,k] of OV) if($(id).dataset.edited) ov[k]=num($(id).value);
  return ov;
}
let ACCT=null;   // 직원용 견적서를 열면 채워집니다
const shown=()=>$('res').style.display==='block';

/* ── 화면 ─────────────────────────────────── */
function render(){
  const c=read(), r=calcSetup(c);
  const sep=apart(c.capital,c.notaryNeed), y=bill(r.pub,sep);   // 고객 화면: 공과금 + 법인설립 수수료, 기장료 할인 (setup-core.js 의 POLICY). sep: 별도 견적 대상
  const staff=!!ACCT, sum=staff?r.total:sep?r.pub:y.first;     // 법무사 보수는 견적서 비밀번호를 넣은 직원 화면에서만 보입니다
  const row=(l,sm,v,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+l+(sm?'<small>'+sm+'</small>':'')+'</td><td>'+v+'</td></tr>';
  const sec=l=>'<tr class="sec"><td>'+l+'</td><td></td></tr>';
  $('rt-body').innerHTML=
      sec('세금과 공과금')
    +row('등록면허세',r.ov.reg!=null?'직접 입력한 금액':r.heavy?'자본금의 0.4% × 3배 (과밀억제권역 중과) · 최저 337,500원':'자본금의 0.4% · 최저 112,500원',won(r.reg)+'원')
    +row('지방교육세',r.ov.edu!=null?'직접 입력한 금액':'등록면허세의 20%',won(r.edu)+'원')
    +FEES.map((f,i)=>row(f[0],r.ov['f'+i]!=null?'직접 입력한 금액':f[1],won(r.feeVals[i])+'원')).join('')
    +(staff?(c.notary||c.notaryNeed?row('정관 공증료',c.notary?'':'공증 사무소 수수료 별도',c.notary?won(c.notary)+'원':'별도'):''):'')
    +(c.stamp?row('법인도장 제작','',won(c.stamp)+'원'):'')
    +(staff?row('세금과 공과금 소계','',won(r.pub)+'원','sum')
    +sec('법무사 보수')
    +row('보수','',won(c.fee)+'원')
    +row('부가가치세','보수의 10%',won(r.feeVat)+'원')
    +(c.dc?row('할인','',(c.dc?'−&nbsp;':'')+won(c.dc)+'원','minus')+row('부가가치세','할인액의 10%','−&nbsp;'+won(r.dcVat)+'원','minus'):'')
    +row('법무사 보수 소계','',won(r.pro)+'원','sum')
    +'<tr class="tot"><td>설립 비용 합계</td><td>'+won(r.total)+'원</td></tr>'
    :sep?row('세금과 공과금 소계','지금 계산할 수 있는 금액',won(r.pub)+'원','tot')
    +sec('따로 안내해 드리는 비용')
    +row('정관 공증료','공증 사무소에 내는 수수료','별도 안내')
    +row('법인설립 수수료','자본금과 설립 방식을 확인한 뒤 견적','별도 견적')
    +(POLICY.on?row('기장료 할인 예정액','','상담 후 안내'):'')
    :row('세금과 공과금 소계','',won(r.pub)+'원','sum')
    +sec('한택스에 맡기실 때')
    +row('법인설립 수수료','설립 진행 시 선납 · 세무기장 계약 필수'+(vat.sum?' · '+vat.sum:''),won(y.fee)+'원')
    +row('최초 예상 부담액','설립할 때 내실 금액',won(y.first)+'원','tot')
    +(y.off?row('기장료 할인 예정액',POLICY.start+' 매월 '+man(POLICY.off)+'씩 '+POLICY.months+'개월'+(vat.sum?' · '+vat.sum:''),'−&nbsp;'+won(y.off)+'원','minus')
    +row('할인 적용 후 설립 관련 순부담',POLICY.months+'개월 할인을 모두 받으셨을 때 · 월 기장료는 별도',won(y.net)+'원','tot'):''));

  $('res-sub').textContent='자본금 '+won(c.capital)+'원 · '+(c.metro?(c.exempt?'과밀억제권역 (중과 제외)':'과밀억제권역'):'과밀억제권역 밖');
  $('call').innerHTML='<div class="lbl">'+(staff?'법인설립에 드는 돈':sep?'지금 계산할 수 있는 세금과 공과금':'설립할 때 처음 내실 금액')+'</div><div class="val">'+manwon(sum).replace(/ ?원$/,'')+'<small>원</small></div>'
    +'<div class="sub">'+(staff?'세금 '+manwon(r.tax)+', 등기 수수료와 증명서 '+manwon(r.pub-r.tax)+', 법무사 보수 '+manwon(r.pro)+'(부가세 포함)입니다.'
      :sep?'자본금 10억 원 이상이거나 주주를 모집해 세우는 경우입니다.<br>법인설립 수수료와 정관 공증료는 따로 견적을 드립니다.'
      :'세금과 공과금 '+manwon(r.pub)+', 법인설립 수수료 '+man(POLICY.fee)+(vat.tag?'('+vat.tag+')':'')+'입니다.'+(y.off?'<br>'+POLICY.start+' 매월 '+man(POLICY.off)+'씩 '+POLICY.months+'개월 동안 기장료에서 '+man(y.off)+'을 할인해 드립니다.':''))+'</div>';

  const notes=[];
  if(r.heavy) notes.push({warn:1,t:'과밀억제권역이라 등록면허세가 <b>3배</b>입니다. 같은 자본금이라도 산업단지 안이나 과밀억제권역 밖에 세우면 세금이 '+manwon(r.heavyExtra)+' 줄어듭니다. 설립 후 5년 안에 자본금을 늘릴 때도 3배가 붙습니다.'});
  if(c.metro) notes.push({t:'과밀억제권역 안에서 설립 등기를 하면 창업중소기업 세액감면율이 낮아지고, 청년 창업이 아니면 받지 못하는 경우가 많습니다. 본점 주소를 정하기 전에 <a href="'+(NX.startup||'startup-tax-credit.html')+'">창업감면 자가진단</a>으로 확인해 보세요.'});
  if(c.capital&&c.capital<=28125000) notes.push({t:'자본금 2,812만 5천 원까지는 최저세액이 적용되어 등록면허세가 같습니다.'});
  if((staff?c.notaryNeed:sep)&&!c.notary) notes.push({t:'자본금 10억 원 이상이거나 모집설립이면 정관 공증을 받아야 해서 공증 수수료가 따로 들고, 설립 수수료도 따로 견적을 드립니다.'});
  $('verdict').innerHTML=(staff?'법인설립 비용은 모두 <b>'+manwon(r.total)+'</b>입니다.':sep?'지금 계산할 수 있는 세금과 공과금은 <b>'+manwon(r.pub)+'</b>입니다. 수수료와 공증료가 정해지지 않아 전체 합계는 보여 드리지 않습니다.':'설립할 때 처음 내실 금액은 <b>'+manwon(y.first)+'</b>입니다. 월 기장료와 세무조정료, 추가 업무 비용은 들어 있지 않습니다.')+notes.map(n=>'<span class="note'+(n.warn?' warn':'')+'">'+n.t+'</span>').join('');
  // 견적서 칸 가운데 고치지 않은 칸은 자동 계산 금액으로 맞춰 둡니다
  const auto={reg:r.regAuto,edu:f10(r.reg*EDU),f0:FEES[0][2],f1:FEES[1][2],f2:FEES[2][2],f3:FEES[3][2]};
  if(STAFF) OV.forEach(([id,k])=>{ if(!$(id).dataset.edited) $(id).value=auto[k].toLocaleString('ko-KR'); });
  $('res').style.display='block';
}

$('calc').addEventListener('click',()=>{
  if(!areaKnown()){ alert('본점 주소를 검색해 주세요. 주소로 과밀억제권역인지 판단합니다.'); $('addr-btn').focus(); return; }
  if(!read().capital){ alert('자본금을 넣어 주세요.'); $('i-cap').focus(); return; }
  render();
  $('res').scrollIntoView({behavior:'smooth',block:'start'});
});
document.querySelector('.sim-in').addEventListener('input',()=>{ if(shown()&&read().capital) render(); });
document.querySelector('.sim-in').addEventListener('change',()=>{ if(shown()&&read().capital) render(); });
if(STAFF) $('rpt-body').addEventListener('input',()=>{ if(shown()&&read().capital) render(); });
