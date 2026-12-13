/* 홈: 최근 기록 세 건 */
(function(){const el=document.getElementById('latest');if(el&&window.HAS_feed)HAS_feed(el,{limit:3})})();

/* 홈 첫 화면: 책 표지(1번 시안)의 모듈러 녹색 격자를 화면 전체에 펼친다.
   글과 책이 놓인 칸(data-clear)은 비우고, 처음에 칸이 하나씩 켜진 뒤 가끔 한 칸씩 색이 바뀐다. */
(function(){
  const svg=document.getElementById('heroGrid'); if(!svg) return;
  const hero=svg.parentElement, NS='http://www.w3.org/2000/svg';
  const PAL=['#8FC47F','#1B5E58','#64893A','#2A7E6A','#B2DCA3','#03200F','#F2F5E6','#062F18','#6DA95D','#1A5A32','#D3E7C4','#E3E9C3','#3B7A38','#4F8E45','#26703F'];
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  let rects=[], timer=null, lastW=0;
  function draw(){
    const W=hero.clientWidth, H=hero.clientHeight; if(W===lastW && rects.length) return; lastW=W; seed=7;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.textContent=''; rects=[];
    const P=Math.max(54,Math.min(104,W/15)), S=Math.round(P*.39);
    const cols=Math.ceil(W/P)+1, rows=Math.ceil(H/P)+1, ox=(W-(cols-1)*P)/2-S/2, oy=(H-(rows-1)*P)/2-S/2;
    const hr=hero.getBoundingClientRect(), pad=P*.35;
    // 비울 칸: 글은 실제 글자 줄의 상자, 단추와 책은 요소 상자(표지에서 글자가 놓인 칸만 비는 것처럼)
    const boxes=[];
    hero.querySelectorAll('.hero-kicker,.hero h1,.hero p.sub,.hero .btn,.hero-book img,.hero-book-cap').forEach(e=>{
      let rs=[e.getBoundingClientRect()];
      if(!e.matches('img,.btn')){rs=[];const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('.sr-only'))continue;const g=document.createRange();g.selectNodeContents(n);rs.push(...g.getClientRects())}}
      rs.forEach(r=>{if(r.width&&r.height)boxes.push([r.left-hr.left-pad,r.top-hr.top-pad,r.right-hr.left+pad,r.bottom-hr.top+pad])});
    });
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=ox+i*P, y=oy+j*P, c=PAL[Math.floor(rnd()*PAL.length)], o=(.38+rnd()*.5).toFixed(2), d=rnd();
      if(boxes.some(b=>x+S>b[0]&&x<b[2]&&y+S>b[1]&&y<b[3])) continue;
      const r=document.createElementNS(NS,'rect');
      r.setAttribute('x',x.toFixed(1));r.setAttribute('y',y.toFixed(1));r.setAttribute('width',S);r.setAttribute('height',S);r.setAttribute('fill',c);
      r.style.setProperty('--o',o); r.style.transitionDelay=still?'0s':(d*1.6).toFixed(2)+'s';
      svg.appendChild(r); rects.push(r);
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>svg.classList.add('on')));
    if(!still && !timer) timer=setInterval(()=>{
      if(!rects.length||document.hidden) return;
      const r=rects[Math.floor(Math.random()*rects.length)]; r.style.transitionDelay='0s'; r.setAttribute('fill',PAL[Math.floor(Math.random()*PAL.length)]);
    },900);
  }
  const img=hero.querySelector('.hero-book img');
  const go=()=>{lastW=0;draw()};
  if(img && !img.complete) img.addEventListener('load',go,{once:true});
  if(document.fonts) document.fonts.ready.then(go);
  draw(); let t; addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(draw,150)});
})();
