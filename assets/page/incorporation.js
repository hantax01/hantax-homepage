/* tools/incorporation.html 와 next/tools/conversion/ (한택스 NEXT) 가 함께 쓰는 화면 동작입니다. 여기만 고치면 두 곳에 같이 반영됩니다.
   고친 뒤에는 저장소 맨 위에서 `node next/build.js` 를 실행하고, 바뀐 파일을 모두 함께 올립니다 (주소 뒤 ?v= 와 NEXT 화면을 맞춥니다) */
/* ── 세금 계산: 계산식은 assets/incorporation-core.js (한택스 NEXT 와 함께 씁니다) ── */
let INS_MODE=true;
function cardSales(){ return document.getElementById('i-hascard').checked?num(document.getElementById('i-card').value):0; }
function cardK(){ return cardCredit(cardSales(),document.getElementById('i-over').value==='1'); }
// 법인전환 뒤 감면 가정 (main: 계산에 쓰는 감면율, alt: 잘 모를 때 함께 보여 주는 같은 감면율)
const redC=red=>corpRed(red,document.getElementById('i-redc').value,document.getElementById('i-redo').value);
const compute=(income,red,salary,rc)=>incorporation(income,red,salary,INS_MODE,cardK(),rc===undefined?redC(red).main:rc);

