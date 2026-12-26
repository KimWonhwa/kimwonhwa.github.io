// 관리 페이지: 작품, 사진, 영상, 글, 프로젝트를 고친다. 고친 것은 바로 미리 보이고, '홈페이지에 올리기'를 눌러야 올라간다.
{
const {esc,video}=KW,NL=String.fromCharCode(10);
let el,app,after,C,tab='works',edit=null,q='',dq=false,dirty=new Set(),msg='';
const pic=i=>app.src?app.src(i):i.src;
const uid=p=>p+Date.now().toString(36);
const field=(k,label,v,hint='',o={})=>`<label class="f"><span>${label}${hint?` <small>${hint}</small>`:''}</span>${o.area?`<textarea name="${k}" rows="${o.area}" ${o.attr||''}>${esc(v)}</textarea>`:`<input name="${k}" value="${esc(v)}" ${o.attr||''}>`}</label>`;
// 한국어 칸과 영문 칸을 나란히. k: 칸 이름, o.d: 클로드가 옮긴 초안이면 표시
const pair=(k,label,o,opt={})=>`<div class="two pair">${field(k,label+((o.draft||[]).includes(k+'_ko')?' <b class="ask">번역 초안</b>':''),opt.v?opt.v(o[k]):o[k],opt.hint||'',opt)}${field('en_'+k,label+', 영문'+((o.draft||[]).includes(k)?' <b class="ask">번역 초안</b>':''),opt.v?opt.v((o.en||{})[k]):(o.en||{})[k],'',{...opt,attr:'lang="en"'})}</div>`;
const lines=v=>(v||[]).join(NL),split=s=>s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const okd=o=>(o.draft||[]).length?`<fieldset class="okd"><legend>영문 확인</legend><p class="dim">빨간 글자로 '번역 초안'이라고 적힌 칸은 클로드가 옮긴 영문입니다. 고치시면 그 칸의 표시가 사라집니다.</p>${check('okd','남은 초안도 이대로 좋습니다',false)}</fieldset>`:'';
// 영문 칸을 읽어 담는다. 고친 칸은 초안 표시를 뗀다
const keepEn=(o,g,ks,arr=[])=>{o.en=o.en||{};for(const k of ks){const v=arr.includes(k)?split(g('en_'+k)):g('en_'+k).replace(/\r/g,'');if(JSON.stringify(v)!==JSON.stringify(o.en[k]??(arr.includes(k)?[]:''))){o.en[k]=v;o.draft=(o.draft||[]).filter(x=>x!==k)}}};
const check=(k,label,on)=>`<label class="c"><input type="checkbox" name="${k}" ${on?'checked':''}><span>${label}</span></label>`;
const mark=what=>{dirty.add(what);msg='';after()};
const swap=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]];return true};

const NONE={id:'',name:'시리즈에 없는 작품'},grp=()=>[...C.groups,NONE],inG=(w,g)=>g.id?w.group===g.id:!C.groups.some(x=>x.id===w.group);
const shown=g=>C.works.filter(w=>inG(w,g)&&(!dq||(w.draft||[]).length)&&(!q||(w.title+w.sub+w.year+(w.en||{}).title).toLowerCase().includes(q.toLowerCase())));
function works(){
  return `<div class="tools"><button type="button" class="b go" data-a="new">새 작품 넣기</button><label class="f"><span class="vh">작품 찾기</span><input type="search" id="q" placeholder="제목이나 연도로 찾기" value="${esc(q)}"></label></div>
  ${check('dq',`영문 번역 초안이 있는 작품만 보기 (${C.works.filter(w=>(w.draft||[]).length).length}점)`,dq)}<div id="list">${lists(g=>shown(g))}</div>`}
