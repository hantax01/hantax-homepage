/* 법인전환 세금 비교 계산식. 세금계산기(tools/incorporation.html)와 한택스 NEXT 가 함께 씁니다.
   세율과 보험료율은 여기만 고치면 두 곳에 같이 반영됩니다. 고친 뒤에는 ① incorporation.html 과 next/build.js 의 ?v= 숫자를 올리고 ② `node assets/menu-build.js` 를 실행하세요(NEXT 의 가상 사례 금액도 다시 계산됩니다) */
/* ── 세금 계산 ─────────────────────────────── */
// 종합소득세·근로소득세 공통 누진세율 (2027년 1월 현재 소득세법 제55조, 지방소득세 제외)
const PIT=[[14000000,.06,0],[50000000,.15,1260000],[88000000,.24,5760000],[150000000,.35,15440000],
           [300000000,.38,19940000],[500000000,.40,25940000],[1000000000,.42,35940000],[Infinity,.45,65940000]];
function pit(base){ if(base<=0)return 0; for(const[lim,r,d]of PIT) if(base<=lim) return Math.max(0,(base*r-d))*1.1; return 0; }
// 근로소득공제
function earnedDeduct(sal){
  if(sal<=5000000) return sal*.7;
  if(sal<=15000000) return 3500000+(sal-5000000)*.4;
  if(sal<=45000000) return 7500000+(sal-15000000)*.15;
  if(sal<=100000000) return 12000000+(sal-45000000)*.05;
  return Math.min(20000000,14750000+(sal-100000000)*.02);
}
// 법인세 (2026년부터: 2억 이하 10%, 초과 20%)
const LOCAL=1.1; // 지방소득세 10% 포함
/* 2027년 4대보험 요율 (대표이사·개인사업자는 고용·산재 제외) */
const NP_RATE=0.10, NP_MAX_M=6590000, NP_MIN_M=410000;
const HI_RATE=0.0719, LTC_RATE=0.009994, HI_MAX_M=9431580/HI_RATE;
/* 개인사업자: 지역가입자, 소득분 전액 본인부담 */
function soloInsurance(income){
  if(income<=0) return {np:0,hi:0,ltc:0,total:0,company:0,self:0,npBase:0,hiBase:0};
  const m=income/12;
  const npBase=Math.min(Math.max(m,NP_MIN_M),NP_MAX_M);
  const hiBase=Math.min(m,HI_MAX_M);
  const np=npBase*NP_RATE*12, hi=hiBase*HI_RATE*12, ltc=hiBase*LTC_RATE*12;
  const total=np+hi+ltc;
  return {np,hi,ltc,total,company:0,self:total,npBase,hiBase};
}
/* 법인 대표: 직장가입자, 회사와 절반씩 */
function salaryInsurance(salary){
  if(salary<=0) return {np:0,hi:0,ltc:0,total:0,company:0,self:0,npBase:0,hiBase:0};
  const m=salary/12;
  const npBase=Math.min(Math.max(m,NP_MIN_M),NP_MAX_M);
  const hiBase=Math.min(m,HI_MAX_M);
  const np=npBase*NP_RATE*12, hi=hiBase*HI_RATE*12, ltc=hiBase*LTC_RATE*12;
  const total=np+hi+ltc;
  return {np,hi,ltc,total,company:total/2,self:total/2,npBase,hiBase};
}
function cit(base){ if(base<=0)return 0; return (base<=200000000 ? base*.1 : 20000000+(base-200000000)*.2)*LOCAL; }
const won=n=>Math.round(n).toLocaleString('ko-KR');
// 결론·비교표 금액은 보여 줄 때만 만 원 단위로 반올림합니다(100만 원 미만은 원 단위 그대로). 계산은 원 단위 그대로입니다
const r4=v=>Math.round(v/1e4)*1e4;
const manwon=v=>{ if(Math.abs(v)<1e6) return won(v)+'원'; const a=Math.abs(r4(v)), e=Math.floor(a/1e8), m=a%1e8/1e4;
  return (v<0?'-':'')+(e?e.toLocaleString('ko-KR')+'억'+(m?' ':''):'')+(m?m.toLocaleString('ko-KR')+'만':'')+' 원'; };
const num=s=>Number(String(s).replace(/[^0-9]/g,''))||0;
/* 카드·현금영수증 매출 세액공제(부가가치세법 제46조): 개인사업자만, 작년 공급가액 10억 원 이하, 2027년까지 1.3%·연 1,000만 원 한도 */
const CARD_RATE=0.013, CARD_CAP=10000000;
function cardCredit(sales,over){ return over?0:Math.min(sales*CARD_RATE,CARD_CAP); }   // over: 작년 공급가액 10억 원 초과

