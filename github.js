// 관리 페이지가 GitHub에 올리는 부분. 사진과 content.json 을 커밋 하나로 묶는다.
(function(root){
const API='https://api.github.com';
function client({owner,repo,branch='main',token,fetch:f=root.fetch.bind(root)}){
  const call=async(path,method='GET',body)=>{
    const r=await f(`${API}/repos/${owner}/${repo}${path}`,{method,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${token}`,'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
    if(!r.ok){const e=new Error({401:'열쇠가 맞지 않거나 기한이 지났습니다. 새 열쇠를 넣어 주세요.',403:'이 열쇠로는 홈페이지를 고칠 수 없습니다. 열쇠의 권한을 확인해 주세요.',404:'홈페이지 저장소를 찾지 못했습니다. 열쇠를 만들 때 저장소를 골랐는지 확인해 주세요.',409:'conflict',422:'conflict'}[r.status]||`GitHub가 응답하지 않습니다 (${r.status}). 잠시 뒤 다시 눌러 주세요.`);e.status=r.status;throw e}
    return r.status===204?null:r.json()};
  const b64=s=>{const u=new TextEncoder().encode(s);let o='';for(let i=0;i<u.length;i+=32768)o+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(o)};
  const un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
  const head=async()=>(await call(`/git/ref/heads/${branch}`)).object.sha;
  return{
    async load(){const sha=await head(),t=await call(`/git/trees/${sha}?recursive=1`),n=t.tree.find(x=>x.path==='content.json');if(!n)throw new Error('content.json 이 저장소에 없습니다.');const b=await call(`/git/blobs/${n.sha}`);return{content:JSON.parse(un64(b.content)),head:sha}},
    // files: [{path, base64}], base: 불러올 때의 커밋. 그 사이 다른 기기에서 올렸으면 멈춘다.
    async save({content,files=[],base,message,who}){
      if(await head()!==base)throw Object.assign(new Error('다른 기기에서 먼저 올린 내용이 있습니다. 새로 불러온 뒤 다시 고쳐 주세요.'),{status:409});
      const tree=[];
      for(const x of files)tree.push({path:x.path,mode:'100644',type:'blob',sha:(await call('/git/blobs','POST',{content:x.base64,encoding:'base64'})).sha});
      tree.push({path:'content.json',mode:'100644',type:'blob',sha:(await call('/git/blobs','POST',{content:b64(JSON.stringify(content,null,1)),encoding:'base64'})).sha});
      const c=await call(`/git/commits/${base}`),t=await call('/git/trees','POST',{base_tree:c.tree.sha,tree});
      const n=await call('/git/commits','POST',{message:message||'홈페이지 내용 고침',tree:t.sha,parents:[base],...(who?{author:who,committer:who}:{})});
      try{await call(`/git/refs/heads/${branch}`,'PATCH',{sha:n.sha,force:false})}catch(e){if(e.message==='conflict')e.message='다른 기기에서 먼저 올린 내용이 있습니다. 새로 불러온 뒤 다시 고쳐 주세요.';throw e}
      return n.sha}
  }}
// 새로 넣은 사진(data:)을 파일로 떼어 낸다
function pack(content){const c=JSON.parse(JSON.stringify(content)),files=[];
  for(const w of c.works)for(const i of w.images){const m=/^data:image\/jpeg;base64,(.+)$/.exec(i.src);if(!m)continue;i.src=`img/${w.id}-${Date.now().toString(36)}${files.length}.jpg`;files.push({path:i.src,base64:m[1]})}
  return{content:c,files}}
root.KWGitHub={client,pack};
if(typeof module!=='undefined')module.exports=root.KWGitHub;
})(typeof globalThis!=='undefined'?globalThis:this);
