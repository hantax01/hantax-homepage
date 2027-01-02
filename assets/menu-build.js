// 모든 페이지의 머리말(메뉴)과 바닥글을 한 번에 바꿉니다. 아래 내용을 고치고 저장소 맨 위에서 `node assets/menu-build.js`
// 한택스 NEXT(next/)는 메뉴가 달라 여기서 고치지 않고, 맨 끝에서 next/build.js 를 함께 실행합니다(바닥글과 공통 디자인 숫자가 따라 바뀝니다).
// 여러 번 실행해도 결과가 같습니다. 머리말이 없는 페이지(옛 주소 이동용)는 건너뜁니다.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const V={css:37,ga:5,site:6};   // 파일을 고치면 해당 숫자를 1 올립니다

// ★ 전문 세무서비스(세무진단·경정청구, 세무조사·소명 대응, 양도·상속·증여) 공개 스위치
//   false: 새 페이지 3개는 주소를 아는 사람만 볼 수 있고(검색 제외), 공개 중인 페이지의 메뉴·메인·계산기에는 나오지 않습니다.
//          새 페이지 3개와 home-preview/ 에는 공개했을 때의 메뉴와 메인이 미리 보입니다.
//   true : 메뉴, 바닥글, 메인, 세무기장, 계산기에 연결되고 검색 제외가 풀리며 사이트맵과 llms.txt 에 들어갑니다. home-preview/ 는 지워집니다.
const PRO=true;
const PROPAGES=['tax-review/','tax-audit/','property-tax/'];

// 서비스 목록. on:false 면 메뉴와 바닥글에 나오지 않습니다. 주소를 바꿀 때도 여기만 고칩니다
const S={
  book:    {on:true, href:'bookkeeping/',   name:'세무기장'},
  setup:   {on:true, href:'company-setup/', name:'법인설립·법인전환', desc:'설립 준비부터 개인사업자의 법인전환까지'},
  hb:      {on:true, href:'hantaxbook/',    name:'한택스북 소개', desc:'낼 세금과 회사 숫자를 보는 화면'},
  one:     {on:true, href:'hantaxbook-one/',name:'한택스북 <i class="one">ONE</i>', desc:'1년 치 장부와 법인세 신고를 한 번에', badge:'2월 1일 접수 시작', one:true, alt:'법인세 신고대행 <i class="one">ONE</i>', altDesc:'매월 기장 없이 1년 치 장부와 신고를 한 번에'},
  view:    {on:true, href:'hantaxbook-view/',name:'한택스북 <i class="view">VIEW</i>', desc:'세무사는 그대로, 우리 회사는 더 잘 보이게', badge:'출시 예정'},
  link:    {on:true, href:'year-end/',      name:'한택스북 <i class="link">LINK</i>', desc:'자료 수집과 직원 응대까지 대신', alt:'연말정산 대행 <i class="link">LINK</i>', altDesc:'직원별 자료 수집부터 연말정산까지'},   // hantaxbook-link/ 페이지를 만들면 href 만 바꿉니다
  // 아래 여섯 개는 PRO 가 true 일 때만 나옵니다
  review:     {pro:true, href:'tax-review/',              name:'세무진단·경정청구', desc:'지난 신고에서 놓친 공제와 세무 위험 검토'},
  audit:      {pro:true, href:'tax-audit/#audit',         name:'세무조사 대응', desc:'조사 통지부터 자료 검토와 대응까지'},
  explanation:{pro:true, href:'tax-audit/#explanation',   name:'세무서 소명 대응', desc:'해명자료 제출과 사실관계 정리'},
  transfer:   {pro:true, href:'property-tax/#transfer',   name:'양도소득세', desc:'부동산 양도 전 검토와 신고'},
  inheritance:{pro:true, href:'property-tax/#inheritance',name:'상속세', desc:'상속재산 검토와 상속세 신고'},
  gift:       {pro:true, href:'property-tax/#gift',       name:'증여세', desc:'증여 계획 검토와 증여세 신고'},
};
const KAKAO='http://pf.kakao.com/_xmsaxmV/chat', DEMO='https://book.hantax47.com/demo', LOGIN='https://book.hantax47.com/login';

