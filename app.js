const $=q=>document.querySelector(q);
const {maps,points,glyphs,catalog,portraits}=atlas;
// Keep links to the former duplicate blocks working.
const roomAliases={4:2,5:1,6:3};
const types={
  hidden:['隐藏通道','Eye','#ce9dfc'],door:['门扉','DoorOpen','#eea378'],
  key:['钥匙','KeyRound','#ffcf64'],switch:['机关','Settings','#86c9ff'],
  warp:['传送结界','Sparkles','#52e2dc'],gem:['传送宝石','Gem','#ff778b'],
  person:['人物','UserRound','#92d594'],memory:['过去记忆','Ghost','#ef9cdd'],
  ending:['结局事件','BookOpen','#ffaac2'],
  trap:['陷阱','TriangleAlert','#ff906d'],clue:['线索','ScrollText','#bce6bc'],
  item:['物品与装备','PackageOpen','#efcc8b'],exit:['地图出口','MoveUpRight','#bfd1df'],
  passage:['暗道与跳落','Footprints','#62efd5'],drop:['随机敌群掉落','PackageOpen','#cbb3a3'],
  monster:['魔物遭遇','Skull','#ff9980'],blood:['血泊回忆','Droplet','#fc8293'],
  spot:['地点','MapPin','#fff']
};
const layers=Object.keys(types).slice(0,-1),enabled=new Set(layers.filter(k=>!['drop','monster'].includes(k)));
const all=points;
const findRoute=navigation(atlas);
const publicMaps=Object.values(maps).sort((a,b)=>a.order-b.order||a.rank-b.rank);
const groupBy=(arr,key)=>arr.reduce((o,x)=>{(o[key(x)]??=[]).push(x);return o},{});
const groups=groupBy(publicMaps,m=>m.group),local=groupBy(all,p=>p.m);
const beasts=atlas.monsters.map((e,i)=>({...e,n:i+1,places:[]}));
for(const p of points)if(p.foes)for(const n of Object.keys(p.foes))beasts[n-1].places.push(p);
const blood=points.filter(p=>p.traces).sort((a,b)=>a.y-b.y||a.x-b.x);
const areas=[...new Set(publicMaps.map(m=>m.group))];
const byItem=groupBy(all.filter(p=>p.ref),p=>p.ref),byWho=groupBy(all.filter(p=>p.who),p=>p.who);
prepareEndings();
const categories=groupBy(Object.keys(catalog),ref=>catalog[ref].kind+' · '+catalog[ref].group);
const recipes=Object.keys(catalog).filter(k=>catalog[k].recipe),usedIn={},itemHistory=[];
for(const k of recipes){
  const r=catalog[k].recipe;
  for(const ref of new Set([...r.needs,...r.items.map(([i])=>i)]))(usedIn[ref]??=[]).push(k);
}
const chapter=p=>['生平','过去1','过去2','临终'].findIndex(s=>p.name.endsWith(s));
const stage=$('#stage'),world=$('#world'),pins=$('#pins'),card=$('article'),list=$('#list'),query=$('#query');
const mobile=()=>matchMedia('(max-width:800px)').matches;
const compactSidebar=matchMedia('(max-width:1020px)');
// Pointer events and DOMRects use viewport pixels; map cameras use layout pixels.
function mapFrame(surface){
  const {left,top}=surface.getBoundingClientRect();
  const scale=surface.currentCSSZoom||Number(getComputedStyle(surface).getPropertyValue('--ui-scale'))||1;
  return {scale,x:value=>(value-left)/scale,y:value=>(value-top)/scale};
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${glyphs[n]}</svg>`;
const badge=t=>`<i style="--tone:${types[t][2]}">${icon(types[t][1])}</i>`;
const roomKey=(m,x,y)=>maps[m].blocks?partAt(maps[m],x,y)?.key||String(m):String(m);
const loc=p=>`${maps[p.m].name} #${roomKey(p.m,p.x,p.y)} · ${p.x}, ${p.y}`;
const exitKeys=new WeakMap();
function exitKey(p){
  if(!exitKeys.has(p))exitKeys.set(p,p.to.map(t=>roomKey(...t)).join(','));
  return exitKeys.get(p);
}
const sameExit=(a,b)=>a.type==='exit'&&b.type==='exit'&&exitKey(a)===exitKey(b);
const sprite=ref=>`<i class="item-art" style="background-position:${-24*(catalog[ref].icon%16)}px ${-24*Math.floor(catalog[ref].icon/16)}px"></i>`;
const face=name=>portraits[name]==null?badge('person'):`<i class="portrait" style="background-position:0 ${-40*portraits[name]}px"></i>`;
const pointLabel=p=>p.type==='exit'?`${p.name} #${exitKey(p)}`:p.name;
const row=p=>`<button class="row" data-point="${p.id}">${p.ref?sprite(p.ref):badge(p.type)}<strong>${esc(pointLabel(p))}<small>${esc(loc(p))}${p.source?' · '+esc(p.source):''}</small></strong>${icon('ChevronRight')}</button>`;
const section=(label,body)=>body?`<div class="title">${esc(label)}</div>${body}`:'';
const rows=(label,arr)=>section(label,arr.map(row).join(''));
const spot=(m,x,y)=>({m,x,y,name:'地图坐标',type:'spot'});
const file=id=>`maps/${id}.webp`;
let map=null,tab='areas',folder=null,selection=null,visible=true,scale=1,ox=0,oy=0,limit=60;
let region=null,grid=false,arrival=null,areaScroll=0;
const overview=$('#overview'),hub=$('#hub'),scope=$('#scope'),kind=$('#kind'),refine=$('#refine');
const areaViews=new Map(),recent=[];
const normalize=s=>s.normalize('NFKC').toLowerCase().trim();
const matches=q=>{
  const words=q.split(/\s+/);
  return text=>words.every(word=>text.includes(word));
};
const mapText=m=>normalize(`${m.name} ${m.alias} ${m.area} #${m.id}`);
const pads=local[518].filter(p=>p.hubWarp).sort((a,b)=>a.y-b.y||a.x-b.x);
const destinations=pads.flatMap(p=>p.to.map(t=>({p,m:maps[t[0]],t})))
  .sort((a,b)=>a.m.order-b.m.order||a.m.rank-b.m.rank);
const hall=$('#hall'),info=$('#pad-info'),destQuery=$('#dest-query');
const directory=$('#region-list'),travel=$('.travel');
const connected=new Set(destinations.map(({m})=>m.group));
const roomTerms=new Map(publicMaps.map(m=>[m.id,`${mapText(m)} ${normalize(signs[m.id]||'')}`]));
// The cover strip is packed in numeric group order, independent of game order.
const covers=Object.keys(groups).map(Number);
let mode='hall',target='region',indexView='hall',areaFilter='all',found=[],listed=[];
function pressed(key,value){
  for(const b of hub.querySelectorAll(`[data-${key}]`))b.setAttribute('aria-pressed',b.dataset[key]===value);
}
function switchIndex(view){
  indexView=view;
  hub.dataset.index=view;
  pressed('index',view);
}
function regionRow(id){
  const rooms=groups[id],pos=covers.indexOf(id)*100/(covers.length-1);
  return `<button class="region-entry" data-region="${id}"><span style="background-position:0 ${pos}%"></span><strong>${esc(rooms[0].area)}<small>${rooms.length} 张地图</small></strong>${icon('ChevronRight')}</button>`;
}
function renderDirectory(){
  const match=matches(normalize(destQuery.value));
  const pool=areaFilter==='recent'?recent:areas.filter(id=>areaFilter==='all'||!connected.has(id)).map(group=>({group}));
  listed=pool.filter(({n,group})=>n?match(roomTerms.get(n)):groups[group].some(m=>match(roomTerms.get(m.id))));
  directory.innerHTML=listed.map(({n,part,group})=>n?room(maps[n],part?roomParts(maps[n])[part-1]:null):regionRow(group)).join('')||
    `<p>${areaFilter==='recent'&&!recent.length?'暂无浏览记录':'没有匹配的地图'}</p>`;
  directory.scrollTop=0;
  for(const el of hub.querySelectorAll('.area-count'))el.textContent=listed.length;
  pressed('scope',areaFilter);
}
function rememberVisit(record){
  const i=recent.findIndex(r=>r.key===record.key);
  if(i>=0)recent.splice(i,1);
  recent.unshift(record);recent.length=Math.min(20,recent.length);
}
function travelTo({t}){
  if(target==='room')return jump(t);
  travelRegion(t);
}
function travelRegion(t){
  openRegion(maps[t[0]].group,false,{current:roomKey(...t),landing:t});
}
for(const b of hub.querySelectorAll('[data-scope]'))b.onclick=()=>{
  areaFilter=b.dataset.scope;renderDirectory();
};
for(const b of hub.querySelectorAll('[data-index]'))b.onclick=()=>switchIndex(b.dataset.index);
for(const b of hub.querySelectorAll('[data-target]'))b.onclick=()=>{
  target=b.dataset.target;renderDestinations();
};
directory.onpointerover=e=>{
  const id=e.target.closest('[data-region]')?.dataset.region;
  for(const b of padButtons)b.classList.toggle('linked',b.dataset.area===id);
};
directory.onpointerleave=()=>padButtons.forEach(b=>b.classList.remove('linked'));
const padButtons=pads.map(p=>{
  const el=document.createElement('button');
  el.className='pad';
  el.style.gridColumn=(p.x-7)/2+1;
  el.style.gridRow=(p.y-12)/2+1;
  el.dataset.pad=p.id;
  $('#pads').append(el);
  return el;
});
function hideInfo(){
  info.hidden=true;
  $('#pads .choosing')?.classList.remove('choosing');
  directory.querySelector('.linked')?.classList.remove('linked');
}
function showInfo(el,choices){
  const targets=found.filter(({p})=>p.id===+el.dataset.pad);
  if(!targets.length)return;
  const {m}=targets[0];
  directory.querySelector(`[data-region="${m.group}"]`)?.classList.add('linked');
  info.classList.toggle('choices',choices);
  info.innerHTML=target==='region'?`<div>${esc(m.area)} <small>${groups[m.group].length} 张地图</small></div>`:
    targets.map(({m,t})=>{
      const label=`${esc(m.name)} <small>#${m.id}</small>`;
      return choices?`<button data-jump="${t}">${label}${icon('ArrowRight')}</button>`:`<div>${label}</div>`;
    }).join('');
  info.hidden=false;
  if(choices){
    el.classList.add('choosing');
    info.querySelector('button').focus({preventScroll:true});
  }
}
for(const el of padButtons){
  el.onpointerenter=e=>{
    if(e.pointerType==='mouse'&&!$('#pads .choosing'))showInfo(el,false);
  };
  el.onfocus=()=>{if(el.matches(':focus-visible'))showInfo(el,false)};
  el.onblur=el.onpointerleave=()=>{if(!$('#pads .choosing'))hideInfo()};
  el.onclick=()=>{
    const open=el.classList.contains('choosing');
    hideInfo();
    const options=found.filter(({p})=>p.id===+el.dataset.pad);
    if(target==='region'||options.length===1)travelTo(options[0]);
    else if(!open)showInfo(el,true);
  };
}
info.onfocusout=e=>{if(!info.contains(e.relatedTarget))hideInfo()};
document.addEventListener('pointerdown',e=>{
  if(found.length&&!info.hidden&&!e.target.closest('#pad-info,.pad'))hideInfo();
});
function renderDestinations(next=mode){
  hideInfo();
  mode=next;
  for(const b of hub.querySelectorAll('[data-mode]'))b.hidden=b.dataset.mode===mode;
  pressed('target',target);
  hall.hidden=mode!=='hall';
  $('#destinations').hidden=!hall.hidden;
  const term=normalize(destQuery.value),match=matches(term);
  found=destinations.filter(({m})=>match(roomTerms.get(m.id)));
  $('#total').textContent=term?`匹配 ${found.length} / ${destinations.length}`:`${pads.length} 座传送阵`;
  if(!hall.hidden){
    const byPad=groupBy(found,d=>d.p.id);
    hall.classList.toggle('filtered',!!term);
    pads.forEach((p,i)=>{
      const el=padButtons[i],targets=byPad[p.id]||[];
      const name=signs[targets.length===1?targets[0].m.id:p.to[0][0]];
      el.disabled=!targets.length;
      el.dataset.area=maps[p.to[0][0]].group;
      el.dataset.room=targets[0]?.m.id||'';
      el.classList.remove('linked');
      el.setAttribute('aria-label',[name,...(target==='region'?[maps[p.to[0][0]].area+'大地图']:targets.map(({m})=>`${m.name} #${m.id}`))].join(' · '));
      el.innerHTML=`<span>${esc(name)}</span>${targets.length>1&&target==='room'?icon('ChevronDown'):''}`;
    });
    if(!found.length){
      info.textContent='没有匹配的传送点';info.hidden=false;info.classList.remove('choices');
    }
    return;
  }
  $('#destinations').innerHTML=found.map(({m},i)=>
    `<button class="warp-tile" data-warp="${i}"><img loading="lazy" src="previews/warp-${m.id}.webp" alt=""><span>${icon('Sparkles')} #${m.id}</span><strong>${esc(target==='region'?m.area:m.name)}</strong><small>${esc(target==='region'?signs[m.id]:m.area)}</small>${icon('ArrowRight')}</button>`
  ).join('')||'<p>没有匹配的传送目的地</p>';
}
$('#destinations').onclick=e=>{
  const tile=e.target.closest('[data-warp]');
  if(tile)travelTo(found[tile.dataset.warp]);
};
destQuery.oninput=()=>{
  areaFilter='all';renderDirectory();renderDestinations();travel.scrollTop=0;
  if(!found.length&&listed.length&&compactSidebar.matches)switchIndex('regions');
};
destQuery.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing)return;
  if(found.length===1&&indexView==='hall')travelTo(found[0]);
  else if(listed.length===1)directory.querySelector('button').click();
};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
  renderDestinations(b.dataset.mode);travel.scrollTop=0;
};
scope.add(new Option('全部区域',''));
for(const id of areas)scope.add(new Option(groups[id][0].area,id));
for(const [k,label] of [['','全部类型'],['area','区域'],['map','地图'],['recipe','制作配方'],...layers.map(k=>[k,types[k][0]])]){
  kind.add(new Option(label,k));
}
let journey=null,leg=0;
let entry=null,activePart=null;
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
function room(m,b=null){
  const image=b?`<span class="crop" style="--ratio:${b.w/b.h}">${roomImage(b,'',true)}</span>`:`<img loading="lazy" alt="" src="previews/${m.id}.webp">`;
  const selected=map?.id===m.id&&(!b||b.key===activePart?.key);
  const key=b?.key||(selected&&activePart?activePart.key:m.id);
  return `<button class="row area ${selected?'active':''}" data-map="${m.id}" data-part="${b?.part||0}">${image}<strong>${esc(m.name)}<small>${esc(m.alias)} · #${key}${!b&&m.blocks?.length>1?' · '+m.blocks.length+' 个区块':''}</small></strong></button>`;
}
function siblings(){
  if(!map.blocks||map.blocks.length<2)return '';
  const parts=roomParts(map);
  const options=parts.map(b=>{
    const targets=adjacent(b,local[map.id]||[]).map(t=>'#'+t.key).join('、');
    return `<option value="${b.part}" ${b.key===activePart?.key?'selected':''}>#${b.key}${targets?' · 通往 '+targets:''}</option>`;
  });
  const full=map.id===460?'':`<option value="0">#${map.id} 全图 · ${parts.length} 个区块</option>`;
  return `<select class="siblings" aria-label="切换独立区块">${full}${options.join('')}</select>`;
}
list.addEventListener('change',e=>{
  if(e.target.matches('.siblings'))load(map.id,+e.target.value);
});
function adjacent(b,items){
  const near=new Map();
  for(const p of items)if(!b||containsTile(b,p.x,p.y))for(const [id,x,y] of p.to||[]){
    const dest=partAt(maps[id],x,y);
    if(dest&&dest.key!==(b?.key||String(map.id)))near.set(dest.key,dest);
  }
  return [...near.values()];
}
function itemRow(ref,label=''){
  const c=catalog[ref];
  return `<button class="row" data-item="${ref}">${sprite(ref)}<strong>${esc(c.name)}</strong>${label?`<em>${esc(label)}</em>`:''}${icon('ChevronRight')}</button>`;
}
function recipeInfo(r){
  if(!r)return '';
  return rows(r.kind+(r.level?' Lv.'+r.level:'')+' · 制作地点',r.places.map(i=>points[i]))+
    section('解锁条件 · 持有即可',r.needs.map(k=>itemRow(k)).join(''))+
    section('消耗材料',r.items.map(([k,q])=>itemRow(k,'× '+q)).join(''))+
    (r.price?`<p>另需 ${r.price} 魔石。</p>`:'')+
    (r.refund?`<p>解锁撤销交易后，撤销费用为 ${r.refund} 魔石。${r.mismatch?'注意：返还清单中第三件的装备类型与配方不符，不宜依赖撤销取回原材料。':''}</p>`:'');
}
function related(p,ref){
  return p.requires===ref||p.materials?.includes(ref)||p.keys?.includes(catalog[ref].name);
}
function searchTerms(p){
  const terms=[p.name,types[p.type][0]];
  if(p.battles)terms.push('血迹回忆 心灵奏鸣 伊修托尔 BOSS',p.source,p.hint,...p.battles.map(i=>points[i].name));
  if(p.replay)terms.push('血迹回忆',p.source);
  if(p.memories)terms.push('BOSS',...p.memories.map(i=>points[i].name));
  if(p.name.includes('傀儡师'))terms.push('术士');
  if(p.name.includes('岩石'))terms.push('石头');
  if(p.name.includes('石像'))terms.push('雕像');
  if(p.type==='warp'||p.hubWarp)terms.push('传送点');
  return terms.join(' ');
}
function beastRow(e,subtitle){
  return `<button class="row" data-beast="${e.n}"><span class="book-num">${String(e.n).padStart(3,'0')}</span><strong>${esc(e.name)}${subtitle?`<small>${esc(subtitle)}</small>`:''}</strong>${icon('ChevronRight')}</button>`;
}
function monsterBook(q,back){
  const test=matches(q),slots=folder==='blood';
  if(entry){
    const e=beasts[entry-1];
    return back('魔物图鉴')+`<div class="row">${badge('monster')}<strong>${e.n} · ${esc(e.name)}</strong><em>HP ${e.hp}</em></div>
      <p class="book-note">${esc(e.text)}</p>`+section(`遭遇地点 · ${e.places.length}`,e.places.map(p=>row({...p,source:p.foes[e.n]})).join(''));
  }
  const tabs=`<div class="book-mode"><button data-book="all" aria-pressed="${!slots}">魔物图鉴 ${beasts.length}</button><button data-book="blood" aria-pressed="${slots}">血泊回忆 ${blood.length}</button></div>`;
  if(slots){
    const found=blood.filter(p=>test(normalize(searchTerms(p))));
    return tabs+`<p class="book-note">伊修托尔 · 栖息处 → 心灵奏鸣之魔法装置 → 心之管理室。左右各有一个顶端单格，其下四行从上往下数。</p>`+
      (['左','右'].map(side=>rows(side+'侧',found.filter(p=>p.name.startsWith(side)))).join('')||'<p>没有匹配的回忆</p>');
  }
  const found=beasts.filter(e=>/^#?\d+$/.test(q)?e.n===Number(q.replace('#','')):test(normalize(e.name)));
  return tabs+`<p class="book-note">按游戏列表顺序编号。遭遇即计入完成度，击败后解锁详细资料。</p>`+
    (found.map(e=>beastRow(e,`${e.places.length} 处 · ${maps[e.places[0].m].area}${e.places.some(p=>maps[p.m].group!==maps[e.places[0].m].group)?' 等':''}`)).join('')||'<p>没有匹配的魔物</p>');
}
function library(q){
  const test=matches(q),match=s=>test(normalize(s));
  const back=label=>`<button class="row" data-library-back>${icon('ChevronLeft')}${esc(label)}</button>`;
  if(tab==='monsters')return monsterBook(q,back);
  if(tab==='people'){
    if(entry){
      const places=byWho[entry];
      return back('全部人物')+`<div class="row">${face(entry)}<strong>${esc(entry)}</strong></div>`+
        rows('人物地点',places.filter(p=>p.type==='person'))+
        rows('记忆地点',places.filter(p=>p.type==='memory').sort((a,b)=>chapter(a)-chapter(b)));
    }
    const people=Object.keys(byWho).filter(match).sort((a,b)=>portraits[a]-portraits[b]);
    return ['同伴','其他人物'].map((label,i)=>{
      const names=people.filter(n=>Number(!byWho[n].some(p=>p.type==='memory'))===i);
      return section(`${label} · ${names.length}`,names.map(n=>{
        const places=byWho[n],mem=places.filter(p=>p.type==='memory').length;
        return `<button class="row" data-who="${esc(n)}">${face(n)}<strong>${esc(n)}<small>${places.length-mem} 处地点${mem?' · '+mem+' 处记忆':''}</small></strong>${icon('ChevronRight')}</button>`;
      }).join(''));
    }).join('');
  }
  if(entry){
    const c=catalog[entry],places=byItem[entry]||[];
    const fixed=places.filter(p=>p.type!=='drop'),random=places.filter(p=>p.type==='drop');
    return back(itemHistory.length?catalog[itemHistory.at(-1)].name:folder||'物品检索')+`<div class="row">${sprite(entry)}<strong>${esc(c.name)}<small>${esc(c.kind+' · '+c.group)}</small></strong></div><p>${esc(c.description)}</p>`+
      storyRelated(fixed)+recipeInfo(c.recipe)+rows(`获取地点 · ${fixed.length}`,fixed)+
      rows('对应的门与机关',all.filter(p=>related(p,entry)))+
      section('可制作或解锁',usedIn[entry]?.map(k=>itemRow(k)).join(''))+
      rows(`随机敌群 · ${random.length} 处`,random);
  }
  if(q||folder){
    const refs=q?Object.keys(catalog).filter(ref=>match(catalog[ref].name+' '+catalog[ref].group)):categories[folder];
    return (folder&&!q?back('物品分类'):'')+section(`${q?'检索结果':folder} · ${refs.length}`,refs.map(ref=>{
      const c=catalog[ref],total=byItem[ref]?.length||0;
      return itemRow(ref,c.recipe?c.recipe.kind+(total?` + ${total}`:''):String(total));
    }).join(''));
  }
  return ['道具','武器','防具'].map(kind=>section(kind,Object.entries(categories).filter(([k])=>k.startsWith(kind)).map(([k,refs])=>
    `<button class="row" data-category="${esc(k)}">${sprite(refs[0])}${esc(k.split(' · ')[1])}<em>${refs.length}</em>${icon('ChevronRight')}</button>`).join(''))).join('');
}
const filtering=()=>!!(query.value.trim()||scope.value||kind.value);
const areaRow=n=>`<button class="row area ${(region??map?.group)===n?'active':''}" data-group="${n}">${icon('Map')}<strong>${esc(groups[n][0].area)}</strong><b class="right">${groups[n].length}</b>${icon('ChevronRight')}</button>`;
let searchIndex;
function results(q){
  const match=matches(q),is=k=>!kind.value||kind.value===k;
  const within=m=>!scope.value||m.group===+scope.value;
  const part=q.match(/^#?(\d+)\.(\d+)$/),sheet=part&&maps[+part[1]];
  if(sheet&&within(sheet)&&is('map')){
    const index=sheet.id===460&&roomAliases[part[2]]||+part[2];
    if(sheet.blocks?.[index-1])return section('独立区块',room(sheet,roomParts(sheet)[index-1]));
  }
  const id=q.match(/^#?(\d+)$/)?.[1];
  const regions=is('area')?areas.filter(n=>within(groups[n][0])&&match(normalize(groups[n][0].area))):[];
  const places=is('map')?publicMaps.filter(m=>within(m)&&(id?m.id===(+id===941?207:+id):match(mapText(m)))):[];
  searchIndex??=all.map(p=>({p,terms:normalize(searchTerms(p)),where:mapText(maps[p.m])}));
  const found=searchIndex.filter(({p,terms,where})=>{
    if(!within(maps[p.m])||!(is(p.type)||kind.value==='warp'&&p.hubWarp))return false;
    if(p.type==='exit'&&!p.hubWarp&&!kind.value&&!q.startsWith('通往'))return false;
    if(id)return !!kind.value&&p.m===+id;
    return match(terms)||(kind.value||q.includes(' '))&&match(`${terms} ${where}`);
  }).map(o=>o.p);
  const crafted=is('recipe')?recipes.filter(k=>match(normalize(catalog[k].name))&&
    (!scope.value||catalog[k].recipe.places.some(i=>within(maps[points[i].m])))):[];
  const people=found.filter(p=>p.type==='person'),mem=found.filter(p=>p.type==='memory');
  const rest=found.filter(p=>!['person','memory'].includes(p.type)).sort((a,b)=>Number(a.type==='drop')-Number(b.type==='drop')||Number(b.name===q)-Number(a.name===q));
  return section(`区域 · ${regions.length}`,regions.map(areaRow).join(''))+
    section(`地图 · ${places.length}`,places.slice(0,limit).map(m=>room(m)).join(''))+
    section('制作配方',crafted.slice(0,limit).map(k=>itemRow(k,catalog[k].recipe.kind)).join(''))+
    rows(`人物 · ${people.length}`,people.slice(0,limit))+rows(`记忆地点 · ${mem.length}`,mem.slice(0,limit))+
    rows(`标记 · ${rest.length}`,rest.slice(0,limit))+
    (q&&!id&&!scope.value&&!kind.value?storyResults(q):'')+
    ([people,mem,rest,places,crafted].some(a=>a.length>limit)?'<button class="row" data-more>更多结果</button>':'');
}
function sidebar(){
  const q=normalize(query.value);
  $('#clear').hidden=!filtering();
  const isLibrary=['people','items','monsters'].includes(tab);
  $('#filters').hidden=isLibrary;
  $('#filters').classList.toggle('on',!!(scope.value||kind.value));
  $('#filters').setAttribute('aria-expanded',String(!refine.hidden));
  query.placeholder=tab==='monsters'?(folder==='blood'?'搜索排位、头目、地点…':'搜索魔物名称或序号…'):isLibrary?(tab==='people'?'搜索人物…':'搜索物品、装备、分类…'):'搜索地图、人物、物品、魔物…';
  for(const b of document.querySelectorAll('[data-tab]'))b.classList.toggle('active',(!filtering()||isLibrary)&&tab===b.dataset.tab);
  if(isLibrary)list.innerHTML=library(q)||'<p>没有匹配的条目</p>';
  else if(filtering())list.innerHTML=results(q)||'<p>没有匹配的地点或标记</p>';
  else if(tab==='areas'){
    list.innerHTML=folder!==null?`<button class="row" data-back>${icon('ChevronLeft')}全部区域</button><button class="row region-link ${region===folder?'active':''}" data-region="${folder}">${icon('Waypoints')}区域大地图</button>`+section(`${groups[folder][0].area} · ${groups[folder].length}`,groups[folder].map(m=>room(m)).join('')):
      `<div class="title">全部区域 · ${areas.length}</div>`+areas.map(areaRow).join('');
  }else if(!map){
    const items=region?groups[region].flatMap(m=>local[m.id]||[]):all;
    list.innerHTML=section(region?'本区标记':'全部标记',layers.map(t=>`<button class="row" data-search-kind="${t}">${badge(t)}${types[t][0]}<em>${items.filter(p=>p.type===t).length}</em>${icon('ChevronRight')}</button>`).join(''));
  }else{
    const here=(local[map.id]||[]).filter(p=>!activePart||containsTile(activePart,p.x,p.y));
    list.innerHTML=siblings()+`<div class="title">当前地图 · ${here.length} 个标记<button class="right" data-all>${enabled.size===layers.length?'清空':'全选'}</button></div>`+
    layers.map(t=>{
      const on=enabled.has(t),count=here.filter(p=>p.type===t).length;
      return `<button class="row ${on?'':'off'}" aria-pressed="${on}" data-layer="${t}">${badge(t)}${types[t][0]}<em>${count}</em><span class="box ${on?'on':''}">${on?icon('Check'):''}</span></button>`;
    }).join('')+`<div class="title sub">相邻地图<button class="right" data-folder>本区全部 ${icon('ChevronRight')}</button></div>`+
      adjacent(activePart,here).map(b=>room(b.source,b)).join('');
  }
}
function openPanel(show=true){
  document.body.classList.toggle('drawer',(compactSidebar.matches||!hub.hidden||!!storyId)&&show);
  if(!storyId&&hub.hidden||show)document.body.classList.toggle('collapsed',!compactSidebar.matches&&!show);
  if(show&&!restoring)revealRoom();
}
for(const b of document.querySelectorAll('[data-library]'))b.onclick=()=>{
  setTab(b.dataset.library);
  if(b.dataset.library==='areas')query.focus();
};
document.querySelector('main').addEventListener('click',e=>{
  if(e.target===e.currentTarget&&document.body.classList.contains('drawer'))openPanel(false);
});
function resetSearch(){
  query.value=scope.value=kind.value='';refine.hidden=true;limit=60;
}
function setTab(t,n=null){
  tab=t;folder=n;entry=null;itemHistory.length=0;resetSearch();sidebar();
  list.scrollTop=t==='areas'&&n===null?areaScroll:0;openPanel();
}
function revealRoom(){
  if(tab==='areas'&&folder!==null&&!filtering())list.querySelector('.active')?.scrollIntoView({block:'nearest'});
}
query.oninput=scope.onchange=kind.onchange=()=>{
  limit=60;entry=null;if(tab==='items')folder=null;
  itemHistory.length=0;sidebar();list.scrollTop=0;
  if(!filtering()&&tab==='areas'&&folder===null)list.scrollTop=areaScroll;
};
$('#filters').onclick=()=>{refine.hidden=!refine.hidden;$('#filters').setAttribute('aria-expanded',String(!refine.hidden))};
$('#reset').onclick=()=>{scope.value=kind.value='';query.oninput()};
$('#clear').onclick=()=>{resetSearch();query.oninput();query.focus()};
compactSidebar.onchange=()=>{if(hub.hidden)openPanel(!compactSidebar.matches)};
$('#panel').onclick=()=>openPanel(compactSidebar.matches||document.body.classList.contains('collapsed'));
$('#shut').onclick=()=>openPanel(false);
$('#crumb').onclick=()=>setTab('areas',region??map?.group??null);
$('#atlas').onclick=()=>openRegion(map.group);
function openRegion(group,tiles=false,saved=null){
  const view=overview;
  const rooms=groups[group];
  if(!rooms)return;
  const fromRoom=map?.group===group?(activePart?.key||roomParts(map)[0].key):'';
  if(region!==group)navigate(`area-${group}`);
  else rememberRegion();
  region=group;grid=tiles;map=activePart=null;
  present();
  if(!restoring)rememberVisit({key:`area-${group}`,group});
  const state=saved??areaViews.get(group)??{};
  const current=saved?saved.current||'':fromRoom||state.current||'';
  $('#crumb').innerHTML=`<span class="region">区域总览</span>${icon('ChevronRight')}<span class="place">${esc(rooms[0].area)} · ${grid?'缩略图':'大地图'}</span>${icon('ChevronDown')}`;
  document.title=rooms[0].area+' · Fanastasis 区域总览';
  const parts=rooms.flatMap(roomParts),insets=parts.filter(b=>b.part).length;
  view.innerHTML=`<div class="title"><span>${rooms.length} 张地图${insets?`<small> · ${insets} 个独立区块</small>`:''}</span><select hidden aria-label="按房间入口筛选" title="按房间入口筛选"></select><button class="right" data-region="${group}" data-grid="${grid?0:1}" title="${grid?'区域大地图':'缩略图'}">${icon(grid?'Waypoints':'Grid2X2')}</button><button data-done title="返回上一页">${icon('X')}</button></div>`;
  view.scrollTop=0;
  if(!grid)return regionView(view,rooms,local,current,icon,esc,state.focus||0,fromRoom?{...state,landing:null}:state);
  view.insertAdjacentHTML('beforeend','<div class="mosaic">'+parts.map(b=>{
    const nearby=adjacent(b,local[b.id]||[]);
    return `<div><button class="tile" data-map="${b.id}" data-part="${b.part}"><span class="crop" style="--ratio:${b.w/b.h}">${roomImage(b,'',true)}</span>${esc(b.name)} #${b.key}</button><div class="connections">${nearby.length?icon('Waypoints'):''}${nearby.map(a=>`<button title="${esc(a.name)}" data-map="${a.id}" data-part="${a.part}">#${a.key}</button>`).join('')}</div></div>`;
  }).join('')+'</div>');
  view.scrollTop=state.scroll||0;
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
function centered(x,y){
  const side=!card.hidden&&!mobile()?Math.min(stage.clientWidth*.5,340):0;
  const bottom=!card.hidden&&mobile()?card.offsetHeight:0;
  ox=(stage.clientWidth+side)/2-(x+.5)*scale;
  oy=(stage.clientHeight-bottom)/2-(y+.5)*scale;
}
const fitScale=()=>Math.min((stage.clientWidth-(mobile()?46:112))/(activePart||map).w,(stage.clientHeight-74)/(activePart||map).h,52);
function fit(){
  const {l=0,t=0,w,h}=activePart||map;
  scale=Math.max(1,fitScale());ox=stage.clientWidth/2-(l+w/2)*scale;oy=stage.clientHeight/2-(t+h/2)*scale;markers();
}
function draw(){
  const w=map.w*scale,h=map.h*scale;
  $('#arrival').hidden=!arrival;
  if(arrival){
    $('#arrival').style.left=ox+(arrival.x+.5)*scale+'px';
    $('#arrival').style.top=oy+(arrival.y+.5)*scale+'px';
  }
  world.style.width=w+'px';world.style.height=h+'px';world.style.transform=`translate(${ox}px,${oy}px)`;
  $('#zoom').textContent=Math.round(scale/32*100)+'%';
  const mini=$('#mini b');
  Object.assign(mini.style,{left:-ox/w*100+'%',top:-oy/h*100+'%',width:stage.clientWidth/w*100+'%',height:stage.clientHeight/h*100+'%'});
  for(const el of pins.children){
    el.style.left=ox+(+el.dataset.x+.5)*scale+'px';
    el.style.top=oy+(+el.dataset.y+.5)*scale+'px';
  }
}
function zoom(f,x=stage.clientWidth/2,y=stage.clientHeight/2){
  const next=Math.max(fitScale()*.5,Math.min(112,scale*f));
  ox=x-(x-ox)*next/scale;oy=y-(y-oy)*next/scale;scale=next;markers();
}
let clusters=[];
function passagePaths(items){
  return items.filter(p=>p.cells).map(p=>{
    const lines=p.cells.map(i=>{
      const x=i%map.w+.5,y=Math.floor(i/map.w)+.5;
      return `M${x} ${y}h.001`+(p.cells.includes(i+1)?`M${x} ${y}h1`:'')+(p.cells.includes(i+map.w)?`M${x} ${y}v1`:'');
    }).join('');
    return `<path class="${selection===p?'lit':''}" d="${lines}"/>`;
  }).join('');
}
function markers(){
  $('#visible').innerHTML=icon(visible?'Eye':'EyeOff');
  const items=(local[map.id]||[]).filter(p=>(!activePart||containsTile(activePart,p.x,p.y))&&((visible&&enabled.has(p.type))||p===selection));
  $('#paths').innerHTML=passagePaths(items)+items.filter(p=>p.zone).map(p=>
    `<path class="zone ${selection===p?'lit':''}" style="color:${types[p.type][2]}" d="${p.zone.map(i=>`M${i%map.w} ${Math.floor(i/map.w)}h1v1h-1Z`).join('')}"/>`).join('');
  if(selection?.type==='spot'&&selection.m===map.id)items.push(selection);
  items.sort((a,b)=>a===selection?-1:b===selection?1:Number(!!b.border)-Number(!!a.border)||layers.indexOf(a.type)-layers.indexOf(b.type));
  clusters=[];
  for(const p of items){
    const near=clusters.find(group=>group.some(q=>
      sameExit(p,q)&&Math.abs(p.x-q.x)+Math.abs(p.y-q.y)===1)||
      Math.hypot(p.x-group[0].x,p.y-group[0].y)*scale<30);
    if(near)near.push(p);else clusters.push([p]);
  }
  pins.innerHTML=clusters.map((group,i)=>{
    const p=group[0],same=group.every(q=>sameExit(p,q));
    const labels=[...new Set([pointLabel(p),...group.filter(q=>q.type==='exit').map(pointLabel)])];
    return `<button class="pin ${p.type} ${p===selection?'chosen':''}" data-cluster="${i}" data-x="${p.x}" data-y="${p.y}" aria-label="${esc(labels.join(' · '))}" style="--tone:${types[p.type][2]}">${icon(types[p.type][1])}${group.length>1&&!same?`<sup>${group.length}</sup>`:''}</button>`;
  }).join('');
  draw();
}
function showSheet(n){
  const old=$('#sheet');
  if(old.dataset.map===String(n))return;
  // Changing src in place can paint the previous room at the new camera.
  const sheet=new Image();
  sheet.id='sheet';sheet.draggable=false;sheet.alt=maps[n].name;
  sheet.dataset.map=n;
  sheet.src=`previews/${n}.webp`;
  const mini=sheet.cloneNode();
  mini.removeAttribute('id');mini.alt='';
  old.replaceWith(sheet);
  $('#mini img').replaceWith(mini);
  const full=new Image();
  full.src=file(n);
  full.decode().then(()=>{
    if(sheet.isConnected)sheet.src=full.src;
  },()=>{}); // Keep the target preview if the full image is unavailable.
}
function load(n,part=0,landing=null){
  if(n===941)n=207;
  if(!maps[n])return;
  if(n===460)part=roomAliases[part]||(maps[n].blocks[part-1]?part:1);
  const next=roomParts(maps[n])[part-1]||null;
  navigate(next?.key||String(n),!!landing);
  region=null;map=maps[n];activePart=next;
  present();
  const key=activePart?.key||String(n);
  const {l=0,t=0,w,h}=activePart||map;
  world.style.clipPath=activePart?roomClip(activePart):'';
  showSheet(n);
  $('#mini').hidden=n===460;
  const k=Math.min(144/map.w,101/map.h);
  $('#mini').style.width=map.w*k+'px';$('#mini').style.height=map.h*k+'px';
  $('#crumb').innerHTML=`<span class="region">${esc(map.area)}</span>${icon('ChevronRight')}<span class="place">${esc(map.name)} #${key}</span>${icon('ChevronDown')}`;
  $('#coord').textContent=w+' × '+h;
  $('#trail').setAttribute('viewBox',`0 0 ${map.w} ${map.h}`);
  $('#paths').setAttribute('viewBox',`0 0 ${map.w} ${map.h}`);
  $('#trail').innerHTML='';
  if(landing){
    arrival=landing;
    scale=Math.max(fitScale(),Math.min(24,stage.clientWidth/16));
    centered(landing.x,landing.y);markers();
    $('#coord').textContent=`X ${landing.x}  Y ${landing.y}`;
  }else fit();
  if(!restoring)rememberVisit({key,n,part});
  document.title=map.name+' · Fanastasis 探索地图';
}
function show(title,html,type='spot'){
  card.classList.remove('opposite');
  card.innerHTML=`<div class="row">${badge(type)}<h3>${esc(title)}</h3><button class="right close" title="关闭" data-close>${icon('X')}</button></div>${html}`;
  card.hidden=false;card.scrollTop=0;
}
function close(){
  if(!map)return;
  card.hidden=true;selection=null;$('#trail').innerHTML='';markers();
}
function focus(p){
  scale=Math.max(scale,Math.min(32,stage.clientWidth/11));centered(p.x,p.y);markers();
}
function keepView(p){
  const x=ox+(p.x+.5)*scale,y=oy+(p.y+.5)*scale;
  if(!mobile()&&x<card.offsetWidth+50)card.classList.add('opposite');
  const left=card.offsetLeft,top=card.offsetTop,right=left+card.offsetWidth,bottom=top+card.offsetHeight;
  if(x>left-24&&x<right+24&&y>top-24&&y<bottom+24){
    if(mobile())oy+=top-36-y;
    else ox+=card.classList.contains('opposite')?left-36-x:right+36-x;
  }
  markers();
}
function preview([n,x,y]){
  const m=maps[n],b=partAt(m,x,y);
  const small=b&&b.w*b.h<=2000&&Math.max(b.w,b.h)<=60&&(n!==map.id||b.part&&b.key!==activePart?.key);
  const image=small?`<span class="preview crop" style="--ratio:${b.w/b.h}">${roomImage(b,esc(m.name))}<b style="left:${100*(x-b.l+.5)/b.w}%;top:${100*(y-b.t+.5)/b.h}%"></b></span>`:'';
  return `<button class="destination" data-jump="${n},${x},${y}">${image}<span>${icon('MoveUpRight')}${esc(m.name)} #${b?.key||n} · ${x}, ${y}</span></button>`;
}
function jump([id,x,y]){
  load(id,partAt(maps[id],x,y)?.part,{x,y});
}
function visit(p,keep=false){
  if(p.type==='exit'&&p.to.length===1&&!(p.hint&&storyTags.has(p)))return jump(p.to[0]);
  detail(p,keep);
}
function detail(p,keep=false){
  const block=partAt(maps[p.m],p.x,p.y);
  if(map?.id!==p.m||(activePart&&!containsTile(activePart,p.x,p.y))||(!keep&&block?.part&&!activePart)){
    load(p.m,block?.part);keep=false;
  }
  if(compactSidebar.matches)openPanel(false);
  arrival=null;selection=p;$('#trail').innerHTML='';
  let body=`<p>${esc(loc(p))}${p.source?' · '+esc(p.source):''}</p>`;
  if(p.portal&&!p.unlock)body+='<p>定点传送阵需要先在对应一端启动。</p>';
  if(p.cells)body+=`<p>暗道共 ${p.cells.length} 格，可沿青绿色标线穿过遮挡。</p>`;
  if(p.type==='hidden'&&!p.hint)body+=`<p>${p.face&&!p.except?'面向'+p.face+'方，':''}调查此处的隐藏入口${p.to?'，进入相连地图':'，检查附近墙面或地面'}。</p>`;
  if(p.type==='switch'&&p.action)body+=`<p>${p.face?(p.except?'避开朝'+p.face+'的方向':'面向'+p.face+'方')+'，':''}${esc(p.action)}</p>`;
  if(p.hint)body+=section(p.type==='clue'?'线索':'调查提示',`<p>${esc(p.hint)}</p>`);
  const replays=p.memories?.map(i=>points[i])||(p.replay?[points[p.replay]]:[]);
  if(p.traces)body+=rows('战后调查 · 现实世界的血泊',p.traces.map(i=>points[i]));
  if(p.memories)body+=rows('战后调查 · 现实世界的血泊',replays.flatMap(q=>q.traces.map(i=>points[i])));
  if(p.battles||p.replay)body+=rows('头目战场',(p.battles||replays[0].battles).map(i=>points[i]));
  if(replays.length)body+=rows('心之管理室 · 血泊回忆',replays);
  if(p.foes)body+=section('魔物图鉴',Object.entries(p.foes).map(([n,s])=>beastRow(beasts[n-1],s)).join(''));
  if(storyTags.has(p))body+=storyRelated([p]);
  if(p.walk)body+=`<div class="walk">${p.walk.match(/.{1,5}/g).map(part=>`<span>${[...part].map(d=>({U:'↑',D:'↓',L:'←',R:'→'})[d]).join(' ')}</span>`).join('')}</div>`;
  if(p.type==='trap'&&!p.hint)body+=`<p>${p.activated?'关联机关会启动陷阱。':p.unlock?'先解除对应机关再通过。':'未找到直接关联的解除开关，经过时注意避让。'}</p>`;
  if(p.keys)for(const name of p.keys)body+=rows('所需钥匙 · 获取地点',all.filter(q=>q.name===name&&q.type==='key'));
  if(p.requires)body+=rows('所需物品 · 获取地点',byItem[p.requires]||[]);
  if(p.materials)body+=section('所需物品',p.materials.map(k=>itemRow(k)).join(''));
  if(p.unlock)body+=rows(p.any?'解除方式 · 任选其一':p.reverse?'另一侧的门锁':p.activated?'启动陷阱的机关':p.type==='trap'?'解除机关':p.unlock.some(id=>points[id].type==='clue')?'相关线索':'关联条件 · '+p.unlock.length,p.unlock.map(i=>points[i]));
  if(p.ref)body+=rows('对应的门与机关',all.filter(q=>related(q,p.ref)));
  if(p.starts)body+=rows('同时触发',p.starts.map(i=>points[i]));
  if(p.startedBy)body+=rows('触发位置',p.startedBy.map(i=>points[i]));
  if(p.alternatives)body+=rows('其他解除方式',p.alternatives.map(i=>points[i]));
  if(p.affects)body+=rows('影响的地点',p.affects.map(i=>points[i]));
  if(p.type==='door'&&!p.hint&&!p.keys&&!p.unlock&&!p.to)body+='<p>事件未给出钥匙或直接开关，可能受剧情或另一侧的通行状态影响。</p>';
  if(p.to)body+=section('相连地图',p.to.map(preview).join(''));
  if(p.craft){
    const products=recipes.filter(k=>catalog[k].recipe.places.includes(p.id));
    body+=`<details><summary>可制作物品 · ${products.length}</summary>${products.map(k=>itemRow(k)).join('')}</details>`;
  }
  if(p.who){
    body+=rows('人物地点',all.filter(q=>q.who===p.who&&q.type==='person'&&q!==p));
    body+=rows('记忆地点',all.filter(q=>q.who===p.who&&q.type==='memory'&&q!==p));
  }
  if(p.ref)body+=`<p>${esc(catalog[p.ref].description||'')}</p><button class="row" data-item="${p.ref}">${sprite(p.ref)}物品图鉴 · ${byItem[p.ref].length} 处来源${icon('ChevronRight')}</button>`;
  if(p.type!=='warp'&&!p.hubWarp&&!p.automatic)body+=`<button class="row route-link" data-route>${icon('Route')}从最近传送点出发</button>`;
  show(p.name,body,p.type);
  if(!keep)focus(p);
  if(keep||storyTags.has(p))keepView(p);
}
function route(){
  journey=findRoute(selection);leg=0;
  if(!journey){
    card.querySelector('[data-route]').outerHTML='<p>未找到从传送点出发的连续路线，可能涉及特殊移动或剧情传送。</p>';return;
  }
  selection=null;
  drawLeg();
}
function drawLeg(){
  const {steps,m}=journey.legs[leg];
  const part=m===460?partAt(maps[m],steps[0].x,steps[0].y)?.part:0;
  if(map.id!==m||(activePart?.part||0)!==part)load(m,part);
  const path=steps.map(p=>`${p.x+.5},${p.y+.5}`).join(' ');
  $('#trail').innerHTML=`<polyline points="${path}" style="stroke:#131316;stroke-width:.38"/><polyline points="${path}" style="stroke:#ffee92;stroke-width:.2;stroke-dasharray:.35 .25"/>`+
    [steps[0],steps.at(-1)].map(p=>`<circle cx="${p.x+.5}" cy="${p.y+.5}" r=".45" style="fill:#ffdf68;stroke:#151619;stroke-width:.13"/>`).join('');
  const label=journey.legs.length;
  show(`参考路线 · 约 ${journey.distance} 步`,`<p>从 ${esc(loc(journey.origin))} 出发<br>前往 ${esc(journey.goal.name)} · ${esc(loc(journey.goal))}${journey.beside?'（停在相邻格）':''}</p><p>假定锁、单向门、机关与传送点均已开启。</p>`+
    journey.legs.map((l,i)=>`<button data-leg="${i}" class="row ${leg===i?'active':''}"><strong>${i+1}. ${esc(maps[l.m].name)} #${l.m} · ${l.steps[0].x}, ${l.steps[0].y}${l.modes.some(t=>t!=='步行')?`<small>${l.modes.join(' → ')}</small>`:''}</strong></button>`).join('')+
    `<div class="actions"><button data-return>返回目标</button>${leg+1<label?`<button data-leg="${leg+1}">下一段</button>`:''}</div>`+rows('沿途通道与机关',journey.stops),'warp');
  const xs=steps.map(p=>p.x),ys=steps.map(p=>p.y);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  scale=Math.min(44,(stage.clientWidth-(mobile()?25:390))/(maxX-minX+4),(stage.clientHeight-(mobile()?card.offsetHeight:60))/(maxY-minY+4));
  scale=Math.max(2,scale);centered((minX+maxX)/2,(minY+maxY)/2);markers();
}
$('.story-nav select').onchange=e=>openEnding(e.target.value);
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('home'in d)home();
  else if('ending'in d)openEnding(d.ending);
  else if('storyPoint'in d)detail(points[d.storyPoint]);
  else if('point'in d)visit(points[d.point],!!b.closest('.nearby'));
  else if('region'in d)openRegion(+d.region,d.grid==='1',directory.contains(b)?{}:null);
  else if('category'in d)setTab('items',d.category);
  else if('book'in d)setTab('monsters',d.book);
  else if('beast'in d){
    if(!list.contains(b))setTab('monsters');
    entry=+d.beast;sidebar();list.scrollTop=0;
  }
  else if('who'in d||'item'in d){
    if(!list.contains(b)||d.item&&tab!=='items'){setTab('items');card.hidden=true}
    else if(d.item&&entry)itemHistory.push(entry);
    entry=d.who||d.item;sidebar();list.scrollTop=0;
  }
  else if('libraryBack'in d){
    if(entry)entry=itemHistory.pop()||null;else folder=null;
    sidebar();list.scrollTop=0;
  }
  else if('done'in d)back();
  else if('map'in d)load(+d.map,+d.part);
  else if('group'in d)openRegion(+d.group);
  else if('searchKind'in d){
    scope.value=region||'';kind.value=d.searchKind;refine.hidden=false;query.oninput();
  }
  else if('folder'in d)setTab('areas',map.group);
  else if('back'in d)setTab('areas');
  else if('more'in d){limit+=80;sidebar()}
  else if('layer'in d||'all'in d){
    if(d.layer)enabled.has(d.layer)?enabled.delete(d.layer):enabled.add(d.layer);
    else if(enabled.size===layers.length)enabled.clear();else layers.forEach(t=>enabled.add(t));
    visible=true;sidebar();markers();
  }else if('cluster'in d){
    const arr=clusters[d.cluster];
    if(arr.length===1||arr.every(p=>sameExit(p,arr[0])))visit(arr[0],true);
    else{
      const unique=arr.filter((p,i)=>p.id!=null&&(p.type!=='exit'||arr.findIndex(q=>sameExit(p,q))===i));
      const exits=unique.filter(p=>p.type==='exit');
      show('附近的标记',`<div class="nearby">${unique.map(row).join('')}</div>`+
        (exits.length===1?exits[0].to.map(preview).join(''):''));
      if(!mobile()&&ox+arr[0].x*scale<card.offsetWidth+50)card.classList.add('opposite');
    }
  }else if('jump'in d)jump(d.jump.split(',').map(Number));
  else if('close'in d)close();
  else if('route'in d)route();
  else if('leg'in d){leg=+d.leg;drawLeg()}
  else if('return'in d)detail(journey.goal);
});
$('#plus').onclick=()=>zoom(1.3);
$('#minus').onclick=()=>zoom(1/1.3);
$('#fit').onclick=fit;
$('#visible').onclick=()=>{visible=!visible;markers()};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('#mini').onclick=e=>{
  const rect=$('#mini').getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width*map.w,y=(e.clientY-rect.top)/rect.height*map.h;
  if(activePart)return load(map.id,partAt(map,x,y)?.part);
  centered(x-.5,y-.5);draw();
};
function coords(e){
  const frame=mapFrame(stage);
  return [frame.x(e.clientX),frame.y(e.clientY)];
}
stage.addEventListener('wheel',e=>{
  if(!map||e.target.closest('article,#overview'))return;
  e.preventDefault();zoom(Math.exp(-e.deltaY*.0017),...coords(e));
},{passive:false});
const pointers=new Map();
let moved=false;
const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
stage.onpointerdown=e=>{
  if(!map||e.target.closest('button,article,#mini,#overview')||e.button!==0)return;
  pointers.set(e.pointerId,coords(e));stage.setPointerCapture(e.pointerId);moved=pointers.size>1;
};
stage.onpointermove=e=>{
  if(!map)return;
  const [x,y]=coords(e),old=pointers.get(e.pointerId);
  $('#coord').textContent=`X ${Math.floor((x-ox)/scale)}  Y ${Math.floor((y-oy)/scale)}`;
  if(!old)return;
  const prev=pointers.size===2?gap():0;
  pointers.set(e.pointerId,[x,y]);
  if(prev){zoom(gap()/prev,x,y);return}
  if(!moved&&Math.hypot(x-old[0],y-old[1])<2)return;
  moved=true;stage.classList.add('dragging');ox+=x-old[0];oy+=y-old[1];draw();
};
stage.onpointercancel=stage.onpointerup=e=>{
  if(!pointers.delete(e.pointerId))return;
  stage.classList.remove('dragging');
  if(moved||e.type==='pointercancel')return;
  if(!card.hidden)return close();
  const [u,v]=coords(e),x=Math.floor((u-ox)/scale),y=Math.floor((v-oy)/scale);
  if(x>=0&&x<map.w&&y>=0&&y<map.h&&(!activePart||containsTile(activePart,x,y))){
    const hit=visible&&(local[map.id]||[]).find(p=>enabled.has(p.type)&&(p.zone||p.cells)?.includes(y*map.w+x));
    if(hit?.border)return jump(borderTarget(hit,x,y));
    detail(hit||spot(map.id,x,y),true);
  }
};
// Store the view being left, including scroll and camera, on its own history
// entry. A hash alone remains sufficient to open a shared room or area.
let restoring=false,depth=0,lastSize;
const visits=new Map();
history.scrollRestoration='manual';
function rememberRegion(){
  if(!region)return;
  const state=areaViews.get(region)||{};
  if(grid)state.scroll=overview.scrollTop;
  else Object.assign(state,overview.camera?.());
  areaViews.set(region,state);
}
function snapshot(){
  rememberRegion();
  if(tab==='areas'&&folder===null&&!filtering()&&list.clientHeight)areaScroll=list.scrollTop;
  const camera=map?{scale,x:(stage.clientWidth/2-ox)/scale,y:(stage.clientHeight/2-oy)/scale,arrival,
    selection:selection?.id??selection,scroll:card.scrollTop}:null;
  return {depth,tab,folder,entry,itemHistory:[...itemHistory],areaScroll,limit,query:query.value,scope:scope.value,kind:kind.value,
    refine:!refine.hidden,list:list.scrollTop,drawer:document.body.classList.contains('drawer'),
    hub:travel.scrollTop,directory:directory.scrollTop,dest:destQuery.value,mode,target,indexView,areaFilter,
    storyScroll:$('#story-scroll').scrollTop,region:region?{...areaViews.get(region)}:null,grid,camera};
}
function navigate(key,force=false){
  if(restoring)return;
  if(!force&&location.hash.slice(1)===key)return;
  const state=snapshot();
  visits.set(depth,state);
  for(const key of visits.keys())if(key>depth)visits.delete(key);
  history.replaceState(state,'');
  history.pushState({depth:++depth},'','#'+key);
}
function present(chapterId=null){
  storyId=chapterId;
  const isHome=!map&&!region;
  document.body.classList.toggle('homepage',isHome);
  document.body.classList.toggle('reading',!!storyId);
  $('#endings').hidden=!storyId;
  for(const b of document.querySelectorAll('.home-nav .start,.home-nav [data-ending]')){
    if(b.hasAttribute('data-ending')===!!storyId)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  }
  document.body.classList.remove('drawer');
  stage.hidden=isHome;hub.hidden=!isHome||!!storyId;overview.hidden=!region;
  if(!region){overview.replaceChildren();overview.camera=null}
  stage.classList.toggle('overview-mode',!!region);
  $('#home').hidden=isHome;$('#previous').hidden=isHome&&!depth;$('#atlas').hidden=!map;
  selection=arrival=null;card.hidden=true;
  if(compactSidebar.matches)openPanel(false);
  if(!restoring){
    if(isHome||region&&tab==='layers'&&!filtering()){
      tab='areas';entry=null;itemHistory.length=0;
    }
    if(tab==='areas'){
      resetSearch();folder=region??map?.group??null;
    }
  }
  sidebar();
  if(!restoring){
    if(tab==='areas'&&folder===null)list.scrollTop=areaScroll;
    else if(region)list.scrollTop=0;
    revealRoom();
  }
}
function home(){
  navigate('');
  region=map=activePart=null;
  present();
  document.title='Fanastasis 中文攻略 · 探索地图';
  if(!restoring){
    destQuery.value='';areaFilter='all';indexView='hall';mode='hall';travel.scrollTop=0;
  }
  switchIndex(indexView);
  renderDirectory();
  renderDestinations();
}
function back(){
  if(depth)history.back();
  else home();
}
$('#previous').onclick=back;
$('#story-return').onclick=back;
document.onkeydown=e=>{
  if(e.key!=='Escape')return;
  if(document.body.classList.contains('drawer'))openPanel(false);
  else if(!hub.hidden&&$('#pads .choosing')){
    const el=$('#pads .choosing');hideInfo();el.focus();
  }
  else if(!card.hidden)close();
  else if(region||map||storyId)back();
};
function loadHash(){
  restoring=true;
  depth=history.state?.depth||0;
  const s=history.state?visits.get(depth)||history.state:{};
  const [,n,i]=location.hash.match(/^#(\d+)(?:\.(\d+))?$/)||[];
  const g=+location.hash.match(/^#area-(\d+)$/)?.[1];
  const story=location.hash.match(/^#endings(?:-([a-z]+))?$/);
  const m=maps[+n===941?207:n];
  resetSearch();
  tab=s.tab||(m?'layers':'areas');folder='folder' in s?s.folder:groups[g]?g:null;
  entry=s.entry||null;itemHistory.splice(0,itemHistory.length,...s.itemHistory||[]);
  areaScroll=s.areaScroll||0;limit=s.limit||60;
  query.value=s.query||'';scope.value=s.scope||'';kind.value=s.kind||'';refine.hidden=!s.refine;
  if(story&&Object.hasOwn(storyIndex,story[1]||'all'))openEnding(story[1]||'all',s.storyScroll);
  else if(groups[g])openRegion(g,s.grid,s.region);
  else if(m){
    load(m.id,+i||0);
    if(+n===941||+n===460&&+i!==activePart.part)history.replaceState(s,'','#'+(activePart?.key||m.id));
    const c=s.camera;
    if(c){
      if(c.selection!=null)detail(typeof c.selection==='number'?points[c.selection]:c.selection,true);
      scale=c.scale;
      ox=stage.clientWidth/2-c.x*scale;oy=stage.clientHeight/2-c.y*scale;
      arrival=c.arrival;markers();card.scrollTop=c.scroll;
    }
  }else{
    destQuery.value=s.dest||'';mode=s.mode||'hall';target=s.target||'region';
    indexView=s.indexView||'hall';areaFilter=s.areaFilter||'all';home();
    travel.scrollTop=s.hub||0;directory.scrollTop=s.directory||0;
  }
  if(s.drawer&&(!hub.hidden||storyId||compactSidebar.matches))openPanel();
  list.scrollTop=s.list||0;
  restoring=false;
}
window.onpopstate=()=>{
  // popstate fires after the address changes, but the old DOM is still live.
  if(history.state)visits.set(depth,snapshot());
  else visits.clear();
  loadHash();
};
loadHash();
new ResizeObserver(()=>{
  if(!map)return;
  if(!card.hidden&&selection)keepView(selection);
  else if(arrival){centered(arrival.x,arrival.y);draw()}
  else if(lastSize&&lastSize.w&&lastSize.h&&(lastSize.w!==stage.clientWidth||lastSize.h!==stage.clientHeight))fit();
  lastSize={w:stage.clientWidth,h:stage.clientHeight};
}).observe(stage);