const lists=list=>grp().map(g=>{const l=list(g);return l.length?`<h2>${esc(g.name)}</h2><ul class="al">${l.map(w=>`<li><button type="button" class="t" data-a="edit" data-id="${w.id}">${w.images[0]?`<img src="${esc(pic(w.images[0]))}" alt="" loading="lazy">`:'<i></i>'}<span><strong>${esc(w.title)}</strong><small>${esc(w.year)||'연도 없음'}${w.images.length?'':', 사진 없음'}${w.hidden?', 숨김':''}${(w.draft||[]).length?', <b class="ask">영문 초안</b>':''}</small></span></button>${q||dq?'':`<button type="button" class="s" data-a="up" data-id="${w.id}" aria-label="${esc(w.title)} 위로">↑</button><button type="button" class="s" data-a="down" data-id="${w.id}" aria-label="${esc(w.title)} 아래로">↓</button>`}</li>`).join('')}</ul>`:''}).join('')||'<p class="dim">찾는 작품이 없습니다.</p>';

function workForm(){const w=edit;return `<form id="wf"><button type="button" class="b" data-a="cancel">← 목록으로</button><h2>${w.isNew?'새 작품':'작품 고치기'}</h2>
  ${pair('title','제목',w,{attr:'required'})}${pair('sub','덧붙일 말',w)}${pair('by','작가 (비우면 김원화)',w)}
  <label class="f"><span>프로젝트 <small>시리즈에 없는 작품은 메뉴에 나오지 않고 첫 화면 맨 아래에 보입니다</small></span><select name="group">${grp().map(g=>`<option value="${g.id}" ${inG(w,g)?'selected':''}>${esc(g.name)}</option>`).join('')}</select></label>
  ${field('year','연도',w.year,'예: 2026')}${pair('size','크기나 길이',w)}${pair('medium','매체',w)}
  <fieldset><legend>사진</legend><p class="dim">맨 앞 사진이 대표 사진입니다. 가로 1000픽셀이 넘으면 화면에 크게 보입니다.</p><ul class="ph">${w.images.map((i,n)=>`<li><img src="${esc(pic(i))}" alt=""><div>${field('cap'+n,`${n+1}번 사진 설명`,i.cap,'비워도 됩니다')}${field('ecap'+n,'사진 설명, 영문'+(i.cap&&(w.draft||[]).includes('cap')?' <b class="ask">번역 초안</b>':''),i.en,'',{attr:'lang="en"'})}<p class="dim">${i.w}×${i.h}${i.w<1000?', 작은 사진':''}</p><div class="btns"><button type="button" class="s" data-a="pup" data-n="${n}" aria-label="앞으로">↑</button><button type="button" class="s" data-a="pdown" data-n="${n}" aria-label="뒤로">↓</button><button type="button" class="b" data-a="pdel" data-n="${n}">빼기</button></div></div></li>`).join('')}</ul><label class="b up">사진 고르기<input type="file" id="file" accept="image/*" multiple></label><p id="fmsg" class="ask" role="status"></p></fieldset>
  <fieldset><legend>영상</legend>${w.videos.map((v,n)=>`<div class="vd">${field('vu'+n,'YouTube나 Vimeo 주소',v.url,'',{attr:'inputmode="url"'})}<div class="two">${field('vt'+n,'영상 제목',v.title)}${field('ev'+n,'영상 제목, 영문',v.en,'',{attr:'lang="en"'})}</div><div class="two">${field('vl'+n,'길이',v.length,'예: 1:05')}</div><button type="button" class="b" data-a="vdel" data-n="${n}">영상 빼기</button></div>`).join('')}<button type="button" class="b" data-a="vadd">영상 넣기</button><p id="vmsg" class="ask" role="status"></p></fieldset>
  ${pair('text','작품 글',w,{area:8})}${pair('from','글의 출처',w)}<p class="dim">빈 줄을 넣으면 문단이 나뉩니다. 전시는 한 줄에 하나씩 적습니다.</p>${pair('shows','전시',w,{area:4,v:lines})}
  <fieldset><legend>보이기</legend>${check('front','첫 화면에도 보이기',w.front)}${check('hidden','홈페이지에서 숨기기',w.hidden)}<p class="dim">숨긴 작품도 GitHub 저장소를 찾아 들어가면 보입니다. 아직 알리면 안 되는 작품은 넣지 말아 주세요.</p></fieldset>${okd(w)}
  <div class="btns end"><button class="b go">저장하기</button>${w.isNew?'':`<button type="button" class="b" data-a="del">${w.sure?'정말 지우기':'작품 지우기'}</button>`}</div></form>`}

