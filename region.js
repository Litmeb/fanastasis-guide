// Tile origins, aligned by matching the two ends of each hallway.
const floorPlans={
  290:{
    290:[0,100],292:[-4,70],294:[-4,47],519:[-1,34],295:[-4,-6],296:[17,0],
    '291.1':[25,105],'291.2':[16,78],'291.3':[15,61],
    93:[43,0],98:[94,8],408:[98,-19],
    94:[46,70],489:[84,67],546:[125,59],545:[84,105],
    '97.1':[46,61],'97.3':[63,57],'97.4':[74,58],'97.2':[82,51]
  },
  101:{
    922:[31,0],101:[0,54],104:[80,60],109:[75,90],103:[-17,89],110:[8,133],
    '976.1':[49,43],'976.2':[65,-9],'976.3':[36,-10],'976.6':[28,-12],
    '976.4':[84,14],'976.5':[24,28],'976.7':[16,37],
    '875.1':[-10,63],'875.2':[30,46],'875.3':[42,125],
    '875.4':[72,64],'875.5':[25,38],'875.6':[21,125]
  },
  239:{
    524:[-52,-46],239:[5,-13],240:[0,0],241:[21,-12],412:[5,27],39:[22,27],
    '601.1':[36,-17],'601.2':[21,-21]
  },
  635:{
    514:[-30,53],508:[0,79],515:[35,53],
    513:[2,-2],511:[-30,8],510:[3,14],512:[35,8],509:[3,37],507:[1,47],
    494:[-19,-7],516:[67,18],493:[-91,6],635:[-72,36],478:[-91,45],485:[-93,-21]
  },
  402:{
    404:[0,0],405:[20,0],506:[45,12],533:[73,0],534:[71,0],
    402:[-9,-70],403:[1,-83],215:[1,7],610:[22,-19],413:[47,-31],'607.1':[20,38],
    613:[23,-49],193:[47,-49],612:[71,-49],670:[47,-60],
    614:[23,-77],432:[47,-81],615:[71,-77],
    624:[23,-102],616:[47,-102],617:[71,-102],668:[25,-108],
    '577.1':[99,38],'577.2':[45,45],'577.3':[72,-12],'577.4':[96,-101]
  },
  185:{
    175:[-19,-41],646:[22,-16],162:[-22,0],
    '170.5':[-124,1],157:[-89,0],'170.3':[-53,1],'170.4':[25,1],164:[55,0],'170.6':[91,1],
    166:[-90,28],159:[-85,69],168:[-83,110],'170.1':[-56,119],
    167:[55,28],165:[59,69],169:[58,110],'170.2':[34,119],
    197:[-58,56],198:[-27,54],196:[27,54],642:[-27,66],
    195:[-59,72],182:[-26,92],194:[28,90],
    172:[-32,111],185:[-34,176],430:[-20,211],754:[32,211],
    '190.11':[-122,19]
  },
  266:{
    625:[30,-33],'210.1':[32,-15],'210.2':[49,-15],338:[66,-45],
    207:[4,0],334:[66,0],213:[0,70],333:[66,70],211:[6,127],329:[66,127],
    118:[12,198],337:[62,198],266:[24,257],313:[12,275],819:[-19,294],
    326:[46,261],16:[47,288],303:[-20,230],332:[103,159],297:[102,225],377:[114,209],
    '214.1':[-36,82],'214.2':[-55,80],'214.3':[-4,71],'214.4':[-50,106],
    '460.1':[56,-25],'460.2':[-3,17],'460.3':[-5,30],
    '461.1':[103,71],'461.2':[115,71],'461.3':[102,109]
  }
};
// Trim transparent margins only in the composite, not in the playable map.
const margins={
  103:[17,13,15,21],104:[16,6,7,30],109:[6,3,17,18],110:[8,2,58,32],
  239:[7,2,11,12],241:[6,3,13,11],412:[3,2,15,11],39:[1,1,14,10],524:[6,6,50,45],
  292:[5,2,17,27],294:[5,2,17,20],295:[3,2,19,37],408:[15,17,19,25],519:[3,1,11,10],
  507:[1,6,33,30],509:[1,1,29,10],510:[1,2,29,23],513:[2,2,31,14]
};
// The two stacks occupy the empty corners of the L-shaped library corridors.
const floorCuts={
  404:[20,0,25,30,0,7,15,30],533:[0,0,25,30,30,7,11,30],506:[0,0,2,18,26,0,2,18],
  166:[31,26,5,15],167:[0,25,5,16],172:[60,0,6,4]
};
function roomParts(m){
  return (m.blocks||[m.crop||{l:0,t:0,w:m.w,h:m.h}]).map((rect,i)=>({
    ...rect,id:m.id,name:m.name,source:m,part:m.blocks?i+1:0,
    key:m.blocks?`${m.id}.${i+1}`:String(m.id)
  }));
}
const containsTile=(a,x,y)=>x>=a.l&&x<a.l+a.w&&y>=a.t&&y<a.t+a.h&&!a.exclude?.includes((Math.floor(y)-a.t)*a.w+Math.floor(x)-a.l);
const partAt=(m,x,y)=>roomParts(m).find(b=>containsTile(b,x,y));
function roomClip(b){
  const {l,t,w,h,source,exclude}=b;
  if(!exclude)return `inset(${100*t/source.h}% ${100*(source.w-l-w)/source.w}% ${100*(source.h-t-h)/source.h}% ${100*l/source.w}%)`;
  const xy=(x,y)=>`${100*(l+x)/source.w}% ${100*(t+y)/source.h}%`;
  const path=[xy(0,0),xy(w,0),xy(w,h),xy(0,h),xy(0,0)];
  // Even-odd subpaths remove horizontal runs belonging to the next room.
  for(let i=0;i<exclude.length;i++){
    const x=exclude[i]%w,y=Math.floor(exclude[i]/w);
    while(exclude[i+1]===exclude[i]+1&&exclude[i+1]%w)i++;
    const r=exclude[i]%w+1;
    path.push(xy(x,y),xy(r,y),xy(r,y+1),xy(x,y+1),xy(x,y),xy(0,0));
  }
  return `polygon(evenodd,${path.join(',')})`;
}
function roomImage(b,alt='',preview=false){
  const style=`width:${100*b.source.w/b.w}%;height:${100*b.source.h/b.h}%;left:${-100*b.l/b.w}%;top:${-100*b.t/b.h}%${b.exclude?';clip-path:'+roomClip(b):''}`;
  return `<img alt="${alt}" src="${preview?'previews':'maps'}/${b.id}.webp" decoding="async" draggable="false" style="${style}">`;
}

