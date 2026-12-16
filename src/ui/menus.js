import {optionsFor,optionsCSS,keyName} from './options.js';
import {installInput} from './input.js';
import {handset} from './phone.js';
import {cityMap} from './map.js';
import {player,district} from './atlas.js';
import {logo} from './graphics.js';

const menus=['계속하기','도시 지도','설정','조작법','크레딧'];
const weatherKo={clear:'맑음',cloudy:'구름',overcast:'흐림',rain:'비',storm:'폭풍우',fog:'안개'};
const clocks=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h*60)%60).padStart(2,'0');

const controls=[
  ['도보',['W A S D','이동'],['Shift','달리기'],['G','일 시작'],['Space','점프 / 넘기'],['F / Enter','차량 탑승'],['Mouse 2','조준'],['Mouse 1','공격'],['R','재장전'],['Q / E','장비 전환'],['1 – 5','슬롯 선택']],
  ['비행',['W / S','스로틀'],['A / D','선회'],['Space / Ctrl','상승 / 하강'],['H','호버 유지'],['L','라이트'],['X','해킹'],['Tab','라디오 주파수'],['F / Enter','차량 내리기']],
  ['공통',['Mouse','시점'],['C','카메라 거리'],['U','AR 태그 · 길게 눌러 스캔'],['M','도시 지도'],['I','뉴럴 링크'],['P / Esc','일시정지'],['T / Shift T','시간 ± 1시간'],['Y','날씨 변경'],['F2','포토 모드'],['F3','성능 도구']]
];
export function menusFor(root,g,atlas,s) {
  const pause=document.createElement('section'),photo=document.createElement('section');
  pause.className='ps-screen ps-pause';pause.hidden=photo.hidden=true;
  pause.innerHTML=`<style>${optionsCSS}</style><nav><div class="ps-brand">${logo}</div>
    <div class="ps-nav">${menus.map(label=>'<button>'+label+'</button>').join('')}</div>
    <div class="ps-here"><span class="ps-caption">일시정지</span><strong></strong></div>
    </nav><div class="ps-page" hidden></div><div class="ps-clock"></div><div class="ps-help"></div>`;
  photo.className='ps-photo';
  photo.innerHTML=`<div class="ps-caption">포토 모드</div><strong></strong><div>WASD &nbsp; 이동 &nbsp; · &nbsp; Q / E &nbsp; 높이 &nbsp; · &nbsp; Shift &nbsp; 빠르게</div>
    <div>+ / − &nbsp; 줌 &nbsp; · &nbsp; G &nbsp; 가이드 &nbsp; · &nbsp; F2 &nbsp; 돌아가기</div>`;
  root.append(pause,photo);
  const nav=pause.querySelectorAll('button'),page=pause.querySelector('.ps-page'),clock=pause.querySelector('.ps-clock');
  let selected=0,backToPause=false,previousPause=false,photoFov=60,photoTimer=0,pausedByUnlock=false;
  const settings=optionsFor(root,g,s,page);
  const devices=installInput(root,g,s,padControl);
  const help=pause.querySelector('.ps-help');
  const map=cityMap(root,g,atlas,back);
  const chime=()=>g.audio?.play('ui');
  const lock=()=>{if(!g.params.bench&&!devices.pad)g.input.requestPointerLock()};
  let backToPhone=false;
  const phone=handset(root,g,{
    close:()=>transition('playing'),map:()=>transition('map'),
    camera(){
      transition('playing');
      // Follow the engine's own F2 path. It saves camera pose, pause and
      // freecam state, and will restore them on the next F2.
      for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{key:'F2',code:'F2'}));
    }
  });
  function openPhone(resume=false){
    if(g.debug.photo||(!resume&&g.state!=='playing'))return;
    transition('paused');pause.hidden=true;phone.open(resume);
  }
  function transition(next) {
    const was=g.state;
    if(was===next)return;
    settings.resetCapture();
    backToPhone=next==='map'&&phone.visible;
    phone.close();
    if(was==='playing'){
      previousPause=g.time.paused;g.time.paused=true;
      document.exitPointerLock?.();
    }
    g.state=next;
    if(was==='map')map.close();
    pause.hidden=next!=='paused';
    if(next==='playing'){
      g.time.paused=previousPause;
      if(document.activeElement?.closest('#solana'))document.activeElement.blur();
      lock();
    }
    if(next==='map'){backToPause=was==='paused';map.open()}
    if(next==='paused'){
      pause.querySelector('.ps-here strong').textContent=district(g,player(g));
      page.hidden=true;selected=0;
      highlight();nav[0].focus({preventScroll:true});
    }
    chime();
  }
  function hints(){
    const detail=selected===2&&!page.hidden;
    help.innerHTML=devices.pad?(detail?'<kbd>LB</kbd> <kbd>RB</kbd> 페이지 &nbsp; <kbd>← →</kbd> 조절 &nbsp; ':'')+
      '<kbd>A</kbd> 선택 &nbsp; <kbd>B</kbd> 뒤로':detail?'<kbd>Tab</kbd> 포커스 &nbsp; <kbd>← →</kbd> 조절 &nbsp; <kbd>Esc</kbd> 뒤로':'';
  }
  function padControl(i,arrow,analog){
    if(phone.visible){
      const code=arrow||({0:'Enter',1:'Escape',8:'KeyM',9:'KeyI'})[i];
      if(code)phone.key({code});return;
    }
    if(g.state==='map'){
      if(i===1||i===8||i===9)back();else map.pad(i,analog);
      return;
    }
    if(g.state!=='paused')return;
    if(settings.waiting){if(i===1)settings.resetCapture();return}
    if(i===9){transition('playing');return}
    if(!page.hidden){
      if(i===1){page.hidden=true;nav[selected].focus();hints();return}
      if(selected!==2){if(arrow)page.scrollTop+=i===12?-80:80;return}
      const focus=()=>page.querySelector('.ps-options input,.ps-options select,.ps-bind')?.focus();
      if(i===4||i===5){settings.shift(i===5?1:-1);focus();return}
      const rows=[...page.querySelectorAll('.ps-options input,.ps-options select,.ps-bind,.ps-reset')];
      const j=rows.indexOf(document.activeElement),el=rows[j];
      if(!el){focus();return}
      if(i===12||i===13){rows[(j+(i===12?-1:1)+rows.length)%rows.length].focus();return}
      if(i!==0&&i!==14&&i!==15)return;
      const step=i===14?-1:1;
      if(el.type==='range'){
        if(i===14)el.stepDown();else el.stepUp();
        el.dispatchEvent(new Event('input'));
      }else if(el.tagName==='SELECT'){
        el.selectedIndex=(el.selectedIndex+step+el.length)%el.length;el.dispatchEvent(new Event('change'));
      }else if(i===0||el.type==='checkbox')el.click();
      return;
    }
    if(i===1){transition('playing');return}
    if(arrow){selected=(selected+(i===12||i===14?-1:1)+nav.length)%nav.length;highlight();nav[selected].focus()}
    if(i===0){navigate(selected);if(selected===2)page.querySelector('select')?.focus()}
  }
  g.events.on('ui:device',pad=>{
    hints();
    photo.lastElementChild.previousElementSibling.hidden=pad;
    photo.lastElementChild.innerHTML=pad?'LS &nbsp; 이동 &nbsp; · &nbsp; RS &nbsp; 시점 &nbsp; · &nbsp; 트리거 &nbsp; 높이<br>LB / RB &nbsp; 줌 &nbsp; · &nbsp; A &nbsp; 가이드 &nbsp; · &nbsp; B &nbsp; 돌아가기':
      '+ / − &nbsp; 줌 &nbsp; · &nbsp; G &nbsp; 가이드 &nbsp; · &nbsp; F2 &nbsp; 돌아가기';
    if(!page.hidden&&selected===3)navigate(3);
  });
  function highlight(){
    hints();
    nav.forEach((el,i)=>el.classList.toggle('ps-active',i===selected));
  }
  function back(){
    if(g.state==='map'&&backToPhone){openPhone(true);return}
    transition(g.state==='map'&&backToPause?'paused':'playing');
  }
  function navigate(i) {
    if(i<=1){transition(i===0?'playing':'map');return}
    selected=i;highlight();chime();
    page.hidden=false;
    hints();
    if(i===2)settings.draw();
    const guideKeys=devices.pad?[
      ['도보',['LS','이동'],['RS','시점'],['LS 누르기','달리기'],['A','점프'],['Y','차량 탑승'],['X','상호작용'],['←','AR 태그 · 길게 눌러 스캔'],['→','해킹']],
      ['비행',['RT / LT','스로틀 / 브레이크'],['LS','선회 / 상승'],['A','상승'],['Y','차량 내리기'],['↓','라디오'],['← / →','호버 / 라이트']],
      ['공통',['Menu','일시정지'],['View','도시 지도'],['B','뉴럴 링크 / 뒤로'],['↑','포토 모드'],['LB / RB','페이지 전환']]
    ]:controls.map(([section,...lines])=>[section,...lines.map(([keys,action])=>[
      keys.replace(/\b(?:Shift|Tab|Space|[A-Z])\b/g,k=>{
        const code=k.length===1?'Key'+k:k==='Shift'?'ShiftLeft':k;
        return keyName(s.bindings[code]||code);
      }),action])]);
    if(i===3)page.innerHTML='<h1>조작법</h1><div class="ps-controls">'+guideKeys.map(([title,...rows])=>
      '<div><h2>'+title+'</h2>'+rows.map(([key,action])=>'<div><span>'+action+'</span> <kbd>'+key+'</kbd></div>').join('')+'</div>').join('')+'</div>';
    if(i===4)page.innerHTML=`<h1>크레딧</h1><div class="ps-credits"><h2>Port Solana</h2>
      <p>Port Solana 팀의 오리지널 오픈월드 게임.</p>
      <h2>세계와 시뮬레이션</h2><p>도시 계획, 건축, 재질, 자연, 대기, 차량, 캐릭터, 게임플레이</p>
      <h2>음악과 사운드</h2><p>Apogee · The Weave · Hadal Blue · Moss Radio<br>Web Audio로 실시간 연주되는 오리지널 스코어</p>
      <h2>기술</h2><p>three.js와 WebGL 2로 제작</p></div>`;
    page.scrollTop=0;
    page.animate([{opacity:0,translate:'12px 0'},{opacity:1,translate:'0 0'}],{duration:210});
  }
  nav.forEach((btn,i)=>btn.onclick=()=>navigate(i));
  function guide(active){
    photo.hidden=!active||g.params.nohud||g.params.bench&&!g.params.hud;
    photoTimer=active?5:0;
    photo.querySelector('strong').textContent=Math.round(g.camera.fov)+'°';
  }
  g.events.on('photo:changed',on=>{
    if(on)photoFov=g.camera.fov;
    else {g.camera.fov=photoFov;g.camera.updateProjectionMatrix()}
    guide(on);
  });
  document.addEventListener('pointerlockchange',()=>{
    if(!document.pointerLockElement&&g.state==='playing'&&!g.debug.photo&&!g.params.bench&&g.debug.panel?.hidden!==false){
      transition('paused');pausedByUnlock=true;
      setTimeout(()=>pausedByUnlock=false,230);
    }
  });
  let scanTimer=null;
  function cancelScan(){clearTimeout(scanTimer);scanTimer=null}
  addEventListener('blur',cancelScan);
  addEventListener('keyup',e=>{
    if(e.code!=='KeyU'||scanTimer===null)return;
    cancelScan();
    if(g.state==='playing'&&!phone.visible&&!g.debug.photo)g.events.emit('ui:ar');
  },true);
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||g.state==='title'||g.state==='loading')return;
    if(settings.waiting&&settings.capture(e))return;
    const k=e.code;
    const consume=()=>{e.stopImmediatePropagation();e.preventDefault()};
    if(g.debug.photo) {
      if(k==='KeyG')guide(photo.hidden);
      if(k==='Minus'||k==='Equal'){
        g.camera.fov=Math.max(18,Math.min(90,g.camera.fov+(k==='Equal'?-3:3)));
        g.camera.updateProjectionMatrix();guide(true);
      }
      return;
    }
    if(phone.visible){consume();if(!e.repeat||k.startsWith('Arrow'))phone.key(e);return}
    if(k==='KeyU'&&g.state==='playing'){
      consume();
      if(!e.repeat&&scanTimer===null)scanTimer=setTimeout(()=>{
        scanTimer=null;
        if(g.state==='playing'&&!phone.visible&&!g.debug.photo){
          g.events.emit('ui:scan',{seconds:2.4});g.ui.toast('주변 스캔',1.1);
        }
      },320);
      return;
    }
    if(k==='KeyI'&&g.state==='playing'&&g.debug.panel?.hidden!==false&&!g.params.nohud){
      consume();if(!e.repeat)openPhone();return;
    }
    if(k==='KeyP'||k==='Escape'||k==='KeyM'){
      consume();
      if(e.repeat||k==='Escape'&&pausedByUnlock)return;
      if(k==='Escape'&&g.state==='paused'&&!page.hidden){page.hidden=true;nav[selected].focus();hints();return}
      if(k==='KeyM'&&g.state!=='map')transition('map');
      else if(g.state==='playing')transition('paused');
      else back();
      return;
    }
    if(g.state==='playing')return;
    if(k==='F2'){consume();return}
    e.stopImmediatePropagation();
    if(/INPUT|SELECT/.test(e.target.tagName)||e.target instanceof Node&&page.contains(e.target))return;
    if(g.state==='map')map.key(k);
    else if(k==='ArrowDown'||k==='ArrowUp'){
      e.preventDefault();selected=(selected+(k==='ArrowDown'?1:-1)+nav.length)%nav.length;highlight();nav[selected].focus();
    }
  },true);
  return {
    tick(dt){
      if(!photo.hidden && (photoTimer-=dt)<=0)guide(false);
      if(!pause.hidden){
        const w=g.env?.weather||g.params.weather||'clear';
        const v=clocks(g.time.hours)+'   /   '+(weatherKo[w]||w);
        if(clock.textContent!==v)clock.textContent=v;
      }
    },
    get pad(){return devices.pad},openPhone:()=>openPhone(),get phoneOpen(){return phone.visible},
    pause:()=>transition('paused'),resume:()=>transition('playing'),openMap:()=>transition('map')
  };
}
