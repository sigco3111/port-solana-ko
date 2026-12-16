import {streetLife} from './life.js';
import {createIncidents} from './incidents.js';
import {createVFX} from './vfx.js';
import {createWeapons} from './weapons.js';
import {createAuthority} from './authority.js';
import {aviation} from './aviation.js';
import {createAir} from './air.js';
import {energy} from './energy.js';
import {createTraffic} from './traffic.js';
import {createPeds} from './peds.js';
import {createMissions} from './missions.js';
import {createActivities} from './activities.js';
import {createEncounters} from './encounters.js';
import {streamPools} from './stream.js';
import {registerShots} from './shots.js';

export default {
  name:'gameplay',
  async init(game) {
    const progress=(f,label)=>game.loading.progress('gameplay',f,label);
    progress(.05,'교통 차선 구성 중');
    const api=game.gameplay={traffic:createTraffic(game)};
    await game.yieldFrame();
    progress(.4,'산책로 개방 중');
    api.stream=await streamPools(game);
    api.peds=createPeds(game);
    await game.yieldFrame();
    progress(.68,'거리 효과 조명 중');
    api.vfx=createVFX(game);
    api.encounters=createEncounters(game);
    api.weapons=createWeapons(game);
    api.energy=energy(game,api.vfx);
    api.aviation=aviation(game);
    api.air=createAir(game,api);
    await game.yieldFrame();
    api.police=api.meridian=createAuthority(game,api);
    api.missions=createMissions(game);
    api.activities=createActivities(game,api);
    api.incidents=createIncidents(game,api);
    api.life=streetLife(game,api);
    registerShots(game,api);
    progress(1,'도시 생활');
  },
  update(dt,game) {
    const a=game.gameplay;
    if(!a||game.state==='paused'||game.state==='map'||game.debug?.photo)return;
    a.stream.beginFrame();
    a.aviation.begin();
    a.traffic.update(dt);
    a.peds.update(dt);
    a.encounters.update(dt);
    a.weapons.update(dt);
    a.meridian.update(dt);
    a.air.update(dt);
    a.missions.update(dt);
    a.activities.update(dt);
    a.incidents.update(dt);
    a.life?.update(dt);
    a.life?.launcher?.selectLOD?.();
    a.script?.(dt);
    if(a.previewExplosion!=null&&(a.previewExplosion-=dt)<0){
      a.previewExplosion=null;
      if(a.demoWreck?.health>0)a.demoWreck.explode();
      else a.vfx.spawn('explosion',[1099,2.45,14]);
    }
    a.energy.update(dt);
    a.vfx.update(dt);
  },
  lateUpdate(dt,game){
    if(game.state!=='playing'||game.debug?.photo)return;
    game.gameplay.encounters.pose();
    game.gameplay.life?.pose?.();
  }
};