function layoutRegion(rooms,local,focus=0){
  let nodes=rooms.flatMap(roomParts);
  const byId=new Map();
  for(const a of nodes){
    if(margins[a.id])[a.l,a.t,a.w,a.h]=margins[a.id];
    if(!byId.has(a.id))byId.set(a.id,[]);
    byId.get(a.id).push(a);a.links=[];
  }
  const pairs=new Map();
  for(const m of rooms)for(const event of local[m.id]||[])for(const [id,u,v] of event.to||[]){
    const a=byId.get(m.id).find(b=>containsTile(b,event.x,event.y));
    const b=byId.get(id)?.find(b=>containsTile(b,u,v));
    if(!a||!b||b===a)continue;
    const p={x:event.x-a.l,y:event.y-a.t},x=u-b.l,y=v-b.t;
    const key=[a.key,b.key].sort().join(':');
    const sides=[p.x+b.w-1-x,a.w-1-p.x+x,p.y+b.h-1-y,a.h-1-p.y+y];
    const score=Math.min(...sides),dir=sides.indexOf(score);
    const edge={a,b,p,x,y,dir,score};
    if(!pairs.has(key))pairs.set(key,[]);
    const pair=pairs.get(key);
    if(!a.part&&!b.part){
      if(!pair.length||pair[0].score>score)pair[0]=edge;
    }else{
      // Collapse the return transfer, but keep distinct doors to the same room.
      const near=(s,t)=>Math.abs(s.x-t.x)+Math.abs(s.y-t.y)<=1;
      if(!pair.some(e=>e.a===a?near(p,e.p)&&near(edge,e):near(p,e)&&near(edge,e.p)))pair.push(edge);
    }
  }
  let edges=[...pairs.values()].flat();
  const entrances=new Map();
  for(const {a,b} of edges){
    if(!!a.part===!!b.part)continue;
    const main=a.part?b:a,room=a.part?a:b;
    if(!entrances.has(main.id))entrances.set(main.id,new Set());
    entrances.get(main.id).add(room.key);
  }
  if(entrances.has(focus)){
    const keep=b=>b.id===focus||entrances.get(focus).has(b.key);
    nodes=nodes.filter(keep);
    edges=edges.filter(e=>keep(e.a)&&keep(e.b));
  }
  for(const {a,b,dir,score,p,x,y} of edges){
    a.links.push({b,dir,score,u:p.x-x,v:p.y-y});
    b.links.push({b:a,dir:dir^1,score,u:x-p.x,v:y-p.y});
  }
  // Assemble continuous floors before positioning stairs or inset rooms.
  const islands=[],placed=[];
  let left=0,top=0,right=0,bottom=0;
  const plan=!focus&&floorPlans[rooms[0]?.group];
  if(plan)for(const a of nodes){
    if(!plan[a.key])continue;
    [a.x,a.y]=plan[a.key];
    const cuts=floorCuts[a.id];
    if(cuts){
      a.exclude=[];
      for(let i=0;i<cuts.length;i+=4){
        const [x,y,w,h]=cuts.slice(i,i+4);
        for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++)a.exclude.push(j*a.w+k);
      }
      a.exclude.sort((a,b)=>a-b);
    }
    a.placed=true;placed.push(a);
    left=Math.min(left,a.x);top=Math.min(top,a.y);right=Math.max(right,a.x+a.w);bottom=Math.max(bottom,a.y+a.h);
  }
  for(const root of nodes){
    if(root.x!=null)continue;
    const group=[],queue=[];
    function place(a,x,y){
      a.x=x;a.y=y;group.push(a);
      for(const l of a.links)if(!a.part&&!l.b.part&&l.b.x==null&&l.score<=2)queue.push({...l,a});
      queue.sort((a,b)=>b.score-a.score);
    }
    place(root,0,0);
    while(queue.length){
      const {a,b,dir,u,v}=queue.pop();
      if(b.x!=null)continue;
      const x=a.x+[-b.w,a.w,u,u][dir],y=a.y+[v,v,-b.h,a.h][dir];
      if(!group.some(c=>x<c.x+c.w&&x+b.w>c.x&&y<c.y+c.h&&y+b.h>c.y))place(b,x,y);
    }
    const l=Math.min(...group.map(m=>m.x)),t=Math.min(...group.map(m=>m.y));
    for(const m of group){m.x-=l;m.y-=t}
    const w=Math.max(...group.map(m=>m.x+m.w)),h=Math.max(...group.map(m=>m.y+m.h));
    islands.push({group,w,h,part:root.part});
  }
  while(islands.length){
    for(const s of islands){
      s.anchors=s.group.flatMap(a=>a.links.filter(l=>l.b.placed).map(l=>({
        x:l.b.x-l.u-a.x,y:l.b.y-l.v-a.y
      })));
    }
    islands.sort((a,b)=>Number(!!a.part)-Number(!!b.part)||b.anchors.length-a.anchors.length||b.w*b.h-a.w*a.h);
    const {group,w,h,part,anchors}=islands.shift(),gap=part?2:plan?1:(entrances.size?14:6);
    const xs=new Set([left,right-w]),ys=new Set([top,bottom-h]);
    for(const c of placed){
      xs.add(c.x-w-gap).add(c.x+c.w+gap);
      ys.add(c.y-h-gap).add(c.y+c.h+gap);
    }
    for(const p of anchors){xs.add(p.x);ys.add(p.y)}
    let best=Infinity,bx=0,by=0;
    for(const x of xs)for(const y of ys){
      const width=Math.max(right,x+w)-Math.min(left,x),height=Math.max(bottom,y+h)-Math.min(top,y);
      let cost=Math.hypot(width,height*1.22)*(part ? .35 : 1.8);
      for(const p of anchors)cost+=(Math.hypot(x-p.x,y-p.y)+.25*Math.min(Math.abs(x-p.x),Math.abs(y-p.y)))/anchors.length;
      if(cost>=best)continue;
      if(group.some(a=>placed.some(c=>x+a.x<c.x+c.w+gap&&x+a.x+a.w+gap>c.x&&y+a.y<c.y+c.h+gap&&y+a.y+a.h+gap>c.y)))continue;
      best=cost;bx=x;by=y;
    }
    left=Math.min(left,bx);top=Math.min(top,by);right=Math.max(right,bx+w);bottom=Math.max(bottom,by+h);
    for(const m of group){
      m.x+=bx;m.y+=by;m.placed=true;placed.push(m);
    }
  }
  for(const m of placed){m.x-=left;m.y-=top}
  return {placed,edges,entrances,w:right-left,h:bottom-top};
}

