/* company-setup/apply.html 와 next/apply/ (한택스 NEXT) 가 함께 쓰는 화면 동작입니다. 여기만 고치면 두 곳에 같이 반영됩니다.
   고친 뒤에는 저장소 맨 위에서 `node next/build.js` 를 실행하고, 바뀐 파일을 모두 함께 올립니다 (주소 뒤 ?v= 와 NEXT 화면을 맞춥니다) */
const GAS_URL='https://script.google.com/macros/s/AKfycbzbudLmwG-B1iOHNLoTlxPrmMK5bIKoRZ_gdTRMvVXOCvGpwdKO-FeJpBrbAAUtbCQQhg/exec';

const $=id=>document.getElementById(id), box=$('people');
const OFFICES=['대표이사','이사','감사','임원 아님'];
const RELS=['본인','배우자','자녀','부모','형제자매','친족','직원','지인'];
let seq=0;
const digits=s=>s.replace(/\D/g,'');

/* 주주·임원 한 사람 */
function addPerson(first){
  const d=document.createElement('div'); d.className='person'; const k='o'+(++seq);
  d.innerHTML='<div class="ph"><b></b><button type="button" class="del">삭제</button></div>'
    +'<div class="row"><input type="text" class="p-name" maxlength="50" placeholder="성함"><div class="relbox"><select class="p-rel" aria-label="대표자와 관계"><option value="">대표자와 관계 선택</option>'+RELS.map(r=>'<option>'+r+'</option>').join('')+'<option value="기타">기타 (직접 입력)</option></select>'
    +'<input type="text" class="p-rel2" maxlength="30" placeholder="관계를 적어 주세요" hidden></div></div>'
    +'<div class="rrn"><input type="text" class="p-rrn1" maxlength="6" inputmode="numeric" autocomplete="off" placeholder="주민번호 앞 6자리" aria-label="주민등록번호 앞자리"><i>-</i>'
    +'<input type="password" class="p-rrn2" maxlength="7" inputmode="numeric" autocomplete="new-password" placeholder="뒤 7자리" aria-label="주민등록번호 뒷자리"></div>'
    +'<div class="row" style="grid-template-columns:1fr"><input type="text" class="p-addr" maxlength="200" placeholder="주민등록상 주소 (동·호수까지)"></div>'
    +'<span class="cap">임원 (하나만 선택)</span><div class="office">'+OFFICES.map(r=>'<label><input type="radio" name="'+k+'" value="'+r+'">'+r+'</label>').join('')+'</div>'
    +'<span class="cap">주주</span><div class="holder"><label><input type="checkbox" class="p-holder">지분을 가진 주주입니다</label>'
    +'<div class="share unit"><input type="text" class="p-share" inputmode="decimal" maxlength="6" placeholder="지분율"><span>%</span></div></div>';
  const office=v=>d.querySelector('.office input[value="'+v+'"]').checked=true;
  if(first){ d.querySelector('.p-rel').value='본인'; office('대표이사'); d.querySelector('.p-holder').checked=true; d.querySelector('.p-share').value='100'; }
  d.querySelector('.del').onclick=()=>{ if(box.children.length>1){ d.remove(); refresh(); } };
  d.querySelector('.p-rel').addEventListener('change',e=>{ const t=d.querySelector('.p-rel2'); t.hidden=e.target.value!=='기타'; if(!t.hidden) t.focus(); });
  ['.p-rrn1','.p-rrn2'].forEach(c=>d.querySelector(c).addEventListener('input',e=>{ e.target.value=digits(e.target.value); }));
  d.querySelector('.p-rrn1').addEventListener('input',e=>{ if(e.target.value.length===6) d.querySelector('.p-rrn2').focus(); });
  d.addEventListener('change',refresh); d.addEventListener('input',e=>{ if(e.target.classList.contains('p-share')) refresh(); });
  box.appendChild(d); refresh();
}
function people(){
  return [...box.children].map(d=>{ const o=(d.querySelector('.office input:checked')||{}).value||'', h=d.querySelector('.p-holder').checked;
    return {el:d,name:d.querySelector('.p-name').value.trim(),rrn1:d.querySelector('.p-rrn1').value,rrn2:d.querySelector('.p-rrn2').value,
      addr:d.querySelector('.p-addr').value.trim(),rel:d.querySelector('.p-rel').value==='기타'?d.querySelector('.p-rel2').value.trim():d.querySelector('.p-rel').value,office:o,
      roles:[...(h?['주주']:[]),...(o&&o!=='임원 아님'?[o]:[])],share:d.querySelector('.p-share').value.trim()}; });
}
/* 역할에 따라 지분 칸·안내 갱신 */
function refresh(){
  const ps=people();
  ps.forEach((p,i)=>{ p.el.querySelector('.ph b').textContent=(i+1)+'번째 분'; p.el.classList.toggle('is-holder',p.roles.includes('주주')); p.el.querySelector('.del').hidden=ps.length<2; });
  const holders=ps.filter(p=>p.roles.includes('주주')), sum=holders.reduce((s,p)=>s+(parseFloat(p.share)||0),0);
  const ceos=ps.filter(p=>p.roles.includes('대표이사')), dirs=ps.filter(p=>p.roles.includes('대표이사')||p.roles.includes('이사'));
  const officers=ps.filter(p=>p.roles.some(r=>r!=='주주'));
  $('sum').innerHTML='주주 '+holders.length+'명 · 지분 합계 <b class="'+(holders.length&&Math.abs(sum-100)>0.01?'bad':'')+'">'+(Math.round(sum*100)/100)+'%</b> · 대표이사 '+ceos.length+'명 · 이사 '+(dirs.length-ceos.length)+'명';
  $('ceo-fld').hidden=ceos.length<2;
  const tips=[];
  if(officers.length&&officers.every(p=>p.roles.includes('주주'))) tips.push('임원이 모두 주주이면 설립 경과를 공증인이 조사하는 절차가 추가되어 비용이 100만 원 이상 늘어납니다. 지분이 없는 이사를 1명 두시면 피할 수 있습니다.');
  if(dirs.length>=3) tips.push('이사가 3명 이상이면 이후 주소 변경 같은 등기 때마다 인감 서류가 필요합니다. 꼭 필요한 경우가 아니면 2명 이하를 권합니다.');
  if(ps.some(p=>p.roles.includes('감사'))) tips.push('자본금 10억 원 미만이면 감사를 두지 않아도 됩니다. 감사는 임기가 달라 연장 등기 때마다 수수료가 듭니다.');
  $('tips').hidden=!tips.length; $('tips').innerHTML=tips.map(t=>'※ '+t).join('<br>');
}
$('addp').onclick=()=>addPerson(false);
addPerson(true);
$('f-capital').addEventListener('input',e=>{ const v=digits(e.target.value); e.target.value=v?Number(v).toLocaleString('ko-KR'):''; });

