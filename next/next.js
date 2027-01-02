/* 한택스 NEXT 공용: 메뉴, 예시 전환, 설립 준비 요약. 고른 내용은 이 화면 안에서만 쓰고 저장하거나 보내지 않습니다 */
(function(){
  var $=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var b=document.querySelector('.mbtn');
  var set=function(on){document.body.classList.toggle('open',on);b.setAttribute('aria-expanded',on);b.textContent=on?'닫기':'메뉴';};
  b.addEventListener('click',function(){set(!document.body.classList.contains('open'));});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('open')){set(false);b.focus();}});
  // 설립 예시 / 전환 예시
  $('.tabs button').forEach(function(t){t.addEventListener('click',function(){
    $('button',t.parentNode).forEach(function(x){var on=x===t;x.setAttribute('aria-pressed',on);document.getElementById(x.getAttribute('data-for')).hidden=!on;});
  });});
  // 어디까지 정하셨나요?
  var f=document.getElementById('ready'),out=document.getElementById('ready-out');
  if(f){var say=function(){
    var all=$('input',f),left=all.filter(function(c){return !c.checked;}).map(function(c){return c.value;});
    out.textContent=!left.length?'기본 사항을 모두 정하셨습니다. 아래 설립 신청서를 바로 작성하셔도 됩니다.'
      :left.length===all.length?'아직 정하지 않으셨어도 괜찮습니다. 상담에서 하나씩 함께 정합니다.'
      :'아직 정하지 않은 항목: '+left.join(', ')+'. 이대로 상담을 신청하셔도 됩니다.';
  };f.addEventListener('change',say);say();}
})();
