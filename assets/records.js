/* 실증·연구 기록: data/records.json을 읽어 목록으로 그린다(새로 고치면 바로 반영) */
(function(){
  const e=HAS_esc;
  const fmt=d=>{const p=String(d).split('-');return p.length===3?`${p[0]}. ${+p[1]}. ${+p[2]}.`:p.length===2?`${p[0]}. ${+p[1]}.`:`${p[0]}`};
  function item(r){
    const img=r.img?`<div class="ph"><img src="${e(r.img)}" alt="" loading="lazy"${r.contain?' style="object-fit:contain;background:var(--accent-tint);padding:4%"':''}></div>`:'<div></div>';
    const link=r.link?` <a class="link" href="${e(r.link)}">${e(r.linkText||'자세히')}</a>`:'';
    const st=r.status==='모집'||r.status==='진행'?`<span class="ok">${e(r.status)}</span>`:e(r.status);
    return `<li class="rv" data-cat="${e(r.cat)}"><div><p class="d">${fmt(r.date)}</p><p class="st">${st}</p></div>
      <div><p class="c">${e(r.cat)}</p><h3>${e(r.title)}</h3><p>${e(r.body)}${link}</p></div>${img}</li>`;
  }
  window.HAS_feed=async function(el,{limit=0,cat='전체'}={}){
    try{
      const d=await HAS_json('data/records.json');
      let rs=d.records.filter(r=>cat==='전체'||r.cat===cat);
      if(limit)rs=rs.slice(0,limit);
      el.innerHTML=rs.map(item).join('')||'<li><p class="note">아직 기록이 없습니다.</p></li>';
      HAS_reveal(el);
      return d.records;
    }catch(err){
      el.innerHTML='<li><p class="note">기록을 불러오지 못했습니다. 사이트를 웹 서버로 열어 주세요(파일을 바로 열면 데이터를 읽지 못합니다).</p></li>';
      return [];
    }
  };
})();
