(()=>{
const shadow=document.querySelector('aside')?.shadowRoot;
if(shadow){const style=document.createElement('style');style.textContent=`
:host{--dx:calc(100vw - 84px);--dy:clamp(0px,100dvh - 350px,48dvh);pointer-events:none}
#walker{width:38px;animation:roam 32s linear infinite;pointer-events:auto}
#pet{animation-duration:32s}#hi,section{pointer-events:auto;background:#100e09d9;backdrop-filter:blur(22px);border-color:#f7ce7b77}
:host(.open) #walker,#walker:hover,#walker:focus-within{animation-play-state:paused}
:host(.open) #pet,#walker:hover #pet{animation-play-state:paused}
@media(max-width:760px){#walker{width:32px}}
@keyframes roam{0%,100%{transform:none}12%{transform:translate(calc(var(--dx)*.22),-24px)}28%{transform:translate(calc(var(--dx)*.64),0)}40%{transform:translate(var(--dx),-32px)}50%{transform:translate(var(--dx),calc(-1*var(--dy)))}60%{transform:translate(var(--dx),0)}76%{transform:translate(calc(var(--dx)*.42),-46px)}87%{transform:none}94%{transform:translateY(calc(-.65*var(--dy)))}}`;
shadow.append(style)}
const fields=[['brand','نام برند','Brand','مثلاً کافه آبان','e.g. Aban Café'],['audience','مخاطب اصلی','Audience','مثلاً دانشجوها','e.g. students'],['usage','محل استفاده','Placement','چاپ، سایت، شبکه اجتماعی','Print, web, social'],['size','ابعاد و تعداد','Size & quantity','۳ طرح، ۱۰۸۰ × ۱۳۵۰','3 designs, 1080 × 1350'],['look','سبک دلخواه','Style','مینیمال، سه‌بعدی، کلاسیک','Minimal, 3D, classic'],['colors','رنگ‌های برند','Brand colors','مثلاً مشکی و طلایی','Black and gold'],['files','فایل‌های مورد نیاز','Deliverables','PNG، PDF، فایل لایه‌باز','PNG, PDF, source file'],['assets','چه چیزهایی آماده داری؟','Available assets','لوگو، عکس، متن یا نمونه مرجع','Logo, photos, copy, references']];
function upgrade(){const f=$('#brief');if(!f||f.dataset.studio)return;f.dataset.studio='1';const L=local;
$('.contact h3').textContent=L('وقتی کسی طرحت رو می‌بینه، چی باید توی ذهنش بمونه؟','What should people remember about your design?');
$('.contact h3').insertAdjacentHTML('afterend',`<p>${L('از همون‌جا شروع کن. برای شروع فقط نام، راه ارتباطی و توضیح ایده‌ات رو لازم داریم. بقیه جزئیات کمک می‌کنن قیمت و زمان دقیق‌تری پیشنهاد بدیم.','Start there. Only your name, contact and project description are required. Details help us estimate cost and timing.')}</p>`);
const heading=(n,s)=>`<div class="phase"><b>${n}</b>${s}</div>`;
f.insertAdjacentHTML('afterbegin',heading('01',L('معرفی و ارتباط','Contact')));
f.querySelector('select').parentElement.insertAdjacentHTML('beforebegin',heading('02',L('مسیر طراحی','Creative direction')));
f.elements.due.parentElement.insertAdjacentHTML('beforebegin',fields.map(([k,a,b,c,d])=>`<label>${L(a,b)}<input name="${k}" dir="auto" maxlength="100" placeholder="${L(c,d)}"></label>`).join('')+heading('03',L('زمان، بودجه و شرح ایده','Timing, budget & idea')));
f.querySelector('button').textContent=L('ساخت خلاصه سفارش من ←','Review my project →');
f.onsubmit=e=>{e.preventDefault();const data=new FormData(f),v=k=>data.get(k).trim();if(!v('message'))return f.elements.message.focus();
const lines=fields.filter(([k])=>v(k)).map(([k,a,b])=>`• ${L(a,b)}: ${v(k)}`);
const msg=[L(`سلام تیم اَلوگراف! من ${v('name')} هستم.`,`Hello Alograph! I’m ${v('name')}.`),L(`برای «${v('type')}» این ایده رو دارم:`,`My idea for ${v('type')}:`),v('message'),'',...lines,L('• موعد تحویل: ','• Deadline: ')+(v('due')||L('قابل هماهنگی','Flexible')),L('• بودجه: ','• Budget: ')+(v('budget')||L('توافقی','Flexible')),'',L('برای شروع، چه مسیری پیشنهاد می‌کنید؟ لطفاً هزینه، زمان تحویل و تعداد دفعات اصلاح رو هم بگید.','Please recommend an approach and include cost, turnaround and revisions.'),L('راه ارتباطی: ','Contact: ')+v('reply')].join('\n');
const out=f.querySelector('output');out.innerHTML=`<pre dir="auto"></pre><button type="button" class="btn gold">${L('کپی متن سفارش','Copy brief')}</button> <a class="btn glass" target="_blank" rel="noopener noreferrer" href="https://eitaa.com/ADMIN_ALOGRAPH">${L('باز کردن ایتا','Open Eitaa')}</a><p role="status"></p>`;out.firstChild.textContent=msg;out.scrollIntoView({block:'center'});out.querySelector('button').onclick=async()=>{try{await navigator.clipboard.writeText(msg);out.lastChild.textContent=L('کپی شد؛ ایتا رو باز کن، متن رو بچسبون و بفرست.','Copied. Open Eitaa, paste and send.')}catch{const range=document.createRange();range.selectNodeContents(out.firstChild);getSelection().removeAllRanges();getSelection().addRange(range);out.lastChild.textContent=L('متن انتخاب شد؛ دستی کپی کن.','Text selected. Copy manually.')}}};}
const original=render;render=function(...args){original(...args);upgrade()};upgrade();
const fine=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');let current;
document.addEventListener('pointermove',e=>{const card=fine.matches&&e.target.closest('.work,.tile,.orb');if(current&&current!==card)current.style.rotate='';current=card;if(!card)return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.rotate=`${-y} ${x} 0 ${Math.hypot(x,y)*10}deg`});
})();