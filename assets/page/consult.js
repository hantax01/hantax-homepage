/* consult/index.html 와 next/consult/ (한택스 NEXT) 가 함께 쓰는 화면 동작입니다. 여기만 고치면 두 곳에 같이 반영됩니다.
   고친 뒤에는 저장소 맨 위에서 `node next/build.js` 를 실행하고, 바뀐 파일을 모두 함께 올립니다 (주소 뒤 ?v= 와 NEXT 화면을 맞춥니다) */
const GAS_URL='https://script.google.com/macros/s/AKfycbzbudLmwG-B1iOHNLoTlxPrmMK5bIKoRZ_gdTRMvVXOCvGpwdKO-FeJpBrbAAUtbCQQhg/exec';

const form=document.getElementById('cform'),err=document.getElementById('f-err'),btn=document.getElementById('f-submit');
// 들어온 서비스에 맞는 항목을 미리 골라 둡니다. 주소의 ?service= 가 먼저이고(예전 ?topic= 도 받음), 없으면 바로 전에 보던 페이지로 판단합니다
const qs=new URLSearchParams(location.search);
let prev='';try{const r=new URL(document.referrer);if(r.host===location.host)prev=r.pathname.replace(/index\.html$/,'');}catch(e){}
const ask=qs.get('service')||qs.get('topic');
const key=(ask==='book'?'bookkeeping':ask)||{'/bookkeeping/':'bookkeeping','/company-setup/':'setup','/hantaxbook-one/':'one','/hantaxbook-view/':'view','/year-end/':'link','/tax-review/':'review','/tax-audit/':'audit,explanation'}[prev]||'';
const pick=[...form.querySelectorAll('input[name=topics]')].filter(c=>key.split(',').includes(c.dataset.key));   // 쉼표로 여러 개도 됩니다
pick.forEach(c=>c.checked=true);
const came=(qs.get('from')||(pick.length?key:'')||prev||'direct').replace(/[^a-z0-9\/.,_-]/gi,'').slice(0,60);

form.addEventListener('submit',async e=>{
  e.preventDefault(); err.style.display='none';
  const name=form.name.value.trim(),phone=form.phone.value.trim(),time=form.time.value.trim();
  const topics=[...form.querySelectorAll('input[name=topics]:checked')].map(c=>c.value);
  if(!name||!phone||!time){alert('성함, 연락처, 통화 가능한 시간을 입력해 주세요.');return;}
  if(topics.length===0){alert('문의하실 항목을 하나 이상 선택해 주세요.');return;}
  if(!document.getElementById('f-agree').checked){alert('개인정보 수집·이용에 동의해 주세요.');return;}
  btn.disabled=true;btn.textContent='전송 중...';
  try{
    const res=await fetch(GAS_URL,{method:'POST',body:JSON.stringify({name,phone,time,topics,detail:(form.detail.value.trim()+'\n\n들어온 곳: '+came).trim(),website:form.website.value})});
    const out=await res.json();
    if(out.ok){try{['next-setup','next-calc','next-check'].forEach(k=>sessionStorage.removeItem(k));}catch(e){}form.style.display='none';document.getElementById('cdone').style.display='block';if(window.gtag)gtag('event','generate_lead',{from:came,service:[...form.querySelectorAll('input[name=topics]:checked')].map(c=>c.dataset.key).join(',')});window.scrollTo({top:0,behavior:'smooth'});}
    else throw new Error('fail');
  }catch(ex){err.style.display='block';btn.disabled=false;btn.textContent='상담 신청하기';}
});
