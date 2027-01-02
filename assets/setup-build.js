// 법인설립 가격 정책 문구를 만들어 공식 페이지에 찍습니다. 금액은 assets/setup-core.js 의 POLICY 에서만 고치고, 문장은 여기에서 고칩니다.
// `node assets/menu-build.js` 나 `node next/build.js` 를 실행하면 함께 돌아갑니다. 페이지의 <!--sp:이름--> 와 <!--/sp--> 사이는 직접 고치지 마세요(다시 만들면 덮어씁니다)
const fs=require('fs'),path=require('path'),crypto=require('crypto'),S=require('./setup-core.js');
const P=S.POLICY,man=S.man,ROOT=path.join(__dirname,'..'),OFF=S.offSum(P.months),FEE=man(P.fee),ONE=man(P.off),ALL=man(OFF),full=OFF===P.fee,VT=S.vat.tag?`(${S.vat.tag})`:'';   // VT: 금액 뒤에 붙는 (부가세 별도) 같은 표시. 정하기 전에는 비어 있습니다
if(!P.needBook||P.keep) throw new Error('세무기장 필수 여부나 의무 유지기간을 바꾸면 문장을 함께 고쳐야 합니다. assets/setup-build.js 와 next/build.js 에서 「기장계약 필수」 「의무기간」 「위약금」 문구를 고친 뒤 이 줄의 조건을 바꿔 주세요.');
if(!['','excluded','included'].includes(P.vat)) throw new Error("vat 는 '', 'excluded', 'included' 가운데 하나여야 합니다.");
const VER=crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname,'setup-core.js'),'utf8').replace(/\r\n/g,'\n')).digest('hex').slice(0,8);   // 정책을 고치면 저절로 바뀌어 옛 금액이 남지 않습니다

const W={
  FEE,ONE,ALL,
  slogan:P.on?[`법인설립 수수료 ${FEE}`,full?'기장료에서 전액 할인':`기장료에서 최대 ${ALL} 할인`]:['법인설립 수수료',FEE],
  how:P.on?`설립 수수료를 먼저 납부하시면 ${P.start} 매월 ${ONE}씩 ${P.months}개월간 총 ${ALL}을 할인해 드립니다.`:'설립 수수료는 설립을 진행하실 때 먼저 납부하십니다.',
  list:[`설립 수수료 ${FEE} 선납${VT}`,P.on&&`매월 ${ONE}씩 최대 ${P.months}개월 할인`,'기장계약 필수, 기장 의무기간 없음','중도해지 위약금 없음',P.on&&'이미 적용된 할인금 반환 없음'].filter(Boolean),
  // 공통 하단 안내
  note:`※ ${P.on?'한택스 세무기장 계약 고객에게 적용되는 혜택입니다. ':'한택스에 세무기장을 함께 맡기시는 분께 해 드립니다. '}등록면허세 등 공과금과 월 기장료, 세무조정료는 별도입니다.${P.on?' 기장계약을 중도 해지하더라도 이미 적용된 할인금액은 반환하지 않으며, 남은 할인 혜택만 종료됩니다.':''}`,
  vat:S.vat.text,   // 부가세 문구도 assets/setup-core.js 의 POLICY.vat 를 따릅니다
  // 카드, 배너처럼 좁은 자리
  card:P.on?[full?`법인설립 수수료 ${FEE} 전액 할인 혜택`:`법인설립 수수료 최대 ${ALL} 할인 혜택`,`설립 수수료 선납 후 월 기장료 ${ONE}씩 ${P.months}개월 할인`,`기장계약 필수 · 의무기간 없음 · 공과금 별도${S.vat.tag?` · ${S.vat.tag}`:''}`]:[`법인설립 수수료 ${FEE}`,'설립 진행 시 선납',`기장계약 필수 · 의무기간 없음 · 공과금 별도${S.vat.tag?` · ${S.vat.tag}`:''}`],
};
// 자주 묻는 질문. 화면과 검색용 자료가 모두 여기 글을 씁니다
const QA={
  fee:['법인설립 수수료는 얼마인가요?',`일반적인 신규 법인설립 수수료는 ${FEE}${VT}입니다.${P.on?` 한택스에 세무기장을 함께 맡기시면 매월 ${ONE}씩 최대 ${P.months}개월간 기장료에서 총 ${ALL}${VT}을 할인해 드립니다.`:''} 등록면허세 등 공과금과 월 기장료는 별도입니다.`],
  first:['법인설립 수수료를 처음부터 내지 않아도 되나요?',`설립 수수료는 법인설립 진행 시 먼저 납부하셔야 합니다.${P.on?` 이후 세무기장을 시작하면 매월 기장료에서 ${ONE}씩 할인해 드립니다.`:''}`],
  keep:['기장 의무계약 기간이 있나요?','기장계약은 필요하지만 의무 유지기간은 없습니다. 한택스의 세무관리 서비스를 경험하신 뒤 계속 이용하실지 결정하실 수 있습니다.'],
  quit:P.on?[`${P.months}개월 전에 기장을 해지하면 위약금이 있나요?`,'별도의 중도해지 위약금은 없습니다. 이미 적용받은 할인금액도 반환하지 않으셔도 됩니다. 다만 계약 종료 이후 남은 할인 혜택은 적용되지 않습니다.']:['기장을 중간에 해지하면 위약금이 있나요?','별도의 중도해지 위약금은 없습니다.'],
  only:['법인설립만 맡길 수도 있나요?','한택스의 법인설립 서비스는 설립 이후 세무기장을 함께 맡기시는 고객을 대상으로 운영하고 있습니다. 현재 법인설립만 별도로 대행하는 서비스는 제공하지 않습니다.'],
  book:['월 기장료는 얼마인가요?','업종과 매출 규모, 직원 수, 필요한 업무 범위 등에 따라 달라집니다. 법인설립을 진행하기 전에 설립 비용과 함께 월 기장료 및 별도 비용을 안내해 드립니다.'],
  zero:['아직 매출이 없어도 기장을 시작해야 하나요?','사업 개시 예정일과 설립 이후 발생하는 거래, 급여 지급 여부 등을 확인하여 기장 시작 시점과 필요한 관리 범위를 상담해 드립니다.'],
  conv:P.on&&['법인전환도 동일한 할인 혜택을 받을 수 있나요?','해당 혜택은 일반적인 신규 법인설립을 대상으로 합니다. 개인사업자의 법인전환은 기존 사업의 자산과 부채, 직원, 계약 관계 등의 검토가 필요하므로 별도로 상담해 드립니다.'],
};
const qa=(...k)=>k.map(x=>QA[x]).filter(Boolean);

