(()=>{
const one=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const route=location.pathname.replace(/\/$/,'')||'/';
all('.top nav a.item').forEach(a=>{if(a.textContent.trim()==='Blog' && one('article.reading'))a.setAttribute('aria-current','true');else if(a.pathname===route || (route==='/' && a.pathname==='/index.html'))a.setAttribute('aria-current','page')});
const toggle=one('.toggle'),drawer=one('#drawer');
function set(b,v){b.setAttribute('aria-expanded',String(v))}
function collapse(){all('.sub button').forEach(b=>set(b,false))}
toggle.onclick=()=>{
 collapse();
 drawer.showModal();
 drawer.scrollTop=0;
 set(toggle,true);
 if(drawer.querySelector('.sub div [aria-current]'))set(drawer.querySelector('.sub button'),true);
};
drawer.onclose=()=>{set(toggle,false);collapse();if(toggle.offsetWidth)toggle.focus()};
drawer.querySelector('.drawer-head button').onclick=()=>drawer.close();
drawer.onclick=e=>{
 if(e.target.closest('a')||(e.target===drawer&&e.detail>0&&e.clientX<drawer.getBoundingClientRect().left))drawer.close();
};
all('.sub button').forEach(b=>b.onclick=()=>set(b,b.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!e.target.closest('.sub,.toggle'))collapse()});
document.addEventListener('focusin',e=>{if(!drawer.open&&!e.target.closest('.sub'))collapse()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!drawer.open){
 const open=one('.sub button[aria-expanded=true]');
 if(open){collapse();open.focus()}
 }
});
matchMedia('(max-width:1120px)').onchange=()=>{drawer.close();collapse()};
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(!entry.isIntersecting)return;
 entry.target.classList.add('arrive');
 observer.unobserve(entry.target);
 }),{rootMargin:'0px 0px -4% 0px'});
 all('main > section,main > .intro,main > .block,main > aside,main > .strip,footer > .wrap').forEach(el=>observer.observe(el));
}
all('[data-show]').forEach(b=>b.onclick=()=>{
 all('[data-show]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 all('[data-kind]').forEach(x=>x.hidden=b.dataset.show!=='all'&&!b.dataset.show.includes(x.dataset.kind))
});
const form=one('#quote form');
if(form){
 const field=form.elements.service;
 field.value=new URLSearchParams(location.search).get('service')||'';
 if(field.selectedIndex<0)field.selectedIndex=0;
 form.onsubmit=e=>{e.preventDefault();location.href=form.action+'?text='+encodeURIComponent(['Hello AIM ADS, I would like a quote.',field.selectedOptions[0].text,form.elements.place.value,form.elements.text.value].join('\n'))}
}
})();

(()=>{
 const root=document.querySelector('.showcase');
 if(!root)return;
 const frames=[...root.querySelectorAll('.frame')],names=root.querySelectorAll('[data-caption]');
 const controls=root.querySelector('.deck-controls'),title=root.querySelector('.deck-title');
 const [back,play,next]=controls.querySelectorAll('button');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,paused=reduced.matches,hover=false,visible=true,timer,start;
 function schedule(){
  clearTimeout(timer);
  play.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');
  play.querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7Z':'M9 6v12M15 6v12');
  title.setAttribute('aria-live',paused?'polite':'off');
  if(!paused&&!hover&&visible&&!document.hidden)timer=setTimeout(()=>change(1,false),6200);
 }
 function change(step,manual=true){
  if(manual)paused=true;
  schedule();
  current=(current+step+frames.length)%frames.length;
  frames.forEach((frame,i)=>{
   frame.setAttribute('aria-hidden',String(i!==current));
   names[i].hidden=i!==current;
  });
 }
 back.onclick=()=>change(-1);
 next.onclick=()=>change(1);
 play.onclick=()=>{paused=!paused;schedule()};
 root.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
 };
 root.onfocusin=e=>{if(e.target.matches(':focus-visible')){paused=true;schedule()}};
 root.onpointerenter=e=>{hover=e.pointerType==='mouse';schedule()};
 root.onpointerleave=()=>{hover=false;schedule()};
 root.onpointerdown=e=>{start=e.isPrimary&&!e.target.closest('button')?e:null};
 root.onpointercancel=()=>{start=null};
 root.onpointerup=e=>{
  if(!start||e.pointerId!==start.pointerId)return;
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
  if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.5))change(dx<0?1:-1);
  start=null;
 };
 document.addEventListener('visibilitychange',schedule);
 reduced.onchange=()=>{if(reduced.matches){paused=true;schedule()}};
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(root);
 controls.hidden=false;
 schedule();
})();