// 메뉴. cols 는 PC 에서 세로 칸으로 나뉘고 휴대폰에서는 묶음마다 접힙니다. 보이는 묶음이 하나뿐이면 묶음 이름 없이 목록으로 나옵니다
const MENU=[
  {name:'한택스 소개', items:[
    {name:'한택스 이야기', href:'#story'},
    {name:'사전알림 시스템', href:'#alert'},
    {name:'고객기록 시스템', href:'#record'},
    {name:'함께하는 사람들', href:'#people'},
    {name:'대표 세무사 소개', href:'about/'},
    {name:'자주 묻는 질문', href:'faq/'},
  ]},
  {name:'세무기장', href:S.book.href, svc:'book'},
  {name:'세무서비스', cols:[
    ['사업자 세무',[{svc:'setup'},{svc:'one', as:'alt'},{svc:'link', as:'alt'}]],
    ['세무진단·대응',[{svc:'review'},{svc:'audit'},{svc:'explanation'}]],
    ['재산 관련 세금',[{svc:'transfer'},{svc:'inheritance'},{svc:'gift'}]],
  ]},
  {name:'한택스북', items:[
    {svc:'hb'},{svc:'one'},{svc:'view'},{svc:'link'},
    {name:'실제 화면 체험하기', href:DEMO, desc:'로그인 없이 가상 회사로 둘러보기'},
    {name:'고객 로그인', href:LOGIN, desc:'한택스북을 쓰고 계신 회사'},
  ]},
  {name:'세금계산기', href:'tools/'},
  {name:'세무칼럼', href:'column/'},
];
const FOOT=[
  ['서비스',[['세무기장',S.book.href],['법인설립·법인전환',S.setup.href],['한택스북',S.hb.href],S.one.on&&['한택스북 ONE',S.one.href],S.view.on&&['한택스북 VIEW',S.view.href],S.link.on&&['연말정산 대행 (LINK)',S.link.href],
    ['세무진단·경정청구','tax-review/',1],['세무조사·소명 대응','tax-audit/',1],['양도·상속·증여','property-tax/',1]]],
  ['알아보기',[['세금 계산기','tools/'],['세무칼럼','column/'],['자주 묻는 질문','faq/'],['대표 세무사 소개','about/'],['네이버 블로그','http://blog.naver.com/hantax47'],['인스타그램','https://www.instagram.com/hantax47']]],
  ['문의',[['카카오톡 상담',KAKAO],['전화 상담','tel:0507-1361-6622'],['상담 신청서','consult/'],['한택스북 로그인',LOGIN],['개인정보처리방침','privacy/']]],
];

// 메인 서비스 카드 아래 (index.html 의 <!--pro:home-->)
const svg=p=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const HOME=`
    <div class="pro rv">
      <h3>중요한 세금 문제도 한택스와 상의하세요.</h3>
      <p>지난 신고내용을 다시 확인하거나 부동산과 가족의 재산을 이전할 때, 세무서에서 연락을 받았을 때도 함께 살펴보겠습니다.</p>
      <div class="pro-in">
        <a href="tax-review/" data-svc="review" data-loc="home-pro">${svg('<path d="M14 3H6v18h6M14 3l4 4v4M14 3v4h4M9 11h4M9 15h2"/><circle cx="16" cy="16" r="3"/><path d="M18.3 18.3L21 21"/>')}<b>세무진단·경정청구</b><span>놓친 공제와 감면은 없는지 지난 신고서를 검토합니다.</span><i>자세히 보기 →</i></a>
        <a href="tax-audit/" data-svc="audit" data-loc="home-pro">${svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>')}<b>세무조사·소명 대응</b><span>세무서에서 요청한 내용을 확인하고 필요한 대응을 준비합니다.</span><i>자세히 보기 →</i></a>
        <a href="property-tax/" data-svc="property" data-loc="home-pro">${svg('<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>')}<b>양도·상속·증여</b><span>재산을 팔거나 가족에게 이전하기 전 세금과 신고사항을 검토합니다.</span><i>자세히 보기 →</i></a>
      </div>
    </div>
    `;
