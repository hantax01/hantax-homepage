/* tools/goodwill.html 와 next/tools/goodwill/ (한택스 NEXT) 가 함께 쓰는 화면 동작입니다. 여기만 고치면 두 곳에 같이 반영됩니다.
   고친 뒤에는 저장소 맨 위에서 `node next/build.js` 를 실행하고, 바뀐 파일을 모두 함께 올립니다 (주소 뒤 ?v= 와 NEXT 화면을 맞춥니다) */
/* ── 영업권 평가 ───────────────────────────── */
// 세무상 평가: 상증법 시행령 제59조 (이익의 50% − 자기자본 × 10%를 5년 동안 10%로 할인)
const TAX_SHARE=0.5, EQ_RATE=0.10, TAX_DISC=0.10, TAX_YEARS=5;
const annuity=(r,n)=>r>0?(1-Math.pow(1+r,-n))/r:n;   // n년 동안 해마다 1원씩 받는 돈의 지금 가치

// 최근 이익의 가중평균: 3년이면 3:2:1, 2년이면 2:1, 1년이면 그해 이익
function wAvg(ni){
  const n=ni.length, w=ni.map((v,i)=>n-i);
  return ni.reduce((s,v,i)=>s+v*w[i],0)/w.reduce((a,b)=>a+b,0);
}

function calcGoodwill(c){
  const avg=wAvg(c.ni);
  const equity=Math.max(0,c.assets-c.debt);           // 자기자본 (마이너스면 0)
  const normal=equity*EQ_RATE;                        // 자기자본이 보통 벌어들이는 이익
  const allLoss=c.ni.every(v=>v<=0);
  // 세무상 평가
  const taxBase=avg*TAX_SHARE;
  const taxExcess=allLoss?0:Math.max(0,taxBase-normal);
  const taxFactor=annuity(TAX_DISC,TAX_YEARS);
  const tax=Math.round(taxExcess*taxFactor);
  // 감정평가 추정 (최근 평균 이익이 이어진다고 보고, 대표님 인건비를 뺀 이익 전체로 초과이익을 봅니다)
  const estBase=avg-c.ceo;
  const estExcess=allLoss?0:Math.max(0,estBase-normal);
  const estFactor=annuity(c.rate,c.years);
  const est=Math.round(estExcess*estFactor);
  return {avg,equity,normal,allLoss,taxBase,taxExcess,taxFactor,tax,estBase,estExcess,estFactor,est};
}

/* ── 법인에 넘길 때의 세금 ──────────────────── */
// 대표님: 영업권만 넘긴 대가는 기타소득(필요경비 60%), 받을 때 기타소득금액의 22% 원천징수, 다음 해 5월 종합과세
// 법인: 영업권을 5년 동안 나눠 비용 처리(정액 상각)해 법인세가 줄어듭니다
const PIT=[[14000000,.06,0],[50000000,.15,1260000],[88000000,.24,5760000],[150000000,.35,15440000],
           [300000000,.38,19940000],[500000000,.40,25940000],[1000000000,.42,35940000],[Infinity,.45,65940000]];
const CIT=[[200000000,.10,0],[Infinity,.20,20000000]];
function taxOf(table,b){ if(b<=0) return 0; for(const[lim,r,d]of table) if(b<=lim) return Math.max(0,b*r-d); return 0; }
const f10=x=>Math.floor(x/10+1e-9)*10;
const EXP_RATE=0.6, SEP_LIMIT=3000000, AMORT_YEARS=5;
const HEALTH_FREE=20000000, HEALTH=0.0719, CARE=0.9994/7.19;   // 보수 외 소득 2천만 원 초과분 건강보험료

