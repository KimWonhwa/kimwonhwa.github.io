// 메뉴, 한국어와 영어 바꾸기, 사진 넘기기, 영상 재생. 시안에서는 화면 바꾸기도 맡는다.
{
const $=(s,r=document)=>r.querySelector(s),root=document.documentElement;
const page=$('.page'),menu=$('.menu'),box=$('.menu>div'),bar=$('.bar'),opener=()=>$('.open');
const toggle=on=>{root.classList.toggle('on',on);page.inert=on;menu.inert=!on;opener().setAttribute('aria-expanded',on);(on?$('.shut'):opener()).focus({preventScroll:true})};
menu.inert=true;
bar.addEventListener('click',e=>{if(e.target.closest('.open'))toggle(true)});$('.shut').onclick=$('.veil').onclick=()=>toggle(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('on'))toggle(false)});
menu.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-step]');
  if(b){const u=$('ul',b.closest('.strip'));u.scrollBy({left:b.dataset.step*u.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  // 실제 사이트에서는 영상이 그 자리에서 재생된다. 시안을 여는 화면은 다른 사이트를 품지 못해 링크로 연다.
  const v=e.target.closest('a[data-embed]');
  if(v&&!(KW.app&&!KW.app.live)&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const f=document.createElement('iframe');f.src=v.dataset.embed;f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;f.title=$('strong',v).textContent;$('.shot',v).replaceChildren(f)}
});
document.addEventListener('scroll',e=>{const s=e.target.parentElement;if(!s||!s.classList||!s.classList.contains('strip'))return;const n=$('.ctl span',s);if(n)n.textContent=Math.round(e.target.scrollLeft/e.target.clientWidth)+1+' / '+e.target.children.length},true);

KW.start=()=>{ // 시안과 관리 페이지: 한 파일 안에서 화면 바꾸기
  const view=$('main'),foot=$('.foot'),A=KW.app;let P,last=null,lang='ko';
  // 고른 언어는 이 기기에 기억한다. 저장을 막은 브라우저에서는 창을 닫을 때까지만 간다.
  try{if(localStorage.getItem('lang')==='en')lang='en'}catch{}
  const mark=r=>bar.querySelectorAll('nav a').forEach(a=>{const h=a.getAttribute('href').slice(2),on=h===r||(h===''&&/^[pw]\//.test(r));on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const build=()=>{P=KW.make(A.content,{lang,note:A.note[lang],admin:true,preview:true,src:A.src,posters:!!A.live});root.lang=lang;bar.innerHTML=P.bar();mark(last||'');box.innerHTML=P.menu();foot.innerHTML=P.foot();$('.shut').textContent=P.L.close;menu.setAttribute('aria-label',P.L.pmenu)};
  const show=()=>{const r=decodeURIComponent(location.hash.replace(/^#\/?/,''));if(last!==null&&last!==r)A.at[last]=scrollY;
    const ad=r.split('/')[0]==='admin';page.classList.toggle('desk',ad);
    if(ad){KW.admin.mount(view,A,()=>{build()});document.title='관리 페이지'}else{const p=P.page(r);view.innerHTML=p.html;document.title=(p.title?p.title+', ':'')+(lang==='ko'?A.name.ko:A.name.en)}
    mark(r);
    scrollTo(0,A.back?A.at[r]||0:0);A.back=false;last=r};
  bar.addEventListener('click',e=>{if(!e.target.closest('.lang'))return;lang=lang==='ko'?'en':'ko';try{localStorage.setItem('lang',lang)}catch{}
    const y=scrollY;build();if((last||'').split('/')[0]!=='admin'){show();scrollTo(0,y)}$('.lang').focus({preventScroll:true})}); // 관리 페이지에서는 쓰던 칸이 지워지지 않게 본문을 그대로 둔다
  A.at={};addEventListener('popstate',()=>{A.back=!A.click;A.click=false});
  document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))A.click=true},true);
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  addEventListener('hashchange',show);build();if(location.hash||lang==='en'||A.live)show();else last='';
};
if(KW.app)KW.start();
}