const groupsTab=()=>`<p class="dim">여기 순서가 메뉴와 첫 화면의 순서입니다. 메뉴에는 시리즈 제목만 보입니다.</p><form id="gf"><ul class="gl">${C.groups.map((g,n)=>{const k=C.works.filter(w=>w.group===g.id).length;return `<li><div class="two">${field('gn'+n,'시리즈 제목',g.name)}${field('ge'+n,'시리즈 제목, 영문',g.en,'',{attr:'lang="en"'})}</div><div class="two">${field('gy'+n,'기간',g.years,`작품 ${k}점`)}</div><details><summary>시리즈 글${(g.draft||[]).length?' <b class="ask">영문 번역 초안</b>':''}</summary><div class="two">${field('gt'+n,'시리즈 글',g.text,'',{area:7})}${field('gu'+n,'시리즈 글, 영문',g.ent,'',{area:7,attr:'lang="en"'})}</div><div class="two">${field('gf'+n,'글의 출처',g.from)}${field('gg'+n,'글의 출처, 영문',g.enf,'',{attr:'lang="en"'})}</div>${(g.draft||[]).length?check('gk'+n,'영문 초안도 이대로 좋습니다',false):''}</details><div class="btns"><button type="button" class="s" data-a="gup" data-n="${n}" aria-label="${esc(g.name)} 위로">↑</button><button type="button" class="s" data-a="gdown" data-n="${n}" aria-label="${esc(g.name)} 아래로">↓</button>${k?'':`<button type="button" class="b" data-a="gdel" data-n="${n}">지우기</button>`}</div></li>`}).join('')}</ul><div class="btns end"><button class="b go">저장하기</button><button type="button" class="b" data-a="gadd">프로젝트 넣기</button></div></form>`;

function textsTab(){if(edit){const t=edit;return `<form id="tf"><button type="button" class="b" data-a="cancel">← 목록으로</button><h2>${t.isNew?'새 글':'글 고치기'}</h2>
  <label class="f"><span>종류</span><select name="kind">${['비평','전시 글'].map(k=>`<option ${k===t.kind?'selected':''}>${k}</option>`).join('')}</select></label>
  ${pair('title','제목',t,{attr:'required'})}${pair('writer','필자',t)}${pair('bio','필자 소개',t)}${pair('source','실린 곳',t)}${field('year','연도',t.year)}${pair('intro','짧은 소개',t,{area:5})}<p class="dim">전문은 실어도 된다는 허락을 받은 뒤에 넣어 주세요.</p>${pair('full','전문',t,{area:6})}
  <fieldset><legend>다룬 작품</legend><div class="picks">${C.works.map(w=>`<label class="c"><input type="checkbox" name="w" value="${w.id}" ${t.works.includes(w.id)?'checked':''}><span>${esc(w.title)}</span></label>`).join('')}</div></fieldset>${okd(t)}
  <div class="btns end"><button class="b go">저장하기</button>${t.isNew?'':`<button type="button" class="b" data-a="tdel">${t.sure?'정말 지우기':'글 지우기'}</button>`}</div></form>`}
  return `<div class="tools"><button type="button" class="b go" data-a="tnew">새 글 넣기</button></div><ul class="al">${C.texts.map(t=>`<li><button type="button" class="t" data-a="tedit" data-id="${t.id}"><span><strong>${esc(t.title)}</strong><small>${esc(t.writer)}, ${esc(t.kind)}${t.year?', '+esc(t.year):''}${(t.draft||[]).length?', <b class="ask">영문 초안</b>':''}</small></span></button></li>`).join('')}</ul>`}

const aboutTab=()=>`<form id="af">${pair('bio','작가 소개',C.site,{area:9})}<p class="dim">빈 줄을 넣으면 문단이 나뉩니다. 전시는 한 줄에 하나씩, 연도부터 적습니다.</p>${pair('shows','주요 전시',C.site,{area:10,v:lines})}${okd(C.site)}<div class="btns end"><button class="b go">저장하기</button></div></form>`;

