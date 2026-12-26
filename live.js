// 실제 홈페이지의 관리 페이지: 열쇠를 받아 내용을 불러오고, 고친 것을 GitHub에 올린다.
{
const view=document.querySelector('main'),conf=document.documentElement.dataset,KEY='kw-key';
const store={get(){try{return localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||''}catch{return ''}},set(k,keep){try{(keep?localStorage:sessionStorage).setItem(KEY,k)}catch{}},del(){try{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY)}catch{}}};
const gate=(m='')=>{view.innerHTML=`<div class="admin gate"><h1>관리 페이지</h1><p class="dim intro">작가님만 쓰는 화면입니다.</p><form id="key"><label class="f"><span>GitHub 열쇠</span><input type="password" name="k" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><label class="c"><input type="checkbox" name="keep" checked><span>이 기기에서 기억하기</span></label><p class="ask" role="status">${KW.esc(m)}</p><div class="btns"><button class="b go">열기</button></div></form></div>`;
  view.querySelector('#key').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target),k=d.get('k').trim();open(k,()=>store.set(k,d.has('keep')))})};
async function open(token,ok){
  const note=view.querySelector('[role=status]');if(note)note.textContent='불러오는 중입니다.';else view.innerHTML='<div class="admin"><h1>관리 페이지</h1><p class="dim intro">불러오는 중입니다.</p></div>';
  const git=KWGitHub.client({owner:conf.owner,repo:conf.repo,branch:conf.branch||'main',token});
  try{
    let {content,head}=await git.load();if(ok)ok();
    const fresh={}; // 방금 올린 사진: 홈페이지가 새로 만들어질 때까지 이 화면에서 바로 보인다
    KW.app={content,at:{},name:{ko:'관리 페이지, 김원화',en:'Admin, Kim Wonhwa'},note:{ko:'미리 보기입니다. 아직 올리지 않은 내용도 보입니다. <a href="#/admin">관리 페이지로 돌아가기</a>',en:'Preview, including changes not yet uploaded. <a href="#/admin">Back to admin</a>'},
      src:i=>fresh[i.src]||(/^data:/.test(i.src)?i.src:'/'+i.src),
      live:{async publish(C,what){
          // 고친 기록에 작가님의 진짜 메일 주소가 남지 않게 GitHub의 가림 주소만 쓴다
          if(!/@users\.noreply\.github\.com$/.test(conf.email||''))throw new Error('메일 주소를 가리는 설정이 빠져 있어서 올리지 않았습니다. 클로드에게 알려 주세요.');
          const {content:out,files}=KWGitHub.pack(C);
          head=await git.save({content:out,files,base:head,who:{name:conf.owner,email:conf.email},message:`홈페이지 고침: ${what.join(', ')}`.slice(0,200)});
          C.works.forEach((w,a)=>w.images.forEach((i,b)=>{const n=out.works[a].images[b].src;if(n!==i.src){fresh[n]=i.src;i.src=n}}))},
        forget(){store.del();KW.admin.dirty.clear();location.replace('/admin/')}}};
    addEventListener('beforeunload',e=>{if(KW.admin.dirty.size)e.preventDefault()});
    if(!location.hash)history.replaceState(null,'','#/admin');
    KW.start();
  }catch(e){if(e.status===401||e.status===403||e.status===404)store.del();gate(e instanceof TypeError?'인터넷 연결을 확인하고 다시 눌러 주세요.':e.message)}
}
const k=store.get();if(k)open(k);else gate();
}
