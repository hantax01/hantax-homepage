/* tools/startup-tax-credit.html 와 next/tools/startup/ (한택스 NEXT) 가 함께 쓰는 화면 동작입니다. 여기만 고치면 두 곳에 같이 반영됩니다.
   고친 뒤에는 저장소 맨 위에서 `node next/build.js` 를 실행하고, 바뀐 파일을 모두 함께 올립니다 (주소 뒤 ?v= 와 NEXT 화면을 맞춥니다) */
/* ── 창업중소기업 세액감면 자가진단 ───────────── */
// 감면율 (조세특례제한법 제6조): 창업한 해의 표를 5년 동안 씁니다. [청년, 청년 아님]
// 2027년 권역은 시행령 확정 전이라 행정안전부 고시(지방우대지수) 기준의 참고용입니다
const RATE={in:[.5,0],y25:[1,.5],y26in:[.75,.25],y26out:[1,.5],z1:[.75,.25],z2:[1,.5],z3:[1,.6],z4:[1,.7]};
const startOut=a=>['out','out_in','out_in_out'].includes(a.region);   // 창업할 때 과밀억제권역 밖
function rateOf(a,region){
  const key=region==='in'?'in':a.year==='25'?'y25':a.year==='26'?(a.metro==='in'?'y26in':'y26out'):a.zone==='unknown'?null:'z'+a.zone;
  return key?RATE[key][a.youth==='y'||a.small==='y'?0:1]:null;   // 한 해 매출 1억 400만 원 이하면 청년과 같은 비율
}
const BIZ=['제조업','음식점업','정보통신업 (소프트웨어·정보서비스)','건설업','운수·물류업','통신판매업 (온라인 쇼핑몰)',
  '전문·과학·기술 서비스업 (엔지니어링·연구개발 등)','사업시설관리·사업지원 서비스업','사회복지 서비스업',
  '직업기술 분야 학원','이·미용업, 개인·가정용품 수리업','관광숙박업'];