/* 법인전환 뒤 세액감면은 아무도 미리 정할 수 없어 가정으로만 계산합니다.
   red: 지금 개인사업자 감면율, mode: same 같은 감면율 / none 못 받음 / other 다른 감면율 / 그 밖(unknown) 잘 모름, other: 직접 고른 법인 감면율
   돌려주는 값: main 은 계산에 쓸 법인 감면율, alt 는 함께 보여 줄 다른 경우(잘 모를 때만. main 은 못 받는 경우, alt 는 이어받는 경우) */
function corpRed(red,mode,other){
  if(!red||mode==='other') return {main:+other||0,alt:null};
  if(mode==='same') return {main:red,alt:null};
  return {main:0,alt:mode==='none'?null:red};
}
// 추가 자금 없이 줄 수 있는 가장 높은 연봉: 연봉 + 회사 부담 보험료가 사업이익을 넘지 않는 금액 (만 원 아래는 버림)
function maxSalary(income,ins){
  if(!ins) return income;
  let a=0,b=income;
  for(let i=0;i<60;i++){ const m=(a+b)/2; if(m+salaryInsurance(m).company<=income) a=m; else b=m; }
  return Math.floor((a+1e-3)/1e4)*1e4;
}

/* ins: 4대보험까지 볼지, K: 카드 매출 세액공제 금액, redC: 법인에 적용할 감면율(비우면 개인과 같게).
   돌려주는 값은 [개인사업자 유지, 법인전환, 이익 전부 연봉]. left(법인에 남는 돈)는 모자라면 음수입니다 */
function incorporation(income,red,salary,ins,K,redC=red){
  const rate=red/100;
  const insP = ins ? soloInsurance(income) : soloInsurance(0);
  const pBase=Math.max(0,income-insP.self);
  const pTax=pit(pBase)*(1-rate);
  const rows=[{label:'개인사업자 유지',corp:null,per:pTax,ins:insP,card:K,total:pTax+insP.total-K,
               cash:income-pTax-insP.self+K,left:0,base:pBase}];
  [salary,income].forEach((sal,i)=>{
    const insC = ins ? salaryInsurance(sal) : salaryInsurance(0);
    const rest=income-sal-insC.company;      // 법인세를 내기 전 돈. 모자라면 음수
    const cBase=Math.max(0,rest);            // 과세표준은 0 아래로 내려가지 않음
    const cTax=cit(cBase)*(1-redC/100);
    const wBase=Math.max(0,sal-earnedDeduct(sal)-insC.self);
    const wTax=pit(wBase);
    rows.push({label:i===0?'법인전환':'전액 연봉',corp:cTax,per:wTax,ins:insC,
               total:cTax+wTax+insC.total,sal,cash:sal-wTax-insC.self,
               left:rest-cTax,base:wBase});
  });
  return rows;
}

