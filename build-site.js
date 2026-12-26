// node build-site.js  => _site/ (실제 홈페이지). content.json 이 바뀌면 GitHub가 이 파일을 돌려 모든 화면을 새로 만든다.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),K=require('./render.js');
const R=__dirname+'/',OUT=(process.argv[2]||R+'_site')+'/',C=JSON.parse(fs.readFileSync(R+'content.json','utf8')),conf=JSON.parse(fs.readFileSync(R+'site.config.json','utf8'));
const {esc,video}=K,read=f=>fs.readFileSync(R+f,'utf8'),SITE=conf.address.replace(/\/$/,''),LANG=conf.english===false?['ko']:['ko','en']; // site.config.json 의 "english": false 면 한국어만 만든다
// 자료 검사: 잘못된 자료면 멈추고, 홈페이지는 이전 모습 그대로 남는다
const bad=[];for(const [n,l] of [['works',C.works],['groups',C.groups],['texts',C.texts]]){const ids=l.map(x=>x.id);if(new Set(ids).size!==ids.length)bad.push(n+' 번호가 겹침');ids.forEach(i=>/^[a-z0-9-]+$/.test(i)||bad.push(n+' 번호 '+i))}
for(const w of C.works){if(!w.title)bad.push(w.id+' 제목 없음');for(const i of w.images)if(!/^img\/[\w./-]+$/.test(i.src)||i.src.includes('..')||!fs.existsSync(R+i.src))bad.push(w.id+' 사진 '+String(i.src).slice(0,60))}
if(bad.length){console.error('자료에 문제가 있습니다:\n'+bad.join('\n'));process.exit(1)}
fs.rmSync(OUT,{recursive:true,force:true});
const write=(f,s)=>{fs.mkdirSync(path.dirname(OUT+f),{recursive:true});fs.writeFileSync(OUT+f,s)};
const asset=f=>{const s=read(f),h=crypto.createHash('sha256').update(s).digest('hex').slice(0,10);write('assets/'+f,s);return `/assets/${f}?v=${h}`};
const A=Object.fromEntries(['style.css','render.js','site.js','admin.js','github.js','live.js'].map(f=>[f,asset(f)]));
write('assets/icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32"/><circle cx="16" cy="16" r="8" fill="#ff4a33"/></svg>');
const at={ko:r=>'/'+(r?r+'/':''),en:r=>'/en/'+(r?r+'/':'')},opts=l=>({lang:l,href:at[l],base:'/',alt:LANG.length>1?at[l==='ko'?'en':'ko']:null,posters:true}),P={ko:K.make(C,opts('ko')),en:K.make(C,opts('en'))};
const cut=s=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>150?s.slice(0,149).replace(/\s\S*$/,'')+'…':s};
const FONT='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@300;400;500;600&amp;display=swap">';
const json=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`;
const shell=(p,l,bar,main)=>`<div class="page"><header class="bar">${bar}</header>\n<main>${main}</main><div class="foot">${p.foot()}</div></div>\n<div class="veil"></div><aside class="menu" id="menu" aria-label="${p.L.pmenu}"><button type="button" class="shut">${p.L.close}</button><div>${p.menu()}</div></aside>`;
const urls=[];
function page(r,l){
  const p=P[l],c=p.C,g=p.page(r);if(!g.found)throw Error('화면 없음 '+r);
  const [a,b]=r.split('/'),w=a==='w'&&c.works.find(x=>x.id===b),s=a==='p'&&c.groups.find(x=>x.id===b),name=c.site.name;
  const title=s?(l==='ko'?`${s.name} 시리즈, ${name}`:`${s.name}, series by ${name}`):g.title?`${g.title}, ${name}`:l==='ko'?`${name} ${(C.site.en||{}).name||''}`.trim():`${name}, media artist`;
  const desc=cut(w?(w.text||[w.year,w.medium,w.size].filter(Boolean).join(', ')):s?(s.text||`${name}, ${s.name}`):a==='videos'?`${name}, ${p.L.vids(new Set(p.seen.flatMap(x=>x.videos.map(v=>v.url))).size)}`:a==='texts'?`${name}, ${p.L.writing}`:c.site.bio);
  const pics=(w?[w]:s?p.seen.filter(x=>x.group===b):[]).flatMap(x=>x.images),im=(pics.find(i=>i.w>=600)||{}).src||conf.cover,url=SITE+at[l](r);
  const ld=w?{'@context':'https://schema.org','@type':'VisualArtwork',name:w.title,url,creator:w.by?{'@type':'PerformingGroup',name:w.by}:{'@type':'Person',name},...(w.year?{dateCreated:w.year}:{}),...(w.medium?{artMedium:w.medium}:{}),...(w.images[0]?{image:SITE+'/'+w.images[0].src}:{})}
    :r===''||a==='about'?{'@context':'https://schema.org','@type':'Person',name,alternateName:l==='ko'?(C.site.en||{}).name:C.site.name,jobTitle:l==='ko'?'미디어 아티스트':'Media artist',url:SITE+'/',sameAs:C.site.links.map(x=>K.okUrl(x.url)).filter(Boolean)}:null;
  write((l==='en'?'en/':'')+(r?r+'/':'')+'index.html',`<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#000000">