let LAST=null;
function render(income,red,salary){
  LAST=[income,red,salary];
  const rows=compute(income,red,salary);
  const rc=redC(red), alt=rc.alt===null?null:view(compute(income,red,salary,rc.alt)[1]);
  document.getElementById('digest').innerHTML=digest(view(rows[0]),view(rows[1]),alt,{income,ins:INS_MODE,red});
  document.getElementById('h-salary').textContent='연봉 '+won(salary)+'원';
  const min=Math.min(...rows.map(r=>r.total));
  const base=rows[0].total;
  const tb=document.getElementById('res-body');
  // 표 안 숫자끼리 맞도록 만 원으로 반올림한 항목을 더해 합계를 냅니다
  rows.forEach(r=>{ r.d={corp:r4(r.corp||0),per:r4(r.per),insC:r4(r.ins.company),insS:r4(r.ins.self),card:r4(r.card||0)}; r.d.total=r.d.corp+r.d.per+r.d.insC+r.d.insS-r.d.card; });
  const dBase=rows[0].d.total;
  const cells=(fn)=>rows.map(r=>fn(r)).join('');
  tb.innerHTML=
    '<tr><td>법인세</td>'+cells(r=>'<td class="'+(r.total===min?'best':'')+'">'+(r.corp===null?'해당 없음':manwon(r.d.corp))+'</td>')+'</tr>'
   +'<tr><td>대표님 개인 세금</td>'+cells(r=>'<td class="'+(r.total===min?'best':'')+'">'+manwon(r.d.per)+'</td>')+'</tr>'
   +(rows[0].card?'<tr><td>카드 매출 세액공제 <small>부가세</small></td>'+cells(r=>'<td class="'+(r.total===min?'best':'')+'">'+(r.corp===null?manwon(-r.d.card):'해당 없음')+'</td>')+'</tr>':'')
   +(INS_MODE?'<tr><td>4대보험 (회사부담)</td>'+cells(r=>'<td class="'+(r.total===min?'best':'')+'">'+(r.corp===null?'해당 없음':manwon(r.d.insC))+'</td>')+'</tr>'
             +'<tr><td>4대보험 (본인부담)</td>'+cells(r=>'<td class="'+(r.total===min?'best':'')+'">'+manwon(r.d.insS)+'</td>')+'</tr>':'')
   +'<tr class="tot"><td>'+(INS_MODE?'총 부담 합계':'합계')+'</td>'+cells(r=>'<td class="'+(r.total===min?'best':'')+'">'+manwon(r.d.total)+'</td>')+'</tr>'
   +'<tr class="rate"><td>'+(INS_MODE?'소득 대비 부담률':'소득 대비 세율')+'</td>'+cells(r=>{
      const pct=income>0?(r.total/income*100):0;
      return '<td class="'+(r.total===min?'best':'')+'">'+pct.toFixed(1)+'%</td>';
   })+'</tr>'
   +'<tr class="diff"><td>현재 대비</td>'+cells(r=>{
      if(r.corp===null) return '<td class="'+(r.total===min?'best':'')+'">기준</td>';
      const d=dBase-r.d.total;
      if(Math.abs(d)<1000) return '<td class="'+(r.total===min?'best':'')+'">비슷</td>';
      return '<td class="'+(r.total===min?'best':'')+(d<0?' neg':'')+'">'+manwon(Math.abs(d))+'<br><small>'+(d>0?'적게 냄':'더 냄')+'</small></td>';
   })+'</tr>'
   +'<tr class="gap"><td colspan="5"></td></tr>'
   +'<tr class="cash"><td>대표님 실수령액</td>'+cells(r=>'<td>'+manwon(r.cash)+'</td>')+'</tr>'
   +'<tr><td>법인에 남는 돈</td>'+cells(r=>'<td>'+(r.corp===null?'해당 없음':r4(r.left)<0?'<span class="need">'+manwon(-r.left)+'<small>추가 필요 자금</small></span>':manwon(r.left))+'</td>')+'</tr>';
  document.getElementById('res-sub').textContent=
    '소득금액 '+won(income)+'원'+(red>0||rc.main>0?' · 감면 개인 '+red+'%, 법인 '+rc.main+'%':' · 감면 없음')+(rows[0].card?' · 카드 매출 공제 반영':'')+(INS_MODE?' · 4대보험 포함':'');
  document.getElementById('res-title').textContent = INS_MODE ? '총 부담 비교 결과' : '세금 비교 결과';
  const best=rows.find(r=>r.total===min);
  const save=base-min;
  const labels={0:'현재처럼 개인사업자로 두는 경우',1:'법인으로 전환해 대표님 연봉을 '+won(rows[1].sal)+'원으로 정하는 경우',2:'법인으로 전환해 이익 전액을 연봉으로 가져가는 경우'};
  const bestIdx=rows.indexOf(best);
  document.getElementById('verdict').innerHTML=
    '<b>'+labels[bestIdx]+'</b>의 '+(INS_MODE?'부담':'세금')+'이 가장 적습니다. 합계는 '+manwon(best.d.total)+', 대표님 실수령액은 '+manwon(best.cash)+'입니다.'
    +(r4(best.left)<0?'<br><br>다만 급여와 회사 부담 보험료가 이익보다 '+manwon(-best.left)+' 많아, 그만큼 운영자금을 따로 마련하셔야 합니다.':'')
    +(r4(rows[2].left)<0&&best!==rows[2]?'<br><br>이익을 전부 연봉으로 가져가면 회사 부담 보험료 '+manwon(-rows[2].left)+'이 더 필요합니다. 추가 자금 없이 줄 수 있는 연봉은 최대 약 '+manwon(maxSalary(income,INS_MODE))+'입니다.':'')
    +(best.left>0?'<br><br>다만 나머지 '+manwon(best.left)+'은 법인에 남습니다. 이 돈을 꺼내 쓰려면 배당이나 퇴직금으로 세금을 한 번 더 내야 하므로, 연봉은 필요한 생활자금과 함께 정하셔야 합니다.':'')
    + (rows[0].card?'<br><br>개인사업자는 카드·현금영수증 매출 세액공제로 부가세를 해마다 '+manwon(rows[0].card)+' 덜 냅니다. 법인은 이 공제를 받을 수 없어 법인전환 쪽에는 넣지 않았습니다.'
       :cardSales()?'<br><br>작년 매출(부가세 제외)이 10억 원을 넘으면 개인사업자도 카드 매출 세액공제를 받을 수 없어 반영하지 않았습니다.':'')
    + (INS_MODE
       ? '<br><br><span style="font-size:14px;color:var(--mute)">개인사업자는 소득 전체에 보험료가 붙고 전액 본인이 냅니다. 법인 대표님은 연봉에만 붙고 절반은 회사가 부담하므로, 연봉을 정하는 방식으로 보험료를 조절할 수 있습니다. 다만 개인사업자는 재산과 자동차에 따라 건강보험료가 더 나올 수 있어 실제 금액은 달라집니다.</span>'
       : '<br><br><span style="font-size:14px;color:var(--mute)">여기에 국민연금과 건강보험료가 추가로 나갑니다. 위 탭에서 <b>4대보험까지 보기</b>를 누르면 함께 계산한 결과를 보실 수 있습니다.</span>');
  renderSteps(income,red,rows,salary);
  drawChart(income,red,salary);
  document.getElementById('res').style.display='block';
}

