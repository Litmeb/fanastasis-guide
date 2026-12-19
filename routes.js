function borderTarget(p,x,y){
  const [id,u,v]=p.to[0];
  return [id,u+x-p.x,v+y-p.y];
}
function navigation({maps,points}){
  const exits=new Map(),features=new Map(),jumps=new Map(),starts=new Map(),docks=new Map();
  const layers=Object.values(maps),decode=grid=>Uint8Array.from(atob(grid),c=>c.charCodeAt(0));
  let size=1;
  for(const m of Object.values(maps)){
    m.offset=size;
    size+=m.w*m.h;
    if(m.water){
      m.pass=decode(m.grid);
      m.submerged={id:m.id,w:m.w,h:m.h,offset:size,pass:decode(m.water)};
      layers.push(m.submerged);
      size+=m.w*m.h;
    }
    if(m.ship){
      m.pass=decode(m.grid);
      m.sailing={id:m.id,w:m.w,h:m.h,offset:size,pass:decode(m.ship),aboard:true};
      layers.push(m.sailing);
      size+=m.w*m.h;
    }
  }
  const cell=(m,x,y)=>m.offset+y*m.w+x;
  const layer=(m,x,y)=>{
    const k=y*m.w+x;
    if(m.sailing&&!m.pass[k]&&m.sailing.pass[k])return m.sailing;
    return m.submerged&&!m.pass[k]&&m.submerged.pass[k]?m.submerged:m;
  };
  const at=p=>cell(layer(maps[p.m],p.x,p.y),p.x,p.y);
  const dirs=[[0,1,1,8],[-1,0,2,4],[1,0,4,2],[0,-1,8,1]];
  for(const p of points){
    const m=maps[p.m],i=at(p);
    if(p.type==='warp'||p.hubWarp)starts.set(i,p);
    if(p.dock)docks.set(cell(m,p.x,p.y),p);
    if(p.border){
      for(const k of p.zone)exits.set(m.offset+k,{links:[borderTarget(p,k%m.w,Math.floor(k/m.w))]});
    }else if(p.to&&!p.thaw)exits.set(i,{links:p.to,manual:p.manual||p.cleared,touch:p.touch,dive:p.dive});
    if(p.from){
      const j=cell(m,...p.from);
      if(!jumps.has(j))jumps.set(j,[]);
      const dest=p.both&&m.submerged?m.submerged:m;
      jumps.get(j).push({point:p,end:cell(dest,...p.via)});
      if(p.both){
        const k=cell(dest,...p.via);
        if(!jumps.has(k))jumps.set(k,[]);
        jumps.get(k).push({point:p,end:j});
      }
    }else if(p.via||p.type==='trap'||p.type==='hidden'||p.type==='door'||p.portal||p.pushDir)features.set(i,p);
    if(!p.border)for(const n of p.zone||p.cells||[])features.set(m.offset+n,p);
  }
  // Search forward once from every unlocked arrival. Reversing routes from
  // the target would turn drops and automatic transfers into two-way links.
  let parent,world,distance;
  const transitions=new Map();
  function search(){
    parent=new Int32Array(size);
    world=new Uint16Array(size);
    distance=new Int32Array(size);
    const queue=new Int32Array(size);
    let head=0,tail=0;
    layers.forEach((m,n)=>world.fill(n,m.offset,m.offset+m.w*m.h));
    for(const i of starts.keys()){
      parent[i]=-1;
      queue[tail++]=i;
    }
    function visit(j,i,transition){
      if(parent[j])return;
      parent[j]=i;
      distance[j]=distance[i]+1;
      queue[tail++]=j;
      if(transition)transitions.set(j,transition);
    }
    while(head<tail){
      const i=queue[head++],m=layers[world[i]],k=i-m.offset,x=k%m.w,y=Math.floor(k/m.w);
      const pass=m.pass??=decode(m.grid);
      const via=features.get(i)?.via;
      if(via){visit(cell(m,...via),i);continue}
      for(const {point,end} of jumps.get(i)||[])visit(end,i,point);
      const exit=exits.get(i);
      const arrival=parent[i]===-1||transitions.get(i)===true;
      if(exit){
        for(const [n,u,v] of exit.links){
          const dest=maps[n];
          const target=m.aboard&&dest.sailing?.pass[u+v*dest.w]?dest.sailing:
            exit.dive&&dest.submerged?dest.submerged:dest;
          visit(cell(target,u,v),i,true);
        }
        if(!exit.manual&&!arrival&&!features.has(i))continue;
      }
      for(const [dx,dy,f,b] of dirs){
        if(x+dx<0||x+dx>=m.w||y+dy<0||y+dy>=m.h)continue;
        const j=i+dx+dy*m.w;
        const tile=j-m.offset;
        // Board only at a summoning dock. Landing is directional, and
        // does not create a permanent return trip from that shore.
        if(m.aboard){
          if(pass[tile])visit(j,i);
          const shore=maps[m.id];
          if(shore.pass[tile]&b)visit(shore.offset+tile,i);
          else if(exits.get(shore.offset+tile)?.manual&&exits.get(shore.offset+tile).touch)visit(shore.offset+tile,i);
          continue;
        }
        if(m.sailing&&docks.has(j)&&pass[k])visit(m.sailing.offset+tile,i,docks.get(j));
        // Touching the crystal changes sheets without stepping onto it.
        const crystal=features.get(j);
        if(crystal?.thaw){
          const dest=maps[crystal.to[0][0]];
          if((dest.pass??=decode(dest.grid))[k])visit(cell(dest,x,y),i,crystal);
          continue;
        }
        if(parent[j])continue;
        const next=exits.get(j);
        const interact=next&&(next.manual||next.touch);
        if(pass[k]&f&&pass[j-m.offset]&b||interact&&pass[k]||!pass[k]&&arrival&&pass[j-m.offset]&b)visit(j,i);
      }
    }
  }
  return goal=>{
    if(!parent)search();
    if(goal.automatic)return null;
    const m=layer(maps[goal.m],goal.x,goal.y);
    let end=at(goal);
    if(goal.pushDir){
      const [dx,dy]=dirs[goal.pushDir/2-1],x=goal.x-dx,y=goal.y-dy;
      if(x<0||x>=m.w||y<0||y>=m.h)return null;
      end=cell(m,x,y);
      if(!parent[end])return null;
    }
    // A chest, NPC or wall button may be on a solid tile.
    if(!parent[end]&&goal.type!=='spot'){
      let best=Infinity;
      for(const [dx,dy] of dirs){
        const x=goal.x+dx,y=goal.y+dy;
        if(x<0||x>=m.w||y<0||y>=m.h)continue;
        const j=cell(m,x,y);
        if(parent[j]&&distance[j]<best&&(!exits.has(j)||exits.get(j).manual||transitions.get(j)===true)){
          end=j;best=distance[j];
        }
      }
    }
    if(!parent[end])return null;
    const path=[],legs=[],stops=new Set();
    for(let j=end;j>0;j=parent[j])path.push(j);
    for(const i of path.reverse()){
      const a=layers[world[i]],n=i-a.offset,move=transitions.get(i);
      const mode=a.aboard?'乘船':a===maps[a.id].submerged?'水下':'步行';
      if(!legs.length||move===true||move?.thaw)legs.push({m:a.id,steps:[],modes:[]});
      if(legs.at(-1).modes.at(-1)!==mode)legs.at(-1).modes.push(mode);
      if(move&&move!==true)stops.add(move);
      legs.at(-1).steps.push({m:a.id,x:n%a.w,y:Math.floor(n/a.w)});
      if(features.has(i)&&i!==end)stops.add(features.get(i));
    }
    return {origin:starts.get(path[0]),goal,distance:distance[end],beside:end!==at(goal),legs,stops:[...stops]};
  };
}
if(typeof module!=='undefined')module.exports=navigation;