<link rel="canonical" href="${esc(url)}">${LANG.map(x=>`<link rel="alternate" hreflang="${x}" href="${esc(SITE+at[x](r))}">`).join('')}<link rel="alternate" hreflang="x-default" href="${esc(SITE+at.ko(r))}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(SITE+'/'+im)}"><meta property="og:locale" content="${l==='ko'?'ko_KR':'en_US'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">${FONT}
<link rel="stylesheet" href="${A['style.css']}">${ld?json(ld):''}</head><body>
${shell(p,l,p.bar(r),g.html)}
<script src="${A['render.js']}"></script><script src="${A['site.js']}"></script></body></html>
`);
  urls.push(r)}
const routes=['','videos','texts','about',...P.ko.groups.map(g=>'p/'+g.id),...P.ko.seen.map(w=>'w/'+w.id)];
for(const r of routes)for(const l of LANG)page(r,l);
// 없는 주소
const lost=`<header class="top"><h1>찾는 화면이 없습니다</h1><p><a href="/">첫 화면으로</a></p>${LANG.length>1?'<p lang="en">Page not found. <a href="/en/">Back to home</a></p>':''}</header>`;
write('404.html',`<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><title>${esc(C.site.name)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="/assets/icon.svg" type="image/svg+xml">${FONT}<link rel="stylesheet" href="${A['style.css']}"></head><body>\n${shell(P.ko,'ko',P.ko.bar('404'),lost).replace('href="/en/404/"','href="/en/"')}\n<script src="${A['render.js']}"></script><script src="${A['site.js']}"></script></body></html>\n`);
// 관리 페이지: 이 사이트와 GitHub 말고는 아무 데도 이어지지 않게 막아 둔다
const CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://i.ytimg.com; connect-src https://api.github.com; frame-src https://www.youtube-nocookie.com https://player.vimeo.com; form-action 'none'; base-uri 'none'";
write('admin/index.html',`<!DOCTYPE html>
<html lang="ko" data-owner="${esc(conf.owner)}" data-repo="${esc(conf.repo)}" data-branch="${esc(conf.branch)}" data-email="${esc(conf.noreply||'')}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><title>관리 페이지, 김원화</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><link rel="icon" href="/assets/icon.svg" type="image/svg+xml">${FONT}
<link rel="stylesheet" href="${A['style.css']}"></head><body>
<div class="page desk"><header class="bar">${P.ko.bar('admin').replace(/<a class="lang"[^]*?<\/a>/,'')}</header><main></main><div class="foot"></div></div>
<div class="veil"></div><aside class="menu" id="menu" aria-label="프로젝트 메뉴"><button type="button" class="shut">닫기</button><div></div></aside>
${['render.js','admin.js','github.js','site.js','live.js'].map(f=>`<script src="${A[f]}"></script>`).join('')}</body></html>
`);
write('robots.txt',`User-agent: *\nDisallow: /admin/\nSitemap: ${SITE}/sitemap.xml\n`);
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${routes.flatMap(r=>LANG.map(l=>`<url><loc>${esc(SITE+at[l](r))}</loc>${LANG.map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${esc(SITE+at[x](r))}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
for(const u of new Set([conf.cover,...C.works.filter(w=>!w.hidden).flatMap(w=>w.images.map(i=>i.src))])){fs.mkdirSync(path.dirname(OUT+u),{recursive:true});fs.copyFileSync(R+u,OUT+u)}
console.log(`화면 ${urls.length+2}개를 만들었습니다.`);
