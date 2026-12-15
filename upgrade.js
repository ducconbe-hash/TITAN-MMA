// Shared articulated chassis. Each kit moves with its own shoulder / helmet joint.
const rigs = [
  ["Hải Đăng",0x136482,185,1,1,"Cân bằng"],
  ["Goliath",0xc54f1f,220,.78,1.12,"Giáp dày"],
  ["Phantom",0x5733b0,155,1.36,.94,"Né nhanh"],
  ["Berserker",0xa82124,170,1.08,1.2,"Công mạnh"],
  ["Viper",0x398748,162,1.24,1,"Cơ động"],
  ["Ironclad",0x526045,242,.71,.97,"Phòng thủ"],
  ["Ronin",0x972357,176,1.16,1.05,"Phản công"],
  ["Omega",0x997326,204,.86,1.14,"Hạng nặng"]
];
const places = ["Hầm máy","Tokyo • Mưa đêm","Lò luyện thép","Hoang mạc","Trạm băng","Chung kết thế giới"];
const ranks = ["Tân binh","Thường","Chuyên nghiệp","Huyền thoại","Ác mộng"];
let kit=0, venue=1, rank=1;
const kits = rigs.map(([name,color],n)=>{
  const paint=coat(color,.57,.38);
  const parts=[];
  for(const [i,shoulder] of hero.shoulders.entries()){
    const s=hero.limbs[i].s, p=group(shoulder), h=group(hero.helmet);
    parts.push(p,h);
    if(n===1 || n===5 || n===7){
      const layers=n===5?4:2;
      for(let j=0;j<layers;j++){
        cover(p,paint,s*(.58-j*.06),.32-j*.24,0,.44,.32,1.86-j*.1).rotation.z=s*.22;
        box(p,j===0?cyan:iron,s*(.58-j*.06),.32-j*.24,.94-j*.05,.29,.058,.04);
      }
      cover(p,paint,0,.69,-.17,1.02,.32,1.32);
    }
    if(n===2||n===4||n===6){
      for(let j=0;j<(n===6?3:2);j++){
        const fin=cover(p,paint,s*(.39+j*.12),.52-j*.22,-.24,.2,n===4?.64:1,1.15);
        fin.rotation.set(-.54,0,-s*(.38+n*.045));
      }
    }
    if(n===3){
      for(let j=0;j<3;j++)shaft(p,j===1?safety:iron,s*.51,.54,-.62+j*.4,.17,.62+j*.16,"y");
    }
    if(n===6||n===7||n===4){
      cover(h,paint,s*.49,.69,.09,.14,n===4?.53:.88,.24).rotation.z=-s*(n===6?.98:.39);
    }
    if(n===5||n===1)cover(h,paint,s*.27,.48,.55,.52,.12,.22).rotation.z=s*.09;
    if(n===2||n===3)cover(h,paint,s*.35,.15,.47,.21,.48,.26).rotation.z=-s*.52;
    weld(p);weld(h);
  }
  return {parts,paint};
});
function equip(n){
  kit=n;
  kits.forEach(({parts},i)=>parts.forEach(o=>o.visible=i===n));
  rescueBlue.color.setHex(rigs[n][1]);
  hero.shoulders.forEach(o=>o.scale.setScalar([1,1.07,.88,1.03,.93,1.09,.96,1.05][n]));
  $("bars").querySelector("b").textContent=rigs[n][0].toUpperCase()+" / TITAN";
}
equip(0);
function pickOptions(list,i){
  return list.map((v,n)=>'<option value="'+n+'" '+(n===i?'selected':'')+'>'+v+'</option>').join("");
}
function arenaControls(){
  return '<div class="gear"><label>Robot<select id="rigChoice">'+pickOptions(rigs.map(r=>r[0]),kit)+'</select></label><label>Độ khó<select id="rankChoice">'+pickOptions(ranks,rank)+'</select></label><label>Ngoại cảnh<select id="placeChoice">'+pickOptions(places,venue)+'</select></label></div><div id="rigInfo"></div>';
}
function bindArena(){
  $("panel").classList.add("selecting");
  $("card").querySelector("small").textContent="TITAN  /  CHỌN CẤU HÌNH";
  function refresh(){
    equip(+$("rigChoice").value);
    rank=+$("rankChoice").value;
    venue=+$("placeChoice").value;
    const [, ,hp,speed,power,role]=rigs[kit];
    $("rigInfo").textContent=role+"   /   "+hp+" giáp   ·   Tốc độ "+Math.round(speed*100)+"%   ·   Sức mạnh "+Math.round(power*100)+"%";
  }
  for(const id of ["rigChoice","rankChoice","placeChoice"])$(id).onchange=refresh;
  refresh();
}
const scenes = places.map(()=>group(scene));
for(let i=0;i<scenes.length;i++)scenes[i].visible=false;
for(let j=-8;j<=8;j++){
  const x=j*2.3;
  const h=4+6*rng();
  box(scenes[1],building,x,h/2-2,-16,h*.31,h+4,2);
  box(scenes[1],j%2?"#fa3287":"#39ddee",x+.45,h/2,-14.96,.09,h,.08);
  cyl(scenes[2],iron,x,3,-11,.72,11);
  for(let k=0;k<4;k++)cyl(scenes[2],"#ff6011",x,k*1.8,-11,.76,.09);
  if(j%3===0)glow(scenes[2],"#ff530a",x,2,-10,6);
  for(const v of [3,4]){
    const mountain=mesh(scenes[v],new T.ConeGeometry(4+rng()*4,h+5,6),
      mat(v===3?0xad5e31:0xadcfe0),x,-1,-14-rng()*10);
    mountain.rotation.z=rand()*.55;
  }
  for(let k=0;k<6;k++){
    box(scenes[5],dark,x,k*.68,-9-k*.72,2.32,.68,1);
    for(let a=0;a<6;a++)orb(scenes[5],rng()>.82?cyan:0x475975,x+a*.37,k*.68+.51,-9-k*.72,.157);
  }
  box(scenes[5],"#f9fcff",x,6,-12,1.88,.36,.16);
  if(j%3===0)glow(scenes[5],"#d1ebff",x,6,-11.7,2);
}
for(const v of scenes)batch(v);
const flakes=new Float32Array(1050*3);
for(let j=0;j<flakes.length;j+=3){
  flakes[j]=rand()*28;flakes[j+1]=rng()*14;flakes[j+2]=rng()*13-10;
}
const particles=new T.BufferGeometry();
particles.setAttribute("position",new T.BufferAttribute(flakes,3));
const climate=obj(scene,new T.Points(particles,new T.PointsMaterial({transparent:true,opacity:.62,depthWrite:false})));
const accent=obj(scene,new T.PointLight(0x67eaff,0,17),-3,5,3);
const rimLamp=obj(scene,new T.PointLight(0xff7733,0,16),4,4,-3);
const skyColors=[0xffcf90,0x56beff,0xff6721,0xffbb62,0xb8eaff,0xa898ff];
let lastBackdrop=-2;
function scenery(){
  const n=duel && pit.visible ? venue : -1;
  if(lastBackdrop!==n){
    lastBackdrop=n;
    scenes.forEach((o,i)=>o.visible=i===n);
    if(n>0)atmosphere([0,3,2,2,0,3][n]);
    if(n===1) sky.material.uniforms.hor.value.setHex(0x332b68);
    if(n<=0){hangar.visible=lastMenu;sky.visible=deck.visible=city.visible=!lastMenu;}
    if(n<0 && !lastMenu)atmosphere(lvl);
  }
  if(n>0){
    hangar.visible=false;sky.visible=true;city.visible=deck.visible=false;
    scene.fog=arenaFogs[n];
  }
  const high=$("quality").value==="1.5", low=$("quality").value===".68";
  accent.intensity=high?42:0;
  rimLamp.intensity=high?82:0;
  accent.color.setHex(skyColors[max(n,0)]);
  rimLamp.color.setHex(n===1?0xff3688:n===4?0x41cfff:0xff7430);
  renderer.shadowMap.enabled=high;
  renderer.toneMappingExposure=high?1.18:1.04;
  rainfall.visible=!low&&n===1;
  climate.visible=!low&&n>0&&n<5;
  if(!climate.visible)return;
  const count=high?1050:310;
  particles.setDrawRange(0,count);
  climate.material.color.setHex(n===2?0xff8833:n===3?0xffc490:0xbce9ff);
  climate.material.size=n===1?.025:.052;
  for(let j=0;j<count*3;j+=3){
    const t=time*(n===1?10:n===2?-2:1.2);
    flakes[j+1]=((j*7.137-t)%14+14)%14;
    flakes[j]=((j*13.156+time*(n===3?5:.35))%28)-14;
  }
  particles.attributes.position.needsUpdate=true;
  if(n===1){
    for(let j=0;j<count*3;j+=3){
      const k=2*j;
      rainVerts[k]=flakes[j];rainVerts[k+1]=flakes[j+1];rainVerts[k+2]=flakes[j+2];
      rainVerts[k+3]=flakes[j]+.045;rainVerts[k+4]=flakes[j+1]-.22;rainVerts[k+5]=flakes[j+2];
    }
    rainGeo.setDrawRange(0,count*2);
    rainGeo.attributes.position.needsUpdate=true;
  }
}
const arenaFogs=[0,0x182044,0x672d19,0xc78050,0xaacde2,0x1c2548].map(c=>new T.FogExp2(c,.034));
const surfaceSet=new Map();
for(const root of [hero.root,enemy.root,pit,hangar])root.traverse(o=>{
  const m=o.material;
  if(m?.isMeshStandardMaterial && !surfaceSet.has(m))surfaceSet.set(m,[m.roughness,m.bumpMap,m.envMapIntensity]);
});
function qualityMode(){
  resize();
  const high=$("quality").value==="1.5";
  for(const [m,[rough,bump,envStrength]] of surfaceSet){
    m.roughness=high?max(.22,rough*.73):rough;
    m.bumpMap=high?bump:null;
    m.envMapIntensity=high?envStrength*1.35:envStrength;
    m.needsUpdate=true;
  }
  $("quality").title=high?"Bóng động, giáp nổi, đèn viền":"Vừa giữ vật liệu cơ bản. Nhẹ giảm độ phân giải và tắt thời tiết.";
}
$("quality").onchange=qualityMode;
qualityMode();
const arrows=new Set();
let handStep=0,lastStep=0,lastDash=-1,dashAt=-1,technique="";
addEventListener("keydown",e=>{
  if(state==="fight"&&duel&&e.key.startsWith("Arrow")){
    e.preventDefault();arrows.add(e.key);
  }
});
addEventListener("keyup",e=>arrows.delete(e.key));
function clearSteps(){
  arrows.clear();handStep=0;lastDash=-1;technique="";
}
addEventListener("blur",clearSteps);
function manualMove(dt,ready){
  if(!duel||showcase||!ready||brain.stun>0)return;
  if(pendingHit){
    if(technique==="Móc hồi mã"){
      const p=hero.root.position;
      p.x=min(enemy.root.position.x-3.35,p.x+dt*4.6);
    }
    return;
  }
  const dx=Number(arrows.has("ArrowRight"))-Number(arrows.has("ArrowLeft"));
  const dz=Number(arrows.has("ArrowDown"))-Number(arrows.has("ArrowUp"))||
    (camOn&&performance.now()-lastStep<200?handStep:0);
  const p=hero.root.position,q=enemy.root.position;
  const speed=dt*rigs[kit][3]*2.85/max(1,Math.hypot(dx,dz));
  if(dx||dz){
    p.x=clamp(p.x+dx*speed,-4.5,q.x-3.3);
    p.z=clamp(p.z+dz*speed,-2.5,2.5);
    hero.move=1;
  }
  if(!winding && !brain.retreat && !brain.opening)
    q.z+=clamp(p.z-q.z,-dt*(1+rank*.4),dt*(1+rank*.4));
  const yaw=Math.atan2(p.z-q.z,q.x-p.x);
  hero.root.rotation.y=1.214+yaw;
  enemy.root.rotation.y=-1.214+yaw;
}
function chainMove(i){
  technique="";
  if(!duel||showcase)return;
  if(i===4||i===5){lastDash=i;dashAt=clock;return;}
  if(clock-dashAt<1.12){
    if(lastDash===5&&i===0)technique="Xung kích";
    if(lastDash===4&&i===2)technique="Móc hồi mã";
  }
  lastDash=-1;
  if(technique)flash(technique.toUpperCase(),.5);
}
const rainVerts=new Float32Array(flakes.length*2);
const rainGeo=new T.BufferGeometry();
rainGeo.setAttribute("position",new T.BufferAttribute(rainVerts,3));
const rainfall=obj(scene,new T.LineSegments(rainGeo,new T.LineBasicMaterial({
  color:0xb2deff,transparent:true,opacity:.3,depthWrite:false
})));
rainfall.frustumCulled=false;
function previewRig(dt){
  lights(beatNow(),true);
  pose(hero,dt);
  hero.root.rotation.y=-.46+.34*sin(time*.92);
  const compact=innerWidth<850;
  hero.root.scale.setScalar(1);
  const z=compact?13.6:min(13.7,max(11.7,21/camera.aspect));
  camera.zoom=1;
  camera.updateProjectionMatrix();
  camera.position.set(0,2.55,z);
  camera.lookAt(0,2.35,0);
  const side=min(.56,740/innerWidth)+.03;
  camera.setViewOffset(innerWidth,innerHeight,compact?0:-innerWidth*side/2,compact?-innerHeight*.26:0,innerWidth,innerHeight);
  if(compact)hero.root.scale.setScalar(min(.74,camera.aspect*1.1));
}