// 세무기장 페이지의 지난 신고서 검토 안내 안 (bookkeeping/index.html 의 <!--pro:book-->)
const BOOK='<a class="btn" href="../tax-review/" data-svc="review" data-loc="bookkeeping">세무진단 자세히 보기 →</a>';

// 계산기 결과 아래 서비스 안내. 한 계산기에 두 개까지, 공개된 서비스만 나옵니다
const CARD={
  book:['bookkeeping/','세무기장','매달 장부 정리부터 신고까지 맡기고 싶으시다면'],
  one:['hantaxbook-one/','법인세 신고대행 <i class="one">ONE</i>','매달 기장 없이 1년 치 장부와 신고를 한 번에'],
  view:['hantaxbook-view/','경영관리 <i class="view">VIEW</i> (출시 예정)','세무사는 그대로 두고 매출과 예상 세금을 보고 싶으시다면'],
  link:['year-end/','연말정산 대행 <i class="link">LINK</i>','직원 자료 수집과 질문 응대까지 맡기고 싶으시다면'],
  conversion:['company-setup/#conversion','개인사업자 법인전환','세금 비교부터 사업양수도와 영업권까지 함께 검토합니다'],
  review:['tax-review/','세무진단·경정청구','지난 신고에서 놓친 공제가 없는지 확인하고 싶으시다면',1],
  gift:['property-tax/#gift','증여세 상담','지난 증여 내역까지 확인하고 신고하고 싶으시다면',1],
  inheritance:['property-tax/#inheritance','상속세 상담','재산 평가와 공제를 함께 검토하고 싶으시다면',1],
  transfer:['property-tax/#transfer','양도소득세 상담','팔기 전에 세금을 확인하고 싶으시다면',1],
};
const CALC={
  'income-tax':['book','review'],'corporate-tax':['one','review'],'vat':['view','book'],'incorporation':['conversion'],'income-transfer':['conversion','book'],
  'goodwill':['conversion'],'business-transfer':['conversion'],'startup-tax-credit':['review'],'year-end-tax':['link'],'gift-tax':['gift'],
  'stock-value':['inheritance','gift'],'low-price-transfer':['transfer','gift'],'inheritance-tax':['inheritance'],
};

// 세무 칼럼 맨 아래 관련 링크 묶음의 첫 카드. 공개된 서비스만 나옵니다 (1: PRO 일 때만)
const COLCARD={
  book:['bookkeeping/','세무기장, 매달 장부부터 신고까지 맡기기'],
  one:['hantaxbook-one/','법인세 신고대행 ONE, 1년 치 장부와 신고를 한 번에'],
  link:['year-end/','연말정산 대행 LINK, 직원 자료 수집과 응대까지 맡기기'],
  setup:['company-setup/','법인설립, 정할 것부터 사업자등록까지 함께 진행하기'],
  conversion:['company-setup/#conversion','개인사업자 법인전환, 세금 비교부터 함께 검토하기'],
  review:['tax-review/','세무진단·경정청구, 지난 신고에서 놓친 공제 확인하기',1],
  explanation:['tax-audit/#explanation','세무서 소명 대응, 해명자료를 요청받으셨다면',1],
  transfer:['property-tax/#transfer','양도소득세 상담, 팔기 전에 세금부터 확인하기',1],
  inheritance:['property-tax/#inheritance','상속세 상담, 재산 평가와 공제 함께 검토하기',1],
  gift:['property-tax/#gift','증여세 상담, 지난 증여 내역까지 확인하고 신고하기',1],
};
const COL={
  'startup-tax-reduction':['review'],'sme-special-tax-reduction':['review'],'tonghap-goyong-2026':['review'],'creator-startup-reduction':['review'],
  'corporate-tax-saving':['one','review'],'income-tax-saving':['book','review'],
  'fund-source':['explanation','gift'],'freelancer-misclassification':['explanation'],'cash-wage-report':['explanation'],
  'low-price-transfer':['transfer','gift'],'child-share-gift':['gift'],'child-listed-stock-gift':['gift'],'family-business-inheritance':['inheritance'],
  'company-setup-check':['setup'],'business-transfer-staff':['conversion'],'restaurant-incorporation':['conversion'],
  'corporate-basics':['book'],'sole-proprietor-basics':['book'],'gajigeupgeum-interest':['book'],'vat-saving-tips':['book'],'vat-preliminary-notice':['book'],
  'tax-calendar':['book'],'simplified-taxpayer':['book'],'sincere-filing':['book'],'payroll-basics':['book'],
  'year-end-tax-2026-changes':['link'],'year-end-bulk-company':['link'],
};

