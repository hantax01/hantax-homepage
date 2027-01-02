/* 한택스 NEXT 공용: 메뉴, 간편 계산기, 체크리스트 요약, 예시 전환, 휴대폰 아래 버튼, 계산기에 넣은 값 기억, 돌아갈 곳.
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
    addEventListener('pageshow',function(e){var v=e.persisted&&got('next-calc');if(v&&v.income>0)write(v);});   // 상세 계산기에서 바꾸고 뒤로 오신 경우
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
      var sep=H.apart(c),r=H.pub(c,m,s1('ex').checked),b=H.bill(r.pub,sep),go=s1('go');   // sep: 별도 견적 대상이면 수수료와 합계를 보여 주지 않습니다
      set('reg',w(r.reg)); set('edu',w(r.edu)); set('fees',w(r.fees)); set('pub',w(b.pub));
      set('fee',sep?'별도 견적':w(b.fee)); set('off',sep?'상담 후 안내':w(-b.off)); if(!sep){set('first',w(b.first)); set('net',w(b.net));}
      $('[data-ap]',s1('out')).forEach(function(x){x.hidden=!sep;}); $('[data-nm]',s1('out')).forEach(function(x){x.hidden=sep;}); s1('note').hidden=!sep;
      go.textContent=sep?'별도 견적 상담 신청하기':'법인설립 상담 신청하기';
    },touch=function(){draw();keep('next-setup',{cap:cap(),metro:s1('area').value==='1',ex:s1('ex').checked});if(!told2){told2=true;if(window.gtag)gtag('event','calc_run',{loc:'next-start'});}};
    s1('cap').addEventListener('input',function(){var v=cap();s1('cap').value=v?v.toLocaleString('ko-KR'):'';touch();});
    s1('area').addEventListener('change',function(){s1('judge').hidden=true;s1('ex').checked=false;touch();}); s1('ex').addEventListener('change',touch);
    s1('find').addEventListener('click',function(){
      var p=s1('pop'),on=function(v){p.hidden=!v;s1('find').setAttribute('aria-expanded',v);}; if(!p.hidden) return on(false);
      H.loadPostcode().then(function(){on(true);p.textContent='';new daum.Postcode({width:'100%',height:'100%',oncomplete:function(d){
        var j=H.judgeArea(d),t=s1('judge'); on(false); s1('area').value=j.area==='metro'?'1':'0'; s1('ex').checked=false; t.hidden=false; t.textContent=(d.sigungu?d.sido+' '+d.sigungu+' '+(d.bname||''):d.address)+': '+j.why+(j.check?' 정확한 위치는 확인이 필요합니다.':'')+(j.hint?' '+j.hint:''); touch();
      }}).embed(p);}).catch(function(){var t=s1('judge');t.hidden=false;t.textContent='주소 검색을 불러오지 못했습니다. 위에서 지역을 직접 골라 주세요.';});
    });
    var back1=function(){var o=got('next-setup'); if(o&&o.cap>0){s1('cap').value=o.cap.toLocaleString('ko-KR');if(!o.na){s1('area').value=o.metro?'1':'0';s1('ex').checked=!!(o.metro&&o.ex);}} draw();};
    back1(); addEventListener('pageshow',function(e){if(e.persisted)back1();});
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

  // 계산기(공식 계산기와 같은 화면 동작, assets/page/): 넣은 값을 이 탭에 적어 두어 새로고침하거나 다른 페이지에 다녀와도 이어집니다
  var tool=document.body.getAttribute('data-tool');
  if(tool){
    var wn=function(x){return x?(+x).toLocaleString('ko-KR'):'';},V=function(i,x){if(x===undefined)return id(i).value;id(i).value=x;},key='next-tool-'+tool,n0=function(x){return Number(String(x).replace(/[^0-9]/g,''))||0;};
    var KEEP={
      setup:{load:function(){var v=got('next-setup');if(!v||!(v.cap>0||v.addr))return;V('i-cap',wn(v.cap));if(v.na)return;if(v.addr){V('i-addr',v.addr);id('addr-judge').textContent=v.why||'';id('addr-judge').hidden=!v.why;}else id('area-row').hidden=false;V('i-area',v.metro?'metro':'other');syncArea();id('i-exempt').checked=!!(v.metro&&v.ex);id('i-notary-need').checked=!!v.open;if(v.cap)render();},
        save:function(){var c=n0(V('i-cap')),a=areaKnown();if(c||a)keep('next-setup',{cap:c,na:!a,metro:V('i-area')==='metro',ex:id('i-exempt').checked,open:id('i-notary-need').checked,addr:id('addr-judge').hidden?'':V('i-addr'),why:id('addr-judge').textContent});}},
      conversion:{load:function(){var v=got('next-calc');if(!v||!(v.income>0))return;V('i-income',wn(v.income));V('i-salary',wn(v.salary));V('i-reduce',String(+v.red||0));V('i-redc',v.mode||'unknown');V('i-redo',String(+v.rate||0));showRed();
          if(v.card>0){id('i-hascard').checked=true;id('w-card').hidden=id('w-over').hidden=false;V('i-card',wn(v.card));V('i-over',v.over?'1':'0');}
          if(v.salary>0&&v.salary<=v.income){var y=scrollY;id('calc').click();scrollTo({top:y,behavior:'instant'});}},
        save:function(){var c=n0(V('i-income')),h=id('i-hascard').checked;if(c)keep('next-calc',{income:c,salary:n0(V('i-salary')),red:+V('i-reduce'),mode:V('i-redc'),rate:+V('i-redo'),card:h?n0(V('i-card')):0,over:h&&V('i-over')==='1'});}},
      goodwill:{load:function(){var v=got(key);if(!v)return;$('.sim-in [id^=i-]').forEach(function(e){if(v[e.id]!==undefined){e.value=v[e.id];if(e.tagName==='SELECT')e.dispatchEvent(new Event('change'));}});if(v.on){var y=scrollY;id('calc').click();scrollTo({top:y,behavior:'instant'});}},
        save:function(){if(!n0(V('i-ni1')))return;var v={on:id('res').style.display==='block'};$('.sim-in [id^=i-]').forEach(function(e){v[e.id]=e.value;});keep(key,v);}}
    };
    // 질문에 답하는 자가진단 두 개는 답과 순서를 그대로 둡니다 (answers, idx, show 는 assets/page/ 의 것)
    KEEP.startup=KEEP['business-transfer']={load:function(){var v=got(key);if(v&&v.i>0){answers=v.a;idx=v.i;show();}},save:function(){if(idx)keep(key,{a:answers,i:idx});else try{sessionStorage.removeItem(key);}catch(e){}}};
    try{KEEP[tool].load();}catch(e){if(window.console)console.error(e);}
    addEventListener('pagehide',KEEP[tool].save); $('main .sim').forEach(function(m){['input','change','click'].forEach(function(t){m.addEventListener(t,function(){setTimeout(KEEP[tool].save,0);});});});
    // 자본금 10억 원 이상 같은 별도 견적 대상은 상담 단추 글도 바꿉니다
    if(tool==='setup'){var sep1=function(){id('n-ask').textContent=HXSetup.apart(n0(V('i-cap')),id('i-notary-need').checked)?'별도 견적 상담 신청하기':'법인설립 상담 신청하기';};document.querySelector('.sim-in').addEventListener('input',sep1);document.querySelector('.sim-in').addEventListener('change',sep1);sep1();}
  }

  // 상담 신청서와 설립 신청서: 보시던 곳으로 돌아가기. 주소의 from 은 아래 정해 둔 곳을 고르는 데만 씁니다
  var nb=id('n-back'),FROM={home:['','한택스 NEXT 첫 화면'],start:['start/','법인설립 안내'],conversion:['conversion/','법인전환 안내'],guide:['guide/','법인 가이드'],'guide/name-and-address':['guide/name-and-address/','보시던 글'],'guide/reading-the-comparison':['guide/reading-the-comparison/','보시던 글'],'guide/first-month':['guide/first-month/','보시던 글'],progress:['progress/','진행현황 예시'],'progress/conversion':['progress/conversion/','진행현황 예시'],tools:['tools/','계산기 모음'],
    'tools/setup':['tools/setup/','법인설립 비용 계산기'],'tools/startup':['tools/startup/','창업감면 자가진단'],'tools/conversion':['tools/conversion/','법인전환 계산기'],'tools/business-transfer':['tools/business-transfer/','포괄양수도 자가진단'],'tools/goodwill':['tools/goodwill/','영업권 계산기'],consult:['consult/','상담 신청서'],apply:['apply/','설립 신청서']};
  if(nb&&id('n-done')){
    // 메뉴에서 지금 보는 신청서를 다시 눌러도 어디서 오셨는지를 잃지 않게 합니다
    $('a[href]').forEach(function(a){if(a.host===location.host&&a.pathname===location.pathname&&!a.hash)a.href=location.pathname+location.search;});
    var w0=FROM[(/[?&]from=next\/([a-z\/-]+)/.exec(location.search)||[])[1]];
    if(w0){var home=document.querySelector('.logo').href; nb.href=home+w0[0];
      // 상담 신청서와 설립 신청서를 오간 경우에는, 돌아간 신청서에서도 처음 보시던 곳으로 갈 수 있게 그때 주소를 그대로 씁니다
      if(/^(consult|apply)/.test(w0[0])&&document.referrer.split('?')[0]===nb.href) nb.href=document.referrer;
      var bc=(w0[1].charCodeAt(w0[1].length-1)-44032)%28; nb.querySelector('span').textContent=w0[1]+(bc&&bc!==8?'으로':'로')+' 돌아가기';
      var d=document.createElement('a'); d.className='btn btn-ghost'; d.href=nb.href; d.textContent='보시던 페이지로 돌아가기'; id('n-done').parentNode.insertBefore(d,id('n-done').nextSibling);}
  }
  // 상담 신청서: 전환 전 체크리스트에서 고른 항목. 동의에 표시하신 경우에만 상세 내용 칸에 적혀 함께 접수됩니다
  var area=id('cform')&&id('f-detail'),list=area&&got('next-check'),conv=area&&document.querySelector('input[data-key=conversion]');
  if(list&&list.length&&conv.checked){
    list=list.slice(0,11).map(function(x){return String(x).slice(0,30);});
    var text='[전환 전에 확인할 항목] '+list.join(', '),box2=document.createElement('div'),t2=document.createElement('p'),lb=document.createElement('label'),ck2=document.createElement('input'),sp=document.createElement('span');
    box2.id='next-check'; box2.className='n-ckbox'; t2.textContent='법인전환 페이지에서 고르신 항목: '+list.join(', ');
    ck2.type='checkbox'; sp.textContent='이 내용을 상담 신청에 함께 보내는 데 동의합니다 (선택)'; lb.appendChild(ck2); lb.appendChild(sp); box2.appendChild(t2); box2.appendChild(lb);
    ck2.addEventListener('change',function(){var rest=area.value.split(text).join('').trim();area.value=ck2.checked?text+(rest?'\n'+rest:''):rest;});
    area.closest('.fld').parentNode.insertBefore(box2,area.closest('.fld'));
  }

  // 어디까지 정하셨나요?
  var rf=id('ready'),ro=id('ready-out');
  if(rf){var say=function(){
    var all=$('input',rf),left=all.filter(function(c){return !c.checked;}).map(function(c){return c.value;});
    ro.textContent=!left.length?'기본 사항을 모두 정하셨습니다. 아래 설립 신청서를 바로 작성하셔도 됩니다.'
      :left.length===all.length?'아직 정하지 않으셨어도 괜찮습니다. 상담에서 하나씩 함께 정합니다.'
      :'아직 정하지 않은 항목: '+left.join(', ')+'. 이대로 상담을 신청하셔도 됩니다.';
  };rf.addEventListener('change',say);say();}

  // 휴대폰 아래 버튼: 본문의 주요 버튼이 화면에 있거나 입력하는 동안에는 숨깁니다. 첫 화면에 본문 버튼이 없으면 처음부터 보입니다
  var bar=document.querySelector('.n-mbar'),mains=$('main .btn-primary,main .n-pick a,.foot'),seen=[];
  if(bar&&mains.length&&window.IntersectionObserver){
    var typing=false,showBar=function(){var on=!seen.length&&!typing;bar.classList.toggle('on',on);if(on)bar.removeAttribute('inert');else bar.setAttribute('inert','');};
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var i=seen.indexOf(e.target);if(e.isIntersecting&&i<0)seen.push(e.target);if(!e.isIntersecting&&i>=0)seen.splice(i,1);});showBar();},{rootMargin:'-70px 0px 0px'});
    mains.forEach(function(m){io.observe(m);});
    addEventListener('focusin',function(e){typing=/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&!/checkbox|range/.test(e.target.type);showBar();});
    addEventListener('focusout',function(){typing=false;setTimeout(showBar,150);});
  }
})();
