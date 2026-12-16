const tabs=['그래픽','오디오','인터페이스','키 설정'];
const defaults={
  KeyW:'앞으로 / 가속',KeyS:'뒤로 / 제동',KeyA:'왼쪽 이동',KeyD:'오른쪽 이동',
  ShiftLeft:'달리기',Space:'점프 / 오르기',KeyF:'차량 타기 / 내리기',KeyG:'상호작용',
  KeyC:'카메라',KeyH:'호버 유지',KeyL:'전조등',Tab:'라디오 채널',
  KeyR:'재장전',KeyQ:'이전 슬롯',KeyE:'다음 슬롯',KeyV:'1인칭'
};
export const keys=Object.keys(defaults);
export const keyName=k=>k.replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift').replace('ShiftRight','R Shift').replace('BracketLeft','[').replace('BracketRight',']');
const store='solana.options.v1';
const pct=x=>Math.round(x*100)+'%';
const clock=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h*60)%60).padStart(2,'0');
const names={high:'높음',medium:'중간',low:'낮음',ultra:'울트라','north-up':'북쪽 고정','heading-up':'진행 방향',safe:'파랑·금색',clear:'맑음',cloudy:'구름',overcast:'흐림',rain:'비',storm:'폭풍우',fog:'안개'};
const title=v=>names[v]||v[0].toUpperCase()+v.slice(1);
export function optionsFor(root,g,s,page) {
  let active=0,waiting=null;
  const prefs={};
  if(!g.params.bench)try{Object.assign(prefs,JSON.parse(localStorage.getItem(store)))}catch{}
  const bindings=s.bindings=prefs.bindings||{};
  function refreshBindings(){
    if(!root.classList.contains('ps-pad'))root.querySelector('.ps-radio kbd').textContent=keyName(bindings.Tab||'Tab');
  }
  refreshBindings();
  const graphics=k=>g.params[k]!=='0';
  const apply={
    quality:q=>g.render.setQuality(q),scale:v=>g.render.setScale(v),
    shadows:v=>{g.params.shadows=v?'1':'0';g.render.setQuality(g.render.quality)},
    blur:v=>g.params.blur=v?'1':'0',taa:v=>g.params.taa=v?'1':'0',
    perf:v=>{g.params.perf=v;document.getElementById('metrics').hidden=!v},
    palette:v=>{s.palette=v;root.classList.toggle('ps-safe',v==='safe')},
    subtitleSize:v=>root.style.setProperty('--subsize',v+'em'),
    backdrop:v=>root.style.setProperty('--backdrop',String(v)),
    sound:v=>{for(const [k,x] of Object.entries(v))g.audio?.setVolume(k,x)}
  };
  for(const k of ['minimap','vitals','money','wanted','speed','radio','objective','equipment']){
    apply[k]=v=>root.classList.toggle('ps-hide-'+k,!v);
  }
  function set(k,v,persist=true){
    prefs[k]=v;
    if(k==='bindings')refreshBindings();
    if(apply[k])apply[k](v);else s[k]=v;
    if(persist&&!g.params.bench)try{localStorage.setItem(store,JSON.stringify(prefs))}catch{}
  }
  // Explicit launch flags take precedence over saved settings.
  function restore(){
    for(const [k,v] of Object.entries(prefs))if(!g.params.has(k)&&k!=='bindings')set(k,v,false);
  }
  g.events.on('ready',restore);
  function resetCapture(){if(waiting){waiting=null;draw(active)}}
  function capture(e){
    if(!waiting)return false;
    if(!page.isConnected||page.hidden||!page.querySelector('.ps-await')){waiting=null;return false}
    e.preventDefault();e.stopImmediatePropagation();
    if(e.code==='Escape'){resetCapture();return true}
    if(!/^(Key[A-Z]|Digit[06-9]|Space|ShiftLeft|ShiftRight|Tab)$/.test(e.code)||['KeyP','KeyI','KeyM','KeyT','KeyY','KeyU','KeyX'].includes(e.code)){
      page.querySelector('.ps-bind-help').textContent='다른 키를 선택하세요. 그 키는 예약되어 있습니다.';return true;
    }
    const old=bindings[waiting]||waiting;
    const conflict=keys.find(k=>(bindings[k]||k)===e.code);
    if(conflict)bindings[conflict]=old;
    bindings[waiting]=e.code;set('bindings',bindings);resetCapture();
    return true;
  }
  g.events.on('ui:ar',()=>{set('arTags',!s.arTags);g.ui.toast(s.arTags?'AR 태그 연결됨':'AR 태그 숨김',1.65)});
  function draw(tab=0){
    active=tab;waiting=null;
    page.innerHTML='<h1>설정</h1><div class="ps-tabs">'+tabs.map((name,i)=>'<button aria-pressed="'+(tab===i)+'">'+name+'</button>').join('')+'</div><div class="ps-options"></div>';
    const content=page.lastElementChild;
    page.querySelectorAll('.ps-tabs button').forEach((btn,i)=>btn.onclick=()=>{draw(i);g.audio?.play('ui',{volume:.4})});
    function group(name){
      const div=document.createElement('div');
      div.innerHTML='<h2>'+name+'</h2>';content.append(div);return div;
    }
    function option(div,label,k,value,choices,format=String,fn=v=>set(k,v)){
      const row=document.createElement('label');div.append(row);
      row.innerHTML='<span>'+label+'</span>';
      if(!choices){
        const box=document.createElement('input');box.type='checkbox';box.checked=value;
        box.onchange=()=>fn(box.checked);row.append(box);return;
      }
      if(typeof choices[0]==='string'){
        const el=document.createElement('select');
        for(const v of choices)el.add(new Option(title(v),v));
        el.value=value;el.onchange=()=>fn(el.value);row.append(el);return;
      }
      const range=document.createElement('input'),read=document.createElement('output');
      range.type='range';[range.min,range.max,range.step]=choices;range.value=value;
      read.textContent=format(+range.value);
      range.oninput=()=>{fn(+range.value);read.textContent=format(+range.value)};
      row.append(range,read);
    }
    if(tab===0){
      const col=group('화면'),camera=group('카메라와 세계');
      option(col,'품질','quality',g.render.quality,['low','medium','high','ultra']);
      option(col,'렌더링 배율','scale',g.render.scale||1,[.7,1,.025],pct);
      option(col,'모션 블러','blur',graphics('blur'));
      option(col,'템포럴 AA','taa',graphics('taa'));
      option(col,'그림자','shadows',graphics('shadows'));
      option(col,'성능 HUD','perf',!document.getElementById('metrics').hidden);
      option(camera,'시야각','fov',s.fov,[45,90,1],v=>v+'°');
      option(camera,'민감도','sensitivity',s.sensitivity,[.25,3,.05],pct);
      option(camera,'Y축 반전','invertY',s.invertY);
      option(camera,'시간대',null,g.time.hours,[0,23.99,.01],clock,v=>{g.time.hours=v;g.env?.setTime(v)});
      option(camera,'날씨',null,g.env?.weather||'clear',['clear','cloudy','overcast','rain','storm'],String,v=>g.env?.setWeather(v,0));
      content.insertAdjacentHTML('afterend','<p class="ps-bind-help">모션 블러와 템포럴 AA는 높음 또는 울트라 품질에서 작동합니다.</p>');
    }
    if(tab===1){
      const main=group('메인 믹스'),scene=group('세계');
      const levels=g.audio?.levels;
      if(!levels){main.append('오디오를 사용할 수 없습니다');return}
      for(const [k,name] of Object.entries({master:'마스터',music:'음악과 라디오',ui:'인터페이스',sfx:'효과음',ambience:'환경음',dialogue:'대사'})){
        option(['master','music','ui'].includes(k)?main:scene,name,null,levels[k],[0,1,.01],pct,v=>{
          g.audio.setVolume(k,v);set('sound',{...g.audio.levels});
        });
      }
      content.insertAdjacentHTML('afterend','<p class="ps-bind-help">대사는 메리디안과 거리 목소리의 음량을 조절합니다. 스토리 대사는 자막으로 표시됩니다.</p>');
    }
    if(tab===2){
      const text=group('접근성'),hud=group('HUD 요소');
      option(text,'AR 태그','arTags',s.arTags);
      option(text,'자막','subtitles',s.subtitles);
      option(text,'글자 크기','subtitleSize',prefs.subtitleSize??1,[.8,1.6,.05],pct);
      option(text,'배경','backdrop',prefs.backdrop??.82,[0,1,.05],pct);
      option(text,'미니맵','mapOrientation',s.mapOrientation,['heading-up','north-up']);
      option(text,'지도 색상','palette',s.palette||'standard',['standard','safe']);
      text.insertAdjacentHTML('beforeend','<div class="ps-sample"><b>알바</b> 밖에서 만나요.</div>');
      for(const [k,label] of Object.entries({minimap:'미니맵',vitals:'체력과 방어구',money:'크레딧',wanted:'순응도',speed:'비행과 속도',radio:'라디오 채널',objective:'목표',equipment:'장비'}))option(hud,label,k,prefs[k]!==false);
    }
    if(tab===3){
      const cols=[group('이동'),group('행동')];
      keys.forEach((k,i)=>{
        const btn=document.createElement('button');btn.className='ps-bind';
        btn.dataset.binding=k;btn.innerHTML=defaults[k]+'<kbd>'+keyName(bindings[k]||k)+'</kbd>';
        btn.onclick=()=>{
          if(waiting)resetCapture();
          else{
            waiting=k;btn.classList.add('ps-await');btn.lastElementChild.textContent='…';
            page.querySelector('.ps-bind-help').textContent='할당할 키를 누르세요. Esc는 취소. 겹치는 키는 서로 바뀝니다.';
          }
        };cols[+(i>=8)].append(btn);
      });
      content.insertAdjacentHTML('afterend','<div class="ps-bind-help">단축키를 바꿀 동작을 선택하세요.</div><button class="ps-reset">기본값으로 복원</button>');
      page.lastElementChild.onclick=()=>{for(const k of keys)delete bindings[k];set('bindings',bindings);draw(3)};
    }
    page.scrollTop=0;
  }
  return {draw,capture,resetCapture,get waiting(){return !!waiting},
    shift(step){draw((active+step+tabs.length)%tabs.length)}};
}
export const optionsCSS=`
#solana .ps-tabs{display:flex;gap:2.2em;border-bottom:1px solid #cce9e54f;margin-bottom:1.15em}
#solana .ps-tabs button{padding:0 0 .74em;border-bottom:3px solid transparent;color:#c0d2d7;font-size:1.02em}
#solana .ps-tabs [aria-pressed=true]{border-color:var(--jade);color:var(--jade)}
#solana .ps-options label:focus-within,#solana .ps-bind:focus-visible{color:var(--jade);background:#7ceacd19}
#solana button.ps-bind{display:flex;width:100%;align-items:center;justify-content:space-between;height:max(34px,5vh);border-bottom:1px solid #bbe2e220}
#solana .ps-bind-help{color:#b1c8cf;font-size:.85em;margin:1.3em 0 .6em}
#solana button.ps-reset{color:var(--jade);font-size:.85em}
#solana .ps-await kbd{background:var(--jade);color:#0c2933}
#solana .ps-sample,#solana .ps-bottom .ps-subtitle{font-size:var(--subsize,1em);background:rgb(8 24 35 / var(--backdrop,.82));text-shadow:0 1px 4px #06141c}
#solana .ps-sample{display:inline-block;margin-top:1.2em;padding:.4em .7em}
#solana .ps-sample b{font-size:.74em;color:var(--jade);letter-spacing:.11em;margin-right:.65em}
#solana.ps-hide-minimap :is(.ps-radar,.ps-area,.ps-gps,.ma-link),#solana.ps-hide-vitals .ps-vitals,#solana.ps-hide-money .ps-cash,#solana.ps-hide-wanted .ps-alert,#solana.ps-hide-speed :is(.ps-se,.ma-flight),#solana.ps-hide-radio .ps-radio,#solana.ps-hide-objective .ps-objective,#solana.ps-hide-equipment .ps-ammo{display:none!important}
#solana.ps-safe .ps-dot-gps,#solana.ps-safe .ps-dot-player{background:#72d5ff}
#solana.ps-safe .ps-dot-job{background:#ffe365}
#solana.ps-safe .ps-dot-cop{background:#ff96dd}
#solana .ps-options label{font-size:clamp(14px,1vw,22px)}
#solana .ps-options output{min-width:3.5em;text-align:right}
@media(max-height:820px){#solana .ps-page{top:9%;bottom:7%;padding:3vh 2.8vw}#solana .ps-tabs{margin-bottom:.35em}}
`;