/* ── 결과를 화면 문장으로 (간편 계산기와 상세 계산기가 함께 씁니다. 모양은 assets/incorporation-result.css) ── */
// 결과 한 줄을 화면에 보일 금액으로. 표 안 숫자끼리 맞도록 만 원으로 반올림한 항목을 더합니다
function view(r){
  const d={corp:r.corp===null?null:r4(r.corp),per:r4(r.per),ins:r4(r.ins.company)+r4(r.ins.self),card:r4(r.card||0),cash:r4(r.cash),left:r4(r.left),month:r4(r.cash/12)};
  d.tax=(d.corp||0)+d.per; d.total=d.tax+d.ins-d.card; return d;
}
// 누가 얼마나 적은지. x 는 개인 부담 - 법인 부담
const less=x=>x===0?'두 경우가 같습니다':(x>0?'법인전환':'개인사업자 유지')+' 쪽이 '+manwon(Math.abs(x))+' 적습니다';
/* p, c: view() 결과, alt: 감면을 이어받는 경우의 view() 또는 null, o: {income, ins, red} */
function digest(p,c,alt,o){
  const gap=p.total-c.total, word=o.ins?'세금과 보험료':'세금', need=c.left<0, notes=[];
  const card=(t,b,s,cls)=>'<div'+(cls?' class="'+cls+'"':'')+'><dt>'+t+'</dt><dd><b>'+b+'</b><small>'+s+'</small></dd></div>';
  let h='<dl class="ic-key">'
    +card('연간 예상 '+word+' 부담 차이',manwon(Math.abs(gap)),(gap===0?'두 경우의 부담이 같습니다':(gap>0?'법인전환':'개인사업자 유지')+' 쪽이 적습니다')+' · 개인 '+manwon(p.total)+', 법인 '+manwon(c.total),'w')
    +card('개인 유지, 대표님 실수령액',manwon(p.cash),'월평균 '+manwon(p.month))
    +card('법인전환, 대표님 실수령액',manwon(c.cash),'월평균 '+manwon(c.month))
    +(need?card('추가 필요 자금',manwon(-c.left),'사업이익만으로는 급여와 회사 부담 보험료를 모두 낼 수 없습니다','w need')
          :card('법인에 남는 자금',manwon(c.left),'회사 돈이라 대표님이 바로 쓰실 수 없습니다','w'))+'</dl>';
  if(need) h+='<div class="ic-warn" role="alert"><b>대표자 급여 조정이 필요할 수 있습니다.</b><p>지금 정하신 대표자 급여와 회사 부담 보험료의 합계가 사업이익을 약 '+manwon(-c.left)+' 넘습니다. 다른 자금이 없다면 급여를 조정하거나 운영자금을 더 마련하셔야 합니다.</p><p>추가 자금 없이 줄 수 있는 연봉은 최대 약 <b>'+manwon(maxSalary(o.income,o.ins))+'</b>입니다.</p></div>';
  if(alt){
    const g2=p.total-alt.total;
    h+='<div class="ic-alt"><b>법인전환 뒤 감면을 받는지에 따라</b><ul><li><span>감면을 받지 못하면</span>'+less(gap)+'</li><li><span>지금과 같은 '+o.red+'% 감면을 받으면</span>'+less(g2)+'</li></ul><p>이 화면의 다른 금액은 모두 감면을 받지 못하는 경우입니다.</p></div>';
    if(gap*g2<0||(gap===0)!==(g2===0)) notes.push('법인전환 이후 세액감면을 받는지에 따라 유리한 쪽이 달라집니다. 전환을 결정하기 전에 감면 요건을 먼저 확인해 주세요.');
  }
  if(!notes.length&&!need){
    if(gap>0) notes.push(c.cash<p.cash
      ?'법인전환 시 예상 '+word+' 부담은 줄지만 대표님이 매월 쓸 수 있는 금액도 줄어듭니다. 생활비와 회사의 재투자 계획을 함께 고려해 보세요.'
      :'예상 '+word+' 부담이 줄고 대표님이 받는 돈도 줄지 않습니다. 전환 비용과 법인을 유지하는 비용을 빼고도 남는지 확인해 보세요.');
    else notes.push(gap<0
      ?'입력하신 조건에서는 개인사업자를 유지하는 편이 예상 '+word+' 부담이 적습니다. 사업이익이나 감면 조건이 달라질 때 다시 검토해 보세요.'
      :'입력하신 조건에서는 두 경우의 부담이 같습니다. 전환 비용과 앞으로의 사업 계획을 함께 살펴보세요.');
  }
  if(need&&gap<0) notes.push('개인사업자를 유지하는 편이 예상 '+word+' 부담도 적습니다.');
  if(c.left>=o.income*.2) notes.push('법인에 남는 자금은 사업 확장과 재투자에 쓸 수 있습니다. 나중에 배당이나 퇴직금 등으로 가져가실 때의 세금도 함께 고려해야 합니다.');
  if(notes.length) h+='<div class="ic-note"><b>입력 조건에 따른 분석</b>'+notes.map(t=>'<p>'+t+'</p>').join('')+'<small>넣으신 숫자에 맞춰 자동으로 나오는 설명이며, 세무사가 검토한 의견이 아닙니다.</small></div>';
  return h;
}
const RED_NOTE='입력하신 감면율은 비교를 위한 가정입니다. 법인전환 이후 감면을 받는지는 기존 감면의 종류와 전환 방식, 사업의 승계 요건에 따라 달라질 수 있어 따로 검토해야 합니다.';
const overSalary=(income,ins)=>'연봉이 사업이익보다 큽니다. 추가 자금 없이 줄 수 있는 연봉은 최대 약 '+manwon(maxSalary(income,ins))+'입니다.';
if(typeof module!=='undefined') module.exports={pit,cit,soloInsurance,salaryInsurance,earnedDeduct,won,r4,manwon,num,cardCredit,corpRed,maxSalary,incorporation,view,digest,RED_NOTE,overSalary};