const regionCache=new WeakMap();
function regionView(view,rooms,local,current,icon,esc,focus=0,saved={}){
  if(!regionCache.has(rooms))regionCache.set(rooms,new Map());
  const cache=regionCache.get(rooms);
  if(!cache.has(focus))cache.set(focus,layoutRegion(rooms,local,focus));
  const {placed,edges,entrances,w,h}=cache.get(focus);
  const picker=view.querySelector('select');
  if(entrances.size&&!picker.options.length){
    picker.hidden=false;
    picker.add(new Option('全区','0'));
    for(const m of rooms)if(entrances.has(m.id)){
      picker.add(new Option(`#${m.id} ${m.name} · ${entrances.get(m.id).size} 间`,m.id));
    }
    picker.value=String(focus);
    picker.onchange=()=>regionView(view,rooms,local,current,icon,esc,+picker.value,{lines:view.camera().lines,landing:saved.landing});
  }
  view.querySelector('.region-surface')?.remove();
  const surface=document.createElement('div');
  surface.className='region-surface';
  view.append(surface);
  const density=new Map();
  for(const {a,b} of edges){
    const key=[a.key,b.key].sort().join(':');
    density.set(key,(density.get(key)||0)+1);
  }
  const drawn=new Set();
  const lines=edges.map(({a,b,p,x,y})=>{
    const inset=a.source.hiddenRooms||b.source.hiddenRooms;
    const x1=a.x+p.x+.5,y1=a.y+p.y+.5,x2=b.x+x+.5,y2=b.y+y+.5;
    const distance=Math.hypot(x1-x2,y1-y2);
    const pair=[a.key,b.key].sort().join(':');
    const muted=!focus&&density.get(pair)>3&&drawn.has(pair);
    const long=!focus&&floorPlans[a.source.group]&&distance>40;
    drawn.add(pair);
    if(!inset&&distance<=3)return '';
    return `<path class="${inset?'inset-link':''} ${muted?'extra-link':long?'long-link':''}" data-ends="${a.key} ${b.key}" d="M${x1} ${y1}L${x2} ${y2}" ${inset?'marker-start="url(#entrance)" marker-end="url(#entrance)"':''}/>`;
  }).join('');
  const bounds=m=>`left:${m.x/w*100}%;top:${m.y/h*100}%;width:${m.w/w*100}%;height:${m.h/h*100}%;`;
  // Keep the raster layer independent of hover, focus and link painting.
  surface.innerHTML=`<div class="region-world"><div class="region-art">${placed.map(m=>
    `<div style="${bounds(m)}">${roomImage(m,'',true)}</div>`).join('')}</div>${placed.map(m=>
    `<button class="region-room ${m.source.hiddenRooms?'inset-room':''}" data-key="${m.key}" data-map="${m.id}" data-part="${m.part}" title="${esc(m.name)} #${m.key}" style="${bounds(m)}${floorCuts[m.id]&&!focus?'clip-path:'+roomClip({...m,l:0,t:0,source:m}):''}"><span>#${m.key}<em> ${esc(m.name)}</em></span></button>`).join('')}
    <svg viewBox="0 0 ${w} ${h}"><defs><marker id="entrance" markerUnits="userSpaceOnUse" markerWidth="1.6" markerHeight="1.6" refX=".8" refY=".8"><circle cx=".8" cy=".8" r=".48" fill="#ff8776" stroke="#250d0b" stroke-width=".15"/></marker></defs>${lines}</svg></div><div class="region-tools">
    ${[['Plus','放大'],['Minus','缩小'],['Scan','适应窗口'],['LocateFixed','定位刚才的房间'],['Waypoints','切换连线']].filter(([n])=>n!=='LocateFixed'||rooms.some(m=>m.id===parseInt(current))).map(([n,t])=>`<button title="${t}" data-tool="${n}">${icon(n)}</button>`).join('')}</div>`;
  const world=surface.firstElementChild,marker=world.querySelector('marker circle');
  if(saved.landing){
    const room=placed.find(m=>m.key===current);
    if(room){
      const [,u,v]=saved.landing;
      const left=(room.x+u-room.l+.5)/w*100,top=(room.y+v-room.t+.5)/h*100;
      world.insertAdjacentHTML('beforeend',`<i class="region-landing" style="left:${left}%;top:${top}%">${icon('MapPin')}</i>`);
    }
    surface.querySelector('[data-tool="LocateFixed"]').title='定位传送点所在房间';
  }
  const baseLines=world.querySelector('svg'),litLines=baseLines.cloneNode(false);
  litLines.classList.add('lit-lines');
  world.append(litLines);
  const roomsByKey=new Map([...world.querySelectorAll('button')].map(el=>[el.dataset.key,el]));
  const links=new Map();
  for(const path of baseLines.querySelectorAll('path')){
    const ends=path.dataset.ends.split(' ');
    const lit=path.cloneNode(false);
    lit.classList.add('lit');
    for(const key of ends){
      if(!links.has(key))links.set(key,{lines:[],rooms:new Set()});
      const group=links.get(key);
      group.lines.push(lit);
      for(const end of ends)group.rooms.add(roomsByKey.get(end));
    }
  }
  let active;
  function highlight(key){
    const next=links.get(key);
    if(next===active)return;
    for(const el of active?.rooms||[])if(!next?.rooms.has(el))el.classList.remove('linked');
    for(const el of next?.rooms||[])if(!active?.rooms.has(el))el.classList.add('linked');
    baseLines.style.opacity=next?'.14':'1';
    litLines.replaceChildren(...next?.lines||[]);
    active=next;
  }
  for(const el of roomsByKey.values()){
    el.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(el.dataset.key)};
    el.onfocus=()=>{if(el.matches(':focus-visible'))highlight(el.dataset.key)};
    el.onpointerleave=el.onblur=e=>highlight(e.relatedTarget?.dataset?.key);
  }
  let x,y,z,min,layoutZoom,idle,frame;
  const images=[...world.querySelectorAll('img')];
  const visible=m=>x+(m.x+m.w)*z>0&&y+(m.y+m.h)*z>0&&x+m.x*z<width&&y+m.y*z<height;
  function release(i){
    if(!images[i].dataset.full)return;
    images[i].src=`previews/${placed[i].id}.webp`;
    delete images[i].dataset.full;
  }
  // Decode only after the camera settles. Several blocks can share one
  // 2560px sheet, so budget decoded pixels by sheet, not by room.
  let revision=0;
  async function sharpen(version){
    if(z<10)return;
    const distance=m=>Math.hypot(x+(m.x+m.w/2)*z-width/2,y+(m.y+m.h/2)*z-height/2);
    const wanted=new Map();
    let budget=16*1024*1024;
    for(const m of placed.filter(visible).sort((a,b)=>distance(a)-distance(b))){
      if(wanted.has(m.id))continue;
      const pixels=m.source.w*m.source.h*32*32;
      if(wanted.size&&pixels>budget)continue;
      budget-=pixels;
      wanted.set(m.id,[]);
    }
    placed.forEach((m,i)=>{
      if(!wanted.has(m.id)||!visible(m))release(i);
      else if(!images[i].dataset.full)wanted.get(m.id).push(images[i]);
    });
    for(const [id,targets] of wanted){
      if(!targets.length)continue;
      const full=new Image();
      full.src=`maps/${id}.webp`;
      try{await full.decode()}catch{continue}
      if(version!==revision||!surface.isConnected)return;
      for(const img of targets){img.src=full.src;img.dataset.full='1'}
    }
  }
  const availableHeight=()=>surface.clientHeight-parseFloat(getComputedStyle(surface).paddingBottom);
  let width=surface.clientWidth,height=availableHeight();
  function render(settled){
    frame=null;
    if(!surface.isConnected)return;
    if(settled&&layoutZoom!==z){
      layoutZoom=z;
      world.style.width=w*z+'px';world.style.height=h*z+'px';
      marker.setAttribute('r',Math.min(.65,Math.max(2.2,Math.min(5,z*.45))/z));
      marker.setAttribute('stroke-width',Math.min(.2,1.3/z));
    }
    world.style.transform=`translate(${x}px,${y}px) scale(${z/layoutZoom})`;
    placed.forEach((m,i)=>{if(z<10||!visible(m))release(i)});
  }
  function paint(moving=false){
    revision++;
    clearTimeout(idle);
    if(moving){
      // During wheel/pinch, avoid relayout of every label and SVG marker.
      if(frame==null)frame=requestAnimationFrame(()=>render(false));
    }else{
      cancelAnimationFrame(frame);
      render(true);
    }
    idle=setTimeout(()=>{
      if(!surface.isConnected)return;
      cancelAnimationFrame(frame);
      render(true);
      sharpen(revision);
    },160);
  }
  function fit(state={}){
    min=Math.max(.05,Math.min((width-32)/w,(height-36)/h));
    z=min*(state.ratio||1);x=width/2-(state.cx??w/2)*z;y=height/2-(state.cy??h/2)*z;paint();
  }
  function zoom(f,u=width/2,v=height/2,moving=false){
    const next=Math.max(min*.5,Math.min(Math.max(64,min*2),z*f));
    x=u-(u-x)*next/z;y=v-(v-y)*next/z;z=next;paint(moving);
  }
  const fingers=new Map();
  let dragged=false;
  surface.onwheel=e=>{
    e.preventDefault();
    const rect=surface.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY*.0017),e.clientX-rect.left,e.clientY-rect.top,true);
  };
  surface.onpointerdown=e=>{
    if(e.target.closest('.region-tools'))return;
    const target=e.target.closest('button')||surface;
    target.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,e);dragged=fingers.size>1;
  };
  surface.onpointermove=e=>{
    const old=fingers.get(e.pointerId);
    if(!old)return;
    const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;
    if(!dragged&&Math.hypot(dx,dy)<4)return;
    dragged=true;fingers.set(e.pointerId,e);
    const other=[...fingers.values()].find(t=>t!==e);
    if(other){
      const dist=t=>Math.hypot(t.clientX-other.clientX,t.clientY-other.clientY);
      const rect=surface.getBoundingClientRect();
      zoom(dist(e)/Math.max(1,dist(old)),(e.clientX+other.clientX)/2-rect.left,(e.clientY+other.clientY)/2-rect.top,true);
    }else{x+=dx;y+=dy;paint(true)}
  };
  surface.onpointerup=surface.onpointercancel=e=>fingers.delete(e.pointerId);
  surface.onclick=e=>{
    const tool=e.target.closest('button')?.dataset.tool;
    if(!tool){if(dragged&&e.detail)e.stopPropagation();return}
    if(tool==='Scan')fit();
    else if(tool==='Waypoints'){
      const hidden=baseLines.toggleAttribute('hidden');
      litLines.toggleAttribute('hidden',hidden);
      e.target.closest('button').setAttribute('aria-pressed',String(!hidden));
    }
    else if(tool==='LocateFixed'){
      if(focus&&!placed.some(m=>m.key===current)){
        picker.value='0';picker.onchange();
        view.querySelector('[data-tool="LocateFixed"]').click();return;
      }
      const m=placed.find(m=>m.key===current)||placed[0];
      z=Math.min(width/m.w,height/m.h)*.75;
      x=width/2-(m.x+m.w/2)*z;y=height/2-(m.y+m.h/2)*z;paint();
    }else zoom(tool==='Plus'?1.4:1/1.4);
  };
  surface.querySelector('[data-tool="Waypoints"]').setAttribute('aria-pressed',String(saved.lines!==false));
  for(const svg of [baseLines,litLines])svg.toggleAttribute('hidden',saved.lines===false);
  view.camera=()=>({current,focus,landing:saved.landing,lines:!baseLines.hasAttribute('hidden'),
    ratio:z/min,cx:(width/2-x)/z,cy:(height/2-y)/z});
  fit(saved);
  const resize=new ResizeObserver(()=>{
    if(!surface.isConnected)return resize.disconnect();
    if(width===surface.clientWidth&&height===availableHeight())return;
    const state=view.camera();
    width=surface.clientWidth;height=availableHeight();fit(state);
  });
  resize.observe(surface);
}
if(typeof module!=='undefined')module.exports=Object.assign(layoutRegion,{containsTile,roomParts});