function draw(){
  const n=dirty.size;
  el.innerHTML=`<div class="admin"><h1>관리 페이지</h1>${app.live?'':`<p class="dim intro">연습용입니다. 저장하면 이 시안에만 바로 보이고, 창을 닫으면 처음으로 돌아갑니다.</p>`}
  <div class="pub"><p role="status">${msg||(n?`바뀐 것 ${n}가지: ${[...dirty].map(esc).join(', ')}`:'바뀐 것이 없습니다.')}</p><button type="button" class="b go" data-a="publish" ${n?'':'disabled'}>홈페이지에 올리기</button></div>
  <div class="tabs" role="tablist">${[['works','작품'],['groups','프로젝트'],['texts','글'],['about','소개'],['help','쓰는 법']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${k===tab}" data-a="tab" data-id="${k}">${t}</button>`).join('')}</div>
  <div class="pane">${tab==='works'?(edit?workForm():works()):tab==='groups'?groupsTab():tab==='texts'?textsTab():tab==='about'?aboutTab():help()}</div></div>`}
const help=()=>`<div class="help"><h2>새 작품을 올리는 순서</h2><ol><li><strong>새 작품 넣기</strong>를 누르고 제목, 프로젝트, 연도를 적습니다. 오른쪽 칸에는 영문을 적습니다. 영문을 비우면 영어 화면에도 한국어가 보입니다.</li><li><strong>사진 고르기</strong>로 휴대폰이나 컴퓨터의 사진을 넣습니다. 큰 사진은 알맞은 크기로 줄어듭니다.</li><li>영상은 YouTube나 Vimeo 주소를 붙여 넣습니다.</li><li><strong>저장하기</strong>를 누르고 미리 봅니다.</li><li><strong>홈페이지에 올리기</strong>를 누르면 몇 분 안에 바뀝니다.</li></ol>
  <h2>작가님만 고칠 수 있는 까닭</h2><p>공개한 뒤에는 작가님 GitHub 계정에서 만든 열쇠(긴 비밀 글자)를 이 페이지에 한 번 넣습니다. 열쇠가 없는 사람은 이 주소를 알아도 아무것도 올리지 못합니다. 열쇠는 이 홈페이지 하나만 고칠 수 있게 만들고, 작가님 기기에만 저장됩니다. 기기를 잃어버리면 GitHub에서 열쇠를 없애면 됩니다.</p>${app.live?'<button type="button" class="b" data-a="forget">이 기기에서 열쇠 지우기</button>':''}</div>`;

// 입력하던 내용을 edit 에 담아 둔다 (사진을 넣거나 순서를 바꿔도 지워지지 않게)
function keep(){const f=el.querySelector('#wf');if(f&&edit){const d=new FormData(f),g=k=>(d.get(k)||'').trim();
    for(const k of ['title','sub','by','group','year','size','medium','text','from']){const v=g(k).replace(/\r/g,'');if(k==='text'&&v!==edit.text)edit.draft=(edit.draft||[]).filter(x=>x!=='text_ko');edit[k]=v}keepEn(edit,g,['title','sub','by','size','medium','text','from','shows'],['shows']);if(d.has('okd'))edit.draft=[];
    edit.shows=split(g('shows'));edit.front=d.has('front');edit.hidden=d.has('hidden');
    edit.images.forEach((i,n)=>{i.cap=g('cap'+n);const e=g('ecap'+n);if(e!==(i.en||'')){i.en=e;edit.draft=(edit.draft||[]).filter(x=>x!=='cap')}});edit.videos.forEach((v,n)=>{v.url=g('vu'+n);v.title=g('vt'+n);v.en=g('ev'+n);v.length=g('vl'+n)})}
  const t=el.querySelector('#tf');if(t&&edit){const d=new FormData(t);for(const k of ['kind','title','writer','bio','source','year','intro','full'])edit[k]=(d.get(k)||'').trim();edit.works=d.getAll('w');keepEn(edit,k=>(d.get(k)||'').trim(),['title','writer','bio','source','intro','full']);if(d.has('okd'))edit.draft=[]}
  const p=el.querySelector('#gf');if(p){const d=new FormData(p);C.groups.forEach((g,n)=>{const a=(d.get('gn'+n)||'').trim()||g.name,b=(d.get('gy'+n)||'').trim();if(a!==g.name||b!==g.years){g.name=a;g.years=b;dirty.add('프로젝트')}const c=(d.get('ge'+n)||'').trim();if(c!==(g.en||'')){g.en=c;dirty.add('프로젝트')}for(const [f,k] of [['gt','text'],['gu','ent'],['gf','from'],['gg','enf']]){const v=(d.get(f+n)||'').replace(/\r/g,'').trim();if(v!==(g[k]||'')){g[k]=v;dirty.add('프로젝트');if(k==='ent')g.draft=[]}}if(d.has('gk'+n)){g.draft=[];dirty.add('프로젝트')}})}}

const read=file=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>{const m=new Image;m.onload=()=>{const k=Math.min(1,2000/Math.max(m.naturalWidth,m.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(m.naturalWidth*k);c.height=Math.round(m.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);ok({src:c.toDataURL('image/jpeg',.85),w:c.width,h:c.height,cap:''})};m.onerror=no;m.src=r.result};r.onerror=no;r.readAsDataURL(file)});

const acts={
  tab:b=>{tab=b.dataset.id;edit=null},cancel:()=>{edit=null},
  new:()=>{edit={isNew:1,id:uid('n'),group:C.groups[0].id,title:'',sub:'',by:'',en:{},draft:[],year:String(new Date().getFullYear()),medium:'',size:'',shows:[],text:'',from:'',images:[],videos:[],open:[],front:true,hidden:false}},
  edit:b=>{edit=structuredClone(C.works.find(w=>w.id===b.dataset.id))},
  up:b=>move(b,-1),down:b=>move(b,1),
  pup:b=>{swap(edit.images,+b.dataset.n,-1)},pdown:b=>{swap(edit.images,+b.dataset.n,1)},pdel:b=>{edit.images.splice(+b.dataset.n,1)},
  vadd:()=>{edit.videos.push({url:'',title:'',en:'',length:''})},vdel:b=>{edit.videos.splice(+b.dataset.n,1)},
  del:()=>{if(!edit.sure){edit.sure=1;return}C.works=C.works.filter(w=>w.id!==edit.id);C.texts.forEach(t=>t.works=t.works.filter(i=>i!==edit.id));mark('작품 지움');edit=null},
  gup:b=>{if(swap(C.groups,+b.dataset.n,-1))mark('프로젝트 순서')},gdown:b=>{if(swap(C.groups,+b.dataset.n,1))mark('프로젝트 순서')},
  gadd:()=>{C.groups.push({id:uid('g'),name:'새 프로젝트',en:'New project',years:''});mark('프로젝트')},gdel:b=>{C.groups.splice(+b.dataset.n,1);mark('프로젝트')},
  tnew:()=>{edit={isNew:1,id:uid('t'),kind:'비평',title:'',writer:'',bio:'',source:'',year:'',intro:'',full:'',en:{},draft:[],works:[]}},
  tedit:b=>{edit=structuredClone(C.texts.find(t=>t.id===b.dataset.id))},
  tdel:()=>{if(!edit.sure){edit.sure=1;return}C.texts=C.texts.filter(t=>t.id!==edit.id);mark('글 지움');edit=null},
  publish:()=>{if(app.live){const b=el.querySelector('[data-a=publish]');b.disabled=true;el.querySelector('.pub p').textContent='올리는 중입니다. 이 화면을 닫지 말아 주세요.';return app.live.publish(C,[...dirty]).then(()=>{dirty.clear();msg='올렸습니다. 몇 분 안에 홈페이지가 바뀝니다.'},e=>{msg=esc(e.message)})}msg='시안이라 올라가지는 않습니다. 공개한 뒤에는 이 단추가 홈페이지를 바꿉니다.'},
  forget:()=>app.live.forget()
};
const move=(b,d)=>{const w=C.works.find(x=>x.id===b.dataset.id),L=C.works.filter(x=>x.group===w.group),o=L[L.indexOf(w)+d];if(!o)return;const i=C.works.indexOf(w),j=C.works.indexOf(o);[C.works[i],C.works[j]]=[o,w];mark('작품 순서')};

async function click(e){const b=e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,id=b.dataset.id,n=b.dataset.n;keep();const y=scrollY;await acts[a](b);draw();
  if(['new','edit','tnew','tedit','cancel','tab'].includes(a)){el.querySelector('.tabs').scrollIntoView();const h=el.querySelector('.pane h2,.pane input');if(h&&a!=='tab'){h.tabIndex=h.tabIndex<0?-1:h.tabIndex;h.focus({preventScroll:true})}}
  else{scrollTo(0,y);const s=el.querySelector(`[data-a="${a}"]${id?`[data-id="${id}"]`:''}${n?`[data-n="${n}"]`:''}`);if(s)s.focus({preventScroll:true})}}
function submit(e){e.preventDefault();const f=e.target.id;keep();
  if(f==='wf'){const bad=edit.videos.findIndex(v=>v.url&&!video(v.url));if(bad>=0){draw();el.querySelector('#vmsg').textContent=`${bad+1}번 영상 주소를 읽지 못했습니다. YouTube나 Vimeo의 영상 주소를 넣어 주세요.`;el.querySelector(`[name=vu${bad}]`).focus();return}
    edit.videos=edit.videos.filter(v=>v.url).map(v=>({...v,url:/^https?:/.test(v.url)?v.url.replace(/^http:/,'https:'):'https://'+v.url}));
    const w=edit,old=C.works.find(x=>x.id===w.id);if(old)w.open=(w.open||[]).filter(k=>old[k]===w[k]); // 고친 칸은 '확인 중' 표시를 뗀다
    const isNew=w.isNew;delete w.isNew;delete w.sure;
    if(isNew){const i=C.works.findIndex(x=>x.group===w.group);C.works.splice(i<0?C.works.length:i,0,w)}else C.works[C.works.findIndex(x=>x.id===w.id)]=w;
    edit=null;mark(`〈${w.title}〉`);msg=`저장했습니다: 〈${esc(w.title)}〉. <a href="#/w/${w.id}">미리 보기</a>`}
  if(f==='tf'){const t=edit,isNew=t.isNew;delete t.isNew;delete t.sure;if(isNew)C.texts.unshift(t);else C.texts[C.texts.findIndex(x=>x.id===t.id)]=t;edit=null;mark(`「${t.title}」`);msg='글을 저장했습니다. <a href="#/texts">미리 보기</a>'}
  if(f==='gf'){mark('프로젝트');msg='프로젝트를 저장했습니다. 메뉴에서 볼 수 있습니다.'}
  if(f==='af'){const d=new FormData(e.target);C.site.bio=d.get('bio').trim();C.site.shows=split(d.get('shows'));keepEn(C.site,k=>(d.get(k)||'').trim(),['bio','shows'],['shows']);if(d.has('okd'))C.site.draft=[];mark('소개');msg='소개를 저장했습니다. <a href="#/about">미리 보기</a>'}
  draw();scrollTo(0,0);el.querySelector('.pub a,.pub button')?.focus({preventScroll:true})}
async function change(e){if(e.target.name==='dq'){dq=e.target.checked;draw();el.querySelector('[name=dq]').focus({preventScroll:true});return}if(e.target.id!=='file')return;keep();const files=[...e.target.files],bad=[];el.querySelector('#fmsg').textContent='사진을 넣는 중입니다.';
  for(const f of files)try{edit.images.push(await read(f))}catch{bad.push(f.name)}
  const y=scrollY;draw();scrollTo(0,y);if(bad.length)el.querySelector('#fmsg').textContent=`열지 못한 사진: ${bad.join(', ')}. JPG나 PNG로 다시 넣어 주세요.`}
function input(e){if(e.target.id!=='q')return;q=e.target.value;el.querySelector('#list').innerHTML=lists(shown)}

let wired=null;
KW.admin={dirty,mount(view,a,cb){el=view;app=a;C=a.content;after=cb;if(wired!==view){wired=view;const on=(t,f)=>view.addEventListener(t,e=>{if(view.querySelector('.admin'))f(e)});on('click',click);on('submit',submit);on('change',change);on('input',input)}draw()}};
}
