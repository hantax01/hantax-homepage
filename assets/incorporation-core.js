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

// ins: 4대보험까지 볼지, K: 카드 매출 세액공제 금액. 돌려주는 값은 [개인사업자 유지, 법인전환, 이익 전부 연봉]
function incorporation(income,red,salary,ins,K){
  const rate=red/100;
  const insP = ins ? soloInsurance(income) : soloInsurance(0);
  const pBase=Math.max(0,income-insP.self);
  const pTax=pit(pBase)*(1-rate);
  const rows=[{label:'개인사업자 유지',corp:null,per:pTax,ins:insP,card:K,total:pTax+insP.total-K,
               cash:income-pTax-insP.self+K,left:0,base:pBase}];
  [salary,income].forEach((sal,i)=>{
    const insC = ins ? salaryInsurance(sal) : salaryInsurance(0);
    const cBase=Math.max(0,income-sal-insC.company);
    const cTax=cit(cBase)*(1-rate);
    const wBase=Math.max(0,sal-earnedDeduct(sal)-insC.self);
    const wTax=pit(wBase);
    rows.push({label:i===0?'법인전환':'전액 연봉',corp:cTax,per:wTax,ins:insC,
               total:cTax+wTax+insC.total,sal,cash:sal-wTax-insC.self,
               left:Math.max(0,cBase-cTax),base:wBase});
  });
  return rows;
}
if(typeof module!=='undefined') module.exports={pit,cit,soloInsurance,salaryInsurance,earnedDeduct,won,r4,manwon,num,cardCredit,incorporation};