// 공식 페이지에 넣는 조각
const PART={
  'setup-box':`<div class="sbox"><p class="st">${W.slogan[0]}${P.on?',<br>':' '}<em>${W.slogan[1]}${P.on?'해 드립니다.':''}</em></p><p>${W.how}</p><ul>${W.list.map(x=>`<li>${x}</li>`).join('')}</ul><p class="sn">${W.note} ${W.vat} 일반적인 신규 법인설립 기준이며, 법인전환과 별도 인허가 등 추가 업무는 따로 견적을 드립니다.</p><p class="sl"><a href="../tools/company-setup.html" data-loc="setup-price">설립 비용 계산하기</a></p></div>`,
  'setup-faq':qa('fee','first','keep','quit','only','conv').map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      '),
  'calc-faq':`<details>
          <summary>법인설립 비용은 무엇으로 이루어지나요?</summary>
          <div class="a">국가에 내는 세금과 공과금, 그리고 법인설립 수수료로 나뉩니다. 세금은 등록면허세와 지방교육세이고, 공과금은 등기신청 공과금과 등기부등본·인감증명·전자증명서 발급비입니다. 한택스의 법인설립 수수료는 ${FEE}${VT}입니다.</div>
        </details>${qa('fee','keep','quit','only').map(([q,a])=>`
        <details>
          <summary>${q}</summary>
          <div class="a">${a}</div>
        </details>`).join('')}`,
  'calc-disc':`· 법인설립 수수료 ${FEE}은 한택스에 세무기장을 함께 맡기시는 일반적인 신규 법인설립 기준입니다. ${W.vat} 별도 인허가나 특수한 지분구조처럼 추가 업무가 있으면 따로 견적을 드립니다.<br>
        ${W.note}`,
  'apply-terms':`<div class="terms">
        <h2>법인설립 신청 전 확인해 주세요.</h2>
        <p>한택스의 법인설립 서비스는 설립 이후 세무기장을 함께 맡기시는 고객을 대상으로 제공합니다.</p>
        <ul><li>법인설립 수수료 ${FEE} 선납</li>${P.on?`<li>${P.start} 매월 ${ONE}씩 최대 ${P.months}개월 할인</li>`:''}<li>기장 의무 유지기간 없음</li><li>중도해지 위약금 없음</li><li>등록면허세 등 공과금과 월 기장료 별도</li></ul>
        <p class="tn">구체적인 설립 비용과 월 기장료는 상담과 견적 확인 후 결정됩니다. ${W.vat} 신청서를 보내셔도 계약이 맺어지는 것은 아닙니다.</p>
        <label class="agree"><input type="checkbox" id="f-terms"><span>(필수) 법인설립 서비스의 이용 조건${P.on?'과 기장료 할인 기준':''}을 확인했습니다.</span></label>
      </div>`,
};
const text=h=>h.replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'').replace(/&middot;/g,'·').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
// 검색용 자료(FAQPage)는 화면에 보이는 질문과 답에서 그대로 만듭니다
function faqLd(h){
  const list=[...h.matchAll(/<details>\s*<summary>((?:(?!<\/summary>)[\s\S])*)<\/summary>\s*<(p|div class="a")>((?:(?!<\/details>)[\s\S])*?)<\/(?:p|div)>\s*<\/details>/g)].map(m=>({'@type':'Question',name:text(m[1]),acceptedAnswer:{'@type':'Answer',text:text(m[3])}}));
  return h.replace(/<script type="application\/ld\+json">(?:(?!<\/script>)[\s\S])*?"FAQPage"[\s\S]*?<\/script>/,()=>`<script type="application/ld+json">\n${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:list},null,1)}\n</script>`);
}
function stamp(){
  for(const f of ['company-setup/index.html','company-setup/apply.html','tools/company-setup.html']){
    const file=path.join(ROOT,f),raw=fs.readFileSync(file,'utf8'),old=raw.replace(/\r\n/g,'\n');
    let h=old.replace(/<!--sp:([\w-]+)-->[\s\S]*?<!--\/sp-->/g,(m,k)=>{if(!PART[k])throw new Error(f+' 의 sp:'+k+' 에 넣을 내용이 없습니다');return `<!--sp:${k}-->${PART[k]}<!--/sp-->`;}).replace(/setup-core\.js\?v=\w+/g,'setup-core.js?v='+VER);
    if(h.includes('"FAQPage"')) h=faqLd(h);
    if(h!==old){fs.writeFileSync(file,h);console.log('법인설립 가격 정책 반영:',f);}
  }
}
module.exports={S,W,QA,qa,VER,stamp};