(()=>{
 const suggestions=document.querySelector('.reading-suggestions');
 if(suggestions){
  let count=0;
  const clean=p=>p.replace(/\/$/,'');
  for(const a of suggestions.querySelectorAll('a')){
   if(clean(a.pathname)===clean(location.pathname)||count>=2)a.remove();
   else count++;
  }
  if(!count)suggestions.closest('section').hidden=true;
 }
 const blog=document.querySelector('.journal');
 if(!blog)return;
 const params=new URLSearchParams(location.search);
 const query=(params.get('q')||'').trim();
 blog.querySelector('input[name=q]').value=query;
 const arrow=document.querySelector('.pitch .fly');
 for(const item of blog.querySelectorAll('.pc-more')){
  if(arrow&&!item.querySelector('svg'))item.replaceChildren('Read more ',arrow.cloneNode(true));
 }
 if(!blog.hasAttribute('data-preview'))return;
 const category=params.get('category');
 const posts=Array.from(blog.querySelectorAll('.pc'));
 const matches=posts.filter(p=>(!category||category===p.dataset.category)&&p.dataset.search.toLowerCase().includes(query.toLowerCase()));
 const size=3,total=Math.max(1,Math.ceil(matches.length/size));
 const current=Math.min(total,Math.max(1,parseInt(params.get('page'),10)||1));
 blog.dataset.page=String(current);
 posts.forEach(p=>p.hidden=true);
 const grid=blog.querySelector('.pg-grid');
 matches.slice((current-1)*size,current*size).reverse().forEach(p=>{p.hidden=false;grid.prepend(p)});
 blog.querySelector('.empty-posts').hidden=matches.length>0;
 const title=document.querySelector('.banner h1');
 if(query)title.textContent='Search results';
 else if(category)title.textContent=matches[0]?.querySelector('.pc-cat').textContent||'Category';
 const count=matches.length+' article'+(matches.length===1?'':'s');
 document.querySelector('.banner p').textContent=query?count+' for “'+query+'”':count+' · Page '+current+' of '+total;
 const pager=blog.querySelector('.pg-nav');
 if(total<=1)return;
 function add(label,n){
  const disabled=n<1||n>total||n===current;
  const el=document.createElement(disabled?'span':'a');
  el.className='pg-btn'+(n===current?' pg-cur':disabled?' pg-dis':'');
  if(!disabled){const url=new URL(location.href);url.searchParams.set('page',n);el.href=url.href}
  if(n===current)el.setAttribute('aria-current','page');
  el.textContent=label;pager.append(el)
 }
 add('Prev',current-1);
 for(let n=1;n<=total;n++)add(n,n);
 add('Next',current+1)
})();

document.querySelectorAll('.work-grid').forEach(grid=>{
 const viewer=grid.nextElementSibling;
 if(!viewer?.showModal)return;
 const image=viewer.querySelector('.view-image');
 const [close,prev,next]=viewer.querySelectorAll('button');
 let items=[],index=0,start=null;
 function show(i){
  index=(i+items.length)%items.length;
  const tile=items[index];
  image.alt=tile.querySelector('img').alt;
  image.src=tile.href;
  viewer.querySelector('output').textContent=(index+1)+' / '+items.length;
  viewer.querySelector('.view-controls span').textContent=image.alt;
 }
 grid.onclick=e=>{
  const tile=e.target.closest('.work-shot');
  if(!tile||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  items=Array.from(grid.querySelectorAll('.work-shot:not([hidden])'));
  show(items.indexOf(tile));
  viewer.showModal();
 };
 close.onclick=()=>viewer.close();
 prev.onclick=()=>show(index-1);
 next.onclick=()=>show(index+1);
 viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1))}
 };
 viewer.onclick=e=>{
  if(e.target!==viewer)return;
  const b=viewer.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)viewer.close();
 };
 image.onpointerdown=e=>{if(e.isPrimary)start=e};
 image.onpointercancel=()=>start=null;
 image.onpointerup=e=>{
  if(!start)return;
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
  if(Math.abs(dx)>Math.max(44,Math.abs(dy)*1.5))show(index+(dx<0?1:-1));
  start=null;
 };
});