/* 연봉별 곡선 그래프 */
function shortWon(v){
  if(v>=100000000){ const e=v/100000000; return (e>=10?Math.round(e):Math.round(e*10)/10)+'억'; }
  if(v>=10000) return Math.round(v/10000).toLocaleString('ko-KR')+'만';
  return Math.round(v)+'';
}
function drawChart(income,red,salary){
  const W=720,H=320,L=62,R=22,T=22,B=54;
  const rate=red/100, rateC=redC(red).main/100, N=80;
  const pts=[];
  for(let i=0;i<=N;i++){
    const sal=income*i/N;
    const ins = INS_MODE ? salaryInsurance(sal) : salaryInsurance(0);
    const cTax=cit(Math.max(0,income-sal-ins.company))*(1-rateC);
    const wTax=pit(Math.max(0,sal-earnedDeduct(sal)-ins.self));
    pts.push({sal,tax:cTax+wTax+ins.total});
  }
  const insP = INS_MODE ? soloInsurance(income) : soloInsurance(0);
  const pTax=pit(Math.max(0,income-insP.self))*(1-rate)+insP.total-cardK();  // 개인사업자 유지
  const rawMax=Math.max(pTax,...pts.map(p=>p.tax))*1.12||1;
  const step=(()=>{ const rough=rawMax/4, mag=Math.pow(10,Math.floor(Math.log10(rough))), n=rough/mag;
    return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*mag; })();
  const maxY=step*4;
  const X=v=>L+(v/income)*(W-L-R);
  const Y=v=>H-B-(v/maxY)*(H-T-B);
  const line=pts.map((p,i)=>(i?'L':'M')+X(p.sal).toFixed(1)+' '+Y(p.tax).toFixed(1)).join(' ');
  const area=line+' L'+X(income).toFixed(1)+' '+(H-B)+' L'+L+' '+(H-B)+' Z';

  let g='';
  for(let i=0;i<=4;i++){
    const v=maxY*i/4, y=Y(v);
    g+='<line x1="'+L+'" y1="'+y.toFixed(1)+'" x2="'+(W-R)+'" y2="'+y.toFixed(1)+'" stroke="#E4E8EF" stroke-width="1"/>'
      +'<text x="'+(L-8)+'" y="'+(y+4).toFixed(1)+'" text-anchor="end" font-size="11" fill="#8b98a8">'+(v===0?'0':shortWon(v))+'</text>';
  }
  [0,income/2,income].forEach((v,i)=>{
    g+='<text x="'+X(v).toFixed(1)+'" y="'+(H-B+18)+'" text-anchor="'+(i===0?'start':i===2?'end':'middle')+'" font-size="11" fill="#8b98a8">'+(v===0?'0':shortWon(v))+'</text>';
  });

  const minP=pts.reduce((a,b)=>b.tax<a.tax?b:a);
  const cur=pts.reduce((a,b)=>Math.abs(b.sal-salary)<Math.abs(a.sal-salary)?b:a);
  // 개인사업자 기준선보다 낮은 구간(전환 유리 구간)
  const under=pts.filter(p=>p.tax<pTax);
  const bandTxt=under.length? '연봉 '+shortWon(under[0].sal)+' ~ '+shortWon(under[under.length-1].sal)+' 구간이 현재보다 '+(INS_MODE?'부담이':'세금이')+' 적습니다' : '';

  // 기준선을 넘는 첫 지점(교차점) 찾기
  let crossX=null;
  for(let i=1;i<pts.length;i++){
    if(pts[i-1].tax<=pTax && pts[i].tax>pTax){
      const t=(pTax-pts[i-1].tax)/(pts[i].tax-pts[i-1].tax);
      crossX=pts[i-1].sal+(pts[i].sal-pts[i-1].sal)*t;
      break;
    }
  }
  const lineUnder=pts.filter(p=>p.tax<=pTax).map((p,i)=>(i?'L':'M')+X(p.sal).toFixed(1)+' '+Y(p.tax).toFixed(1)).join(' ');
  const overPts=pts.filter(p=>p.tax>pTax);
  const lineOver=overPts.length?(crossX!==null?'M'+X(crossX).toFixed(1)+' '+Y(pTax).toFixed(1)+' ':'')
    +overPts.map((p,i)=>((i||crossX!==null)?'L':'M')+X(p.sal).toFixed(1)+' '+Y(p.tax).toFixed(1)).join(' '):'';
  const redBand=crossX!==null
    ? '<rect x="'+X(crossX).toFixed(1)+'" y="'+T+'" width="'+(W-R-X(crossX)).toFixed(1)+'" height="'+(H-B-T)+'" fill="#C8423A" fill-opacity="0.06"/>'
      +'<text x="'+(W-R-4)+'" y="'+(T+16)+'" text-anchor="end" font-size="10.5" fill="#C8423A" font-weight="700">세금이 더 많아지는 구간</text>'
    : '';

  document.getElementById('chart').innerHTML=
    g
    +'<line x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+(H-B)+'" stroke="#C9D6F0" stroke-width="1"/>'
    +redBand
    +'<path d="'+area+'" fill="#1B4A9B" fill-opacity="0.05"/>'
    +'<line x1="'+L+'" y1="'+Y(pTax).toFixed(1)+'" x2="'+(W-R)+'" y2="'+Y(pTax).toFixed(1)+'" stroke="#8b98a8" stroke-width="1.5" stroke-dasharray="6 5"/>'
    +'<text x="'+(L+6)+'" y="'+(Y(pTax)-8).toFixed(1)+'" text-anchor="start" font-size="11.5" fill="#5C6572" font-weight="700">개인사업자 유지 '+shortWon(pTax)+'</text>'
    +'<path d="'+lineUnder+'" fill="none" stroke="#1B4A9B" stroke-width="2.5"/>'
    +(lineOver?'<path d="'+lineOver+'" fill="none" stroke="#C8423A" stroke-width="2.5"/>':'')
    +'<line x1="'+X(cur.sal).toFixed(1)+'" y1="'+T+'" x2="'+X(cur.sal).toFixed(1)+'" y2="'+(H-B)+'" stroke="#0B1E3F" stroke-width="1.5" stroke-dasharray="4 4"/>'
    +'<circle cx="'+X(cur.sal).toFixed(1)+'" cy="'+Y(cur.tax).toFixed(1)+'" r="5" fill="#0B1E3F" stroke="#fff" stroke-width="2"/>'
    +'<text x="'+Math.min(W-R-50,Math.max(L+50,X(cur.sal))).toFixed(1)+'" y="'+Math.max(T+12,Y(cur.tax)-14).toFixed(1)+'" text-anchor="middle" font-size="11.5" fill="#0B1E3F" font-weight="700">현재 선택 '+shortWon(cur.tax)+'</text>'
    +'<circle cx="'+X(minP.sal).toFixed(1)+'" cy="'+Y(minP.tax).toFixed(1)+'" r="4" fill="#fff" stroke="#1B4A9B" stroke-width="2"/>'
    +'<text x="'+Math.min(W-R-40,Math.max(L+40,X(minP.sal))).toFixed(1)+'" y="'+(Y(minP.tax)+20).toFixed(1)+'" text-anchor="middle" font-size="11" fill="#1B4A9B" font-weight="700">최저 '+shortWon(minP.tax)+'</text>'
    +'<text x="'+((L+W-R)/2).toFixed(1)+'" y="'+(H-B+36)+'" text-anchor="middle" font-size="11" fill="#8b98a8">대표님 연봉</text>';
  document.getElementById('cband').textContent=bandTxt;
  const ch3=document.querySelector('.chartbox h3');
  if(ch3) ch3.textContent = INS_MODE ? '대표님 연봉에 따라 부담이 어떻게 달라지나요?' : '대표님 연봉에 따라 세금이 어떻게 달라지나요?';
  const cs=document.querySelector('.chartbox .csub');
  if(cs) cs.textContent = INS_MODE
    ? '가로축은 대표님 연봉, 세로축은 총 부담(법인세 + 개인 세금 + 4대보험)입니다.'
    : '가로축은 대표님 연봉, 세로축은 총 세금(법인세 + 근로소득세)입니다.';
  const lg=document.querySelector('.clegend span:first-child');
  if(lg) lg.innerHTML='<i style="background:#1B4A9B"></i>'+(INS_MODE?'현재보다 부담이 적은 구간':'현재보다 세금이 적은 구간');
}

