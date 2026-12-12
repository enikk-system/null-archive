/* 원본 사용 허가를 확보한 경우에만 아래 경로를 설정하십시오. 기본값은 조직명 텍스트입니다. 자체 제작 조직 마크 없음. */
(() => {
  'use strict';
  const marks = { enikk: '', mmr: '', missilis: '', tetra: '', vtc: '', deep: '' }; // 예: enikk: 'enikk-original.png'
  const names={enikk:'ENIKK',mmr:'M.M.R.',missilis:'MISSILIS INDUSTRY',tetra:'TETRA LINE',vtc:'V.T.C.',deep:'D.E.E.P.'};
  const affiliations={'Ø-002':['mmr'],'Ø-005':['vtc','deep'],'Ø-007':['tetra'],'Ø-008':['missilis','mmr'],'Ø-011':['deep']};
  function insert(host,key) {
    const path=marks[key];
    if (!path || !/^[\w.-]+\.(?:png|webp|svg|jpg)$/i.test(path)) return;
    const img=document.createElement('img');img.className='official-mark';img.alt=names[key]+' 공식 원본 마크';img.hidden=true;
    img.addEventListener('load',()=>{img.hidden=false;},{once:true});img.addEventListener('error',()=>img.remove(),{once:true});host.prepend(img);img.src=path;
  }
  for(const host of document.querySelectorAll('[data-official-mark]')) insert(host,host.dataset.officialMark);
  const dialog=document.getElementById('recordDialog'), meta=document.getElementById('documentMeta');
  if(dialog&&meta){
    const update=()=>{
      dialog.querySelectorAll('.official-mark-row').forEach(n=>n.remove());
      if(!dialog.open)return;
      const value=label=>[...meta.querySelectorAll('.metadata-row')].find(n=>n.querySelector('.metadata-label')?.textContent.trim()===label)?.querySelector('.metadata-value')?.textContent.trim();
      if(value('보존 상태')==='말소')return;
      const keys=affiliations[value('문서 식별번호')]||[];
      if(!keys.length)return;
      const row=document.createElement('div');row.className='official-mark-row';
      const title=document.createElement('span');title.textContent='관련 조직 / ASSOCIATED ENTITIES';row.append(title);
      for(const key of keys){const unit=document.createElement('div');unit.className='official-mark-unit';const label=document.createElement('span');label.textContent=names[key];unit.append(label);insert(unit,key);row.append(unit);}
      meta.after(row);
    };
    new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:['open']});
    if(dialog.open)update();
  }
})();