// 개인사업자를 운영 중이면 법인전환 안내
$('sform').addEventListener('change',e=>{ if(e.target.name==='q-solo') $('solo-tip').hidden=e.target.value!=='운영 중'; });
const form=$('sform'), err=$('f-err'), btn=$('f-submit');
const radio=n=>(form.querySelector('input[name='+n+']:checked')||{}).value||'';
// 선택 질문과 신청하실 때의 가격 조건은 접수 시트의 「요청사항」 칸에 「이름: 답」 줄로 남깁니다
let prev='';try{const r=new URL(document.referrer);if(r.host===location.host)prev=r.pathname.replace(/index\.html$/,'');}catch(e){}
const came=(new URLSearchParams(location.search).get('from')||prev||'direct').replace(/[^a-z0-9\/.,_-]/gi,'').slice(0,60);   // 상담 신청서와 같은 방식
const extra=()=>'\n[상담 참고] 매출 예상 시기: '+(radio('q-sales')||'답 없음')+' / 개인사업자: '+(radio('q-solo')||'답 없음')+' / 예상 직원 수: '+(radio('q-staff')||'답 없음')+'\n[확인하신 이용 조건] '+HXSetup.terms()+'\n들어온 곳: '+came;
function fail(msg,el){ alert(msg); if(el){ el.focus(); el.scrollIntoView({block:'center',behavior:'smooth'}); } }
form.addEventListener('submit',async e=>{
  e.preventDefault(); err.style.display='none';
  if(!$('f-terms').checked) return fail('법인설립 서비스의 이용 조건을 확인하신 뒤 맨 위 확인란에 표시해 주세요.',$('f-terms'));
  const need=[['f-name','성함'],['f-phone','연락처'],['f-names1','1순위 상호'],['f-addr','본점 주소'],['f-capital','자본금'],['f-purpose','목적사업']];
  for(const [id,label] of need) if(!$(id).value.trim()) return fail(label+'을(를) 입력해 주세요.',$(id));
  const ps=people();
  for(const [i,p] of ps.entries()){
    const n=(i+1)+'번째 분의 ';
    if(!p.name) return fail(n+'성함을 입력해 주세요.',p.el.querySelector('.p-name'));
    if(p.rrn1.length!==6) return fail(n+'주민등록번호 앞 6자리를 입력해 주세요.',p.el.querySelector('.p-rrn1'));
    if(p.rrn2.length!==7) return fail(n+'주민등록번호 뒤 7자리를 입력해 주세요.',p.el.querySelector('.p-rrn2'));
    if(!p.addr) return fail(n+'주민등록상 주소를 입력해 주세요.',p.el.querySelector('.p-addr'));
    if(!p.rel) return fail(n+'대표자와의 관계를 골라 주세요.',p.el.querySelector(p.el.querySelector('.p-rel').value==='기타'?'.p-rel2':'.p-rel'));
    if(!p.office) return fail(n+'임원 역할을 골라 주세요. 임원이 아니면 "임원 아님"을 골라 주세요.',p.el.querySelector('.office input'));
    if(!p.roles.length) return fail(n+'임원도 주주도 아닙니다. 임원 역할을 고르거나 주주에 체크해 주세요.',p.el.querySelector('.p-holder'));
    if(p.roles.includes('주주')&&!(parseFloat(p.share)>0)) return fail(n+'지분율을 입력해 주세요.',p.el.querySelector('.p-share'));
  }
  const holders=ps.filter(p=>p.roles.includes('주주')), ceos=ps.filter(p=>p.roles.includes('대표이사'));
  if(!holders.length) return fail('주주를 한 분 이상 넣어 주세요.');
  if(Math.abs(holders.reduce((s,p)=>s+parseFloat(p.share),0)-100)>0.01) return fail('주주 지분율의 합이 100%가 되도록 맞춰 주세요.',$('sum'));
  if(!ceos.length) return fail('대표이사를 한 분 이상 정해 주세요.');
  if(ceos.length>1&&!radio('ceoMode')) return fail('대표이사가 2명 이상이면 운영 방식을 골라 주세요.',$('ceo-fld'));
  if(!radio('certE')||!radio('certS')) return fail('인증서 보유 여부를 골라 주세요.',form.querySelector('input[name=certE]'));
  if([...form.querySelectorAll('.ag')].some(c=>!c.checked)) return fail('필수 동의 항목에 모두 동의해 주세요.',form.querySelector('.ag:not(:checked)'));
  btn.disabled=true; btn.textContent='전송 중...';
  const body={type:'setup',name:$('f-name').value.trim(),phone:$('f-phone').value.trim(),names:[1,2,3].map(i=>$('f-names'+i).value.trim()).map((v,i)=>v?(i+1)+'순위 '+v:'').filter(Boolean).join(' / '),addr:$('f-addr').value.trim(),
    capital:$('f-capital').value.trim()+'원',purpose:$('f-purpose').value.trim()+($('f-ref').value.trim()?'\n참고 홈페이지: '+$('f-ref').value.trim():''),
    people:ps.map(p=>({name:p.name,rrn:p.rrn1+'-'+p.rrn2,addr:p.addr,rel:p.rel,share:p.roles.includes('주주')?p.share:'',roles:p.roles.join('·')})),
    ceoMode:ceos.length>1?radio('ceoMode'):'단독대표',cert:'임원 '+radio('certE')+' / 주주 '+radio('certS'),seal:radio('seal'),
    due:$('f-due').value,startup:radio('startup'),detail:$('f-detail').value.trim()+extra(),website:$('f-website').value};
  try{
    const res=await fetch(GAS_URL,{method:'POST',body:JSON.stringify(body)});
    const out=await res.json();
    if(!out.ok) throw new Error('fail');
    try{ ['next-setup','next-calc','next-check'].forEach(k=>sessionStorage.removeItem(k)); }catch(e){}   // NEXT 계산기에서 넣은 값
    form.reset(); box.innerHTML=''; form.style.display='none'; $('sdone').style.display='block';
    if(window.gtag) gtag('event','generate_lead',{form:'company_setup'});
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(ex){ err.style.display='block'; btn.disabled=false; btn.textContent='법인설립 신청하기'; }
});