/* 계산 과정 설명 */
function pitInfo(b){ if(b<=0) return {tax:0,rate:0,ded:0}; for(const[lim,r,d]of PIT) if(b<=lim) return {tax:Math.max(0,b*r-d)*1.1,rate:r,ded:d}; }
function row(label,mid,val,key){ return '<tr'+(key?' class="key"':'')+'><td>'+label+'</td><td class="mid">'+mid+'</td><td>'+val+'</td></tr>'; }
function renderSteps(income,red,rows,salary){
  const rate=red/100;
  const r0=rows[0], pd=pitInfo(r0.base);
  let html='<div class="case"><b class="ttl">개인사업자로 그대로 두는 경우</b><table class="stable">'
    +(INS_MODE?row('4대보험','소득 '+won(income)+' 기준 · 지역가입자 전액 본인부담',won(r0.ins.total)+'원'):'')
    +row('과세표준','소득금액 '+won(income)+(INS_MODE?' − 본인부담 보험료 '+won(r0.ins.self):''),won(r0.base)+'원')
    +row('종합소득세',won(r0.base)+' × '+(pd.rate*100)+'% − '+won(pd.ded)+(red>0?' → 감면 '+red+'%':'')+' → 지방소득세 포함',won(r0.per)+'원')
    +(r0.card?row('카드 매출 세액공제','카드·현금영수증 매출 '+won(cardSales())+' × 1.3% (연 1,000만 원 한도) → 부가세에서 공제','− '+won(r0.card)+'원'):'')
    +(INS_MODE?row('총 부담','세금 '+won(r0.per)+' + 보험료 '+won(r0.ins.total)+(r0.card?' − 카드 공제 '+won(r0.card):''),won(r0.total)+'원',true):'')
    +row('실수령액','소득 − 세금'+(INS_MODE?' − 본인부담 보험료':'')+(r0.card?' + 카드 매출 세액공제':''),won(r0.cash)+'원',true)
    +'</table></div>';
  const titles=['법인으로 전환하고 대표님 연봉을 '+won(salary)+'원으로 정하는 경우','법인으로 전환하고 이익 전액을 연봉으로 가져가는 경우'];
  rows.filter(r=>r.corp!==null).forEach((r,i)=>{
    const sal=r.sal, cBase=Math.max(0,income-sal-r.ins.company), rc=redC(red).main;
    const edu=earnedDeduct(sal), wd=pitInfo(r.base);
    html+='<div class="case"><b class="ttl">'+titles[i]+'</b><table class="stable">'
      +(INS_MODE?row('4대보험','연봉 '+won(sal)+' 기준 · 회사 '+won(r.ins.company)+' + 본인 '+won(r.ins.self),won(r.ins.total)+'원'):'')
      +row('법인 과세표준', INS_MODE
            ? '소득금액 '+won(income)+' − 연봉 '+won(sal)+' − 회사부담 보험료 '+won(r.ins.company)+(cBase?'':' (0 아래는 0원으로 봄)')
            : '소득금액 '+won(income)+' − 연봉 '+won(sal), won(cBase)+'원')
      +row('법인세','과세표준 × '+(cBase<=200000000?'10%':'10~20%')+(rc>0?' → 감면 '+rc+'%':'')+' → 지방소득세 포함',won(r.corp)+'원')
      +row('대표 과세표준','연봉 − 근로소득공제 '+won(edu)+(INS_MODE?' − 본인부담 보험료 '+won(r.ins.self):''),won(r.base)+'원')
      +row('대표 근로소득세',won(r.base)+' × '+(wd.rate*100)+'% − '+won(wd.ded)+' → 지방소득세 포함',won(r.per)+'원')
      +row(INS_MODE?'총 부담':'세금 합계', INS_MODE
            ? '법인세 '+won(r.corp)+' + 근로소득세 '+won(r.per)+' + 보험료 '+won(r.ins.total)
            : '법인세 '+won(r.corp)+' + 근로소득세 '+won(r.per), won(r.total)+'원',true)
      +row('실수령액','연봉 '+won(sal)+' − 근로소득세'+(INS_MODE?' − 본인부담 보험료':''),won(r.cash)+'원',true)
      +(Math.round(r.left)<0?row('추가 필요 자금','소득금액 − 연봉'+(INS_MODE?' − 회사부담 보험료':'')+' − 법인세가 0보다 작음',won(-r.left)+'원',true):row('법인에 남는 돈','소득금액 − 연봉'+(INS_MODE?' − 회사부담 보험료':'')+' − 법인세',won(r.left)+'원'))
      +'</table></div>';
  });
  html+='<p class="snote">근로소득공제는 연봉 구간에 따라 자동 반영했습니다. 감면은 개인 종합소득세와 법인세에 따로 적용하고 대표님 근로소득세에는 적용하지 않았습니다. 감면율은 가정이며, 감면을 많이 받아도 내야 하는 최소한의 세금(최저한세)은 계산에 넣지 않았습니다.'
    +(INS_MODE?' 개인사업자 보험료는 소득분만 계산했으므로 재산과 자동차에 따라 실제 금액은 더 클 수 있습니다.':' 4대보험은 위 탭에서 함께 볼 수 있습니다.')
    +' 법인에 남는 돈을 배당·퇴직금으로 꺼낼 때의 세금은 포함되어 있지 않습니다.</p>';
  document.getElementById('steps-body').innerHTML=html;
}

