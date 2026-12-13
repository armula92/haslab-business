/* 툴킷: 공간 경험 점검, 디자인 팔레트, 현장 기록지.
   기록은 이 브라우저(localStorage)에만 저장하고, 파일로 내보내고 불러온다. 서버로 보내지 않는다. */
(async function(){
  const e=HAS_esc, $=id=>document.getElementById(id);
  const [T,RC]=await Promise.all([HAS_json('data/toolkit.json'),HAS_json('data/recipes.json')]);
  const R=RC.recipes.map((r,i)=>({...r,no:i+1}));
  const lv=s=>(String(s).split('~')[0].match(/[★₩]/g)||[]).length;
  const today=()=>new Date().toISOString().slice(0,10);

  /* ---------- 저장소 ---------- */
  const KEY='has-toolkit-v1';
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{items:[]}}catch(_){return{items:[]}}};
  const store=s=>localStorage.setItem(KEY,JSON.stringify(s));
  function put(item){const s=load();const i=s.items.findIndex(x=>x.id===item.id);if(i>=0)s.items[i]=item;else s.items.unshift(item);store(s);listSaved();flash('저장했습니다')}
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  function flash(msg){let t=$('toast');if(!t){t=document.createElement('p');t.id='toast';t.setAttribute('role','status');
    t.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--ink);color:var(--paper);padding:12px 22px;font-weight:600;z-index:60;transition:opacity .3s';document.body.appendChild(t)}
    t.textContent=msg;t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity=0,1800)}

  /* ---------- 1. 공간 경험 점검 ---------- */
  const SC=T.scale; // 괜찮음, 살펴보기, 우선개선, 해당없음
  $('c-date').value=today();
  $('checkForm').innerHTML=T.domains.map(d=>`<fieldset class="q-group rv" style="border:0"><legend class="sr-only">${e(d.name)}</legend>
    <h3>${e(d.name)}</h3><p class="note">${e(d.ask)} · 연결 조건: ${e(d.values)}</p>
    <ul class="qs" style="margin-top:10px">${d.q.map((q,i)=>`<li class="q"><span class="t">${e(q)}</span>
      <span class="seg" role="radiogroup" aria-label="${e(q)}">${SC.map((s,k)=>`<label><input type="radio" name="${d.id}-${i}" value="${k}"><span>${s}</span></label>`).join('')}</span></li>`).join('')}</ul></fieldset>`).join('');
  HAS_reveal($('checkForm'));
  let curCheck=null;
  const answers=()=>{const a={};T.domains.forEach(d=>d.q.forEach((_,i)=>{const x=document.querySelector(`[name="${d.id}-${i}"]:checked`);if(x)a[`${d.id}-${i}`]=+x.value}));return a};
  function result(a){
    const rows=T.domains.map(d=>{const v=d.q.map((_,i)=>a[`${d.id}-${i}`]).filter(x=>x!==undefined&&x!==3);
      const c=[0,1,2].map(k=>v.filter(x=>x===k).length);return{d,ok:c[0],look:c[1],pri:c[2],n:v.length}});
    $('c-bars').innerHTML=rows.map(r=>{const w=k=>r.n?(k/r.n*100).toFixed(1):0;
      return `<li><span>${e(r.d.name)}</span><span class="track" style="display:flex" aria-hidden="true"><i style="width:${w(r.pri)}%;background:var(--accent)"></i><i style="width:${w(r.look)}%;background:var(--accent-light)"></i></span><span class="v" aria-label="우선개선 ${r.pri}, 살펴보기 ${r.look}, 응답 ${r.n}">${r.pri}·${r.look}</span></li>`}).join('');
    const top=rows.filter(r=>r.pri+r.look>0).sort((x,y)=>(y.pri*2+y.look)-(x.pri*2+x.look)).slice(0,3);
    $('c-recs').innerHTML=top.length?top.map(r=>`<li><b style="color:var(--accent)">${e(r.d.name)}</b><span>우선개선 ${r.pri} · 살펴보기 ${r.look}</span>
      <ul style="list-style:none;margin:8px 0 4px">${r.d.recipes.map(n=>`<li style="padding:3px 0"><a class="link" href="recipes.html#r${n}">${e(R[n-1].title)}</a> <span style="display:inline;font-size:13px;color:var(--ink-3)">${e(R[n-1].level)} · ${e(R[n-1].cost)}</span></li>`).join('')}</ul></li>`).join('')
      +`<li><button class="btn btn-line" id="c-topal" type="button">이 레시피를 대안 A에 담기</button></li>`
      :'<li><p class="note">우선개선이나 살펴보기로 답한 문항이 없습니다.</p></li>';
    const tp=$('c-topal');if(tp)tp.onclick=()=>{top.forEach(r=>r.d.recipes.forEach(n=>pal.alts[0].add(n)));curAlt=0;drawPal();location.hash='#palette'};
    $('c-result').hidden=false;
  }
  $('c-run').onclick=()=>{const a=answers();if(!Object.keys(a).length){flash('한 문항 이상 답해 주세요');return}result(a);$('c-result').scrollIntoView({behavior:'smooth'})};
  $('c-reset').onclick=()=>{$('checkForm').reset();$('c-result').hidden=true;curCheck=null;['c-space','c-who'].forEach(i=>$(i).value='');$('c-date').value=today()};
  $('c-save').onclick=()=>{const a=answers();curCheck=curCheck||uid();
    put({id:curCheck,kind:'check',title:$('c-space').value||'이름 없는 공간',date:$('c-date').value||today(),data:{a,space:$('c-space').value,who:$('c-who').value,date:$('c-date').value}})};
  function openCheck(it){$('checkForm').reset();curCheck=it.id;$('c-space').value=it.data.space||'';$('c-who').value=it.data.who||'';$('c-date').value=it.data.date||'';
    Object.entries(it.data.a||{}).forEach(([k,v])=>{const x=document.querySelector(`[name="${k}"][value="${v}"]`);if(x)x.checked=true});result(it.data.a||{});location.hash='#check'}

  /* ---------- 2. 디자인 팔레트 ---------- */
  $('p-materials').innerHTML=T.palette.map(p=>`<div class="col"><h3 style="font-size:19px">${e(p.name)}</h3><p style="font-size:15px">${e(p.items)}</p><p class="note" style="margin-top:8px">확인할 조건: ${e(p.cond)}</p></div>`).join('');
  const ALT=['대안 A','대안 B','대안 C'];
  const partDom={1:['safety','dignity'],2:['sense'],3:['sense'],4:['sense','choice'],5:['access'],6:['belong']};
  const covers=no=>{const r=R[no-1];return new Set([...T.domains.filter(d=>d.recipes.includes(no)).map(d=>d.id),...(partDom[r.part]||[])])};
  let pal={id:null,alts:[new Set(),new Set(),new Set()]}, curAlt=0;
  const partName=id=>RC.parts.find(p=>p.id===id).title;
  function drawPal(){
    $('p-tabs').innerHTML=ALT.map((a,i)=>`<button class="tab" role="tab" data-i="${i}" aria-selected="${i===curAlt}">${a} <span style="font-weight:400">${pal.alts[i].size}</span></button>`).join('');
    $('p-pick').innerHTML=R.map(r=>`<div class="chk" style="padding:8px 0;margin:0"><label style="align-items:flex-start;gap:10px"><input type="checkbox" data-no="${r.no}" ${pal.alts[curAlt].has(r.no)?'checked':''} style="margin-top:3px;flex:none"><span><b style="font-weight:600">${e(r.title)}</b><br><span class="note">${e(partName(r.part))} · ${e(r.level)} · ${e(r.cost)}</span></span></label></div>`).join('');
    const cols=pal.alts.map(s=>{const rs=[...s].map(n=>R[n-1]);const cov=new Set(rs.flatMap(r=>[...covers(r.no)]));
      return{rs,lvl:rs.reduce((a,r)=>a+lv(r.level),0),cost:rs.reduce((a,r)=>a+lv(r.cost),0),cov,miss:T.domains.filter(d=>!cov.has(d.id))}});
    const used=cols.map((c,i)=>i).filter(i=>cols[i].rs.length||i===curAlt);
    $('p-table').innerHTML=`<thead><tr><th>항목</th>${used.map(i=>`<th>${ALT[i]}</th>`).join('')}</tr></thead><tbody>
      <tr><td>레시피</td>${used.map(i=>`<td>${cols[i].rs.map(r=>e(r.title)).join('<br>')||'아직 없음'}</td>`).join('')}</tr>
      <tr><td>난이도 합</td>${used.map(i=>`<td>${cols[i].lvl?(cols[i].lvl>6?'★ '+cols[i].lvl:'★'.repeat(cols[i].lvl)):'-'}</td>`).join('')}</tr>
      <tr><td>비용 합</td>${used.map(i=>`<td>${cols[i].cost?(cols[i].cost>6?'₩ '+cols[i].cost:'₩'.repeat(cols[i].cost)):'-'}</td>`).join('')}</tr>
      <tr><td>다루는 영역</td>${used.map(i=>`<td>${T.domains.filter(d=>cols[i].cov.has(d.id)).map(d=>e(d.name)).join(', ')||'-'}</td>`).join('')}</tr>
      <tr><td>다루지 못한 영역</td>${used.map(i=>`<td>${cols[i].rs.length?(cols[i].miss.map(d=>e(d.name)).join(', ')||'없음'):'-'}</td>`).join('')}</tr></tbody>`;
  }
  $('p-tabs').addEventListener('click',ev=>{const b=ev.target.closest('.tab');if(b){curAlt=+b.dataset.i;drawPal()}});
  $('p-pick').addEventListener('change',ev=>{const x=ev.target;if(!x.dataset.no)return;const n=+x.dataset.no;x.checked?pal.alts[curAlt].add(n):pal.alts[curAlt].delete(n);drawPal()});
  $('p-save').onclick=()=>{pal.id=pal.id||uid();const n=pal.alts.reduce((a,s)=>a+s.size,0);if(!n){flash('레시피를 하나 이상 담아 주세요');return}
    put({id:pal.id,kind:'palette',title:`디자인 팔레트 (레시피 ${n}개)`,date:today(),data:{alts:pal.alts.map(s=>[...s]),first:$('p-first').value,why:$('p-why').value,burden:$('p-burden').value}})};
  $('p-clear').onclick=()=>{pal={id:null,alts:[new Set(),new Set(),new Set()]};curAlt=0;['p-first','p-why','p-burden'].forEach(i=>$(i).value='');drawPal()};
  function openPal(it){pal={id:it.id,alts:it.data.alts.map(a=>new Set(a))};curAlt=0;$('p-first').value=it.data.first||'';$('p-why').value=it.data.why||'';$('p-burden').value=it.data.burden||'';drawPal();location.hash='#palette'}
  drawPal();

  /* ---------- 3. 현장 기록지 ---------- */
  const BA=['자리 선택 만족','사생활 체감','안내 이해','감각 부담','통행 불편','직원의 관리 부담'];
  const NOTE={
    field:{name:'현장 메모',fields:[['place','장소 / 시간 / 상황','input','wide'],['fact','직접 본 사실'],['user','이용자의 말'],['staff','운영자의 말'],['ask','다시 확인할 질문','textarea','wide']]},
    plan:{name:'작은 실험 계획서',fields:[['space','공간 / 날짜','input'],['who','함께하는 사람','input'],['owner','운영 / 관리 담당','input'],['exp','바꾸려는 경험','textarea','half'],['period','관찰 시간과 기간','textarea'],['change','시험할 변화','textarea','half'],['ask','확인할 질문']]},
    ba:{name:'전후 기록',fields:[['space','공간 / 기간','input','wide'],...BA.flatMap((b,i)=>[[`b${i}`,`${b}: 도입 전`,'input','half'],[`a${i}`,'도입 후','input']]),['ops','달라진 운영 조건','textarea'],['keep','유지할 것','textarea'],['fix','수정할 것','textarea']]}
  };
  let curKind='field', curNote=null;
  function drawNoteTabs(){$('n-tabs').innerHTML=Object.entries(NOTE).map(([k,v])=>`<button class="tab" role="tab" data-k="${k}" aria-selected="${k===curKind}">${v.name}</button>`).join('')}
  function drawNote(data={}){drawNoteTabs();
    $('n-form').innerHTML=`<p class="print-only wide h-sub">${NOTE[curKind].name}</p>`+NOTE[curKind].fields.map(([k,l,t='textarea',w=''])=>`<div class="field ${w}"><label for="n-${k}">${e(l)}</label>${t==='input'?`<input id="n-${k}" name="${k}" value="${e(data[k]||'')}">`:`<textarea id="n-${k}" name="${k}">${e(data[k]||'')}</textarea>`}</div>`).join('')}
  $('n-tabs').addEventListener('click',ev=>{const b=ev.target.closest('.tab');if(b){curKind=b.dataset.k;curNote=null;drawNote()}});
  $('n-save').onclick=()=>{const d=Object.fromEntries(new FormData($('n-form')));if(!Object.values(d).some(v=>v.trim())){flash('내용을 적어 주세요');return}
    curNote=curNote||uid();const first=d.place||d.space||'';put({id:curNote,kind:curKind,title:`${NOTE[curKind].name}${first?' · '+first:''}`,date:today(),data:d})};
  $('n-new').onclick=()=>{curNote=null;drawNote()};
  function openNote(it){curKind=it.kind;curNote=it.id;drawNote(it.data);location.hash='#notes'}
  drawNote();

  /* ---------- 공간디자인 체크리스트(책 부록) ---------- */
  const LIB=await HAS_json('data/library.json'), LV=[['y','예'],['p','일부'],['n','아니오']];
  let curList=null;
  $('l-form').innerHTML=LIB.checklist.map((g,gi)=>`<div class="q-group"><h3>${e(g.name)}</h3><ul class="qs">${g.items.map((q,qi)=>`<li class="q"><span class="t">${e(q)}</span>
    <span class="seg" role="radiogroup" aria-label="${e(q)}">${LV.map(([v,l])=>`<label><input type="radio" name="l${gi}-${qi}" value="${v}"><span>${l}</span></label>`).join('')}</span></li>`).join('')}</ul></div>`).join('');
  const listAns=()=>Object.fromEntries([...new FormData($('l-form'))]);
  function listResult(){const a=listAns();if(!Object.keys(a).length){flash('먼저 몇 문항에 답해 주세요');return}
    const rows=LIB.checklist.map((g,gi)=>{const c={y:0,p:0,n:0},todo=[];g.items.forEach((q,qi)=>{const v=a[`l${gi}-${qi}`];if(v){c[v]++;if(v!=='y')todo.push([v,q])}});return{g,c,todo}});
    $('l-result').innerHTML=`<h3 class="h-sub">먼저 살필 조건</h3><p class="lead" style="margin:10px 0 48px">점수를 합하지 않고, 「아니오」와 「일부」로 답한 조건을 영역별로 모았습니다.</p>
      <div class="cols3">${rows.map(r=>`<div class="col"><h3>${e(r.g.name)}</h3><p>예 ${r.c.y} · 일부 ${r.c.p} · 아니오 ${r.c.n}</p>${r.todo.length?`<ul>${r.todo.map(([v,q])=>`<li>${v==='n'?'<b>아니오</b>':'일부'} · ${e(q)}</li>`).join('')}</ul>`:'<p class="note" style="margin-top:8px">살필 조건이 없거나 아직 답하지 않았습니다.</p>'}</div>`).join('')}</div>
      <p style="margin-top:40px"><a class="link" href="#palette">이 조건으로 디자인 팔레트 만들기 ›</a></p>`;
    $('l-result').hidden=false}
  $('l-run').onclick=listResult;
  $('l-save').onclick=()=>{curList=curList||uid();put({id:curList,kind:'list',title:$('l-space').value||'이름 없는 공간',date:$('l-date').value||today(),data:{a:listAns(),space:$('l-space').value,who:$('l-who').value,date:$('l-date').value}})};
  $('l-reset').onclick=()=>{$('l-form').reset();['l-space','l-date','l-who'].forEach(i=>$(i).value='');$('l-result').hidden=true;curList=null};
  function openList(it){$('l-form').reset();Object.entries(it.data.a||{}).forEach(([k,v])=>{const el=$('l-form').querySelector(`input[name="${k}"][value="${v}"]`);if(el)el.checked=true});
    $('l-space').value=it.data.space||'';$('l-who').value=it.data.who||'';$('l-date').value=it.data.date||'';curList=it.id;listResult();location.hash='#checklist'}

  /* ---------- 저장한 기록 ---------- */
  const KIND={check:'공간 경험 점검',palette:'디자인 팔레트',field:'현장 메모',plan:'작은 실험 계획서',ba:'전후 기록',list:'공간디자인 체크리스트'};
  function listSaved(){const s=load();
    $('s-list').innerHTML=s.items.length?s.items.map(it=>`<li><span class="d">${e(it.date)}</span><span><b>${e(it.title)}</b><span>${e(KIND[it.kind]||'')}</span></span>
      <span class="acts"><button type="button" data-open="${it.id}">열기</button><button type="button" data-del="${it.id}">지우기</button></span></li>`).join('')
      :'<li><span></span><p class="note">아직 저장한 기록이 없습니다.</p></li>'}
  $('s-list').addEventListener('click',ev=>{const o=ev.target.dataset.open,d=ev.target.dataset.del;const s=load();
    if(o){const it=s.items.find(x=>x.id===o);if(!it)return;it.kind==='check'?openCheck(it):it.kind==='palette'?openPal(it):it.kind==='list'?openList(it):openNote(it)}
    if(d&&confirm('이 기록을 지울까요?')){s.items=s.items.filter(x=>x.id!==d);store(s);listSaved()}});
  $('s-export').onclick=()=>{const b=new Blob([JSON.stringify(load(),null,2)],{type:'application/json'});const a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=`행복한공간_기록_${today()}.json`;a.click();URL.revokeObjectURL(a.href)};
  $('s-import').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const inc=JSON.parse(await f.text());const s=load();
    (inc.items||[]).forEach(it=>{if(it&&it.id&&!s.items.some(x=>x.id===it.id))s.items.push(it)});store(s);listSaved();flash('불러왔습니다')}catch(_){flash('파일을 읽지 못했습니다')}ev.target.value=''};
  listSaved();
})();
