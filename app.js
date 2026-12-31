'use strict';
const {brand:B,contact:C,works:W,services:S,articles:A,ui:U,faq:F,tools:T}=window.STUDIO;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const modal=$('#modal'), app=$('#app');
const read=(key,initial)=>{try{return JSON.parse(localStorage.getItem('alo:'+key))??initial}catch{return initial}};
const store=(key,x)=>{try{localStorage.setItem('alo:'+key,JSON.stringify(x))}catch{}};
let en=!!read('en',false), filter='all', limit=6, current=-1, promptEvent, timer, section='home', zoom=false;
const favorites=new Set(read('favorites',[])), seen=new Set(read('seen',[]));
const icons={
 search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
 menu:'M3 6h18M7 12h14M3 18h18', close:'M6 6l12 12M6 18 18 6',
 pen:'M12 19 5 4l15 7 2 6-5 5z M5 4l7 7 M15.5 13.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M13 20l7-7',
 arrow:'M19 18 5 5M5 17V5h12', go:'M20 12H4m7-7-7 7 7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 star:'M12 1Q12 12 23 12Q12 12 12 23Q12 12 1 12Q12 12 12 1Z',
 down:'M5 9l7 7 7-7', up:'M5 14l7-7 7 7', next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',
 heart:'M20.5 5.8C18.2 3 14 3.4 12 6 10 3.4 5.8 3 3.5 5.8.1 10 3 14 12 21c9-7 12-11 8.5-15.2Z',
 eye:'M1 12q11-17 22 0-11 17-22 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 share:'M9 11l7-4M9 13l7 4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 zoom:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
 mail:'M2 5h20v14H2zM2 6l10 8L22 6',bell:'M3 17h18q-3-2-3-8a6 6 0 0 0-12 0q0 6-3 8M10 20q2 3 4 0',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 plus:'M4 12h16M12 4v16', home:'M3 10l9-7 9 7v11h-6v-7H9v7H3Z'
};
const icon=k=>`<svg class="i i-${k}" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const raw=x=>Array.isArray(x)?x[+en]||x[0]:x;
const txt=x=>esc(raw(x)), t=k=>txt(U[k]), num=x=>Number(x).toLocaleString(en?'en-US':'fa-IR');
const asset=s=>esc(window.PREVIEW?.[s]||s);
const btn=(act,ic,label=act,show=false,cl='round')=>`<button type="button" class="${cl}" data-do="${act}" title="${t(label)}" aria-label="${t(label)}">${ic?icon(ic):''}${show?t(label):''}</button>`;
const title=(k,l=k)=>`<div class="heading"><small>${icon('star')}${t(l+'Label')}</small><h2>${t(k)}</h2></div>`;
const image=(path,alt,attr='')=>`<img src="${asset(path)}" alt="${txt(alt)}" ${attr}>`;
const nav=['home','portfolio','services','about','blog'];
const navlinks=keys=>keys.map(k=>`<a href="#${k}" data-link="${k}">${t(k)}</a>`).join('');
const categories=()=>[...new Set(W.map(w=>raw(w.category)))];
const contacts=()=>{
 const links={};if(C.phone)links[C.phone]='tel:'+C.phone.replace(/[^\d+]/g,'');
 if(C.whatsapp)links.WhatsApp='https://wa.me/'+C.whatsapp.replace(/\D/g,'');
 if(C.email)links[C.email]='mailto:'+C.email;
 for(const k of ['Telegram','Instagram','Eitaa','Rubika','Bot'])if(/^https:\/\//i.test(C[k]))links[k]=C[k];
 return Object.entries(links).map(([k,v])=>`<a dir="ltr" href="${esc(v)}" rel="noopener noreferrer" target="_blank">${k==='Eitaa'?t('eitaa'):esc(k)} ${icon('arrow')}</a>`).join('');
};
const formMode=/^[a-z0-9]{6,30}$/i.test(C.formspreeId)?'send':C.whatsapp?'wa':C.email?'email':'draft';
function render(){
 const root=document.documentElement;root.dir=en?'ltr':'rtl'; root.lang=en?'en':'fa';
 document.title=raw(B.name)+' | '+raw(B.tag); $('meta[name=description]').content=raw(B.description);
 app.innerHTML=`<div class="progress"></div><div id="home"></div>
 <header class="wrap glass"><a class="brand" href="#home">${image(B.logo,B.name)}</a>
 <nav>${navlinks(nav)}</nav><div class="actions">${btn('language','globe','lang',true,'lang')}${btn('search','search')}
 <a href="#contact" class="btn outline">${icon('pen')}${t('order')}</a>${btn('menu','menu')}</div></header>
 <main><div class="scene"><div class="waves"></div><div class="wrap hero">
 <div class="intro"><div class="eyebrow">${icon('star')}${txt(B.tag)}</div>
 <h1>${txt(B.headline)}<br><span>${txt(B.gold)}</span></h1><p>${txt(B.description)}</p>
 <div class="buttons"><a class="btn gold" href="#contact">${t('start')}${icon('arrow')}</a><a class="btn glass" href="#portfolio">${icon('grid')}${t('explore')}</a></div></div>
 <div class="visual" aria-hidden="true"><div class="orb"><i class="orbit o1"></i><i class="orbit o2"></i><i class="orbit o3"></i>
 ${image(B.disc,'','class="medal" fetchpriority="high"')}<div class="mark">${image(B.logo,'','fetchpriority="high"')}<b>${esc(B.wordmark)}</b><em>✧</em></div>
 <i class="flare f1"></i><i class="flare f2"></i><i class="flare f3"></i><i class="bead b1"></i><i class="bead b2"></i><i class="bead b3"></i></div></div>
 <a class="scroll" aria-label="${t('portfolio')}" href="#portfolio"><i></i>${icon('down')}</a></div></div>
 <section id="portfolio" class="wrap"><div class="row">${title('selected','work')}<div class="filters"></div></div><div class="grid" id="gallery"></div><div id="more"></div></section>
 <section id="services" class="wrap">${title('services','service')}<div class="grid services">${S.map((s,i)=>`<article class="glass">${icon(['pen','layers','grid','star'][i%4])}<h3>${txt(s.title)}</h3><p>${txt(s.detail)}</p>${s.sample && s.price?`<small>${t('sample')}</small><br>`:''}<a href="#contact" data-service="${i}">${s.price?`${t('from')} ${num(s.price)} ${t('toman')}`:t('inquire')}${icon('arrow')}</a></article>`).join('')}</div></section>
 <section id="about" class="wrap"><div class="story glass"><div>${title('about')}<p>${txt(B.bio)}</p>${raw(B.stats)?`<strong>${txt(B.stats)}</strong>`:''}${btn('bio','go','bio',true,'link')}</div><div class="stamp">${image(B.logo,B.name,'loading="lazy"')}</div></div></section>
 <section id="blog" class="wrap">${title('blog')}${raw(B.announcement)?`<p class="announcement glass">${icon('bell')}${txt(B.announcement)}</p>`:''}<div class="grid posts">${A.map((a,i)=>`<button class="glass" data-do="article:${i}"><span>0${i+1} &nbsp; / &nbsp; ${num(Math.ceil(raw(a.body).split(/\s+/).length/180))} ${t('minute')}</span><h3>${txt(a.title)}</h3>${icon('arrow')}</button>`).join('')}</div></section>
 <div class="wrap split"><section id="tools">${title('tools','tool')}${T.map(x=>`<a class="resource glass" href="${asset(x.file)}" download="${esc(x.file)}">${txt(x.title)}${icon('download')}</a>`).join('')}</section>
 <section id="faq">${title('faq')}${F.map(f=>`<details><summary>${txt(f.question)}${icon('plus')}</summary><p>${txt(f.answer)}</p></details>`).join('')}</section></div>
 <section id="contact" class="wrap"><div class="glass split contact"><div>${title('order','contact')}<h3>${t('quote')}</h3><div class="socials">${contacts()}</div></div>
 <form id="brief"><label>${t('name')}<input name="name" required maxlength="90" autocomplete="name" dir="auto" pattern=".*\\S.*"></label><label>${t('reply')}<input name="reply" required maxlength="120" dir="auto" pattern=".*\\S.*"></label>
 <label>${t('type')}<select name="type">${S.map(s=>`<option>${txt(s.title)}</option>`).join('')}<option>${t('other')}</option></select></label>
 <label>${t('message')}<textarea name="message" dir="auto" rows="4" required maxlength="1000"></textarea><small dir="ltr">${num(0)} / ${num(1000)}</small></label>
 ${formMode==='draft'?`<p>${t(/^https:\/\/eitaa\.com\//i.test(C.Eitaa)?'eitaaHint':'preview')}</p>`:''}<button class="btn gold">${t(formMode)}${icon(formMode==='draft'?'copy':'arrow')}</button>${formMode==='draft'&&/^https:\/\/eitaa\.com\//i.test(C.Eitaa)?`<a class="btn outline" target="_blank" rel="noopener noreferrer" href="${esc(C.Eitaa)}">${t('openEitaa')}${icon('arrow')}</a>`:''}<output></output></form></div></section></main>
 <footer class="wrap"><div class="row"><a class="brand" href="#home">${image(B.logo,B.name)}</a><nav>${navlinks(['portfolio','about','faq','tools','contact'])}</nav><div class="buttons">${btn('install','download','install',true,'btn glass')}${btn('notify','bell')}${btn('keys',null,'keys',true,'link')}</div></div><p>© ${new Date().getFullYear()} ${esc(B.wordmark)} · ${t('rights')}</p></footer>
 <nav class="floating glass">${['home','portfolio','contact','menu'].map((k,i)=>`<button data-do="${k==='menu'?k:'jump:'+k}" title="${t(k)}" aria-label="${t(k)}">${icon(['home','grid','pen','menu'][i])}<span>${t(k)}</span></button>`).join('')}</nav>`;
 $('.waves').style.backgroundImage=`url("${window.PREVIEW?.[B.backdrop]||B.backdrop}")`;
 $('#brief').onsubmit=submitBrief; $('textarea').oninput=e=>e.target.nextElementSibling.textContent=`${num(e.target.value.length)} / ${num(1000)}`;
 $('.visual').onpointermove=e=>{if(e.pointerType!=='mouse')return;const a=e.currentTarget.getBoundingClientRect();$('.orb').style.translate=`${(e.clientX-a.x-a.width/2)*.035}px ${(e.clientY-a.y-a.height/2)*.035}px`};
 $('.visual').onpointerleave=()=>$('.orb').style.translate='';
 renderGallery();onScroll();
}
function renderGallery(){
 $('.filters').innerHTML=['all',...categories(),'liked'].map((c,i)=>`<button data-do="filter:${i}" aria-pressed="${c===filter}" aria-label="${c==='all'||c==='liked'?t(c):esc(c)}">${c==='liked'?icon('heart'):c==='all'?t(c):esc(c)}</button>`).join('');
 const works=W.map((w,i)=>i).filter(i=>filter==='all'||filter==='liked'&&favorites.has(i)||filter===raw(W[i].category));
 $('#gallery').innerHTML=works.slice(0,limit).map(i=>{const w=W[i];return `<article class="work"><button class="tile" data-do="work:${i}">${image(w.image,w.title,i>=3?'loading="lazy"':'')}<span class="legend"><strong>${txt(w.title)}</strong><small>${txt(w.category)} ${(w.demo??B.demo)?'· '+t('demo'):''}</small></span></button>${likeButton(i)}${seen.has(i)?`<span class="viewed" title="${t('seen')}">${icon('eye')}</span>`:''}</article>`}).join('')||`<p>${t('empty')}</p>`;
 $('#more').innerHTML=works.length>limit?btn('more','down','more',true,'btn glass'):'';
}
function likeButton(i){return `<button data-do="like:${i}" class="round glass like" aria-label="${t('like')}" aria-pressed="${favorites.has(i)}">${icon('heart')}</button>`}
let lastToast;
function toast(text){clearTimeout(timer);const n=$('#toast');(modal.open?modal:document.body).append(n);n.textContent=text;n.className='active';timer=setTimeout(()=>{n.className=''},3000)}
function openModal(body,kind='reader'){
 document.body.append($('#toast'));modal.className=kind;
 modal.innerHTML=btn('close','close')+body;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function closeModal(){if(modal.open)modal.close();if(/^#(work|article)-/.test(location.hash))history.replaceState(null,'',current>=0?'#portfolio':'#blog');current=-1;}
function view(i){
 if(!W[i])return;current=i;seen.add(i);store('seen',[...seen]);zoom=false;
 const w=W[i];history.replaceState(null,'','#work-'+(i+1));
 openModal(`<div class="art" dir="ltr">${btn('prev','prev')}<div class="pan">${image(w.image,w.title,'data-do="zoom"')}</div>${btn('next','next')}</div>
 <div class="caption"><div><h3>${txt(w.title)} <small>${num(i+1)} / ${num(W.length)}</small></h3><p>${(w.demo??B.demo)?t('demo')+' · ':''}${txt(w.note)}</p></div><div class="buttons">${likeButton(i)}${btn('zoom','zoom')}${btn('download','download')}${btn('share','share')}${btn('copy','copy')}</div></div>`,'viewer');
 let x,y;const pan=$('.pan');pan.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};pan.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(!zoom&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6&&visualViewport.scale===1)step(dx<0?1:-1)};
}
function step(n){view((current+n+W.length)%W.length)}
function article(i){if(!A[i])return;history.replaceState(null,'','#article-'+(i+1));openModal(`<h2>${txt(A[i].title)}</h2><p>${txt(A[i].body)}</p>`)}
function route(){const [,kind,id]=location.hash.match(/^#(work|article)-(\d+)$/)||[];if(kind){(kind==='work'?view:article)(+id-1);return}if(modal.open)closeModal();document.getElementById(location.hash.slice(1))?.scrollIntoView()}
function search(){
 const items=[...[...nav,'contact','faq','tools','install','keys'].map(k=>[raw(U[k]),['install','keys'].includes(k)?k:'jump:'+k]),...W.map((w,i)=>[raw(w.title)+' · '+raw(w.category),'work:'+i]),...A.map((a,i)=>[raw(a.title),'article:'+i]),...S.map((s,i)=>[raw(s.title),'request:'+i])];
 openModal(`<input id="query" type="search" placeholder="${t('search')}…" aria-label="${t('search')}"><div id="results"></div>`,'searchbox');
 const input=$('#query');let n=0;
 const normalize=s=>s.toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s‌ـ]/g,'');
 input.oninput=()=>{n=0;$('#results').innerHTML=items.filter(([k])=>normalize(k).includes(normalize(input.value))).map(([label,act],i)=>`<button data-do="${act}" class="${!i?'active':''}">${esc(label)}${icon('arrow')}</button>`).join('')||`<p>${t('empty')}</p>`};input.oninput();input.focus();
 input.onkeydown=e=>{const a=$$('#results button');if(!a.length)return;if(e.key==='Enter')a[n].click();else if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();a[n].classList.remove('active');n=(n+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a[n].classList.add('active');a[n].scrollIntoView({block:'nearest'})}};
}
async function copy(s){try{await navigator.clipboard.writeText(s);toast(raw(U.done))}catch{window.prompt(raw(U.copy),s)}}
async function download(){
 const w=W[current], im=$('.pan img');if(!im.naturalWidth)return toast(raw(U.fail));const a=document.createElement('a');a.href=im.src;a.download=`${B.wordmark}-${current+1}.webp`;
 if(B.watermark)try{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const size=c.width/34;ctx.font=`bold ${size}px sans-serif`;ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=8;ctx.fillText(B.wordmark,size,c.height-size);a.href=c.toDataURL('image/webp',.95)}catch{}a.click();
}
async function submitBrief(e){
 e.preventDefault();const f=e.target,data=new FormData(f),msg=[...data].map(([k,v])=>raw(U[k])+': '+v.trim()).join('\n');
 if(!data.get('message').trim())return f.message.focus();
 if(formMode==='draft')return copy(msg);
 if(formMode==='email')return location.href=`mailto:${C.email}?subject=${encodeURIComponent(raw(U.order))}&body=${encodeURIComponent(msg)}`;
 if(formMode==='wa')return window.open(`https://wa.me/${C.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(msg)}`,'_blank','noopener');
 f.querySelector('button').disabled=true;try{const r=await fetch('https://formspree.io/f/'+C.formspreeId,{method:'POST',body:data,headers:{Accept:'application/json'}});if(!r.ok)throw Error();f.reset();f.message.oninput({target:f.message});$('output').textContent=raw(U.success)}catch{$('output').textContent=raw(U.fail)}finally{f.querySelector('button').disabled=false}
}
function onScroll(){
 if(!$('.progress'))return;$('.progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
 section=['home','portfolio','services','about','blog','tools','faq','contact'].filter(k=>$('#'+k).getBoundingClientRect().top<innerHeight*.36).at(-1)||'home';
 $$('[data-link]').forEach(a=>a.classList.toggle('active',a.dataset.link===section));$('.floating').classList.toggle('visible',scrollY>innerHeight*.7);
}
function jump(k){closeModal();location.hash=k;document.getElementById(k)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
async function act(action){
 const [k,id]=action.split(':'),i=+id;
 switch(k){
 case 'jump':return jump(id);
 case 'request':$('#brief select').selectedIndex=i;return jump('contact');
 case 'menu':return openModal(`<nav>${navlinks([...nav,'contact','tools','faq'])}${btn('search','search','search',true,'link')}${btn('install','download','install',true,'link')}${btn('language','globe','lang',true,'link')}</nav>`,'drawer');
 case 'language':{closeModal();const f=new FormData($('#brief')),idx=$('#brief select').selectedIndex;en=!en;store('en',en);filter='all';render();for(const [k,v] of f)$('#brief').elements[k].value=v;$('#brief select').selectedIndex=idx;$('textarea').dispatchEvent(new Event('input'));break}
 case 'filter':filter=['all',...categories(),'liked'][i];limit=6;return renderGallery();
 case 'more':limit+=6;return renderGallery();
 case 'work':return view(i);
 case 'article':return article(i);
 case 'bio':return openModal(`<h2>${t('about')}</h2><p>${txt(B.bio)}\n\n${txt(B.story)}</p>`);
 case 'like':favorites.has(i)?favorites.delete(i):favorites.add(i);store('favorites',[...favorites]);renderGallery();if(current>=0)$('#modal .like').outerHTML=likeButton(i);break;
 case 'zoom':zoom=!zoom;$('.pan').classList.toggle('zoom',zoom);$('.pan').scrollTo($('.pan').scrollWidth/4,$('.pan').scrollHeight/4);break;
 case 'next':return step(1);case 'prev':return step(-1);
 case 'download':return download();
 case 'share':if(navigator.share)try{await navigator.share({title:raw(W[current].title),url:location.href});return}catch(e){if(e.name==='AbortError')return}return copy(location.href);
 case 'copy':return copy(location.href);
 case 'close':return closeModal();case 'search':return search();
 case 'keys':return openModal(`<h2>${t('keys')}</h2>`+[['Ctrl K','search'],['← →','portfolio'],['L','like'],['S','share'],['D','download'],['?','keys'],['Esc','close']].map(([key,l])=>`<p class="row">${t(l)}<kbd>${key}</kbd></p>`).join(''));
 case 'install':if(promptEvent){await promptEvent.prompt();promptEvent=null;return}return openModal(`<h2>${t('install')}</h2><p>${t(matchMedia('(display-mode: standalone)').matches||navigator.standalone?'installed':'installHelp')}</p>`);
 case 'notify':try{if(!('Notification' in window)||await Notification.requestPermission()!=='granted')throw Error();const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.showNotification(raw(B.name),{body:raw(U.notice),icon:'images/icon-192.png'});else new Notification(raw(B.name),{body:raw(U.notice)});toast(raw(U.notice))}catch{toast(raw(U.fail))}break;
 }
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]'),button=e.target.closest('[data-do]');
 if(link){e.preventDefault();if(link.dataset.service)$('#brief select').selectedIndex=+link.dataset.service;return jump(link.hash.slice(1))}
 if(button)return act(button.dataset.do);
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}
});
modal.oncancel=e=>{e.preventDefault();closeModal()};modal.onclose=()=>{if(!modal.open){document.body.append($('#toast'));modal.innerHTML='';renderGallery()}};
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();closeModal();search();return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return;
 if(e.key==='?'&&!modal.open)act('keys');if(current<0)return;
 const key=({arrowright:'next',arrowleft:'prev',l:'like:'+current,s:'share',d:'download'})[e.key.toLowerCase()];if(key){e.preventDefault();act(key)}
});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){const im=e.target, retry=document.createElement('button');retry.type='button';retry.textContent=raw(U.retry);retry.onclick=ev=>{ev.stopPropagation();retry.replaceWith(im);im.src=im.src};im.replaceWith(retry)}},true);
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('hashchange',route);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});
window.addEventListener('appinstalled',()=>{promptEvent=null;toast(raw(U.installed))});
render();if(location.hash)requestAnimationFrame(route);
if(!window.PREVIEW&&'serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);