function readInputs(){
  return {income:num(document.getElementById('i-income').value),
          red:Number(document.getElementById('i-reduce').value),
          salary:num(document.getElementById('i-salary').value)};
}
document.querySelectorAll('#modetab button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#modetab button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');
  INS_MODE = b.dataset.ins==='1';
  const {income,red,salary}=readInputs();
  if(income>0 && salary>0) render(income,red,Math.min(salary,income));
}));
document.getElementById('calc').addEventListener('click',()=>{
  const {income,red,salary}=readInputs();
  if(income<=0){alert('연 소득금액을 입력해 주세요.');return;}
  if(salary<=0){alert('대표님 연봉을 입력해 주세요.');return;}
  if(salary>income){alert(overSalary(income,INS_MODE));return;}
  if(document.getElementById('i-hascard').checked&&!num(document.getElementById('i-card').value)){alert('1년 카드·현금영수증 매출을 입력해 주세요.');document.getElementById('i-card').focus();return;}
  render(income,red,salary);
  initSlider(income,salary);
});

/* ── 슬라이더 ──────────────────────────────── */
let sliderReady=false;
function initSlider(income,salary){
  const si=document.getElementById('s-income'), ss=document.getElementById('s-salary');
  if(!sliderReady){
    const upd=()=>{
      const inc=Number(si.value); if(Number(ss.value)>inc) ss.value=inc;
      const sal=Number(ss.value);
      document.getElementById('s-income-v').textContent=won(inc)+'원';
      document.getElementById('s-salary-v').textContent=won(sal)+'원';
      const red=Number(document.getElementById('i-reduce').value);
      if(sal>0) render(inc,red,sal);
    };
    si.addEventListener('input',upd); ss.addEventListener('input',upd);
    sliderReady=true;
  }
  si.value=income; ss.value=salary;
  document.getElementById('s-income-v').textContent=won(income)+'원';
  document.getElementById('s-salary-v').textContent=won(salary)+'원';
  document.getElementById('slide').style.display='block';
}