const QUESTIONS=[
  {id:'type',q:'사업자 형태를 골라 주세요.',
   opts:[['indiv','개인사업자'],['corp','법인']]},
  {id:'youth',q:'창업할 때 대표님이 만 34세 이하였나요?',
   help:'개인은 사업자등록증의 개업일, 법인은 설립 등기일이 기준입니다. 군 복무를 했다면 복무 기간만큼 나이 기준을 늘려 봅니다. 2년을 복무했다면 만 36세까지 청년으로 봅니다.',
   opts:[['y','만 34세 이하였습니다'],['n','아니었습니다']]},
  {id:'small',when:a=>a.youth==='n',q:'한 해 매출이 1억 400만 원 이하인가요?',
   help:'청년이 아니어도 한 해 매출(수입금액)이 1억 400만 원 이하인 해에는 청년과 같은 감면율을 받습니다. 개업한 해는 12개월로 환산해 봅니다.',
   opts:[['y','1억 400만 원 이하입니다'],['n','1억 400만 원을 넘습니다']]},
  {id:'year',q:'언제 창업했나요? 아직이면 창업할 시기를 골라 주세요.',
   help:'감면율은 창업한 해의 법을 따르고 5년 동안 그대로 씁니다. 개인은 개업일, 법인은 설립 등기일이 기준입니다.',
   opts:[['25','2025년 12월 31일까지'],['26','2026년'],['27','2027년 1월 1일 이후']]},
  {id:'biz',q:'감면을 받으려는 업종은 무엇인가요?',help:'사업자등록증의 업태·종목을 기준으로 골라 주세요.',
   opts:BIZ.map(b=>[b,b]).concat([['none','목록에 없습니다 (도소매·부동산임대·전문직 등)'],['unknown','잘 모르겠습니다']])},
  {id:'first',q:'맨 처음 사업자등록을 할 때부터 그 업종이 있었나요?',
   opts:[['y','처음부터 있었습니다'],['add','나중에 업종을 추가했습니다'],['unknown','잘 모르겠습니다']]},
  {id:'region',q:'사업장 주소가 과밀억제권역 안인가요?',
   help:'서울 전역과 인천 일부, 경기 의정부·구리·하남·고양·수원·성남·안양·부천·광명·과천·의왕·군포 등이 과밀억제권역입니다.',
   opts:[['out','계속 과밀억제권역 밖에 있었습니다'],['in','계속 과밀억제권역 안에 있었습니다'],
     ['in_out','과밀 안 → 밖으로 옮겼습니다'],['out_in','과밀 밖 → 안으로 옮겼습니다'],
     ['out_in_out','과밀 밖 → 안 → 밖으로 옮겼습니다'],['unknown','과밀인지 잘 모르겠습니다']]},
  {id:'metro',when:a=>a.year==='26'&&startOut(a),q:'창업할 때 사업장이 수도권이었나요?',
   help:'2026년 창업은 과밀억제권역 밖이라도 수도권이면 감면율이 낮습니다. 인천 강화·옹진, 경기 가평·연천은 인구감소지역이라 수도권 밖과 같은 비율을 받습니다.',
   opts:[['in','인천·경기입니다 (강화·옹진·가평·연천은 제외)'],['out','수도권 밖이거나 강화·옹진·가평·연천입니다']]},
  {id:'zone',when:a=>a.year==='27'&&startOut(a),q:'사업장은 어느 권역에 있나요?',
   help:'행정안전부 고시를 기준으로 한 참고용 구분입니다. 세금에 쓰는 권역은 시행령으로 정해지며 일부 지역은 바뀔 수 있습니다. 시·군·구 전체 명단은 아래 창업중소기업 세액감면 칼럼에 있습니다.',
   opts:[['1','1권역: 용인·화성·평택·안산·오산·파주·이천·김포·광주·양주 등'],['2','2권역: 세종·대전·광주광역시, 청주·천안·아산·전주·구미·원주, 안성·포천·여주·양평 등'],
     ['3','3권역: 제주, 창원·김해·포항·경주·여수·순천, 강화·옹진·동두천·연천·가평 등'],['4','4권역: 안동·정읍·남원·통영·밀양·태백 등 인구감소지역'],['unknown','잘 모르겠습니다']]},
  {id:'commute',when:a=>['out','in_out','out_in','out_in_out'].includes(a.region),
   q:'그 사업장에 얼마나 자주 나가시나요?',
   help:'집은 과밀 지역인데 사업장만 과밀 밖에 두는 경우, 그곳에서 실제로 사업을 하는지 봅니다.',
   opts:[['ok','주 2~3회 이상 나갑니다'],['week1','주 1회 정도입니다'],['month','월 1~2회입니다'],['rare','거의 나가지 않습니다'],['home','집도 과밀억제권역 밖입니다']]},
  {id:'convert',when:a=>a.type==='corp',q:'개인사업자를 법인으로 바꾼 경우인가요?',
   help:'개인으로 하던 사업을 법인으로 전환한 경우입니다. 세법에서는 이것을 새로 창업한 것으로 보지 않습니다.',
   opts:[['no','처음부터 법인으로 시작했습니다'],['yes','개인사업자를 법인으로 전환했습니다'],['unknown','잘 모르겠습니다']]},
  {id:'again',q:'같은 업종으로 예전에 대표를 한 적이 있나요?',
   opts:[['no','이 업종으로 대표는 처음입니다'],['yes','예전에 대표를 한 적이 있습니다'],['unknown','잘 모르겠습니다']]},
  {id:'take',q:'다른 사업자에게서 사업장·장비·직원·쇼핑몰을 넘겨받았나요?',
   opts:[['no','전혀 없습니다'],['half','절반 미만 넘겨받았습니다'],['most','절반 이상 넘겨받았습니다'],['unknown','잘 모르겠습니다']]},
  {id:'multi',q:'대표로 되어 있는 사업자가 두 개 이상인가요?',
   opts:[['one','하나뿐입니다'],['sep','두 개 이상이고 공간·시설·직원이 각각 다릅니다'],
     ['mix','두 개 이상이고 구분이 뚜렷하지 않습니다'],['same','두 개 이상이고 한 사업장에서 같이 운영합니다']]},
  {id:'related',q:'가족이나 기존 사업자와 거래처·상품이 겹치나요?',help:'가족·친척, 임원, 주주처럼 가까운 관계의 사업자를 말합니다.',
   opts:[['no','전혀 겹치지 않습니다'],['some','렌탈·통신·청소처럼 일부만 같고 상품은 다릅니다'],
     ['same','주요 거래처가 같거나 상품·서비스가 비슷합니다'],['unknown','잘 모르겠습니다']]},
  {id:'share',when:a=>a.type==='corp',q:'설립한 뒤에 대표이사가 바뀌거나 지분이 달라졌나요?',
   opts:[['keep','대표이사 그대로이고 지분도 50% 이상입니다'],['change','대표이사가 바뀌었거나 지분이 50% 미만입니다']]},
  {id:'claimed',q:'현재 이 감면을 받고 계신가요?',
   help:'종합소득세나 법인세 신고서의 세액감면 항목에서 확인할 수 있습니다.',
   opts:[['yes','이미 받고 있습니다'],['no','받고 있지 않습니다'],['unknown','잘 모르겠습니다']]}
];

