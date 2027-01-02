/* 한택스 NEXT 공용: 메뉴, 간편 계산기, 체크리스트 요약, 예시 전환, 휴대폰 아래 버튼.
   넣은 금액과 고른 항목은 이 브라우저 탭(sessionStorage)에만 두고, 주소나 방문 통계에는 넣지 않습니다 */

// 이익이 어디로 가는지: 세금 / 보험료 / 대표자가 받는 돈 / 회사에 남는 돈
function bars(d){
  var p=[['t',Math.max(0,d.tax-d.card)],['i',d.ins],['c',d.cash],['l',d.left]];
  return '<div class="n-bar" aria-hidden="true">'+p.filter(function(x){return x[1]>0;}).map(function(x){return '<i class="'+x[0]+'" style="flex:'+Math.round(x[1]/1e4)+'"></i>';}).join('')+'</div>';
}
if(typeof module!=='undefined') module.exports={bars:bars};
else (function(){
  var $=function(s,r){return [].slice.call((r||document).querySelectorAll(s));},id=function(i){return document.getElementById(i);};
  var keep=function(k,v){try{sessionStorage.setItem(k,JSON.stringify(v));}catch(e){}},got=function(k){try{return JSON.parse(sessionStorage.getItem(k));}catch(e){return null;}};
  var b=document.querySelector('.menu-btn');
  b.addEventListener('click',function(){var on=document.body.classList.toggle('menu-open');b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기');});

  // 단추로 바꿔 보는 곳 (설립/전환 절차, 진행 예시, 한택스북 화면)
  $('[data-tabs]').forEach(function(g){$('button',g).forEach(function(t){t.addEventListener('click',function(){
    $('button',g).forEach(function(x){var on=x===t;x.setAttribute('aria-pressed',on);id(x.getAttribute('data-for')).hidden=!on;});
  });});});

  // 휴대폰에서만 접는 것: 표의 줄(진행 절차, 전환 방법), 가상 사례 고르기, 상세 비교표. 컴퓨터 화면에서는 모두 펼쳐 둡니다
  document.body.classList.add('n-js');
  var phone=window.matchMedia('(max-width:880px)'),fit=function(){
    $('.n-acc').forEach(function(t){t.disabled=!phone.matches;if(phone.matches)t.setAttribute('aria-expanded',t.closest('tr').classList.contains('on'));else t.removeAttribute('aria-expanded');});
    $('details[data-wide]').forEach(function(d){d.open=!phone.matches;if(d.className.indexOf('n-fold')>=0)d.firstElementChild.tabIndex=phone.matches?0:-1;});
  };
  $('.n-acc').forEach(function(t){t.addEventListener('click',function(){t.setAttribute('aria-expanded',t.closest('tr').classList.toggle('on'));});});
  $('[data-pick]').forEach(function(g){$('button',g).forEach(function(t,i,l){t.addEventListener('click',function(){
    l.forEach(function(x){x.setAttribute('aria-pressed',x===t);}); $('#'+g.getAttribute('data-pick')+'>*').forEach(function(x,j){x.classList.toggle('on',j===i);});
  });});});
  phone.addEventListener('change',fit); fit();

  // 간편 계산기. 계산식은 assets/incorporation-core.js
  var box=id('calc-box');
  if(box&&typeof incorporation==='function'){
    var f=function(n){return id('n-'+n);},comma=function(v){return v?v.toLocaleString('ko-KR'):'';},put=function(k,v){if(f(k)) f(k).textContent=v;},sent=false,last=null,before=null;
    // 지금 넣은 값 읽기, 넣기 (상세 계산기로 넘길 때와 되돌릴 때도 같은 모양). mode, rate: 법인전환 뒤 감면 가정
    var read=function(){
      var v={income:num(f('income').value),salary:num(f('salary').value),red:0,mode:'unknown',rate:0,card:0,over:false}; if(!full) return v;
      v.red=+f('red').value; v.mode=f('redc').value; v.rate=+f(v.red?'redo':'red0').value; v.card=num(f('card').value); v.over=f('over').value==='1'; return v;
    };
    var write=function(v){
      f('income').value=comma(v.income); f('salary').value=comma(v.salary);
      if(full){f('red').value=String(v.red||0);f('redc').value=v.mode||'unknown';f(v.red?'redo':'red0').value=String(v.rate||0);f('card').value=comma(v.card||0);f('over').value=v.over?'1':'0';if(v.card||(!v.red&&v.rate)) f('more').open=true;}
      f('income-s').value=v.income; limit(); run();
    };
    var full=!!f('red');
    var run=function(){
      var v=last=read(),K=cardCredit(v.card,v.over);
      ['income','salary','card'].forEach(function(k){put(k+'-kr',f(k)&&num(f(k).value)?manwon(num(f(k).value)):'');});
      if(full){f('redc-box').hidden=!v.red;f('redo-box').hidden=v.mode!=='other';f('red0-box').hidden=!!v.red;}
      var bad=v.income<=0?'연간 사업이익을 넣어 주세요.':v.salary<=0?'대표자 예상 연봉을 넣어 주세요.':v.salary>v.income?overSalary(v.income,true):'';
      f('err').textContent=bad; f('out').hidden=!!bad; if(bad) return;
      var q=corpRed(v.red,v.mode,v.rate),r=incorporation(v.income,v.red,v.salary,true,K,q.main),p=view(r[0]),c=view(r[1]);
      var alt=q.alt===null?null:view(incorporation(v.income,v.red,v.salary,true,K,q.alt)[1]);
      f('key').innerHTML=digest(p,c,alt,{income:v.income,ins:true,red:v.red});
      f('p-bar').innerHTML=bars(p); f('c-bar').innerHTML=bars(c);
      put('p-total',manwon(p.total)); put('c-total',manwon(c.total));
      put('p-tax',manwon(p.tax)); put('c-tax',manwon(c.tax)); put('c-corp',manwon(c.corp)); put('c-per',manwon(c.per));
      put('p-ins',manwon(p.ins)); put('c-ins',manwon(c.ins)); put('p-cash',manwon(p.cash)); put('c-cash',manwon(c.cash));
      put('c-left',manwon(Math.abs(c.left))); put('left-t',c.left<0?'추가 필요 자금':'법인에 남는 자금');
      if(f('card-row')){f('card-row').hidden=!p.card;put('p-card','-'+manwon(p.card));}
      if(full) put('red-is',v.red||q.main?'감면 가정: 개인 '+v.red+'%, 법인 '+q.main+'%'+(q.alt===null?'':' (잘 모르는 경우라 받지 못하는 쪽으로 계산)'):'');
    };
    var limit=function(){f('salary-s').max=Math.max(5e6,Math.min(1e9,num(f('income').value)||1e9));f('salary-s').value=num(f('salary').value);};
    ['income','salary'].forEach(function(k){
      f(k).addEventListener('input',function(){f(k).value=comma(num(f(k).value));f(k+'-s').value=num(f(k).value);if(k==='income')limit();});
      f(k).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();f(k).blur();f('see').click();}});
      f(k+'-s').addEventListener('input',function(){f(k).value=comma(+f(k+'-s').value);if(k==='income'){if(num(f('salary').value)>num(f('income').value))f('salary').value=f('income').value;limit();}});
    });
    if(full) f('card').addEventListener('input',function(){f('card').value=comma(num(f('card').value));});
    // 손으로 바꾼 값은 이 탭에 적어 두어 뒤로 가기, 상세 계산기로 이어집니다. 통계에는 처음 한 번 「썼다」는 것만 보내고 금액은 보내지 않습니다 (처음 보이는 예시 계산은 세지 않음)
    var store=function(){keep('next-calc',full?last:Object.assign({},got('next-calc'),{income:last.income,salary:last.salary}));};
    var hit=function(){run();store();if(!sent){sent=true;if(window.gtag)gtag('event','calc_run',{loc:full?'next-conversion':'next-home'});}};
    box.addEventListener('input',hit); box.addEventListener('change',hit);
    f('see').addEventListener('click',function(){(f('out').hidden?f('err'):f('out')).scrollIntoView({block:'start',behavior:'smooth'});});
    var s=got('next-calc');
    if(s&&s.income>0) write(s); else {f('income-s').value=num(f('income').value); limit(); run();}
    // 가상 사례의 조건 넣기. 원래 값은 적어 두었다가 되돌릴 수 있게 합니다
    $('[data-case]').forEach(function(a){a.addEventListener('click',function(){
      var v=a.getAttribute('data-case').split(',');
      if(f('undo').hidden) before=read();
      write({income:+v[0],salary:+v[1],red:+v[2],mode:v[3],rate:0,card:0,over:false}); store(); if(window.gtag)gtag('event','case_apply',{loc:a.getAttribute('data-loc')});
      f('undo').hidden=false; put('undo-t',a.getAttribute('data-n')+'의 조건을 넣었습니다.'); box.scrollIntoView({block:'start',behavior:'smooth'}); f('undo-t').focus({preventScroll:true});
    });});
    if(f('undo')) f('undo-b').addEventListener('click',function(){write(before);store();f('undo').hidden=true;f('income').focus({preventScroll:true});});
  }

  // 법인설립 간편 계산기. 가격 정책과 계산식은 assets/setup-core.js
  if(id('setup-box')&&window.HXSetup){
    var H=window.HXSetup,s1=function(n){return id('s-'+n);},w=function(n){return (n<0?'-':'')+Math.abs(n).toLocaleString('ko-KR')+'원';},set=function(k,v){if(s1(k)) s1(k).textContent=v;},cap=function(){return Number(s1('cap').value.replace(/[^0-9]/g,''))||0;},told2=false;
    var draw=function(){
      var c=cap(),m=s1('area').value==='1'; s1('ex-row').hidden=!m;
      s1('err').textContent=c?'':'자본금을 넣어 주세요.'; s1('out').hidden=!c; set('cap-kr',!c?'':c<1e4?w(c):(c>=1e8?Math.floor(c/1e8).toLocaleString('ko-KR')+'억 ':'')+(Math.floor(c%1e8/1e4)?Math.floor(c%1e8/1e4).toLocaleString('ko-KR')+'만 ':'')+'원'); if(!c) return;
      var r=H.pub(c,m,s1('ex').checked),b=H.bill(r.pub);
      set('reg',w(r.reg)); set('edu',w(r.edu)); set('fees',w(r.fees)); set('fee',w(b.fee)); set('first',w(b.first)); set('off',w(-b.off)); set('net',w(b.net)); s1('note').hidden=c<1e9;
    },touch=function(){draw();keep('next-setup',{cap:cap(),metro:s1('area').value==='1',ex:s1('ex').checked});if(!told2){told2=true;if(window.gtag)gtag('event','calc_run',{loc:'next-start'});}};
    s1('cap').addEventListener('input',function(){var v=cap();s1('cap').value=v?v.toLocaleString('ko-KR'):'';touch();});
    s1('area').addEventListener('change',function(){s1('judge').hidden=true;touch();}); s1('ex').addEventListener('change',touch);
    s1('find').addEventListener('click',function(){
      var p=s1('pop'),on=function(v){p.hidden=!v;s1('find').setAttribute('aria-expanded',v);}; if(!p.hidden) return on(false);
      H.loadPostcode().then(function(){on(true);p.textContent='';new daum.Postcode({width:'100%',height:'100%',oncomplete:function(d){
        var j=H.judgeArea(d),t=s1('judge'); on(false); s1('area').value=j.area==='metro'?'1':'0'; t.hidden=false; t.textContent=(d.sigungu?d.sido+' '+d.sigungu+' '+(d.bname||''):d.address)+': '+j.why+(j.check?' 정확한 위치는 확인이 필요합니다.':'')+(j.hint?' '+j.hint:''); touch();
      }}).embed(p);}).catch(function(){var t=s1('judge');t.hidden=false;t.textContent='주소 검색을 불러오지 못했습니다. 위에서 지역을 직접 골라 주세요.';});
    });
    var o=got('next-setup'); if(o&&o.cap>0){s1('cap').value=o.cap.toLocaleString('ko-KR');s1('area').value=o.metro?'1':'0';s1('ex').checked=!!o.ex;} draw();
  }

  // 전환 전 체크리스트: 고른 항목을 모아 보여 주고 이 탭에 적어 둡니다. 이 페이지의 상담 단추로 가면 신청서에 보이고, 거기서 동의해야 실제로 전달됩니다
  var ck=id('check-form');
  if(ck){var out=id('check-out'),go=id('check-go'),low=document.querySelector('.n-mbar .btn'),lowT=low.textContent,told=false,sum=function(){
    var on=$('input:checked',ck);
    id('check-n').textContent=on.length?'대표님이 법인전환 전에 확인하실 사항은 '+on.length+'가지입니다.':'해당하는 항목을 골라 주세요.';
    out.textContent='';on.forEach(function(c){var li=document.createElement('li'),h=document.createElement('b');h.textContent=c.getAttribute('data-t');li.appendChild(h);li.appendChild(document.createTextNode(c.getAttribute('data-d')));out.appendChild(li);});
    id('check-hint').hidden=!!on.length; go.textContent=on.length?'선택한 내용으로 상담 신청하기':'법인전환 상담 신청하기';
    low.textContent=on.length?'고른 '+on.length+'가지로 상담 신청':lowT;
  },back=function(){var l=got('next-check')||[];$('input',ck).forEach(function(c){c.checked=l.indexOf(c.getAttribute('data-t'))>=0;});sum();};
  ck.addEventListener('change',function(){
    var l=$('input:checked',ck).map(function(c){return c.getAttribute('data-t');});
    if(l.length)keep('next-check',l);else try{sessionStorage.removeItem('next-check');}catch(e){}
    sum(); if(!told){told=true;if(window.gtag)gtag('event','checklist_select',{loc:'next-conversion'});}   // 무엇을 골랐는지는 보내지 않습니다
  });
  back(); addEventListener('pageshow',function(e){if(e.persisted)back();});}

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
