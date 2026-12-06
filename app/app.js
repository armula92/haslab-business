/* 행복한 공간 만들기 — 브라우저에서 동작하는 컨설팅 샘플 */
(() => {
  'use strict';
  const D = window.HAPPY_SPACE_DATA;
  const KEY = 'happy-space-toolkit-v1';
  const STEPS = [['project','프로젝트'],['check','경험 점검'],['evidence','근거 찾기'],['palette','디자인 팔레트'],['prototype','작은 실험'],['report','결과 정리']];
  const LABELS = {'0':'괜찮음','1':'살펴보기','2':'우선 개선',na:'해당 없음'};
  const $ = (q,root=document) => root.querySelector(q);
  const $$ = (q,root=document) => [...root.querySelectorAll(q)];
  const h = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const blank = () => ({schemaVersion:1,isDemo:false,project:{name:'',place:'복지·커뮤니티 시설',users:'',goal:'',context:''},answers:{},notes:{},selected:[],reviewed:[],experiment:{change:'',period:'',owner:'',metric:'',baseline:'',followup:'',reason:''},layout:'mixed',light:'soft',privacy:true,updatedAt:null});
  let state = blank();
  let storageOK = true;
  try { const stored=localStorage.getItem(KEY); if(stored){const x=JSON.parse(stored); if(x.schemaVersion===1){state={...blank(),...x,project:{...blank().project,...x.project},experiment:{...blank().experiment,...x.experiment}};state.selected=state.selected.filter(id=>D.recipes.some(r=>r.id===id));state.reviewed=state.reviewed.filter(id=>D.sources.some(r=>r.id===id));}} } catch { storageOK=false; }
  let active = STEPS.some(s=>s[0]===location.hash.slice(1)) ? location.hash.slice(1) : 'project';
  let group = D.groups[0].id, paletteFilter = 'all', sourceFilter='all', search='', showCompare=false;
  let toastTimer;
  const chosen = () => D.recipes.filter(r=>state.selected.includes(r.id));
  const answered = () => D.groups.reduce((n,g)=>n+g.questions.filter((_,i)=>Object.hasOwn(state.answers,`${g.id}-${i+1}`)).length,0);
  const stats = id => { const g=D.groups.find(x=>x.id===id);const a=g.questions.map((_,i)=>state.answers[`${id}-${i+1}`]);return {done:a.filter(x=>x!==undefined).length,high:a.filter(x=>x==='2').length,watch:a.filter(x=>x==='1').length,na:a.filter(x=>x==='na').length}; };
  const highGroups = () => D.groups.filter(g=>stats(g.id).high>0).map(g=>g.id);
  const sourceIds = () => [...new Set(chosen().flatMap(r=>r.sources))];
  function notify(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3200);}
  function save(){state.updatedAt=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}updateChrome();}
  function updateChrome(){
    $('#project-label').textContent=state.project.name||'새 공간 프로젝트';
    $('#save-status').textContent=storageOK?(state.updatedAt?'현재 브라우저에 저장됨':'입력하면 현재 브라우저에 저장'):'자동 저장 불가 · 작업 파일로 보관';
    if(!$('#steps').children.length) $('#steps').innerHTML=STEPS.map(([id,label],i)=>`<a class="step-link" href="#${id}"><span>${i+1}</span><span>${label}</span></a>`).join('');
    $$('#steps a').forEach(a=>{if(a.getAttribute('href')==='#'+active)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
  }
  function go(id){if(active===id){render();return;}location.hash=id;}
  window.addEventListener('hashchange',()=>{active=STEPS.some(s=>s[0]===location.hash.slice(1))?location.hash.slice(1):'project';render();window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});});
  function head(en,title,lead){return `<header class="page-heading"><div class="topline"><div class="eyebrow">${en}</div><p>${STEPS.findIndex(s=>s[0]===active)+1} / 6</p></div><h1>${title}</h1><p class="lead">${lead}</p></header>`;}
  function foot(){const i=STEPS.findIndex(s=>s[0]===active);return `<div class="footnav no-print">${i?`<a class="text-link" href="#${STEPS[i-1][0]}">← ${STEPS[i-1][1]}</a>`:'<span>한 공간씩, 작은 변화부터.</span>'}${i<5?`<a class="btn primary" href="#${STEPS[i+1][0]}">${STEPS[i+1][1]}으로 →</a>`:''}</div>`;}
  function field(key,label,type='text',full=false,placeholder=''){
    const [scope,name]=key.split('.'),value=state[scope][name];
    return `<label class="field ${full?'full':''}"><span>${label}</span>${type==='textarea'?`<textarea data-field="${key}" rows="2" maxlength="3000" placeholder="${placeholder}">${h(value)}</textarea>`:`<input type="text" data-field="${key}" maxlength="300" value="${h(value)}" placeholder="${placeholder}">`}</label>`;
  }
  function scene({layout='mixed',light='soft',privacy=true,selected=['R1','R2','R3','R4','R5','R6']}={}){
    const pp=(x,y,z=0)=>[76+x*54+y*31,288+x*16-y*27-z*72];
    const pts=arr=>arr.map(a=>pp(...a).join(',')).join(' ');
    const poly=(arr,fill,stroke='#ffffff',sw=.8,op=1)=>`<polygon points="${pts(arr)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"/>`;
    const line=(a,b,stroke='#4a6548',sw=1)=>{a=pp(...a);b=pp(...b);return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${sw}"/>`;};
    const box=(x,y,w,d,z,ht,c='#A8D5A2')=>poly([[x,y,z],[x+w,y,z],[x+w,y,z+ht],[x,y,z+ht]],c)+poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+ht],[x+w,y,z+ht]],'#7ec178')+poly([[x,y,z+ht],[x+w,y,z+ht],[x+w,y+d,z+ht],[x,y+d,z+ht]],'#d3e8cf');
    const chair=(x,y)=>line([x+.08,y+.08,0],[x+.08,y+.08,.47])+line([x+.52,y+.08,0],[x+.52,y+.08,.47])+line([x+.52,y+.5,0],[x+.52,y+.5,.47])+box(x,y,.6,.6,.44,.09)+box(x,y+.54,.6,.07,.53,.53);
    let out=poly([[0,0,0],[6.3,0,0],[6.3,4.2,0],[0,4.2,0]],'#e9f1e9','#aebead',1);
    out+=poly([[0,0,0],[0,4.2,0],[0,4.2,2.7],[0,0,2.7]],'#dee6dd','#fff',1);
    out+=poly([[0,4.2,0],[6.3,4.2,0],[6.3,4.2,2.7],[0,4.2,2.7]],'#ffffff','#d3e0d2',1);
    out+=poly([[.55,4.19,0],[1.45,4.19,0],[1.45,4.19,2.15],[.55,4.19,2.15]],'#b3cdb0','#86a184');
    out+=poly([[2.25,4.18,.95],[5.7,4.18,.95],[5.7,4.18,2.23],[2.25,4.18,2.23]],light==='soft'?'#d3e8cf':'#f3f8f1','#a8cda5',1);
    for(let x=3.1;x<5.7;x+=.86)out+=line([x,4.16,.95],[x,4.16,2.23],'#fff',2);
    if(light==='soft')out+=poly([[2.25,4.15,2.03],[5.7,4.15,2.03],[5.7,4.15,2.23],[2.25,4.15,2.23]],'#afd2ac');
    out+=poly([[2.25,3.9,.01],[5.7,3.9,.01],[5.2,1.1,.01],[2.4,1.1,.01]],'#fff','#fff',0,light==='soft'?.2:.62);
    // 동선은 설명용 표시이며 실제 치수와 조도 계산이 아니다.
    out+=poly([[.5,.15,.015],[1.15,.15,.015],[1.15,3.85,.015],[.5,3.85,.015]],'#fff','#fff',0,.8);
    out+=box(4.8,2.7,1.15,.65,0,.9,'#6a9666');
    out+=box(5.12,2.9,.4,.05,.9,.35,'#2c5f28');
    const seating=layout==='calm'?[[1.6,3.1],[2.35,3.1],[3.1,3.1],[3.85,3.1]]:layout==='shared'?[[1.7,1.6],[2.5,1.6],[3.8,1.6],[4.6,1.6]]:[[1.7,3.1],[2.6,3.1],[3.8,1],[4.6,1]];
    for(const a of seating)out+=chair(...a);
    if(layout!=='calm')out+=box(layout==='shared'?2.9:3.8,layout==='shared'?2.5:1.9,1.35,.65,0,.38,'#d3e3d2');
    if(privacy&&selected.includes('R2'))out+=box(layout==='shared'?1.2:3.1,2.75,1.3,.09,.02,1.23,'#a4d1a0');
    if(selected.includes('R3')){
      out+=box(.07,2.8,.055,.65,1.3,.62,'#013D00');
      out+=line([.13,2.87,1.77],[.13,3.32,1.77],'#fff',2);out+=line([.13,2.87,1.6],[.13,3.13,1.6],'#fff',2);
    }
    if(selected.includes('R6')){
      out+=box(5.7,3.65,.38,.36,0,.46,'#f6f7f5');
      out+=line([5.87,3.8,.45],[5.87,3.8,1.5],'#5d9557',1.5);
      out+=poly([[5.87,3.8,1.05],[5.35,3.8,1.35],[5.5,3.8,1.55]],'#77b071','none');
      out+=poly([[5.87,3.8,.85],[6.27,3.8,1.25],[6.2,3.8,1.45]],'#013D00','none');
      out+=poly([[5.87,3.8,1.25],[5.68,3.8,1.7],[5.91,3.8,1.85]],'#9ccd98','none');
    }
    return `<svg viewBox="0 0 620 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${layout==='calm'?'조용한 자리 중심':layout==='shared'?'동행 좌석 중심':'혼자와 함께를 나눈'} 대기실 공간 개념도">${out}<text x="78" y="408" fill="#6e806d" font-family="Pretendard,sans-serif" font-size="10">공간 구성 예시 / 실제 시공도 아님</text></svg>`;
  }
  function mini(id){
    const seats=(x,y)=>`<rect x="${x}" y="${y}" width="24" height="21" fill="#A8D5A2"/><path d="M${x} ${y+24}h24" stroke="#013D00" stroke-width="4"/>`;
    let art='<path d="M25 135V25h160v110h-42m-30 0H25" stroke="#515154" stroke-width="3" fill="none"/><path d="M70 25h72" stroke="#A8D5A2" stroke-width="6"/>';
    if(id==='R1')art+=seats(40,40)+seats(78,40)+seats(120,40)+'<path d="M125 130V90H60" fill="none" stroke="#013D00" stroke-width="1.5" stroke-dasharray="4 3"/>';
    if(id==='R2')art+=seats(45,45)+seats(135,85)+'<path d="M108 45v57" stroke="#013D00" stroke-width="6"/><path d="M75 55h25" stroke="#95a494" stroke-dasharray="3 3"/>';
    if(id==='R3')art+='<path d="M125 130V76H65V45" fill="none" stroke="#013D00" stroke-width="2"/><path d="M60 51l5-6 5 6" fill="none" stroke="#013D00" stroke-width="2"/><rect x="135" y="43" width="32" height="18" fill="#dceedb"/><path d="M34 94h25m-5-5 5 5-5 5" stroke="#013D00" fill="none" stroke-width="2"/>';
    if(id==='R4')art+='<path d="M70 29l-24 70h110l-14-70" fill="#eef5ec"/>'+seats(54,72)+seats(130,85)+'<path d="M70 35h72M70 42h72" stroke="#a6cfa2" stroke-width="2"/>';
    if(id==='R5')art+=seats(42,40)+seats(45,90)+seats(120,50)+seats(151,50)+'<rect x="120" y="88" width="55" height="25" fill="#e7ece7"/>';
    if(id==='R6')art+=seats(45,62)+'<path d="M123 88V47m0 18-14-10m14 20 17-16" stroke="#013D00" stroke-width="2"/><path d="M123 56l-17-12 4 19m14 7 24-22-4 23" fill="#A8D5A2"/><rect x="112" y="88" width="23" height="18" fill="#013D00"/>';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 160" role="img" aria-label="${h(D.recipes.find(r=>r.id===id)?.short||'')} 평면 개념도">${art}</svg>`;
  }
  function project(){return `<div class="hero"><div><div class="eyebrow">HAPPY SPACE / FIELD TOOLKIT</div><h1>마음이 놓이는 공간,<br>작은 배려에서.</h1><p class="lead">사람의 불편을 듣고, 근거를 살피고,<br>이 공간에 맞는 변화를 함께 고릅니다.</p><div class="actions"><button class="btn primary" data-action="demo">대기실 예시로 체험 →</button><a class="text-link" href="#check">직접 점검 시작 ›</a></div></div><div class="hero-art">${scene()}<div class="caption">빛, 시선, 자리와 선택권을 함께 살피는 공간</div></div></div>
    <div class="section-title"><h2>어떤 공간을 살펴볼까요?</h2><p>${state.isDemo?'가상 프로젝트를 편집 중':'나의 프로젝트'}</p></div>
    <div class="form-grid">${field('project.name','프로젝트 이름','text',false,'예: 우리 동네 작은 도서관')}
    <label class="field"><span>공간 유형</span><select data-field="project.place">${['복지·커뮤니티 시설','도서관·교육 공간','사무·휴게 공간','상담·대기 공간','기타 생활 공간'].map(x=>`<option ${state.project.place===x?'selected':''}>${x}</option>`).join('')}</select></label>
    ${field('project.users','주로 이용하는 사람','text',true,'이용자와 종사자를 함께 적어 보세요')}${field('project.goal','이 공간에서 바라는 경험','textarea',true,'어떤 순간이 더 편안해지면 좋을까요?')}${field('project.context','공간의 상황과 관찰 메모','textarea',true,'바꿀 수 있는 것, 지켜야 할 것, 현장에서 들은 이야기')}</div>
    <p class="meta-note">입력한 내용은 현재 브라우저에 저장됩니다. 작업 파일로 내려받아 별도로 보관할 수 있습니다.</p>
    <div class="numbers"><div><span>6개 영역</span><small>공간 경험 살피기</small></div><div><span>6개 레시피</span><small>변화의 선택지</small></div><div><span>24쪽 책자</span><small>현장에서 함께 쓰기</small></div></div>${foot()}`;}
  function progressMarkup(){return `<div class="progress-line"><i id="progress-fill" style="width:${answered()/24*100}%"></i></div><div class="progress-info"><span id="answered-count">${answered()} / 24개 응답</span><span>종합 행복 점수 대신, 개선할 조건을 찾습니다.</span></div>`;}
  function check(){const g=D.groups.find(x=>x.id===group),s=stats(group);return head('LISTEN & OBSERVE','사람의 경험부터 살펴봅니다.','공간을 함께 둘러보며 이용자와 운영자의 의견을 듣습니다. 이 질문은 공간 경험 점검용 초안입니다.')+progressMarkup()+
    `<div class="group-tabs" role="tablist" aria-label="점검 영역">${D.groups.map(g=>`<button role="tab" aria-selected="${group===g.id}" data-group="${g.id}">${g.name}</button>`).join('')}</div><section class="question-group" role="tabpanel" aria-label="${g.name}"><h2>${g.name}</h2><p>${g.intro}</p>
    ${g.questions.map((q,i)=>`<fieldset class="question"><legend><span class="qnum">${i+1}.</span>${q}</legend><div class="answers">${Object.entries(LABELS).map(([v,l])=>`<label><input type="radio" name="${g.id}-${i+1}" value="${v}" ${state.answers[`${g.id}-${i+1}`]===v?'checked':''}><span>${l}</span></label>`).join('')}</div></fieldset>`).join('')}
    <label class="field"><span>현장에서 들은 말과 관찰 메모</span><textarea data-note="${group}" rows="2" maxlength="3000" placeholder="해석과 구분해 관찰한 사실을 적어 주세요.">${h(state.notes[group]||'')}</textarea></label>
    <p class="meta-note">답하기 어려운 질문은 건너뛰어도 됩니다. 다른 의견은 메모에 함께 기록하세요.</p><div class="progress-summary" id="group-summary">${g.name}: <span>우선 개선 ${s.high}개</span> · 살펴보기 ${s.watch}개</div>
    <div class="actions"><button class="btn" data-action="next-group">${group===D.groups.at(-1).id?'근거 찾기로 →':'다음 영역 →'}</button><button class="text-link small" data-action="clear-group">이 영역 응답 지우기</button></div></section>${foot()}`;}
  function sourcesHTML(){const q=search.trim().toLowerCase();const list=D.sources.filter(s=>(sourceFilter==='all'||s.type===sourceFilter)&&(!q||[s.title,s.org,s.summary,s.use,...s.tags.map(x=>D.groups.find(g=>g.id===x).name)].join(' ').toLowerCase().includes(q)));
    return `<p class="small muted" id="source-count">${list.length}개 자료 · 검토 표시 ${state.reviewed.length}개</p>`+list.map(s=>`<article class="source-row"><div class="source-id">${s.id}</div><div class="source-body"><div class="source-meta">${s.type} / ${s.org} / ${s.year}</div><h2>${s.title}</h2><p>${s.summary}</p><details><summary>적용 범위와 한계 살펴보기</summary><p><strong>적용:</strong> ${s.use}</p><p><strong>한계:</strong> ${s.limit}</p></details><div class="source-controls"><a class="text-link small" href="${s.url}" target="_blank" rel="noopener">출처 열기 ↗</a><label class="check-label"><input type="checkbox" data-review="${s.id}" ${state.reviewed.includes(s.id)?'checked':''}>이 프로젝트에서 검토함</label></div></div></article>`).join('')+(list.length?'':'<p class="empty">일치하는 자료가 없습니다. 다른 검색어나 자료 유형으로 찾아보세요.</p>');
  }
  function evidence(){return head('EVIDENCE LIBRARY','근거와 적용 범위를 함께 봅니다.','원칙, 실무 지침, 실험 연구를 구분해 읽고 이 공간에 맞는지 판단합니다.')+
    `<div class="searchbar"><label class="field"><span>자료 검색</span><input id="source-search" type="search" placeholder="예: 사생활, 자연, 선택권" value="${h(search)}"></label><label class="field"><span>자료 유형</span><select id="source-filter"><option value="all">전체 자료</option>${['설계 원칙','실무 지침','방법론','실험 연구'].map(x=>`<option ${x===sourceFilter?'selected':''}>${x}</option>`).join('')}</select></label></div><div id="source-results">${sourcesHTML()}</div><p class="meta-note">샘플에는 4개 참고자료를 담았습니다. ‘검토함’은 이 프로젝트에서 읽고 판단했다는 기록이며 자료의 품질 인증이 아닙니다.</p>${foot()}`;}
  function comparison(){const rs=chosen();return `<div class="comparison"><table><thead><tr><th>레시피</th><th>작업 범위</th><th>현장에서 확인할 점</th></tr></thead><tbody>${rs.map(r=>`<tr><td>${r.id} ${r.short}</td><td>${r.effort}<br><span class="muted">${r.time}</span></td><td>${r.measure}</td></tr>`).join('')}</tbody></table></div>`;}
  function recipesHTML(){const rs=D.recipes.filter(r=>paletteFilter==='all'||r.groups.includes(paletteFilter));const needs=highGroups();return rs.map(r=>`<article class="recipe-row"><div class="recipe-figure">${mini(r.id)}</div><div><div class="recipe-meta">${r.id} / ${r.effort} / 책자 ${r.page}쪽</div><h2>${r.short}</h2><p>${r.intro}</p>${r.groups.some(x=>needs.includes(x))?'<div class="recommend">점검에서 우선 개선으로 표시한 영역과 연결됩니다.</div>':''}</div><div class="recipe-actions"><button class="btn small" data-select="${r.id}" aria-pressed="${state.selected.includes(r.id)}">${state.selected.includes(r.id)?'선택됨 ✓':'팔레트에 담기 +'}</button><button class="text-link small" data-detail="${r.id}">레시피 살펴보기 ›</button></div></article>`).join('');}
  function palette(){return head('DESIGN PALETTE','이 공간에 맞는 배려를 고릅니다.','선택지는 함께 조합할 수 있습니다. 비용과 관리, 다른 이용자의 필요를 비교해 보세요.')+
    `<div class="palette-head"><p class="small muted">레시피는 현장에서 확인할 설계 가설입니다.</p><span class="palette-count">${state.selected.length}개 선택</span></div><div class="filter-tabs" aria-label="레시피 영역 필터"><button data-filter="all" aria-pressed="${paletteFilter==='all'}">전체</button>${D.groups.map(g=>`<button data-filter="${g.id}" aria-pressed="${paletteFilter===g.id}">${g.name}</button>`).join('')}</div><div id="recipe-list">${recipesHTML()}</div><div class="actions"><button class="btn" data-action="compare" ${state.selected.length<2?'disabled':''}>${showCompare?'비교 접기':'선택한 레시피 비교'}</button><span class="small muted">2개 이상 선택하면 비교할 수 있습니다.</span></div>${showCompare&&state.selected.length>1?comparison():''}${field('experiment.reason','이 조합을 선택한 이유','textarea',true,'어떤 불편을 먼저 바꾸고 싶은지 적어 보세요.')}${foot()}`;}
  function prototype(){return head('TRY A SMALL CHANGE','작게 바꾸고, 함께 확인합니다.','공간 구성 예시로 대화를 시작하고, 실제 시험할 변화와 확인 방법을 기록합니다.')+
    `<div class="prototype-grid"><div class="prototype-stage"><div id="live-scene">${scene(state)}</div><p class="caption">선택과 설정에 따라 달라지는 개념 모형입니다. 실제 치수·설비·피난 조건은 현장에서 검토합니다.</p></div><div class="controls"><div><h3>자리 구성</h3><div class="control-options">${[['calm','조용한 자리 중심'],['shared','동행 좌석 중심'],['mixed','혼자와 함께 나누기']].map(([v,l])=>`<button data-layout="${v}" aria-pressed="${state.layout===v}">${l}</button>`).join('')}</div></div><div><h3>빛과 시선</h3><div class="control-options">${[['soft','차광을 적용한 예시'],['open','차광 없이 본 예시']].map(([v,l])=>`<button data-light="${v}" aria-pressed="${state.light===v}">${l}</button>`).join('')}</div><label class="check-label"><input type="checkbox" id="privacy-toggle" ${state.privacy?'checked':''} ${state.selected.includes('R2')?'':'disabled'}>부분 가림 표시</label><p class="small muted">R2를 선택하면 가림을 바꿀 수 있습니다.</p></div><div class="recipe-names">선택한 레시피<br>${chosen().map(r=>`${r.id} ${r.short}`).join('<br>')||'아직 선택하지 않았습니다. 팔레트에서 먼저 골라 주세요.'}</div></div></div>
    <p class="note-copy">R2는 가림, R3은 안내, R6은 자연 요소로 모형에 반영됩니다. 나머지 레시피는 자리·빛 설정과 아래 실행 계획에서 구체화합니다.</p>
    <div class="section-title"><h2>작은 실험 계획</h2><button class="text-link small" data-action="fill-plan" ${state.selected.length?'':'disabled'}>선택 레시피로 초안 채우기 ›</button></div><div class="form-grid">${field('experiment.change','이번에 바꿀 것','textarea',true,'한 번에 확인할 수 있는 작은 변화를 적습니다.')}${field('experiment.period','시험 기간과 관찰 시간','text',false,'예: 같은 요일, 오전 대기 시간')}${field('experiment.owner','실행·관리 담당','text',false,'설치와 원상 복구 담당도 정합니다.')}${field('experiment.metric','이용자와 함께 확인할 항목','textarea',true,'선택 만족, 사생활, 안내 이해, 운영 부담 등')}${field('experiment.baseline','도입 전 기록','textarea',true,'아직 관찰하지 않았다면 미실시로 남겨 주세요.')}${field('experiment.followup','도입 후 기록','textarea',true,'변화와 함께 조건이 달라진 점도 기록합니다.')}</div>${foot()}`;}
  function report(){const ids=sourceIds();return `<div class="no-print">${head('PROJECT SUMMARY','선택의 이유를 결과로 남깁니다.','점검 기록과 팔레트, 실험 계획을 한 문서로 정리합니다. 브라우저 인쇄에서 PDF로 저장할 수 있습니다.')}<div class="report-actions"><button class="btn primary" data-action="print">보고서 인쇄 / PDF 저장 ↓</button><button class="btn" data-action="export">작업 파일 저장 ↓</button><a class="btn subtle" href="book.pdf" target="_blank" rel="noopener">툴킷 책자 열기 ↗</a></div></div>
    <article id="report-document"><header class="report-cover"><div class="eyebrow">HAPPY SPACE / CONSULTING NOTE</div><h1>${h(state.project.name||'이름을 정하지 않은 공간')}</h1><p class="lead">${h(state.project.goal||'프로젝트에서 바라는 경험을 입력해 주세요.')}</p><p class="report-flags">${state.isDemo?'가상 사례를 바탕으로 작성한 체험용 기록':'사용자가 작성한 공간 점검 기록'} / ${new Date().toLocaleDateString('ko-KR')}<br>응답 ${answered()} / 24개 · 레시피 ${state.selected.length}개 · 관련 근거 검토 ${ids.filter(id=>state.reviewed.includes(id)).length} / ${ids.length}개</p></header>
    <dl class="report-meta"><dt>공간 유형</dt><dd>${h(state.project.place)}</dd><dt>이용자</dt><dd>${h(state.project.users||'미입력')}</dd><dt>현장 메모</dt><dd>${h(state.project.context||'미입력')}</dd></dl>
    <section class="report-section"><h2>먼저 살펴볼 공간 경험</h2><div class="group-results">${D.groups.map(g=>{const s=stats(g.id);return `<div class="result-item"><strong>${g.name}</strong><p>우선 개선 ${s.high}개 / 살펴보기 ${s.watch}개<br>미응답 ${4-s.done}개 / 해당 없음 ${s.na}개</p><div class="bar"><i style="width:${s.high/4*100}%"></i></div></div>`;}).join('')}</div><p class="caption">막대는 해당 영역 4문항 중 ‘우선 개선’으로 표시한 항목 수입니다. 공간의 행복도나 심리 상태 점수가 아닙니다.</p></section>
    <section class="report-section"><h2>선택한 디자인 팔레트</h2>${chosen().map(r=>`<div class="report-recipe"><span>${r.id}</span><div><h3>${r.short}</h3><p>${r.intro}</p><p><strong>확인할 점:</strong> ${r.watch}</p><p class="muted">연결 근거 ${r.sources.join(', ')} / 책자 ${r.page}쪽</p></div></div>`).join('')||'<p class="muted">아직 선택한 레시피가 없습니다.</p>'}<h3>선택 이유</h3><p class="report-notes">${h(state.experiment.reason||'미입력')}</p></section>
    <section class="report-section"><h2>공간 구성 개념</h2><div class="prototype-stage">${scene(state)}</div><p class="caption">${{calm:'조용한 자리 중심',shared:'동행 좌석 중심',mixed:'혼자와 함께 나누기'}[state.layout]} / ${state.light==='soft'?'차광 적용':'차광 없는'} 예시. 실제 치수·조도·시공 조건을 계산한 도면이 아닙니다.</p></section>
    <section class="report-section"><h2>실행과 확인 계획</h2><dl class="report-meta">${[['change','바꿀 것'],['period','기간'],['owner','담당'],['metric','확인 항목'],['baseline','도입 전'],['followup','도입 후']].map(([k,l])=>`<dt>${l}</dt><dd>${h(state.experiment[k]||'미입력')}</dd>`).join('')}</dl></section>
    <section class="report-section"><h2>관련 근거와 적용 한계</h2>${ids.map(id=>{const s=D.sources.find(x=>x.id===id);return `<div class="report-recipe"><span>${id}</span><div><h3>${s.title}</h3><p>${s.org} / ${s.year} / ${s.type}</p><p>${s.limit}</p><p>프로젝트 검토: ${state.reviewed.includes(id)?'검토함':'미검토'}</p><a href="${s.url}" target="_blank" rel="noopener" class="source-url small">${s.url}</a></div></div>`;}).join('')||'<p class="muted">레시피를 선택하면 관련 근거가 연결됩니다.</p>'}</section>
    <section class="report-section"><h2>전체 점검 기록</h2><table class="report-checklist"><thead><tr><th>영역</th><th>점검 질문</th><th>응답</th></tr></thead><tbody>${D.groups.map(g=>g.questions.map((q,i)=>`<tr><td>${g.name}</td><td>${q}</td><td>${LABELS[state.answers[`${g.id}-${i+1}`]]||'미응답'}</td></tr>`).join('')).join('')}</tbody></table>${D.groups.filter(g=>state.notes[g.id]).map(g=>`<h3 style="margin-top:18px">${g.name} 메모</h3><p class="report-notes">${h(state.notes[g.id])}</p>`).join('')}</section>
    <footer class="print-only">행복한 공간 만들기 / 컨설팅 툴킷 샘플 v0.1. 점검 문항과 레시피는 현장 검토용 초안이며, 의료적 진단이나 효과 보장을 제공하지 않습니다.</footer></article>
    <div class="danger-actions no-print"><button class="text-link" data-action="reset">현재 작업을 비우고 새로 시작</button></div>${foot()}`;}
  function render(){updateChrome();$('#main').innerHTML=({project,check,evidence,palette,prototype,report}[active])();}
  function download(content,type,name){const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);}
  function exportState(){download(JSON.stringify({...state,exportedAt:new Date().toISOString(),toolkitVersion:D.version},null,2),'application/json','행복한공간_작업기록.json');notify('작업 기록 파일을 저장했습니다.');}
  function detail(id){const r=D.recipes.find(r=>r.id===id);$('#dialog-content').innerHTML=`<div class="dialog-body"><div class="eyebrow">${r.id} / ${r.en}</div><h2 id="dialog-title">${r.title}</h2><p>${r.intro}</p><div class="recipe-figure">${mini(id)}</div><h3>이런 상황에서</h3><p>${r.situation}</p><h3>이렇게 시험합니다</h3><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol><h3>함께 확인할 점</h3><p>${r.watch}</p><h3>작은 실험</h3><p>${r.test}</p><p><strong>확인 항목:</strong> ${r.measure}</p><p class="muted small">${r.note}</p><h3>연결된 근거</h3><div class="source-links">${r.sources.map(id=>{const s=D.sources.find(x=>x.id===id);return `<a href="${s.url}" target="_blank" rel="noopener">${id} ${s.type} ↗</a>`;}).join('')}</div><div class="actions"><button class="btn primary" data-select="${id}" aria-pressed="${state.selected.includes(id)}">${state.selected.includes(id)?'팔레트에서 빼기':'팔레트에 담기 +'}</button><a class="text-link small" href="book.pdf#page=${r.page}" target="_blank" rel="noopener">책자 ${r.page}쪽 열기 ↗</a></div></div>`;if(!$('#recipe-dialog').open)$('#recipe-dialog').showModal();}
  $('#recipe-dialog .dialog-close').addEventListener('click',()=>$('#recipe-dialog').close());
  $('#recipe-dialog').addEventListener('click',e=>{if(e.target===$('#recipe-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  document.addEventListener('input',e=>{
    if(e.target.dataset.field){const [scope,k]=e.target.dataset.field.split('.');state[scope][k]=e.target.value;save();}
    if(e.target.dataset.note){state.notes[e.target.dataset.note]=e.target.value;save();}
    if(e.target.id==='source-search'){search=e.target.value;$('#source-results').innerHTML=sourcesHTML();}
  });
  document.addEventListener('change',e=>{
    if(e.target.dataset.field){const [scope,k]=e.target.dataset.field.split('.');state[scope][k]=e.target.value;save();}
    if(e.target.matches('.answers input')){state.answers[e.target.name]=e.target.value;save();$('#progress-fill').style.width=answered()/24*100+'%';$('#answered-count').textContent=`${answered()} / 24개 응답`;const g=D.groups.find(g=>g.id===group),s=stats(group);$('#group-summary').innerHTML=`${g.name}: <span>우선 개선 ${s.high}개</span> · 살펴보기 ${s.watch}개`;}
    if(e.target.dataset.review){const id=e.target.dataset.review;state.reviewed=e.target.checked?[...new Set([...state.reviewed,id])]:state.reviewed.filter(x=>x!==id);save();$('#source-count').textContent=`${$$('.source-row').length}개 자료 · 검토 표시 ${state.reviewed.length}개`;}
    if(e.target.id==='source-filter'){sourceFilter=e.target.value;$('#source-results').innerHTML=sourcesHTML();}
    if(e.target.id==='privacy-toggle'){state.privacy=e.target.checked;save();$('#live-scene').innerHTML=scene(state);}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.group){group=b.dataset.group;render();$(`[data-group="${group}"]`).focus();}
    if(b.dataset.filter){paletteFilter=b.dataset.filter;render();$(`[data-filter="${paletteFilter}"]`).focus();}
    if(b.dataset.detail)detail(b.dataset.detail);
    if(b.dataset.select){const id=b.dataset.select;state.selected=state.selected.includes(id)?state.selected.filter(x=>x!==id):[...state.selected,id];save();const open=$('#recipe-dialog').open;render();if(open)detail(id);else $(`[data-select="${id}"]`)?.focus({preventScroll:true});notify(state.selected.includes(id)?`${id} 레시피를 팔레트에 담았습니다.`:`${id} 레시피를 팔레트에서 뺐습니다.`);}
    if(b.dataset.layout){state.layout=b.dataset.layout;save();$('#live-scene').innerHTML=scene(state);$$('[data-layout]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.layout===state.layout)));}
    if(b.dataset.light){state.light=b.dataset.light;save();$('#live-scene').innerHTML=scene(state);$$('[data-light]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.light===state.light)));}
    if(b.id==='export-top')exportState();
    switch(b.dataset.action){
      case 'demo':
        if((state.project.name||answered()||state.selected.length)&&!confirm('현재 작업을 가상 대기실 예시로 바꿀까요? 필요한 기록은 먼저 작업 파일로 저장해 주세요.'))break;
        state={...blank(),...structuredClone(D.demo),schemaVersion:1,isDemo:true};save();render();notify('가상 대기실 예시를 불러왔습니다. 단계별로 바꿔 보세요.');break;
      case 'next-group': {const i=D.groups.findIndex(g=>g.id===group);if(i===D.groups.length-1)go('evidence');else{group=D.groups[i+1].id;render();$('.question-group').scrollIntoView({block:'start',behavior:'smooth'});}break;}
      case 'clear-group': if(confirm('이 영역의 응답과 메모를 지울까요?')){for(let i=1;i<=4;i++)delete state.answers[`${group}-${i}`];delete state.notes[group];save();render();}break;
      case 'compare':showCompare=!showCompare;render();break;
      case 'fill-plan':
        if((state.experiment.change||state.experiment.metric)&&!confirm('현재 “바꿀 것”과 “확인할 항목”을 선택한 레시피의 초안으로 바꿀까요?'))break;
        state.experiment.change=chosen().map(r=>`${r.id} ${r.test}`).join('\n');state.experiment.metric=chosen().map(r=>`${r.id} ${r.measure}`).join('\n');save();render();notify('레시피로 실험 초안을 채웠습니다. 현장에 맞게 수정하세요.');break;
      case 'print':window.print();break;
      case 'export':exportState();break;
      case 'reset':if(confirm('현재 브라우저에 저장된 프로젝트를 비울까요? 이 작업은 되돌릴 수 없습니다.')){state=blank();save();go('project');notify('새 프로젝트를 시작합니다.');}break;
    }
  });
  render();
})();
