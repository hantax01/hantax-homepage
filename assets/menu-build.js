// 모든 페이지의 머리말(메뉴)과 바닥글을 한 번에 바꿉니다. 아래 내용을 고치고 저장소 맨 위에서 `node assets/menu-build.js`
// 여러 번 실행해도 결과가 같습니다. 머리말이 없는 페이지(옛 주소 이동용)는 건너뜁니다.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const V={css:36,ga:3,site:3};   // 파일을 고치면 해당 숫자를 1 올립니다

// 서비스 목록. on:false 면 메뉴와 바닥글에 나오지 않습니다. 주소를 바꿀 때도 여기만 고칩니다
const S={
  book:    {on:true, href:'bookkeeping/',   name:'세무기장'},
  setup:   {on:true, href:'company-setup/', name:'법인설립', desc:'상담부터 등기, 사업자등록까지'},
  hb:      {on:true, href:'hantaxbook/',    name:'한택스북 소개', desc:'낼 세금과 회사 숫자를 보는 화면'},
  one:     {on:true, href:'hantaxbook-one/',name:'한택스북 <i class="one">ONE</i>', desc:'1년 치 장부와 법인세 신고를 한 번에', badge:'2월 접수', on2:'2027-02-01|접수 중;2027-03-26|접수 마감', alt:'법인세 신고대행'},
  view:    {on:true, href:'hantaxbook-view/',name:'한택스북 <i class="view">VIEW</i>', desc:'세무사는 그대로, 회사 숫자만 확인', badge:'출시 예정'},
  link:    {on:true, href:'year-end/',      name:'한택스북 <i class="link">LINK</i>', desc:'인사팀 대신 직원과 직접 연말정산', alt:'연말정산 대행'},   // hantaxbook-link/ 페이지를 만들면 href 만 바꿉니다
};
const KAKAO='http://pf.kakao.com/_xmsaxmV/chat', DEMO='https://book.hantax47.com/demo', LOGIN='https://book.hantax47.com/login';

// 메뉴. items 를 여러 묶음으로 나누려면 {group:'묶음 이름'} 줄을 사이에 넣습니다 (세무서비스 분야를 늘릴 때)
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
  {name:'세무서비스', items:[
    {svc:'setup'},
    {svc:'one', as:'alt'},
    {svc:'link', as:'alt'},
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
  ['서비스',[['세무기장',S.book.href],['법인설립',S.setup.href],['한택스북',S.hb.href],S.one.on&&['한택스북 ONE',S.one.href],S.view.on&&['한택스북 VIEW',S.view.href],S.link.on&&['연말정산 대행 (LINK)',S.link.href]]],
  ['알아보기',[['세금 계산기','tools/'],['세무칼럼','column/'],['자주 묻는 질문','faq/'],['대표 세무사 소개','about/'],['네이버 블로그','http://blog.naver.com/hantax47'],['인스타그램','https://www.instagram.com/hantax47']]],
  ['문의',[['카카오톡 상담',KAKAO],['전화 상담','tel:0507-1361-6622'],['상담 신청서','consult/'],['한택스북 로그인',LOGIN],['개인정보처리방침','privacy/']]],
];

const files=execFileSync('git',['-c','core.quotepath=off','ls-files','-co','--exclude-standard','*.html'],{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
let n=0,skip=[];
for(const f of files){
  const p=path.join(ROOT,f); let s=fs.readFileSync(p,'utf8'); const crlf=s.includes('\r\n'); const old=s; s=s.replace(/\r\n/g,'\n');
  if(!/<header class="nav">/.test(s)||!/<footer class="foot">/.test(s)){skip.push(f);continue;}
  const up='../'.repeat(f.split('/').length-1), home=f==='index.html', dir=f.includes('/')?f.slice(0,f.lastIndexOf('/')+1):'';
  const ext=h=>/^(https?|tel):/.test(h);
  const url=h=>ext(h)?h:h[0]==='#'?(home?h:(up||'')+h):(up+h);
  const attrs=h=>`href="${url(h)}"`+(/^https?:/.test(h)?' target="_blank" rel="noopener"':'');
  const here=h=>!ext(h)&&h[0]!=='#'&&h===dir;
  const sub=it=>{
    if(it.group) return `          <span class="grp">${it.group}</span>`;
    const v=it.svc?S[it.svc]:null; if(v&&!v.on) return '';
    const h=v?v.href:it.href, name=v?(it.as==='alt'?v.alt:v.name):it.name;
    const desc=v?(it.as==='alt'?v.name:v.desc):it.desc;
    return `          <a ${attrs(h)}${v?` data-svc="${it.svc}"`:''} data-loc="menu"${here(h)?' aria-current="page"':''}><b>${name}${v&&v.badge?` <em${v.on2?` data-on="${v.on2}"`:''}>${v.badge}</em>`:''}</b>${desc?`<small>${desc}</small>`:''}</a>`;
  };
  const top=(m,i)=>{
    if(!m.items) return `      <a ${attrs(m.href)}${m.svc?` data-svc="${m.svc}"`:''} data-loc="menu"${here(m.href)?' aria-current="page"':''}>${m.name}</a>`;
    return `      <div class="has-sub"><button type="button" aria-expanded="false" aria-controls="sub-${i}">${m.name}</button>
        <div class="sub" id="sub-${i}">
${m.items.map(sub).filter(Boolean).join('\n')}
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
${FOOT.map(([t,l])=>`      <div><b>${t}</b>${l.filter(Boolean).map(([a,h])=>`<a ${attrs(h)} data-loc="footer">${a}</a>`).join('')}</div>`).join('\n')}
    </div>
  </div>
  <div class="copy">${home?'본 홈페이지의 내용은 일반적인 안내이며, 개별 사안의 적용 여부와 금액은 사실관계에 따라 달라질 수 있습니다.<br>':''}© 2027 HanTax</div>
</footer>`;
  s=s.replace(/(?:<script src="[^"]*assets\/site\.js[^"]*"><\/script>\n)?<header class="nav">[\s\S]*?<\/header>/,()=>header)
     .replace(/<footer class="foot">[\s\S]*?<\/footer>/,()=>footer)
     .replace(/style\.css\?v=\d+/g,'style.css?v='+V.css).replace(/ga\.js\?v=\d+/g,'ga.js?v='+V.ga);
  if(crlf) s=s.replace(/\n/g,'\r\n');
  if(s!==old){fs.writeFileSync(p,s);n++;}
}
console.log(`바꾼 페이지 ${n}개 / 전체 ${files.length}개, 건너뜀 ${skip.length}개:`,skip.join(', '));
