/* 한택스 NEXT 공용: 메뉴, 간편 계산기, 체크리스트 요약, 예시 전환, 휴대폰 아래 버튼.
   넣은 금액과 고른 항목은 이 브라우저 탭(sessionStorage)에만 두고, 주소나 방문 통계에는 넣지 않습니다 */

// 계산 결과 한 줄을 화면에 보일 금액으로. 표 안 숫자끼리 맞도록 만 원으로 반올림한 항목을 더합니다 (세금계산기와 같은 방식)
function view(r){
  var R=function(v){return Math.round(v/1e4)*1e4;};
  var d={corp:r.corp===null?null:R(r.corp),per:R(r.per),ins:R(r.ins.company)+R(r.ins.self),card:R(r.card||0),cash:R(r.cash),left:R(r.left)};
  d.tax=(d.corp||0)+d.per; d.total=d.tax+d.ins-d.card; return d;
}
// 이익이 어디로 가는지: 세금 / 보험료 / 대표자가 받는 돈 / 회사에 남는 돈
function bars(d){
  var p=[['t',Math.max(0,d.tax-d.card)],['i',d.ins],['c',d.cash],['l',d.left]];
  return '<div class="n-bar" aria-hidden="true">'+p.filter(function(x){return x[1]>0;}).map(function(x){return '<i class="'+x[0]+'" style="flex:'+Math.round(x[1]/1e4)+'"></i>';}).join('')+'</div>';
}
if(typeof module!=='undefined') module.exports={view:view,bars:bars};
else (function(){
  var $=function(s,r){return [].slice.call((r||document).querySelectorAll(s));},id=function(i){return document.getElementById(i);};
  var keep=function(k,v){try{sessionStorage.setItem(k,JSON.stringify(v));}catch(e){}},got=function(k){try{return JSON.parse(sessionStorage.getItem(k));}catch(e){return null;}};
  var b=document.querySelector('.menu-btn');
  b.addEventListener('click',function(){var on=document.body.classList.toggle('menu-open');b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기');});

  // 단추로 바꿔 보는 곳 (설립/전환 절차, 진행 예시, 한택스북 화면)
  $('[data-tabs]').forEach(function(g){$('button',g).forEach(function(t){t.addEventListener('click',function(){
    $('button',g).forEach(function(x){var on=x===t;x.setAttribute('aria-pressed',on);id(x.getAttribute('data-for')).hidden=!on;});
  });});});

  // 간편 계산기. 계산식은 assets/incorporation-core.js
  var box=id('calc-box');
  if(box&&typeof incorporation==='function'){
    var f=function(n){return id('n-'+n);},comma=function(v){return v?v.toLocaleString('ko-KR'):'';},used=false,last=null;
    var run=function(){
      var inc=num(f('income').value),sal=num(f('salary').value),full=!!f('red'),red=full?+f('red').value:0,card=full?num(f('card').value):0,over=full&&f('over').value==='1';
      var bad=inc<=0?'연간 사업이익을 넣어 주세요.':sal<=0?'대표자 예상 연봉을 넣어 주세요.':sal>inc?'연봉이 사업이익보다 큽니다. 금액을 다시 확인해 주세요.':'';
      f('err').textContent=bad; f('out').hidden=!!bad; last={income:inc,salary:sal,red:red,card:card,over:over}; if(bad) return;
      var r=incorporation(inc,red,sal,true,cardCredit(card,over)),p=view(r[0]),c=view(r[1]),gap=p.total-c.total,put=function(k,v){if(f(k)) f(k).textContent=v;};
      f('p-bar').innerHTML=bars(p); f('c-bar').innerHTML=bars(c);
      put('p-total',manwon(p.total)); put('c-total',manwon(c.total));
      put('p-tax',manwon(p.tax)); put('c-tax',manwon(c.tax)); put('c-corp',manwon(c.corp)); put('c-per',manwon(c.per));
      put('p-ins',manwon(p.ins)); put('c-ins',manwon(c.ins)); put('p-cash',manwon(p.cash)); put('c-cash',manwon(c.cash)); put('c-left',manwon(c.left));
      if(f('card-row')){f('card-row').hidden=!p.card;put('p-card','-'+manwon(p.card));}
      f('gap').innerHTML=(gap===0?'두 경우의 예상 부담이 같습니다.':'예상 부담은 <b>'+(gap>0?'법인전환':'개인사업자 유지')+'</b> 쪽이 1년에 약 <b>'+manwon(Math.abs(gap))+'</b> 적습니다.')
        +(c.left>0?' 대신 '+manwon(c.left)+'은 대표님이 바로 쓸 수 없는 회사 돈으로 남습니다.':'');
    };
    var limit=function(){f('salary-s').max=Math.max(5e6,Math.min(1e9,num(f('income').value)||1e9));f('salary-s').value=num(f('salary').value);};
    ['income','salary'].forEach(function(k){
      f(k).addEventListener('input',function(){f(k).value=comma(num(f(k).value));f(k+'-s').value=num(f(k).value);if(k==='income')limit();});
      f(k+'-s').addEventListener('input',function(){f(k).value=comma(+f(k+'-s').value);if(k==='income'){if(num(f('salary').value)>num(f('income').value))f('salary').value=f('income').value;limit();}});
    });
    if(f('card')) f('card').addEventListener('input',function(){f('card').value=comma(num(f('card').value));});
    var hit=function(){run();if(!used){used=true;if(window.gtag)gtag('event','calc_run',{loc:f('red')?'next-conversion':'next-home'});}};   // 금액은 보내지 않습니다
    box.addEventListener('input',hit); box.addEventListener('change',hit);
    var s=got('next-calc');
    if(s&&s.income>0){f('income').value=comma(s.income);f('salary').value=comma(s.salary);if(f('red')){f('red').value=String(s.red||0);f('card').value=comma(s.card||0);f('over').value=s.over?'1':'0';if(s.card)f('more').open=true;}}
    f('income-s').value=num(f('income').value); limit(); run();
    $('[data-carry]').forEach(function(a){a.addEventListener('click',function(){if(last&&(used||s))keep('next-calc',last);});});
  }

  // 전환 전 체크리스트: 고른 항목을 모아 보여 주고, 상담 신청서로 넘어갈 때만 탭에 적어 둡니다. 신청서에서 동의해야 실제로 전달됩니다
  var ck=id('check-form');
  if(ck){var out=id('check-out'),go=id('check-go'),sum=function(){
    var on=$('input:checked',ck);
    id('check-n').textContent=on.length?'대표님이 법인전환 전에 확인하실 사항은 '+on.length+'가지입니다.':'해당하는 항목을 골라 주세요.';
    out.textContent='';on.forEach(function(c){var li=document.createElement('li'),h=document.createElement('b');h.textContent=c.getAttribute('data-t');li.appendChild(h);li.appendChild(document.createTextNode(c.getAttribute('data-d')));out.appendChild(li);});
    id('check-hint').hidden=!!on.length; go.textContent=on.length?'선택한 내용으로 상담 신청하기':'법인전환 상담 신청하기';
  };
  ck.addEventListener('change',sum);sum();
  go.addEventListener('click',function(){var l=$('input:checked',ck).map(function(c){return c.getAttribute('data-t');});if(l.length)keep('next-check',l);else try{sessionStorage.removeItem('next-check');}catch(e){}});}

  // 어디까지 정하셨나요?
  var rf=id('ready'),ro=id('ready-out');
  if(rf){var say=function(){
    var all=$('input',rf),left=all.filter(function(c){return !c.checked;}).map(function(c){return c.value;});
    ro.textContent=!left.length?'기본 사항을 모두 정하셨습니다. 아래 설립 신청서를 바로 작성하셔도 됩니다.'
      :left.length===all.length?'아직 정하지 않으셨어도 괜찮습니다. 상담에서 하나씩 함께 정합니다.'
      :'아직 정하지 않은 항목: '+left.join(', ')+'. 이대로 상담을 신청하셔도 됩니다.';
  };rf.addEventListener('change',say);say();}

  // 휴대폰 아래 버튼: 본문의 주요 버튼이 화면에 있거나 입력하는 동안에는 숨깁니다
  var bar=document.querySelector('.n-mbar'),mains=$('main .btn-primary,main .n-pick a,.foot'),seen=[],first=mains[0];
  if(bar&&first&&window.IntersectionObserver){
    var typing=false,show=function(){var on=!seen.length&&!typing&&first.getBoundingClientRect().bottom<80;bar.classList.toggle('on',on);if(on)bar.removeAttribute('inert');else bar.setAttribute('inert','');};
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var i=seen.indexOf(e.target);if(e.isIntersecting&&i<0)seen.push(e.target);if(!e.isIntersecting&&i>=0)seen.splice(i,1);});show();},{rootMargin:'-70px 0px 0px'});
    mains.forEach(function(m){io.observe(m);});
    addEventListener('focusin',function(e){typing=/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&!/checkbox|range/.test(e.target.type);show();});
    addEventListener('focusout',function(){typing=false;setTimeout(show,150);});
  }
})();