/* 숫자 입력 콤마 */
['i-income','i-salary','i-card'].forEach(id=>{
  const el=document.getElementById(id);
  el.addEventListener('input',()=>{const v=num(el.value); el.value=v?v.toLocaleString('ko-KR'):'';});
});
const hasCard=document.getElementById('i-hascard');
hasCard.addEventListener('change',()=>{ document.getElementById('w-card').hidden=document.getElementById('w-over').hidden=!hasCard.checked; if(hasCard.checked) document.getElementById('i-card').focus(); });
// 개인 감면을 고르면 법인 감면 가정을 묻고, 감면이 없으면 법인 감면율만 따로 고를 수 있게 합니다
function showRed(){
  const red=Number(document.getElementById('i-reduce').value), other=document.getElementById('i-redc').value==='other';
  document.getElementById('w-mode').hidden=!red; document.getElementById('w-redo').hidden=!!red&&!other;
  const n=document.getElementById('red-note'); n.hidden=!red&&document.getElementById('i-redo').value==='0'; n.textContent=RED_NOTE;
}
['i-reduce','i-redc','i-redo'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{ showRed(); if(LAST) render(LAST[0],readInputs().red,LAST[2]); }));
showRed();
['i-hascard','i-card','i-over'].forEach(id=>document.getElementById(id).addEventListener(id==='i-card'?'input':'change',()=>{ if(LAST) render(...LAST); }));