function calcTransfer(c,r){
  const price=c.pick==='est'?r.est:c.pick==='own'?c.amount:r.tax;
  const income=f10(price*(1-EXP_RATE));                       // 기타소득금액
  const withheld=f10(income*0.2)+f10(income*0.02);            // 받을 때 원천징수 (소득세 20% + 지방소득세 2%)
  const comb=f10((taxOf(PIT,c.ceoBase+income)-taxOf(PIT,c.ceoBase))*1.1);   // 다른 소득과 합칠 때 늘어나는 세금
  const sep=income<=SEP_LIMIT&&withheld<comb;                 // 300만 원 이하면 원천징수로 끝낼 수 있습니다
  const pit=sep?withheld:comb;
  const health=f10(Math.max(0,income-HEALTH_FREE)*HEALTH*(1+CARE));
  const corpBase=c.corpBase!=null?c.corpBase:Math.max(0,r.avg-c.ceo);
  const amort=price/AMORT_YEARS;                              // 한 해 상각비
  const yearSave=f10((taxOf(CIT,corpBase)-taxOf(CIT,corpBase-amort))*1.1);
  const corpSave=yearSave*AMORT_YEARS;
  return {price,income,withheld,comb,sep,pit,due:pit-withheld,health,corpBase,amort,yearSave,corpSave,
          keep:price-pit-health,                              // 대표님 손에 남는 돈
          net:pit+health-corpSave};                           // 대표님 세금에서 법인세 절감을 뺀 순 세부담
}

// 같은 금액을 급여로 5년 동안 나눠 받을 때 (영업권 상각과 같은 기간이라 법인 비용 시점이 같습니다)
// 대표이사는 고용보험·산재보험이 없고 국민연금·건강보험·장기요양만 냅니다 (2027년 요율, 근로자·회사 같은 몫)
const W_PENSION=0.05, W_PENSION_MAX=6590000, W_HEALTH=0.03595, W_HEALTH_MAX=4715790;
function insOf(w){
  const m=w/12;
  return (Math.min(m,W_PENSION_MAX)*W_PENSION+Math.min(m*W_HEALTH,W_HEALTH_MAX)*(1+CARE))*12;
}
// 근로소득공제 (한도 2,000만 원)
function wageDed(w){
  const d=w<=5e6?w*0.7:w<=15e6?3.5e6+(w-5e6)*0.4:w<=45e6?7.5e6+(w-15e6)*0.15:w<=1e8?12e6+(w-45e6)*0.05:14.75e6+(w-1e8)*0.02;
  return Math.min(d,2e7);
}
function calcSalary(c,t){
  const extra=t.price/AMORT_YEARS, w0=c.ceo, w1=c.ceo+extra;    // 해마다 더 받는 급여
  const ins=f10(insOf(w1)-insOf(w0));                           // 늘어나는 4대보험 (대표님 몫 = 회사 몫)
  const incGap=(w1-wageDed(w1))-(w0-wageDed(w0))-ins;           // 늘어나는 과세표준 (보험료는 소득공제)
  const taxY=f10((taxOf(PIT,c.ceoBase+incGap)-taxOf(PIT,c.ceoBase))*1.1);
  const saveY=f10((taxOf(CIT,t.corpBase)-taxOf(CIT,t.corpBase-extra-ins))*1.1);
  const n=AMORT_YEARS;
  return {extra,ins,taxY,saveY,pay:t.price+ins*n,tax:taxY*n,mine:ins*n,corpIns:ins*n,corpSave:saveY*n,
          keep:t.price-taxY*n-ins*n, net:(taxY+ins+ins-saveY)*n};
}

/* ── 입력 ─────────────────────────────────── */
const $=id=>document.getElementById(id);
const won=n=>Math.round(n).toLocaleString('ko-KR');
const r4=v=>Math.round(v/1e4)*1e4;
const manwon=v=>{ if(Math.abs(v)<1e6) return won(v)+'원'; const a=Math.abs(r4(v)), e=Math.floor(a/1e8), m=a%1e8/1e4;
  return (v<0?'-':'')+(e?e.toLocaleString('ko-KR')+'억'+(m?' ':''):'')+(m?m.toLocaleString('ko-KR')+'만':'')+' 원'; };