// 확인이 필요한 항목: [해당 조건, 제목, 준비할 것]
const CHECKS=[
  [a=>a.convert==='yes','risk','개인사업자를 법인으로 전환했습니다','법인전환은 새로 창업한 것으로 보지 않아 원칙적으로 감면 대상이 아닙니다. 다만 개인사업자일 때 받던 감면이 있으면 남은 기간을 이어받을 수 있는지 확인해야 합니다.'],
  [a=>a.convert==='unknown','ask','법인을 어떻게 시작했는지 확인해야 합니다','개인사업자를 법인으로 전환한 경우라면 창업으로 보지 않습니다. 설립 경위와 개인사업자 폐업 여부를 확인해 주세요.'],
  [a=>a.biz==='unknown','ask','업종이 감면 대상인지 확인해야 합니다','사업자등록증의 업태·종목을 알려 주시면 감면 대상 업종인지 확인해 드립니다.'],
  [a=>a.first==='add','risk','맨 처음 등록한 업종이 아닙니다','나중에 추가한 업종은 그때를 창업으로 볼 수 있는지 따져야 합니다. 업종을 추가한 날짜가 나오는 사업자등록증 이력을 준비해 주세요.'],
  [a=>a.first==='unknown','ask','처음 등록한 업종을 확인해야 합니다','홈택스에서 사업자등록 내역 변경 이력을 뽑으면 확인할 수 있습니다.'],
  [a=>a.region==='unknown','ask','사업장이 과밀억제권역인지 확인해야 합니다','주소를 알려 주시면 확인해 드립니다. 지역에 따라 감면율이 크게 달라지고, 감면을 받지 못하는 곳도 있습니다.'],
  [a=>a.year==='27'&&startOut(a)&&a.zone==='unknown','ask','사업장이 몇 권역인지 확인해야 합니다','2027년 이후 창업은 권역에 따라 감면율이 달라집니다. 주소를 알려 주시면 확인해 드립니다.'],
  [a=>a.year==='27'&&startOut(a)&&a.zone!=='unknown','ask','권역은 시행령이 확정되면 다시 확인해야 합니다','지금 권역 구분은 행정안전부 고시를 기준으로 한 참고용입니다. 세금에 쓰는 권역은 시행령으로 정해지며 일부 지역은 바뀔 수 있습니다.'],
  [a=>a.youth==='n'&&a.small==='y','ask','매출 기준은 해마다 다시 봅니다','한 해 매출이 1억 400만 원을 넘는 해에는 청년이 아닌 경우의 감면율로 내려가거나 감면을 받지 못합니다.'],
  [a=>['in_out','out_in','out_in_out'].includes(a.region),'ask','사업장 주소를 옮긴 이력이 있습니다','창업 당시 지역을 기준으로 보기 때문에 옮긴 날짜에 따라 감면율과 남은 기간이 달라집니다. 이전 날짜와 주소를 정리해 주세요.'],
  [a=>['month','rare'].includes(a.commute),'risk','사업장에 거의 나가지 않습니다','그 주소에서 실제로 사업을 하는지 확인합니다. 임대차계약서, 공과금 고지서, 사업장 근처 카드 사용 내역처럼 사업장을 쓴 자료를 모아 두세요.'],
  [a=>a.commute==='week1','ask','사업장에 주 1회 정도 나갑니다','그 주소에서 실제로 사업을 하는지 볼 수 있습니다. 임대차계약서와 공과금 고지서처럼 사업장을 쓴 자료를 모아 두세요.'],
  [a=>a.again==='yes','risk','같은 업종으로 대표를 한 적이 있습니다','다시 시작한 사업은 창업으로 보지 않을 수 있습니다. 예전 사업자의 폐업일과 업종을 확인해야 합니다.'],
  [a=>a.again==='unknown','ask','예전 사업자 이력을 확인해야 합니다','홈택스에서 본인 사업자등록 이력을 확인하면 같은 업종으로 대표를 한 적이 있는지 알 수 있습니다.'],
  [a=>a.take==='most','risk','사업장·장비·직원을 절반 이상 넘겨받았습니다','넘겨받은 것이 많으면 창업이 아니라 사업을 이어받은 것으로 봅니다. 넘겨받은 자산 목록과 금액을 정리해 주세요.'],
  [a=>a.take==='half','ask','일부를 넘겨받았습니다','넘겨받은 비중이 얼마인지에 따라 판단이 갈립니다. 자산 목록과 금액을 정리해 두세요.'],
  [a=>a.take==='unknown','ask','넘겨받은 자산이 있는지 확인해야 합니다','장비나 가게, 쇼핑몰을 다른 사업자에게서 이어받았다면 그 내역을 확인해야 합니다.'],
  [a=>['mix','same'].includes(a.multi),'risk','사업자 여러 개의 구분이 뚜렷하지 않습니다','하나의 사업을 나눠 놓은 것으로 볼 수 있습니다. 사업장별 공간과 직원, 매출 자료를 따로 정리해 두세요.'],
  [a=>a.related==='same','risk','가족이나 기존 사업자와 거래처·상품이 겹칩니다','기존 사업을 쪼갠 것으로 볼 수 있습니다. 거래처 목록과 매출 구성을 비교해 확인해야 합니다.'],
  [a=>a.related==='unknown','ask','특수관계자와 거래가 겹치는지 확인해야 합니다','가족이나 임원, 주주가 하는 사업자의 거래처와 상품을 비교해 보셔야 합니다.'],
  [a=>a.share==='change','risk','대표이사나 지분이 바뀌었습니다','감면을 받는 요건을 다시 따져야 합니다. 주주명부와 변경 이력을 준비해 주세요.']
];

