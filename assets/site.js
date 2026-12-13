/* 공통: 모바일 메뉴, 떠오르기, 맨 위로, 하위 메뉴 표시 */
(function(){
  const body=document.body, burger=document.querySelector('.burger'), mm=document.getElementById('mobileMenu');
  if(burger&&mm){
    burger.addEventListener('click',()=>{
      const open=!mm.classList.contains('open');
      mm.classList.toggle('open',open);body.classList.toggle('menu-open',open);
      burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
    });
    mm.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mm.classList.remove('open');body.classList.remove('menu-open');burger.setAttribute('aria-expanded','false')}));
  }
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  window.HAS_reveal=root=>(root||document).querySelectorAll('.rv:not(.in)').forEach(el=>io.observe(el));
  HAS_reveal();
  const top=document.querySelector('.to-top');
  if(top) addEventListener('scroll',()=>top.classList.toggle('show',scrollY>700),{passive:true});
  /* 하위 쪽 안내 띠: 보이는 구역 표시 */
  const sn=document.querySelectorAll('.subnav a[href^="#"]');
  if(sn.length){
    const map=new Map([...sn].map(a=>[a.getAttribute('href').slice(1),a]));
    const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){sn.forEach(a=>a.classList.remove('on'));const a=map.get(e.target.id);a&&a.classList.add('on')}}),{rootMargin:'-40% 0px -55% 0px'});
    map.forEach((a,id)=>{const s=document.getElementById(id);s&&so.observe(s)});
  }
  /* 대화창 닫기 공통 */
  document.addEventListener('click',e=>{
    const c=e.target.closest('.d-close');if(c){c.closest('dialog').close();return}
    if(e.target.tagName==='DIALOG'&&e.target.classList.contains('panel'))e.target.close();
  });
})();

/* 데이터 읽기(같은 폴더의 data/*.json) */
window.HAS_json=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw new Error(p);return r.json()};
window.HAS_esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* 언어: 구글 웹사이트 번역기로 한국어(원문), 영어, 중국어 전환(옛 www.haslab.kr 방식 그대로).
   ?lang=ko, ?lang=en, ?lang=zh 링크로 공유할 수 있다. */
(function(){
  const links={ko:document.querySelector('.lang-ko'),en:document.querySelector('.lang-en'),zh:document.querySelector('.lang-zh')};
  if(!links.ko)return;
  const target={en:'en',zh:'zh-CN'};
  const host=location.hostname, domains=['',host,host.replace(/^www\./,'.')];
  const setCookie=v=>domains.forEach(d=>{document.cookie='googtrans='+v+'; path=/'+(d?'; domain='+d:'')+(v?'':'; expires=Thu, 01 Jan 1970 00:00:00 GMT')});
  const current=()=>{const m=document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);const v=m?decodeURIComponent(m[1]):'';return /\/zh/.test(v)?'zh':/\/en/.test(v)?'en':'ko'};
  const go=lang=>{setCookie('');if(target[lang])setCookie('/ko/'+target[lang]);const u=new URL(location.href);u.searchParams.delete('lang');location.replace(u.toString())};
  const q=new URLSearchParams(location.search).get('lang');
  if(q in links){go(q);return}
  Object.keys(links).forEach(l=>links[l].addEventListener('click',e=>{e.preventDefault();if(current()!==l)go(l)}));
  const lang=current();
  links[lang].setAttribute('aria-current','true');
  if(lang==='ko')return;
  const holder=document.createElement('div');holder.id='google_translate_element';holder.hidden=true;document.body.appendChild(holder);
  window.gtInit=()=>new google.translate.TranslateElement({pageLanguage:'ko',includedLanguages:'en,zh-CN',autoDisplay:false},'google_translate_element');
  const s=document.createElement('script');s.src='https://translate.google.com/translate_a/element.js?cb=gtInit';document.body.appendChild(s);
})();
