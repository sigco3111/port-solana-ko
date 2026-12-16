import * as T from 'three';
import {adjustMoney,d2,heading,land,point,seedOf,sample} from './common.js';
import {createBeacon,pickupFactory} from './markers.js';

const chapters=[
  {id:'negatives',title:'유령 기록보관소',reward:375,seconds:145,
    opening:'알바  /  메리디안이 방금 기록보관소를 봉인했어요. 안에 기억 조각을 숨겨 두었어요.'},
  {id:'causeway',title:'서쪽으로',reward:650,seconds:190,
    opening:'알바  /  옵저버가 우리를 봤어요. 조각을 스파이어의 제 연구실로 가져와 주세요.'},
  {id:'proof',title:'분리된 신호',reward:890,seconds:245,
    opening:'알바  /  마지막 사본이 궤도 항구에 있어요. 감시병들이 좁혀 오고 있어요.'},
  {id:'firstlight',title:'첫 빛',reward:1250,seconds:300,
    opening:'알바  /  송신기가 옛 해안에 있어요. 방송할 기회는 한 번뿐이에요.'}
];
const key='port-solana.story.v1';
function readSave(game){
  if(game.params?.bench)return {};
  try{const data=JSON.parse(localStorage.getItem(key));if(data?.version===1)return data}catch{}
  return {};
}
export function createMissions(game){
  const p=game.player,api=game.gameplay,rng=game.rng('gameplay/story'),save=readSave(game);
  const loot=pickupFactory(game),beacon=createBeacon(game),pickups=[],markers=[],rivals=[];
  const collected=new Set(Array.isArray(save.found)?save.found:[]);
  let chapter=Number.isInteger(save.chapter)?Math.max(0,Math.min(chapters.length,save.chapter)):0;
  let current=null,clock=0,prompt=false,unlock=0,latestSecond=-1,dirty=false,nextSave=0,airtime=0;
  if(p&&Number.isFinite(save.money))p.money=save.money;
  function persist(){
    if(!p||game.params?.bench)return;
    try{
      localStorage.setItem(key,JSON.stringify({version:1,chapter,money:p.money,found:[...collected]}));
      dirty=false;
    }catch{dirty=false}
  }
  game.events.on('money:changed',()=>{dirty=true});
  if(!game.params?.bench&&typeof window!=='undefined')window.addEventListener('pagehide',persist);
  function site(x,z,onRoad=false){
    if(onRoad){
      const near=game.city?.roads?.nearestLane?.(x,z);
      if(near?.lane){
        const line=api.traffic.network.lanes.get(near.lane.id);
        if(line){
          const t=Math.min(Math.max(near.t*line.length,4),line.length-4);
          const q=sample(line,t);
          return {x:q.x,y:q.y,z:q.z};
        }
      }
    }
    const q={x,z};let best=Infinity;
    for(const s of api.peds.paths.spots.near(q,70)){
      const r=d2(q,s);
      if(r>=best)continue;
      best=r;x=s.x;z=s.z;
    }
    return {x,y:land(game,x,z),z};
  }
  const lobby=site(1089.5,10),club=site(1119,370),studio=site(222,-254),quay=site(322,-1015),beach=site(1195,46);
  const starts=[lobby,club,studio,quay];
  const alba={seed:354,sex:'female',age:47,outfit:'sundress',bag:true,sunglasses:true};
  const contacts=[alba,alba,{seed:169,age:34,outfit:'construction',bag:true},
    {seed:765,age:56,outfit:'polo',sunglasses:true}];
  const meetings=[club,studio,quay,beach],look=new T.Vector3();
  let contact=null,waved=false;
  function releaseContact(){
    if(!contact)return;
    contact.setLook(null);
    if(contact.alive){
      contact.play('idle');
      api.peds.adopt(contact);
    }else contact.remove();
    contact=null;waved=false;
  }
  function meet(){
    const q=meetings[chapter],distance=d2(p.position,q);
    if(!contact&&distance<48**2&&game.characters?.create){
      contact=game.characters.create({...contacts[chapter],role:'ped',lod:0});
      contact.position.set(q.x, q.y, q.z+1.1);
      contact.heading=heading(contact.position,p.position);
    }
    if(!contact)return;
    if(!contact.alive){fail('contact');return}
    if(distance>87**2){contact.remove();contact=null;waved=false;return}
    contact.setLook(look.copy(p.position));look.y+=1.43;
    const hiding=chapter===2&&current.step<2;
    if(hiding&&contact.action!=='cower')contact.play('cower');
    if(!hiding&&!waved&&distance<14**2){
      waved=true;contact.play('wave');
    }
  }
  const toClub=site(1104,366,true),bridge=site(706,700,true),centro=site(217,-240,true),port=site(318,-1000,true);
  const keyApproach=site(972,-480,true);
  function showStart(){
    markers.length=0;
    if(chapter<chapters.length&&game.city)markers.push({...starts[chapter],kind:'mission',title:chapters[chapter].title});
  }
  showStart();
  function drop(pos,kind='money',id='',amount=1){
    if(id&&collected.has(id))return;
    const location=point(pos);location.y=land(game,location.x,location.z,location.y);
    const mesh=loot(kind);mesh.visible=false;game.scene.add(mesh);
    const rec={position:location,kind,mesh,amount,id,age:clock,phase:rng()*6.28};
    pickups.push(rec);return rec;
  }
  if(game.city&&p){
    for(const [kind,x,z] of [['health',1090,39],['armor',1090,-35],['ammo',1114,364],['health',211,-211],
      ['armor',322,-987],['ammo',320,-964],['money',1111,115]])drop(site(x,z),kind);
    for(const [i,s] of (game.city.landmarks||[]).entries()){
      if(['ocean','bay','wetland','highway','beach_drive','north_causeway','south_causeway'].includes(s.id))continue;
      const pos=site(s.x+17,s.z-28);
      if(!game.city.isWater(pos.x,pos.z))drop(pos,'package',String(s.id??i));
    }
  }
  function collect(o){
    if(o.kind==='health'&&p.health>=100||o.kind==='armor'&&p.armor>=100)return false;
    let msg;
    if(o.kind==='health'){p.health=Math.min(100,p.health+55);msg='응급 처치'}
    else if(o.kind==='armor'){p.armor=Math.min(100,p.armor+55);msg='방호 조끼'}
    else if(o.kind==='ammo'){
      for(const w of api.weapons.list)if(w.capacity)w.ammo=Math.min(w.capacity*12,w.ammo+w.capacity*2);
      msg='탄약';
    }else{
      const amount=(o.kind==='package'?175:55)*o.amount;
      adjustMoney(game,amount);msg=(o.id?'숨겨진 소포':'현금')+'  +$'+amount;
    }
    if(o.id){collected.add(o.id);persist()}
    game.ui?.toast?.(msg,2.25);game.audio?.play?.('ui');return true;
  }
  function removeRivals(){for(const a of rivals)a.c.remove();rivals.length=0}
  function objective(step,text,target,radius=6){
    Object.assign(current,{step,objective:text,target,radius});
    latestSecond=-1;game.events.emit('mission:objective',current);
  }
  function start(){
    if(!p||!game.city||current||chapter>=chapters.length||clock<unlock||api.meridian.down)return false;
    const story=chapters[chapter];
    current={...story,remaining:story.seconds,step:0};markers.length=0;prompt=false;
    game.ui?.subtitle?.(story.opening,5.8);game.events.emit('mission:start',current);
    if(chapter===0)objective(0,'비행체 또는 호버 포드에 탑승하세요',null);
    if(chapter===1)objective(0,'루멘 베이 위로 서쪽으로 향하세요',bridge,14);
    if(chapter===2)objective(0,'궤도 항구 하역장으로 가세요',port,12);
    if(chapter===3)objective(0,'헤리티지 구역으로 돌아가세요',keyApproach,16);
    return true;
  }
  function finish(){
    if(!current)return;
    releaseContact();
    const story=current;adjustMoney(game,story.reward);
    current=null;chapter++;unlock=clock+3;showStart();persist();removeRivals();
    game.ui?.setObjective?.('');game.ui?.bigMessage?.(story.title,'전달 완료   +$'+story.reward);
    game.audio?.play?.('success');game.events.emit('mission:complete',story);
    if(chapter===4)game.ui?.subtitle?.('알바  /  송신이 시작됐어요. 이제 도시가 기억할 거예요.',6);
  }
  function fail(reason='timeout'){
    if(!current)return;
    releaseContact();
    const story=current;current=null;removeRivals();showStart();unlock=clock+3;
    game.ui?.setObjective?.('');game.audio?.play?.('fail');
    if(reason==='contact')game.ui?.bigMessage?.('연락 두절','만남 장소로 돌아가 다시 시도하세요');
    if(reason==='timeout')game.ui?.bigMessage?.('시간 초과','만남 장소로 돌아가 다시 시도하세요');
    game.events.emit('mission:failed',{...story,reason});
  }
  function ambush(){
    if(!game.characters?.create)return;
    for(let i=0;i<3;i++){
      const c=game.characters.create({role:'warden',seed:seedOf(rng)});
      c.position.copy(site(quay.x+(i-1)*7,quay.z+i*6-6));
      c.equip(api.weapons.model('lance'));rivals.push({c,next:clock+2+i*.8});
    }
    api.weapons.select('pulse');
    game.ui?.subtitle?.('알바  /  하역장 옆에 셋이 있어요. 제 운반원이 빠져나갈 길이 필요해요.',4.8);
  }
  function fight(){
    let alive=0;
    for(const a of rivals){
      if(!a.c.alive)continue;
      alive++;
      api.encounters.animate(a.c,p.position,clock>a.next);
    }
    if(!alive)objective(2,'운반원에게서 조각을 회수하세요',quay,4.2);
  }
  function advance(dt){
    const s=current;
    s.remaining=Math.max(0,s.remaining-dt);
    if(!s.remaining){fail();return}
    meet();
    if(!current)return;
    const near=s.target&&d2(p.position,s.target)<s.radius*s.radius&&Math.abs(p.position.y-s.target.y)<4;
    switch(chapter){
      case 0:
        if(!s.step&&p.vehicle)objective(1,'헤리티지 기록보관소로 가세요',toClub,11);
        else if(s.step===1&&near&&p.vehicle){objective(2,'인도에서 알바를 만나세요',club,3.3);game.ui?.subtitle?.('알바  /  밖에 있어요. 대로변에 착륙해 주세요.',4)}
        else if(s.step===2&&near&&!p.vehicle)finish();break;
      case 1:
        if(!s.step&&p.vehicle){api.meridian.report('mission');objective(1,'루멘 베이를 건너세요',bridge,14)}
        else if(s.step===1&&near)objective(2,'스파이어로 가세요',centro,14);
        else if(s.step===2&&near)objective(3,'경보를 해제하고 조각을 알바에게 가져가세요',studio,4.4);
        else if(s.step===3&&near&&!api.meridian.level)finish();break;
      case 2:
        if(!s.step&&near){ambush();objective(1,'하역장에서 운반원을 보호하세요',quay,5)}
        else if(s.step===1)fight();
        else if(s.step===2&&near&&!p.vehicle)finish();break;
      case 3:
        if(!s.step&&near){objective(1,'조각을 해안 송신기로 가져가세요',beach,4.2);game.ui?.subtitle?.('알바  /  물가의 중계기를 찾으세요.',4.5)}
        else if(s.step===1&&near&&!p.vehicle&&!api.meridian.level)finish();
        else if(s.step===1&&near&&api.meridian.level)s.objective='전달 전에 경보를 해제하세요';
        break;
    }
    if(current&&Math.ceil(s.remaining)!==latestSecond){
      latestSecond=Math.ceil(s.remaining);
      const timer=Math.floor(latestSecond/60)+':'+String(latestSecond%60).padStart(2,'0');
      game.ui?.setObjective?.(s.objective+'   ·   '+timer);
    }
  }
  function update(dt){
    if(!p||game.state!=='playing')return;
    clock+=dt;
    const testing=game.debug?.fixed||game.debug?.freecam;
    const target=current?current.target:markers[0];
    beacon.update(dt,target,current?Math.min(current.radius,4):1.36,!testing&&target&&d2(p.position,target)<170**2);
    if(testing)return;
    if(dirty&&clock>nextSave){persist();nextSave=clock+2}
    if(current)advance(dt);
    else if(target){
      const near=d2(p.position,target)<3.6**2&&clock>=unlock;
      if(near&&!prompt)game.ui?.setObjective?.('G   ·   '+target.title);
      if(!near&&prompt)game.ui?.setObjective?.('');
      prompt=near;
      if(near&&game.input.pressed('KeyG'))start();
    }
    if(api.meridian.down)return;
    for(let i=pickups.length-1;i>=0;i--){
      const o=pickups[i],r=d2(p.position,o.position);
      if((r<2.2&&Math.abs(p.position.y-o.position.y)<2&&collect(o))||!o.id&&clock-o.age>120&&o.kind==='ammo'&&o.age>0){
        o.mesh.removeFromParent();pickups.splice(i,1);continue;
      }
      o.mesh.visible=r<54**2;
      if(o.mesh.visible){
        o.mesh.position.copy(o.position);o.mesh.position.y+=.38+.075*Math.sin(clock*2.4+o.phase);
        o.mesh.rotation.y=clock*1.3+o.phase;
      }
    }
    const v=p.vehicle;
    if(v&&v.wheels?.length&&v.speed>9&&v.wheels.every(w=>w.grounded===false))airtime+=dt;
    else{
      if(v&&airtime>.68){const reward=Math.floor(airtime*80);adjustMoney(game,reward);game.ui?.toast?.('공중 체공   +$'+reward,2)}
      airtime=0;
    }
  }
  return {markers,chapters,start,fail,drop,pickups,rivals,save:persist,update,
    get current(){return current},get contact(){return contact},get chapter(){return chapter},get found(){return collected.size}};
}