const $=id=>document.getElementById(id);
let answers={}, order=[], idx=0;

const visible=()=>QUESTIONS.filter(q=>!q.when||q.when(answers));
function show(){
  order=visible();
  if(idx>=order.length){ result(); return; }
  const q=order[idx];
  $('q-step').textContent=(idx+1)+' / '+order.length;
  $('q-bar').style.width=Math.round(idx/order.length*100)+'%';
  $('q-back').style.visibility=idx?'visible':'hidden';
  $('q-title').textContent=q.q;
  $('q-help').textContent=q.help||'';
  $('q-help').style.display=q.help?'':'none';
  $('q-opts').innerHTML=q.opts.map(([v,label])=>'<button type="button" class="opt'+(answers[q.id]===v?' on':'')+'" data-v="'+v+'">'+label+'</button>').join('');
  $('qbox').style.display='';
  $('res').style.display='none';
}
$('q-opts').addEventListener('click',e=>{
  const b=e.target.closest('.opt'); if(!b) return;
  answers[order[idx].id]=b.dataset.v;
  idx++; show();
});
$('q-back').addEventListener('click',()=>{ if(idx){ idx--; show(); } });
$('restart').addEventListener('click',()=>{ answers={}; idx=0; show(); window.scrollTo({top:$('qbox').offsetTop-90,behavior:'smooth'}); });

