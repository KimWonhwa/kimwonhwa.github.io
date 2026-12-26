// 자료(content.json)를 화면으로 바꾸는 곳. 브라우저와 build.js가 같이 쓴다.
(function(root){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paras=t=>String(t||'').split(/\n\s*\n/).filter(x=>x.trim()).map(p=>`<p>${esc(p.trim())}</p>`).join('');
const okUrl=u=>/^https:\/\/[^\s"'<>]+$/.test(u||'')?u:'';
// 유튜브, 비메오 주소에서 영상 번호를 읽는다
function video(u){
  let m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/.exec(u||'');
  if(m)return{site:'YouTube',id:m[1],embed:`https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`};
  m=/vimeo\.com\/(?:video\/|channels\/[\w-]+\/)?(\d+)(?:\/([0-9a-f]+))?/.exec(u||'');
  if(m)return{site:'Vimeo',id:m[1],embed:`https://player.vimeo.com/video/${m[1]}?autoplay=1${m[2]?'&h='+m[2]:''}`};
  return null;
}
// 화면에 쓰는 말
const UI={ko:{works:'작품',videos:'영상',texts:'비평',about:'소개',menu:'메뉴',close:'닫기',ask:'확인 중',year:'연도',nopic:'사진 준비 중',all:(g,n)=>`${g} ${n}점 모두 보기`,count:n=>`작품 ${n}점`,every:'모두 보기',nextP:'다음 프로젝트',nextW:'다음 작품',shows:'전시',main:'주요 전시',said:'이 작품을 다룬 글',full:'전문 읽기',noyear:'발표 연도',
  vids:n=>`YouTube와 Vimeo에 올린 작품 영상 ${n}편`,kinds:{'비평':'비평','전시 글':'전시 글'},pieces:n=>n+'편',writing:'글',projects:'프로젝트',see:'보기',home:'첫 화면',mTexts:'비평',mAbout:'작가 소개',channel:'채널',rights:(n,d)=>`작품과 이미지 © ${n}${d.map(x=>`. ${x.split(' (')[0]} 작품 © ${x}`).join('')}`,none:'찾는 화면이 없습니다',back:'첫 화면으로',photo:'사진',photos:n=>`사진 ${n}장`,prev:'이전 사진',next:'다음 사진',other:'EN',otherLabel:'Switch to English',nav:'주요 메뉴',pmenu:'프로젝트 메뉴'},
en:{works:'Works',videos:'Videos',texts:'Texts',about:'About',menu:'Menu',close:'Close',ask:'to be confirmed',year:'Year',nopic:'Image coming soon',all:(g,n)=>`${g}: see all ${n} works`,count:n=>`${n} works`,every:'See all',nextP:'Next project',nextW:'Next work',shows:'Exhibitions',main:'Selected exhibitions',said:'Texts on this work',full:'Read the full text',noyear:'Year of publication',
  vids:n=>`${n} videos on YouTube and Vimeo`,kinds:{'비평':'Criticism','전시 글':'Exhibition texts'},pieces:n=>n+'',writing:'Texts',projects:'Projects',see:'Browse',home:'Home',mTexts:'Texts',mAbout:'About the artist',channel:'Channels',rights:(n,d)=>`Works and images © ${n}${d.map(x=>`. Works by ${x.split(' (')[0]} © ${x}`).join('')}`,none:'Page not found',back:'Back to home',photo:'image',photos:n=>`${n} images`,prev:'Previous image',next:'Next image',other:'한국어',otherLabel:'한국어로 보기',nav:'Main',pmenu:'Projects'}};
// 영어 화면: 영문 칸이 비어 있으면 한국어를 그대로 보인다
function english(C){const pick=(o,ks)=>{const e=o.en||{},x={};for(const k of ks){const v=e[k];if(v&&v.length)x[k]=v}return x};
  return{...C,site:{...C.site,...pick(C.site,['name','bio','shows'])},groups:C.groups.map(g=>({...g,name:g.en||g.name,text:g.ent||g.text,from:g.ent?g.enf||g.from:g.from})),
    works:C.works.map(w=>({...w,sub:(w.en||{}).title?'':w.sub,...pick(w,['title','sub','by','medium','size','text','from','shows']),images:w.images.map(i=>({...i,cap:i.en||i.cap})),videos:w.videos.map(v=>({...v,title:v.en||v.title}))})),
    texts:C.texts.map(t=>({...t,...pick(t,['title','writer','bio','source','intro','full'])}))}}
function make(C,opt={}){
  const lang=opt.lang==='en'?'en':'ko',L=UI[lang];if(lang==='en')C=english(C);
  const base=opt.base||'',H=opt.href||(r=>'#/'+r);
  const seen=C.works.filter(w=>!w.hidden),of=g=>seen.filter(w=>w.group===g.id);
  const groups=C.groups.filter(g=>of(g).length),solo=seen.filter(w=>!C.groups.some(g=>g.id===w.group)); // solo: 시리즈에 없는 작품. 메뉴에는 없고 첫 화면 끝에 모두 보인다
  const ASK=` <span class="ask">${L.ask}</span>`,ask=(w,k)=>(w.open||[]).includes(k)?ASK:'';
  const src=i=>opt.src?opt.src(i):/^data:/.test(i.src)?i.src:base+i.src;
  const say=o=>o.text?`<div class="say">${paras(o.text)}${o.from?`<p class="src">${esc(o.from)}</p>`:''}</div>`:'';
  const img=(i,alt,eager)=>`<img src="${esc(src(i))}" style="--r:${((+i.w||1)/(+i.h||1)).toFixed(4)};--w:${+i.w||1}" width="${+i.w||1}" height="${+i.h||1}" alt="${esc(alt)}"${eager?'':' loading="lazy"'}>`;
  const big=w=>w.images[0]&&w.images[0].w>=1000;
  const year=w=>`<span class="yr">${esc(w.year)||L.year}${w.year?ask(w,'year'):ASK}</span>`;
  const facts=w=>[w.by&&esc(w.by),w.medium&&esc(w.medium)+ask(w,'medium'),w.size&&esc(w.size)+ask(w,'size')].filter(Boolean).map(x=>`<span>${x}</span>`).join('');
  const item=(w,n)=>{const p=w.images[0];
    return `<li class="item ${p?(big(w)?'big':'small'):'none'}"><a href="${H('w/'+w.id)}">${p?`<span class="pic">${img(p,w.title,n<1)}</span>`:''}<span class="cap"><strong>${esc(w.title)}</strong> ${year(w)}<span class="facts">${facts(w)}${p?'':`<span>${L.nopic}</span>`}</span></span></a></li>`};
  const poster=(w,k)=>opt.posters&&!big(w)&&k&&k.site==='YouTube'?`<img src="https://i.ytimg.com/vi/${k.id}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy"${w.images[0]?` onerror="this.onerror=null;this.src='${esc(src(w.images[0]))}'"`:''}>`:w.images[0]?img(w.images[0],''):'';
  const vid=(v,w)=>{const k=video(v.url),u=okUrl(v.url);if(!k||!u)return'';
    return `<figure class="vid"><a href="${esc(u)}" data-embed="${esc(k.embed)}"><span class="shot">${poster(w,k)}<i class="dot"></i></span><figcaption><strong>${esc(v.title||w.title)}</strong><span>${k.site}${v.length?', '+esc(v.length):''}</span></figcaption></a></figure>`};
  const from=t=>`${esc(t.source)}, ${t.year?esc(t.year):L.noyear+ASK}`;
  const text=(t,links)=>`<li><div class="who"><strong>${esc(t.writer)}</strong>${t.bio?`<span>${esc(t.bio)}</span>`:''}</div><div><h3>${esc(t.title)}</h3><p>${esc(t.intro)}</p>${t.full?`<details><summary>${L.full}</summary>${paras(t.full)}</details>`:''}<p class="dim">${from(t)}</p>${links?`<p class="dim rel">${t.works.map(i=>seen.find(w=>w.id===i)).filter(Boolean).map(w=>`<a href="${H('w/'+w.id)}">${esc(w.title)}</a>`).join('')}</p>`:''}</div></li>`;
  const P={
    home:()=>`<h1 class="vh">${esc(C.site.name)}, ${L.works}</h1>${opt.note?`<p class="note">${opt.note}</p>`:''}`+groups.map((g,n)=>{const f=of(g).filter(w=>w.front);
      return f.length?`<section class="grp"><h2><a href="${H('p/'+g.id)}">${esc(g.name)}</a><span>${esc(g.years)}</span></h2><ul class="items">${f.map((w,k)=>item(w,n+k)).join('')}</ul><p class="more"><a href="${H('p/'+g.id)}">${esc(L.all(g.name,of(g).length))}</a></p></section>`:''}).join('')+(solo.length?`<section class="grp solo" aria-label="${L.works}"><ul class="items">${solo.map(w=>item(w,9)).join('')}</ul></section>`:''),
    group:id=>{const n=groups.findIndex(g=>g.id===id),g=groups[n];if(!g)return null;const nx=groups[(n+1)%groups.length];
      return `<header class="top"><h1>${esc(g.name)}</h1><p>${g.years?esc(g.years)+', ':''}${L.count(of(g).length)}</p></header>${g.text?`<div class="lead">${say(g)}</div>`:''}<ul class="items">${of(g).map(item).join('')}</ul><nav class="turn" aria-label="${L.nextP}"><a href="${H('p/'+nx.id)}"><span>${L.nextP}</span>${esc(nx.name)}</a></nav>`},
    work:id=>{const w=C.works.find(x=>x.id===id);if(!w||(w.hidden&&!opt.preview))return null;const g=C.groups.find(x=>x.id===w.group),A=g?of(g):solo,nx=A[(A.indexOf(w)+1)%A.length];
      const ts=C.texts.filter(t=>t.works.includes(id)),n=w.images.length;
      const strip=n?`<div class="strip${big(w)?'':' low'}${n>1?' many':''}"><ul style="--f:${((w.images[0].w||1)/(w.images[0].h||1)).toFixed(4)}" tabindex="${n>1?0:-1}" aria-label="${esc(w.title)} ${L.photos(n)}">${w.images.map((i,j)=>`<li><figure>${img(i,i.cap||`${w.title}, ${L.photo} ${j+1}`,j<1)}${i.cap?`<figcaption>${esc(i.cap)}</figcaption>`:''}</figure></li>`).join('')}</ul>${n>1?`<div class="ctl"><button type="button" data-step="-1" aria-label="${L.prev}">←</button><span aria-live="polite">1 / ${n}</span><button type="button" data-step="1" aria-label="${L.next}">→</button></div>`:''}</div>`:`<p class="nopic">${L.nopic}</p>`;
      return `<article>${strip}<div class="sheet"><header>${g?`<p class="crumb"><a href="${H('p/'+g.id)}">${esc(g.name)}</a></p>`:''}<h1>${esc(w.title)}</h1>${w.sub?`<p class="sub">${esc(w.sub)}</p>`:''}<p class="facts">${year(w)}${facts(w)}</p></header><div class="body">${say(w)}${w.videos.length?`<section><h2>${L.videos}</h2>${w.videos.map(v=>vid(v,w)).join('')}</section>`:''}${w.shows.length?`<section><h2>${L.shows}</h2><ul class="rows">${w.shows.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></section>`:''}${ts.length?`<section><h2>${L.said}</h2><ul class="texts">${ts.map(t=>text(t)).join('')}</ul></section>`:''}</div></div></article>${nx&&nx!==w?`<nav class="turn" aria-label="${L.nextW}"><a href="${H('w/'+nx.id)}"><span>${L.nextW}</span>${esc(nx.title)}</a></nav>`:''}`},
    videos:()=>{const a=seen.flatMap(w=>w.videos.map(v=>[v,w])).filter(([v],i,A)=>A.findIndex(x=>x[0].url===v.url)===i);
      return `<header class="top"><h1>${L.videos}</h1><p>${L.vids(a.length)}</p></header><div class="vids">${a.map(([v,w])=>vid(v,w)).join('')}</div>`},
    texts:()=>{const k=[...new Set(C.texts.map(t=>t.kind))];return `<header class="top"><h1>${L.writing}</h1><p>${k.map(x=>`${esc(L.kinds[x]||x)} ${L.pieces(C.texts.filter(t=>t.kind===x).length)}`).join(', ')}</p></header>${k.map(x=>`<section class="sec"><h2>${esc(L.kinds[x]||x)}</h2><ul class="texts">${C.texts.filter(t=>t.kind===x).map(t=>text(t,1)).join('')}</ul></section>`).join('')}`},
    about:()=>`<header class="top"><h1>${esc(C.site.name)}</h1><p>${lang==='ko'?esc((C.site.en||{}).name):'김원화'}</p></header><div class="sheet"><div class="say">${paras(C.site.bio)}</div><section><h2>${L.main}</h2><ul class="rows yrs">${C.site.shows.map(s=>{const m=/^(\S+)\s+(.+)$/.exec(s)||[0,'',s];return `<li><span>${esc(m[1])}</span><span>${esc(m[2])}</span></li>`}).join('')}</ul></section></div>`,
    menu:()=>`<p>${L.projects}</p>${groups.map(g=>`<details><summary>${esc(g.name)}<span>${esc(g.years)}</span></summary><ul><li><a href="${H('p/'+g.id)}">${L.every}</a></li>${of(g).map(w=>`<li><a href="${H('w/'+w.id)}">${esc(w.title)}</a></li>`).join('')}</ul></details>`).join('')}<p>${L.see}</p><ul>${[['',L.home],['videos',L.videos],['texts',L.mTexts],['about',L.mAbout]].map(([r,t])=>`<li><a href="${H(r)}">${t}</a></li>`).join('')}</ul><p>${L.channel}</p><ul>${C.site.links.filter(l=>okUrl(l.url)).map(l=>`<li><a href="${esc(l.url)}">${esc(l.name)}</a></li>`).join('')}</ul>${opt.admin?`<p>작가님만</p><ul><li><a href="${H('admin')}">관리 페이지</a></li></ul>`:''}`,
    foot:()=>`<footer>${C.site.links.filter(l=>okUrl(l.url)).map(l=>`<a href="${esc(l.url)}">${esc(l.name)}</a>`).join('')}<span>${esc(L.rights(C.site.name,[...new Set(seen.map(w=>w.by).filter(Boolean))].filter(x=>/\(/.test(x))))}</span></footer>`
  };
  P.L=L;P.lang=lang;P.C=C;P.groups=groups;P.seen=seen;P.big=big;
  const lg=r=>opt.alt===null?'':opt.alt?`<a class="lang" href="${opt.alt(r)}" lang="${lang==='ko'?'en':'ko'}" hreflang="${lang==='ko'?'en':'ko'}" aria-label="${L.otherLabel}">${L.other}</a>`:`<button type="button" class="lang" lang="${lang==='ko'?'en':'ko'}" aria-label="${L.otherLabel}">${L.other}</button>`;
  P.bar=(now)=>`<a class="name" href="${H('')}">${lang==='ko'?`${esc(C.site.name)}<span>${esc((C.site.en||{}).name)}</span>`:esc(C.site.name)}</a><nav aria-label="${L.nav}">${[['',L.works],['videos',L.videos],['texts',L.texts],['about',L.about]].map(([r,t])=>`<a href="${H(r)}"${now!==undefined&&(r===now||(r===''&&/^[pw]\//.test(now)))?' aria-current="page"':''}>${t}</a>`).join('')}</nav>${lg(now||'')}<button type="button" class="open" aria-expanded="false" aria-controls="menu">${L.menu}</button>`;
  // 주소 -> [화면, 제목]
  P.page=r=>{const [a,b]=r.split('/');const f=a===''?P.home():a==='p'?P.group(b):a==='w'?P.work(b):['videos','texts','about'].includes(a)?P[a]():null;
    const t=a==='p'?(C.groups.find(g=>g.id===b)||{}).name:a==='w'?(C.works.find(w=>w.id===b)||{}).title:{videos:L.videos,texts:L.writing,about:L.about}[a];
    return {html:f||`<header class="top"><h1>${L.none}</h1><p><a href="${H('')}">${L.back}</a></p></header>`,title:t||'',found:!!f}};
  return P;
}
root.KW={make,video,esc,okUrl};
if(typeof module!=='undefined')module.exports=root.KW;
})(typeof globalThis!=='undefined'?globalThis:this);