const files=execFileSync('git',['-c','core.quotepath=off','ls-files','-co','--exclude-standard','*.html'],{cwd:ROOT,encoding:'utf8'}).split('\n').filter(f=>f&&!f.startsWith('home-preview/')&&!f.startsWith('next/')&&fs.existsSync(path.join(ROOT,f)));
const put=(p,s,old)=>{if(s!==old){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);return 1;}return 0;};

function render(s,f,pro){   // s: 줄바꿈이 \n 인 페이지 내용, pro: 전문 세무서비스를 보여 줄지
  const up='../'.repeat(f.split('/').length-1), home=f==='index.html', dir=f.includes('/')?f.slice(0,f.lastIndexOf('/')+1):'';
  const ext=h=>/^(https?|tel):/.test(h);
  const url=h=>ext(h)?h:h[0]==='#'?(home?h:(up||'')+h):(up+h);
  const attrs=h=>`href="${url(h)}"`+(/^https?:/.test(h)?' target="_blank" rel="noopener"':'');
  const here=h=>!ext(h)&&h[0]!=='#'&&h===dir;
  const shown=it=>!it.svc||(S[it.svc].pro?pro:S[it.svc].on);
  const sub=it=>{
    const v=it.svc?S[it.svc]:null, alt=it.as==='alt';
    const h=v?v.href:it.href, name=v?(alt?v.alt:v.name):it.name, desc=v?(alt?v.altDesc:v.desc):it.desc;
    return `          <a ${attrs(h)}${v?` data-svc="${it.svc}"`:''} data-loc="menu"${here(h)?' aria-current="page"':''}><b>${name}${v&&v.badge?` <em${v.one?' data-one="badge"':''}>${v.badge}</em>`:''}</b>${desc?`<small>${desc}</small>`:''}</a>`;
  };
  const top=(m,i)=>{
    if(m.href) return `      <a ${attrs(m.href)}${m.svc?` data-svc="${m.svc}"`:''} data-loc="menu"${here(m.href)?' aria-current="page"':''}>${m.name}</a>`;
    const cols=(m.cols||[['',m.items]]).map(([t,l])=>[t,l.filter(shown)]).filter(c=>c[1].length), mega=cols.length>1;
    return `      <div class="has-sub${mega?' wide':''}"><button type="button" aria-expanded="false" aria-controls="sub-${i}">${m.name}</button>
        <div class="sub${mega?' mega':''}" id="sub-${i}">
${mega?cols.map(([t,l],j)=>`        <div class="col"><span class="grp g-pc" id="grp-${i}-${j}">${t}</span><button type="button" class="grp g-mo" aria-expanded="false" aria-controls="col-${i}-${j}">${t}</button><div class="links" id="col-${i}-${j}" role="group" aria-label="${t}">
${l.map(sub).join('\n')}
        </div></div>`).join('\n'):cols[0][1].map(sub).join('\n')}
        </div>
      </div>`;
  };
  const logo=home?'assets/logo.webp':up+'assets/logo.png?v=2';
  const header=`<script src="${up}assets/site.js?v=${V.site}"></script>
<header class="nav">
  <div class="wrap">
    <a href="${home?'#top':up}" class="logo" aria-label="한택스 홈"><img src="${logo}" alt="HanTax Story" width="150" height="46"></a>
    <button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nav-links"><span></span><span></span><span></span></button>
    <nav class="nav-links" id="nav-links" aria-label="주 메뉴">
${MENU.map(top).join('\n')}
      <a href="${KAKAO}" target="_blank" rel="noopener" class="btn btn-primary" data-loc="menu">카카오톡 상담</a>
    </nav>
  </div>
</header>`;
  const footer=`<footer class="foot">
  <div class="wrap">
    <div class="foot-info">
      <img src="${logo}" alt="HanTax Story" width="130" height="40">
      <p><b>한택스는 나이스원세무법인 스마트지점의 브랜드명입니다.</b><br>${home?'서울 여의도에서 법인과 개인사업자의 기장·세무신고, 세무조사 대응, 법인설립까지 맡고 있는 세무사무소입니다.<br>':''}대표 한진식 세무사 · 서울특별시 영등포구 63로 32(여의도동 61-4), 1211호 라이프콤비빌딩<br>사업자등록번호 394-85-01876 · 전화 0507-1361-6622</p>
    </div>
    <div class="foot-cols">
${FOOT.map(([t,l])=>`      <div><b>${t}</b>${l.filter(x=>x&&(pro||!x[2])).map(([a,h])=>`<a ${attrs(h)} data-loc="footer">${a}</a>`).join('')}</div>`).join('\n')}
    </div>
  </div>
  <div class="copy">${home?'본 홈페이지의 내용은 일반적인 안내이며, 개별 사안의 적용 여부와 금액은 사실관계에 따라 달라질 수 있습니다.<br>':''}© 2027 HanTax</div>
</footer>`;
  s=s.replace(/(?:<script src="[^"]*assets\/site\.js[^"]*"><\/script>\n)?<header class="nav">[\s\S]*?<\/header>/,()=>header)
     .replace(/<footer class="foot">[\s\S]*?<\/footer>/,()=>footer)
     .replace(/style\.css\?v=\d+/g,'style.css?v='+V.css).replace(/ga\.js\?v=\d+/g,'ga.js?v='+V.ga)
     .replace(/<!--pro:(home|book)-->[\s\S]*?<!--\/pro-->/g,(_,k)=>`<!--pro:${k}-->${pro?{home:HOME,book:BOOK}[k]:''}<!--/pro-->`);
  const calc=CALC[(f.match(/^tools\/(.+)\.html$/)||[])[1]];
  if(calc){
    const c=calc.filter(k=>pro||!CARD[k][3]);
    s=s.replace(/ *<!--svc-->[\s\S]*?<!--\/svc-->\n\n?/,'');
    if(s.split('<div class="faq">').length!==2) throw new Error(f+': 서비스 안내를 넣을 자리(<div class="faq">)가 하나가 아닙니다');
    if(c.length) s=s.replace(/^( *)<div class="faq">/m,(m,sp)=>`${sp}<!--svc--><div class="calc-svc"><p>계산 결과를 보고 상담이 필요하시면</p>${c.map(k=>`<a href="${up}${CARD[k][0]}" data-svc="${k}" data-loc="calc-${f.slice(6,-5)}"><b>${CARD[k][1]}</b><span>${CARD[k][2]}</span></a>`).join('')}</div><!--/svc-->\n\n${m}`);
  }
  const slug=(f.match(/^column\/(.+)\.html$/)||[])[1];
  if(COL[slug]){
    const c=COL[slug].filter(k=>pro||!COLCARD[k][2]);
    s=s.replace(/ *<!--svc-->[\s\S]*?<!--\/svc-->\n/,'');
    if((s.match(/<div class="more"[^>]*>\n/g)||[]).length!==1) throw new Error(f+': 관련 링크 묶음(<div class="more">)이 하나가 아닙니다');
    if(c.length) s=s.replace(/<div class="more"[^>]*>\n/,m=>m+`    <!--svc-->${c.map(k=>`<a href="../${COLCARD[k][0]}" data-svc="${k}" data-loc="column-${slug}"><span>서비스</span><b>${COLCARD[k][1]}</b></a>`).join('')}<!--/svc-->\n`);
  }
  if(PROPAGES.includes(dir)) s=s.replace(/<meta name="robots"[^>]*>\n/,'').replace(/<link rel="canonical"/,m=>(PRO?'':'<meta name="robots" content="noindex">\n')+m);
  return s;
}