function decide(a){
  // 창업 당시 지역: 옮긴 경우 처음 있던 곳을 기준으로 봅니다
  const region=a.region==='out'||a.region==='out_in'||a.region==='out_in_out'?'out'
    :a.region==='in'||a.region==='in_out'?'in':null;
  const rate=a.biz==='none'?0
    :a.biz==='unknown'||region===null?null
    :rateOf(a,region);
  const checks=CHECKS.filter(([f])=>f(a));
  checks.sort((x,y)=>(x[1]==='risk'?0:1)-(y[1]==='risk'?0:1));
  return {region,rate,checks,risks:checks.filter(c=>c[1]==='risk').length,asks:checks.filter(c=>c[1]==='ask').length};
}
function result(){
  const a=answers, d=decide(a);
  const pct=d.rate!==null?Math.round(d.rate*100):null;
  let head;
  if(a.biz==='none') head='<div class="lbl">업종 요건을 갖추지 못했습니다</div><div class="val">감면을 받을 수<br>없습니다</div>'
    +'<div class="sub">도소매업, 부동산임대업, 변호사·세무사 같은 전문직 등은 창업중소기업 세액감면 대상 업종이 아닙니다.</div>';
  else if(d.rate===null) head='<div class="lbl">아직 감면율을 정할 수 없습니다</div><div class="val">먼저 확인이<br>필요합니다</div>'
    +'<div class="sub">아래 확인 항목을 정리하시면 감면율을 알려 드릴 수 있습니다.</div>';
  else if(pct===0) head='<div class="lbl">요건을 갖추지 못했습니다</div><div class="val">감면을 받을 수<br>없습니다</div>'
    +'<div class="sub">과밀억제권역 안에서 창업했고 창업 당시 만 34세 이하가 아니면 감면을 받을 수 없습니다. 다만 한 해 매출이 1억 400만 원 이하인 해에는 50% 감면을 받을 수 있습니다.</div>';
  else if(d.risks) head='<div class="lbl">나이·업종·지역 요건은 갖췄지만</div><div class="val">감면이 부인될 수<br>있습니다</div>'
    +'<div class="sub">새로 시작한 사업으로 인정받기 어려운 부분이 '+d.risks+'가지 있습니다. 이대로 감면을 받으면 나중에 세금과 가산세를 함께 낼 수 있으니 아래 항목부터 확인해 주세요.<br>요건을 모두 갖춘 경우의 감면율은 5년간 '+pct+'%입니다.</div>';
  else if(d.asks) head='<div class="lbl">나이·업종·지역 요건을 갖췄습니다</div><div class="val">확인 뒤에 '+pct+'%<br>감면이 가능합니다</div>'
    +'<div class="sub">처음 소득이 난 해부터 5년 동안 세금을 '+pct+'% 줄여 줍니다. 다만 아직 확인할 항목이 '+d.asks+'가지 남아 있어, 자료를 확인한 뒤에 확정됩니다.</div>';
  else head='<div class="lbl">나이·업종·지역 요건을 갖췄습니다</div><div class="val">5년간 <small>최대</small> '+pct+'% <small>감면</small></div>'
    +'<div class="sub">처음 소득이 난 해부터 5년 동안, 사업에서 난 소득에 대한 세금을 '+pct+'% 줄여 줍니다. 답해 주신 내용으로는 걸리는 항목이 없지만, 최종 판단은 자료를 확인한 뒤에 합니다.</div>';
  if(d.checks.length&&d.rate!==0) head+='<div class="chips">'+(d.risks?'<span>위험 '+d.risks+'가지</span>':'')+(d.asks?'<span>확인 '+d.asks+'가지</span>':'')+'</div>';
  $('verdict').className='verdict'+(d.risks&&d.rate!==0?' warn':'');
  $('verdict').innerHTML=head;

  const need=(t,txt,tag)=>'<li><span><b>'+t+'</b>'+txt+'</span><span class="tag '+tag[0]+'">'+tag[1]+'</span></li>';
  const R=[];
  R.push(need('업종 ',a.biz==='none'?'감면 대상 업종이 아닙니다':a.biz==='unknown'?'어떤 업종인지 확인해야 합니다':a.biz,
    a.biz==='none'?['no','받을 수 없음']:a.biz==='unknown'?['ask','확인 필요']:['ok','충족']));
  R.push(need('창업 당시 나이·지역 ',
    (a.year==='25'?'2025년까지 창업':a.year==='26'?'2026년 창업':'2027년 이후 창업')+' · '+(a.youth==='y'?'만 34세 이하':'만 34세 초과'+(a.small==='y'?'(매출 1억 400만 원 이하)':''))+' · '+(d.region==='out'?'과밀억제권역 밖'+(a.year==='26'?(a.metro==='in'?'(수도권)':'(수도권 밖)'):a.year==='27'&&a.zone!=='unknown'?'('+a.zone+'권역)':''):d.region==='in'?'과밀억제권역 안':'지역 확인 필요')
      +(d.rate>0?' → 감면율 '+Math.round(d.rate*100)+'%':''),
    d.region===null||d.rate===null?['ask','확인 필요']:d.rate===0?['no','받을 수 없음']:['ok','충족']));
  R.push(need('최초 등록 업종 ',a.first==='y'?'맨 처음 등록할 때부터 있었습니다':a.first==='add'?'나중에 추가한 업종입니다':'처음 등록한 업종을 확인해야 합니다',
    a.first==='y'?['ok','충족']:['ask','확인 필요']));
  if(d.rate>0) R.push(need('감면 기간 ','처음 소득이 난 해부터 5년입니다. 고용이 늘면 더 붙을 수 있고, 통합고용세액공제와 함께 받을 수는 없습니다.',['ok','5년']));
  $('reasons').innerHTML=R.join('');

  $('checks').innerHTML=d.checks.length
    ? d.checks.map(([,lv,t,s])=>'<li><div><b>'+t+'</b><span>'+s+'</span></div><span class="lv '+lv+'">'+(lv==='risk'?'위험':'확인')+'</span></li>').join('')
    : '<li><div><b>답해 주신 내용에서는 걸리는 항목이 없습니다</b><span>다만 실질 요건은 사업자등록증과 거래 자료를 확인해야 판단할 수 있습니다.</span></div></li>';
  // 지금 감면을 받고 있는지에 따른 안내
  const claim=d.rate>0&&!d.risks?{   // 위험 항목이 있으면 경정청구 안내를 먼저 하지 않습니다
    no:['아직 받고 계시지 않습니다','요건을 갖췄는데 신고할 때 감면을 넣지 않으셨다면, 지난 5년 안에 신고한 세금은 경정청구로 돌려받을 수 있습니다. 신고서와 사업자등록증을 보내 주시면 확인해 드립니다.'],
    unknown:['감면을 받고 있는지 확인해 보세요','종합소득세나 법인세 신고서의 세액감면 항목에 창업중소기업 세액감면이 적혀 있는지 보시면 됩니다. 빠져 있었다면 경정청구로 돌려받을 수 있습니다.'],
    yes:['이미 받고 계십니다','감면 기간이 언제까지인지와 아래 실질 요건이 맞는지 확인해 두시면 됩니다. 감면을 받은 뒤에 요건이 어긋나면 추징될 수 있습니다.']
  }[a.claimed]:null;
  $('claim-box').style.display=claim?'':'none';
  if(claim){ $('claim-title').textContent=claim[0]; $('claim-note').textContent=claim[1]; }
  $('check-box').querySelector('h3').textContent='실질 요건'+(d.risks?': 위험 '+d.risks+'가지'+(d.asks?', 확인 '+d.asks+'가지':''):d.asks?': 확인이 필요한 항목 '+d.asks+'가지':'');
  $('check-box').style.display=(d.rate===0)?'none':'';   // 나이·업종·지역 요건을 못 갖추면 실질 요건은 따질 필요가 없습니다

  $('qbox').style.display='none';
  $('res').style.display='block';
  if(window.gtag){ gtag('event','startup_credit_result'); gtag('event','calc_run'); }   // 계산기와 같은 이름으로도 셉니다
}
show();