const num=s=>Number(String(s).replace(/[^0-9]/g,''))||0;
const pctOf=s=>parseFloat(String(s).replace(/[^0-9.]/g,''))||0;
// 적자 표기 -, △, (괄호)를 모두 음수로 읽습니다
const snum=s=>{ const t=String(s).trim(); const neg=/^[-△▲(]/.test(t)||/^\(.*\)$/.test(t); const v=num(t); return neg?-v:v; };
function fmt(el,signed){
  el.addEventListener('input',()=>{
    const t=el.value.trim(), neg=signed&&/^[-△▲(]/.test(t), v=num(t);
    el.value=v?(neg?'-':'')+v.toLocaleString('ko-KR'):(neg?'-':/0/.test(t)?'0':'');   // 0도 입력으로 남깁니다(부채 0 등)
  });
}
['i-assets','i-debt','i-ceo','i-amount','i-ceobase','i-corpbase'].forEach(id=>fmt($(id),false));
$('i-pick').addEventListener('change',()=>{ document.querySelector('[data-pick]').hidden=$('i-pick').value!=='own'; });
document.querySelectorAll('.signed').forEach(el=>fmt(el,true));
$('i-unit').addEventListener('change',()=>{
  const u=$('i-unit').selectedOptions[0].text;
  document.querySelectorAll('.u').forEach(s=>s.textContent=u);
});

function read(){
  const k=Number($('i-unit').value);
  // 비워 둔 해는 없는 해로 봅니다 (직전 연도부터 이어서)
  const ni=[];
  for(const id of ['i-ni1','i-ni2','i-ni3']){ if(!$(id).value.trim()) break; ni.push(snum($(id).value)*k); }
  return {ni,assets:num($('i-assets').value)*k,debt:num($('i-debt').value)*k,ceo:num($('i-ceo').value)*k,
    rate:pctOf($('i-rate').value)/100,years:Math.max(1,Math.round(num($('i-years').value)||5)),
    pick:$('i-pick').value,amount:num($('i-amount').value)*k,ceoBase:num($('i-ceobase').value)*k,
    corpBase:$('i-corpbase').value.trim()?num($('i-corpbase').value)*k:null};
}
function check(c){
  if(!c.ni.length) return '직전 연도 이익을 넣어 주세요.';
  if(!$('i-assets').value.trim()) return '사업용 자산을 넣어 주세요.';
  if(!$('i-debt').value.trim()) return '사업용 부채를 넣어 주세요. 부채가 없으면 0을 넣어 주세요.';
  return '';
}
const shown=()=>$('res').style.display==='block';

/* ── 화면 ─────────────────────────────────── */
function render(){
  const c=read(), r=calcGoodwill(c);
  const pct=v=>(v*100).toFixed(1).replace(/[.]0$/,'')+'%';
  const fac=v=>v.toFixed(4);
  const yrs=c.ni.length;
  const avgWords=yrs===3?'직전 3 : 2년 전 2 : 3년 전 1':yrs===2?'직전 2 : 2년 전 1':'직전 연도 이익';

  $('call-tax').innerHTML='<div class="lbl">세무상 평가액</div><div class="val">'+(r.tax?manwon(r.tax).replace(/ ?원$/,'')+'<small>원</small>':'0<small>원</small>')+'</div>'
    +'<div class="sub">상속세 및 증여세법 산식</div>';
  $('call-est').innerHTML='<div class="lbl">감정평가 추정액 <span class="tag">추정치</span></div><div class="val">'+(r.est?manwon(r.est).replace(/ ?원$/,'')+'<small>원</small>':'0<small>원</small>')+'</div>'
    +'<div class="sub">실제 감정평가가 아닌 어림값입니다</div>';

  const row=(l,sm,a,b,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+l+(sm?'<small>'+sm+'</small>':'')+'</td><td>'+a+'</td><td>'+b+'</td></tr>';
  $('rt-body').innerHTML=
      row('최근 이익 가중평균',avgWords,won(r.avg)+'원',won(r.avg)+'원')
    +row('초과이익에 반영하는 이익','세법은 절반만 봅니다',won(r.taxBase)+'원 <small>50%</small>',won(r.estBase)+'원'+(c.ceo?'<small>대표님 인건비 '+won(c.ceo)+'원 차감</small>':'<small>100%</small>'))
    +row('자기자본의 보통 이익','자기자본 '+won(r.equity)+'원 × 10%','− '+won(r.normal)+'원','− '+won(r.normal)+'원','minus')
    +row('한 해 초과이익','',won(r.taxExcess)+'원',won(r.estExcess)+'원','sum')
    +row('이어지는 기간과 할인율','',TAX_YEARS+'년 · 10%',c.years+'년 · '+pct(c.rate))
    +row('현재가치 계수','기간 동안 해마다 1원의 지금 가치',fac(r.taxFactor),fac(r.estFactor))
    +'<tr class="tot"><td>영업권 평가액</td><td>'+won(r.tax)+'원</td><td>'+won(r.est)+'원<small>추정치</small></td></tr>';

  $('res-sub').textContent='최근 '+yrs+'년 이익 기준 · 자기자본 '+manwon(r.equity);

  const head=r.tax||r.est
    ?'세무상 평가액은 <b>'+manwon(r.tax)+'</b>, 감정평가 추정액은 <b>'+manwon(r.est)+'</b>입니다.'
    :'두 방법 모두 영업권이 나오지 않습니다.';
  const notes=[{warn:1,t:'<b>감정평가 추정액은 실제 감정평가가 아닙니다.</b> 최근 이익이 그대로 이어진다고 보고 넣으신 가정으로 어림한 값이며, 실제 감정평가액은 감정평가법인이 사업 전망과 업종 위험을 따져 정하므로 크게 달라질 수 있습니다.'}];
  if(r.allLoss) notes.push({t:'최근 이익이 모두 적자여서 영업권을 평가하지 않습니다.'});
  else if(!r.taxExcess) notes.push({t:'최근 이익의 절반('+manwon(r.taxBase)+')이 자기자본의 10%('+manwon(r.normal)+')에 못 미쳐 세무상 영업권은 0원입니다. 이익에 비해 재산이 많은 사업은 영업권이 나오지 않습니다.'});
  if(r.est>r.tax&&r.tax>0) notes.push({t:'감정평가 추정액이 세무상 평가액의 약 '+(r.est/r.tax).toFixed(1)+'배입니다. 세법 산식은 이익의 절반만 보기 때문에 감정평가가 대개 더 크게 나옵니다. 대표님이 세운 법인에 넘길 때는 감정가액이 있으면 그 금액을, 없으면 세무상 평가액을 시가로 봅니다.'});
  if(c.ceo) notes.push({t:'감정평가 추정에서는 대표님 인건비 '+manwon(c.ceo)+'을 이익에서 뺐습니다. 법인으로 바뀐 뒤 받으실 연봉이 클수록 초과이익과 영업권은 작아집니다.'});
  else notes.push({t:'개인사업자라면 대표님 인건비 상당액을 넣어 보세요. 감정평가에서는 대표님이 직접 일한 대가를 이익에서 빼고 보는 경우가 많아 추정액이 줄어듭니다.'});
  if(r.tax||r.est) notes.push({t:'영업권만 법인에 넘기고 대가를 받으면 대표님은 받은 금액의 60%를 경비로 빼는 기타소득으로 신고하고(받을 때 8.8% 원천징수), 법인은 5년 동안 나눠 비용으로 처리합니다. 사업용 토지나 건물과 함께 넘기면 양도소득세 대상입니다.'});
  $('verdict').innerHTML=head+notes.map(n=>'<span class="note'+(n.warn?' warn':'')+'">'+n.t+'</span>').join('');

  const srow=(l,m,v)=>'<tr><td>'+l+'</td><td class="mid">'+m+'</td><td>'+v+'</td></tr>';
  const avgCalc=yrs===3?'('+won(c.ni[0])+' × 3 + '+won(c.ni[1])+' × 2 + '+won(c.ni[2])+') ÷ 6'
    :yrs===2?'('+won(c.ni[0])+' × 2 + '+won(c.ni[1])+') ÷ 3':won(c.ni[0]);
  $('steps').innerHTML='<table class="stable">'
    +srow('가중평균 이익',avgCalc,won(r.avg)+'원')
    +srow('자기자본','자산 '+won(c.assets)+' − 부채 '+won(c.debt),won(r.equity)+'원')
    +srow('<b>세무상 평가</b>','','')
    +srow('한 해 초과이익','가중평균 × 50% − 자기자본 × 10%',won(r.taxExcess)+'원')
    +srow('평가액','초과이익 × '+fac(r.taxFactor)+' (5년, 10% 할인)',won(r.tax)+'원')
    +srow('<b>감정평가 추정</b>','','')
    +srow('한 해 초과이익','가중평균'+(c.ceo?' − 대표님 인건비':'')+' − 자기자본 × 10%',won(r.estExcess)+'원')
    +srow('추정액','초과이익 × '+fac(r.estFactor)+' ('+c.years+'년, '+pct(c.rate)+' 할인)',won(r.est)+'원')
    +'</table>';
  renderTransfer(c,r);
  $('res').style.display='block';
}

function renderTransfer(c,r){
  const t=calcTransfer(c,r);
  $('part2').hidden=!t.price;
  if(!t.price) return;
  const pickName=c.pick==='est'?'감정평가 추정액':c.pick==='own'?'직접 넣은 금액':'세무상 평가액';
  const rate=v=>(v*100).toFixed(1).replace(/[.]0$/,'')+'%';
  $('tx-sub').textContent=pickName+' '+manwon(t.price)+'을 대표님이 가져갈 때';

  const row=(l,sm,v,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+l+(sm?'<small>'+sm+'</small>':'')+'</td><td>'+v+'</td></tr>';
  const sec=l=>'<tr class="sec"><td>'+l+'</td><td></td></tr>';
  $('rt2-body').innerHTML=
      sec('대표님')
    +row('영업권 대가',pickName,won(t.price)+'원','sum')
    +row('필요경비','받는 금액의 60%','−&nbsp;'+won(t.price-t.income)+'원','minus')
    +row('기타소득금액','',won(t.income)+'원')
    +row('받을 때 원천징수','기타소득금액의 22% (받는 금액의 8.8%)',won(t.withheld)+'원')
    +(t.sep
      ?row('소득세','300만 원 이하라 원천징수로 끝냅니다',won(t.pit)+'원')
      :row('늘어나는 종합소득세','다른 소득 과세표준 '+won(c.ceoBase)+'원에 합산 · 지방소득세 포함',won(t.pit)+'원')
       +row('다음 해 5월에 더 낼 세금','늘어나는 세금 − 원천징수',(t.due<0?'환급&nbsp;'+won(-t.due):won(t.due))+'원'))
    +(t.health?row('건강보험료','기타소득금액 중 2,000만 원 넘는 금액 · 1년치 추정',won(t.health)+'원'):'')
    +row('대표님 손에 남는 돈','영업권 대가 − 소득세'+(t.health?' − 건강보험료':''),won(t.keep)+'원','sum')
    +sec('법인')
    +row('한 해 상각비','영업권 대가 ÷ 5년',won(t.amort)+'원')
    +row('한 해 법인세 절감','과세표준 '+won(t.corpBase)+'원 기준 · 지방소득세 포함','−&nbsp;'+won(t.yearSave)+'원','minus')
    +row('5년 법인세 절감','','−&nbsp;'+won(t.corpSave)+'원','minus')
    +row('순 세부담','대표님 세금'+(t.health?'·건강보험료':'')+' − 법인세 절감',(t.net<0?'−&nbsp;'+won(-t.net):won(t.net))+'원<small>받는 금액의 '+rate(t.net/t.price)+'</small>','sum');

  const notes=[];
  if(c.pick==='est') notes.push({warn:1,t:'감정평가 추정액으로 계산했습니다. 실제로 이 금액에 넘기려면 거래 전에 감정평가를 받아야 하고, 감정가액이 달라지면 세금도 달라집니다.'});
  if(c.corpBase==null) notes.push({t:'법인 과세표준은 최근 이익 평균에서 대표님 인건비 상당액을 뺀 '+manwon(t.corpBase)+'으로 보았습니다. 예상 금액을 아시면 넣어 주세요.'});
  if(t.corpBase<t.amort) notes.push({t:'법인 이익보다 한 해 상각비가 커서 법인세 절감이 줄었습니다. 남는 결손금은 다음 해로 넘겨 쓸 수 있지만 계산에는 넣지 않았습니다.'});
  if(!t.sep) notes.push({t:'기타소득금액이 300만 원을 넘어 다음 해 5월에 다른 소득과 합쳐 신고합니다. 받을 때 원천징수된 '+manwon(t.withheld)+'은 그때 낼 세금에서 뺍니다.'});
  if(t.health) notes.push({t:'건강보험료는 직장가입자인 대표님의 보수 외 소득이 2,000만 원을 넘을 때 붙는 금액을 1년치로 어림했습니다. 다른 보수 외 소득이 있으면 더 늘어납니다.'});
  notes.push({t:'사업용 토지나 건물과 함께 넘기면 영업권 대가도 양도소득세로 계산하므로 결과가 달라집니다.'});
  renderCompare(c,t);
  $('tx-verdict').innerHTML='영업권 대가 <b>'+manwon(t.price)+'</b>을 받으면 대표님 소득세'+(t.health?'와 건강보험료':'')+'가 '+manwon(t.pit+t.health)
    +' 늘고, 법인은 5년 동안 법인세를 '+manwon(t.corpSave)+' 덜 냅니다. 둘을 합친 순 세부담은 <b>'+(t.net<0?'오히려 '+manwon(-t.net)+' 이득':manwon(t.net))+'</b>입니다.'
    +notes.map(n=>'<span class="note'+(n.warn?' warn':'')+'">'+n.t+'</span>').join('');
}

function renderCompare(c,t){
  const g=calcSalary(c,t);
  const W=v=>won(v)+'원', M=v=>v?'−&nbsp;'+won(v)+'원':'0원';
  const row=(l,sm,a,b,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+l+(sm?'<small>'+sm+'</small>':'')+'</td><td>'+a+'</td><td>'+b+'</td></tr>';
  const better=t.net<=g.net?'gw':'pay';
  const gap=Math.abs(g.net-t.net), keepGap=t.keep-g.keep;
  const big=v=>manwon(v).replace(/ ?원$/,'')+'<small>원</small>';
  $('call-gap').innerHTML=better==='gw'
    ?'<div class="lbl">영업권으로 가져가시면 급여보다</div><div class="val">'+big(gap)+'</div><div class="sub">세금과 보험료를 덜 냅니다 (5년 합계, 법인세 절감 반영)</div>'
    :'<div class="lbl">이 조건에서는 급여로 받으시면</div><div class="val">'+big(gap)+'</div><div class="sub">세금과 보험료를 덜 냅니다 (5년 합계, 법인세 절감 반영)</div>';
  $('call-keep').innerHTML='<div class="lbl">대표님 손에 남는 돈</div><div class="val">'+big(Math.abs(keepGap))+'</div>'
    +'<div class="sub">'+(keepGap>=0?'영업권으로 받을 때 더 많습니다':'급여로 받을 때 더 많습니다')+'<br>영업권 '+manwon(t.keep)+' · 급여 '+manwon(g.keep)+'</div>';
  $('rt3-body').innerHTML=
      row('대표님이 받는 돈','',W(t.price)+'<small>한 번에</small>',W(t.price)+'<small>해마다 '+won(g.extra)+'원</small>','sum')
    +row('대표님 소득세','지방소득세 포함',W(t.pit)+'<small>기타소득, 60% 경비</small>',W(g.tax)+'<small>근로소득, 5년 합계</small>')
    +row('대표님 4대보험·건강보험료','',W(t.health)+'<small>보수 외 소득 건강보험료</small>',W(g.mine)+'<small>국민연금·건강·장기요양</small>')
    +row('대표님 손에 남는 돈','',W(t.keep),W(g.keep),'sum')
    +row('회사가 내는 4대보험','대표이사는 고용·산재 없음','0원',W(g.corpIns))
    +row('법인세 절감','5년 합계 · 지방소득세 포함',M(t.corpSave),M(g.corpSave),'minus')
    +row('순 세부담','대표님 세금·보험 + 회사 보험 − 법인세 절감',W(t.net),W(g.net),'sum')
    +'<tr class="tot"><td>'+(better==='gw'?'영업권이 덜 내는 금액':'급여가 덜 내는 금액')+'<small>두 순 세부담의 차이</small></td>'
      +(better==='gw'?'<td>'+W(gap)+'</td><td>-</td>':'<td>-</td><td>'+W(gap)+'</td>')+'</tr>';

  const notes=[
    {t:'급여는 영업권 상각과 같은 5년 동안 해마다 '+manwon(g.extra)+'씩 더 받는다고 보고 비교했습니다. 영업권 대가는 한 번에 받는 대신 그해 세율이 높아지고, 급여는 나눠 받아 세율이 덜 오르지만 4대보험이 붙습니다.'},
    {t:'대표님 다른 소득 과세표준이 5년 동안 같다고 보았고, 4대보험 상한은 대표님 인건비 상당액('+(c.ceo?manwon(c.ceo):'넣지 않음')+')을 지금 연봉으로 보고 따졌습니다.'}];
  if(c.ceo/12<W_PENSION_MAX) notes.splice(1,0,{t:'급여로 늘어나는 국민연금은 나중에 연금으로 돌아오므로 모두 사라지는 돈은 아닙니다.'});
  if(!c.ceo) notes.push({t:'대표님 인건비 상당액을 넣으시면 국민연금 상한이 반영되어 급여 쪽 보험료가 더 정확해집니다.'});
  $('cmp-verdict').innerHTML=(better==='gw'
      ?'영업권 대가로 가져가시면 순 세부담이 '+manwon(t.net)+'으로, 급여로 받을 때('+manwon(g.net)+')보다 <b>'+manwon(gap)+'</b> 적습니다. 대표님 손에 남는 돈은 '+manwon(Math.abs(keepGap))+' '+(keepGap>=0?'많습니다.':'적습니다.')
      :'이 조건에서는 급여로 나눠 받는 쪽이 순 세부담이 '+manwon(g.net)+'으로, 영업권('+manwon(t.net)+')보다 <b>'+manwon(gap)+'</b> 적습니다. 대표님 다른 소득이 적어 급여 세율이 낮을 때 이렇게 나옵니다.')
    +notes.map(n=>'<span class="note">'+n.t+'</span>').join('');
}

$('calc').addEventListener('click',()=>{
  const msg=check(read());
  if(msg){ alert(msg); return; }
  render();
  $('res').scrollIntoView({behavior:'smooth',block:'start'});
});
document.querySelector('.sim-in').addEventListener('input',()=>{ if(shown()&&!check(read())) render(); });
document.querySelector('.sim-in').addEventListener('change',()=>{ if(shown()&&!check(read())) render(); });