let n=0,skip=[],homeSrc='';
for(const f of files){
  const p=path.join(ROOT,f), old=fs.readFileSync(p,'utf8'), crlf=old.includes('\r\n'); let s=old.replace(/\r\n/g,'\n');
  if(!/<header class="nav">/.test(s)||!/<footer class="foot">/.test(s)){skip.push(f);continue;}
  if(f==='index.html') homeSrc=s;
  s=render(s,f,PRO||PROPAGES.some(d=>f.startsWith(d)));
  n+=put(p,crlf?s.replace(/\n/g,'\r\n'):s,old);
}

// 메인 미리보기: 공개했을 때의 첫 화면을 숨긴 주소(home-preview/)에 만들어 둡니다
const prev=path.join(ROOT,'home-preview','index.html');
if(PRO) fs.rmSync(path.dirname(prev),{recursive:true,force:true});
else{
  const rel=u=>/^([a-z]+:|\/|#|data:)/i.test(u)?u:'../'+u;
  const h=render(homeSrc,'index.html',true)
    .replace(/<link rel="canonical"[^>]*>/,'<meta name="robots" content="noindex">')
    .replace(/<script[^>]*assets\/ga\.js[^>]*><\/script>\n?/,'').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g,'')
    .replace(/\b(href|src)="([^"]*)"/g,(_,a,u)=>`${a}="${rel(u)}"`)
    .replace(/\b(srcset|imagesrcset)="([^"]*)"/g,(_,a,u)=>`${a}="${u.split(/,\s*/).map(rel).join(', ')}"`);
  n+=put(prev,h,fs.existsSync(prev)?fs.readFileSync(prev,'utf8'):'');
}

// 사이트맵과 llms.txt 에 새 페이지 줄을 넣거나 뺍니다
const line=(file,after,make)=>{
  const p=path.join(ROOT,file), old=fs.readFileSync(p,'utf8'), nl=old.includes('\r\n')?'\r\n':'\n';
  const l=old.split(nl).filter(x=>!PROPAGES.some(d=>x.includes('hantax47.com/'+d))), i=l.findIndex(x=>x.includes(after));
  if(i<0) throw new Error(file+': '+after+' 줄이 없습니다');
  if(PRO) l.splice(i+1,0,...PROPAGES.map(make));
  n+=put(p,l.join(nl),old);
};
const day=new Date(Date.now()+9*36e5).toISOString().slice(0,10), was=fs.readFileSync(path.join(ROOT,'sitemap.xml'),'utf8');
line('sitemap.xml','hantax47.com/bookkeeping/<',d=>`  <url><loc>https://www.hantax47.com/${d}</loc><lastmod>${(was.match(new RegExp(d+'</loc><lastmod>([^<]+)'))||[])[1]||day}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>`);
const LLM={'tax-review/':'[세무진단·경정청구](https://www.hantax47.com/tax-review/): 지난 법인세·종합소득세 신고서를 검토해 놓친 공제와 감면, 이월공제, 사후관리 위험을 확인하고 경정청구까지 진행','tax-audit/':'[세무조사·소명 대응](https://www.hantax47.com/tax-audit/): 세무조사 사전통지, 해명자료 제출 요청을 받았을 때의 확인 사항과 대응 절차','property-tax/':'[양도소득세·상속세·증여세](https://www.hantax47.com/property-tax/): 부동산 양도, 상속, 가족 간 증여의 사전 검토와 신고'};
line('llms.txt','hantax47.com/company-setup/)',d=>'- '+LLM[d]);

console.log(`전문 세무서비스 ${PRO?'공개':'비공개(미리보기만)'}. 바꾼 파일 ${n}개 / 페이지 ${files.length}개, 건너뜀 ${skip.length}개:`,skip.join(', '));
require('../next/build.js');
