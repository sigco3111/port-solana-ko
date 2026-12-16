import {icon,wallpaper,handsetCSS} from './handset.js';
import {district,player} from './atlas.js';

const apps=[['contacts','연락처','#a6d6ff'],['messages','메시지','#91f1c9'],['camera','카메라','#ffe2a2'],['map','지도','#ffa894']];
const people=[
  {name:'알바',role:'기억 기록관',color:'#f4ba98',place:'beach_drive',note:'옛 호텔 위의 장벽이 내려갔어요. 팔천 년 만에 처음으로 돌을 만질 수 있어요.',reply:'밖에서 만나요.',answer:'정문 계단 앞에 있을게요.'},
  {name:'니코',role:'궤도 교통 AI',color:'#91d9d4',place:'marina',note:'스카이라이너가 한 시간 뒤에 출발해요. 계류 갑판에서 만나요.',reply:'어느 갑판이요?',answer:'북쪽 플랫폼, 수면 위로요.'},
  {name:'루즈',role:'해적 방송인',color:'#dbbcff',place:'las_palmas',note:'제 채널 빼고 전부 조용해요. 메리디안이 빌린 기타 소리를 좋아하나 봐요.',reply:'주파수가 뭐예요?',answer:'모스 라디오, 04채널. 달이 뜨면 생방송이에요.'},
  {name:'렌',role:'빛 조각가',color:'#e8d68f',place:'midtown',note:'작업실 벽에 새 잉크를 올렸어요. 걸기 전에 새 판화들 보러 오세요.',reply:'한 장 남겨 주세요.',answer:'노을 그림은 당신 거예요.'}
];
const clock=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h*60)%60).padStart(2,'0');
const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const glyph=(cmd,label)=>'<button data-act="'+cmd+'" aria-label="'+label+'">'+icon(cmd)+'</button>';
export function handset(root,game,actions) {
  const cover=document.createElement('section');
  cover.hidden=true;cover.className='ps-screen ph-cover';
  cover.innerHTML=`<style>${handsetCSS}</style><div class="ph-case" role="dialog" aria-modal="true" aria-label="뉴럴 링크">
  <div class="ph-display">${wallpaper}
  <div class="ph-status"><span></span><svg viewBox="0 0 60 15" fill="currentColor">
  <path d="M0 13V9h3v4zM5 13V7h3v6zM10 13V4h3v9zM15 13V1h3v12zM57 5h2v5h-2z"/>
  <rect x="29" y="2" width="26" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="31" y="4" width="19" height="7" rx="1.5"/></svg></div>
  <div class="ph-screen"></div><button data-act="home" aria-label="홈" class="ph-homebar"></button></div>
  <div class="ph-key"><kbd>I</kbd> &nbsp; 닫기 &nbsp; · &nbsp; <kbd>Esc</kbd> &nbsp; 뒤로</div></div>`;
  root.append(cover);
  const screen=cover.querySelector('.ph-screen'),wall=cover.querySelector('.ph-land'),status=cover.querySelector('.ph-status span');
  const contacts=people.map((o,i)=>({...o,read:i>1,thread:[{text:o.note}],time:null}));
  let active='home',from='home',index=0;
  const unread=c=>c.read?'':'<i class="ph-unread"></i>';
  const avatar=c=>'<div class="ph-avatar" style="background:'+c.color+'">'+c.name[0]+'</div>';
  const time=()=>clock(game.time.hours);
  function addMessage(c,text,mine=false){
    c.thread.push({text,mine});c.thread=c.thread.slice(-14);
    c.time=time();c.read=!cover.hidden&&active==='chat'&&contacts[index]===c;
  }
  game.events.on('mission:start',job=>{
    if(job?.opening)addMessage(contacts[0],job.opening.split('/').at(-1).trim());
  });
  game.events.on('mission:complete',job=>{
    if(job?.title)addMessage(contacts[0],job.title+' 완료했어요. 고마워요, 이네스.');
  });
  function contactRow(c,i,mode){
    const label=mode==='contacts'?c.role:c.thread.at(-1).text;
    return `<button class="${mode==='home'?'ph-preview':'ph-row'}" data-act="${mode==='contacts'?'contact':'chat'}" data-i="${i}">
      ${avatar(c)}<span class="ph-copy"><b>${mode==='contacts'?'':'<em>'+c.time+'</em>'}${c.name}${unread(c)}</b><small>${safe(label)}</small></span>
      ${mode==='contacts'?icon('next'):''}</button>`;
  }
  function place(i) {
    if(i===0){
      const job=game.gameplay?.missions,marker=job?.current?.target||job?.markers?.[0];
      if(marker&&Number.isFinite(marker.x))return {...marker,name:job.current?.title||marker.title||'알바 만나기'};
    }
    return game.city?.landmarks?.find(m=>m.id===contacts[i].place);
  }
  function draw(mode,focus=false){
    active=mode;
    const h=game.time.hours,home=mode==='home',c=contacts[index];
    contacts.forEach((o,i)=>{if(o.time===null)o.time=clock((24+h-[.04,.25,.82,2.08][i])%24)});
    wall.toggleAttribute('hidden',!home);screen.classList.toggle('ph-home',home);
    status.textContent=home?'뉴럴 링크':time();
    if(home){
      const weather=game.env?.weather||game.params.weather||'clear';
      const weatherIcon=['rain','storm'].includes(weather)?'rain':weather==='clear'?h>19||h<6?'moon':'sun':'cloud';
      const first=Math.max(0,contacts.findIndex(o=>!o.read));
      screen.innerHTML=`<div class="ph-time">${time()}</div><div class="ph-place">${icon(weatherIcon)} ${safe(district(game,player(game)))} &nbsp;·&nbsp; ${{clear:'맑음',cloudy:'구름',overcast:'흐림',rain:'비',storm:'폭풍우',fog:'안개'}[weather]||weather}</div>
      ${contactRow(contacts[first],first,'home')}<div class="ph-dock">${apps.map(([cmd,title,color])=>'<button data-act="'+cmd+'" class="ph-tile" style="--paint:'+color+'">'+icon(cmd)+'<span>'+title+'</span></button>').join('')}</div>`;
    }else{
      const title=({messages:'받은 편지함',contacts:'주소록',chat:'메시지',contact:'연락처'})[mode];
      let body='';
      if(mode==='contacts'||mode==='messages'){
        body='<h1>'+(mode==='messages'?'메시지':'연락처')+'</h1>'+contacts.map((o,i)=>contactRow(o,i,mode)).join('');
      }else{
        const target=place(index);
        const pin=target?'<button data-act="locate" class="ph-link">'+icon('pin')+safe(target.name)+'</button>':'';
        body='<div class="ph-person">'+avatar(c)+'<h1>'+c.name+'</h1><small>'+c.role+' &nbsp;·&nbsp; '+c.time+'</small></div>';
        if(mode==='contact')body+='<div class="ph-push"></div><button class="ph-link" data-act="chat">'+icon('messages')+'메시지</button>'+pin;
        else{
          c.read=true;
          body+='<div class="ph-chat">'+c.thread.map(m=>'<div class="ph-bubble'+(m.mine?' ph-mine':'')+'">'+safe(m.text)+'</div>').join('')+'</div><div class="ph-push"></div>';
          if(!c.replied)body+='<button data-act="reply" class="ph-link">'+icon('messages')+c.reply+'</button>';
          body+=pin;
        }
      }
      screen.innerHTML='<div class="ph-top">'+glyph('back','뒤로')+'<strong>'+title+'</strong>'+glyph('close','연결 끊기')+'</div>'+body;
      const chat=screen.querySelector('.ph-chat');
      if(chat)chat.scrollTop=chat.scrollHeight;
    }
    if(focus)screen.querySelector('button')?.focus({preventScroll:true});
  }
  function back(){
    if(active==='home')actions.close();
    else if(active==='chat')draw(from);
    else draw(active==='contact'?'contacts':'home');
  }
  function act(cmd,i){
    if(i!==undefined)index=Number(i);
    if(cmd==='close'||cmd==='home'&&active==='home'){actions.close();return}
    if(cmd==='camera'){actions.camera();return}
    if(cmd==='locate'||cmd==='map'){
      const target=cmd==='locate'?place(index):null;
      if(target)game.ui.setWaypoint(target.x,target.z);
      actions.map();return;
    }
    game.audio?.play('ui',{volume:.44});
    if(cmd==='back'){back();return}
    if(cmd==='reply'){
      const c=contacts[index];addMessage(c,c.reply,true);addMessage(c,c.answer);
      c.replied=true;draw('chat');return;
    }
    if(cmd==='chat')from=active;
    draw(cmd);
  }
  cover.onclick=e=>{
    if(e.target===cover){actions.close();return}
    const target=e.target.closest('button');
    if(target)act(target.dataset.act,target.dataset.i);
  };
  return {
    open(resume=false){cover.hidden=false;draw(resume?active:'home');cover.querySelector('.ph-case').animate([{translate:'0 18px',opacity:0},{translate:'0 0',opacity:1}],{duration:180})},
    close(){cover.hidden=true},
    get visible(){return !cover.hidden},
    key(e){
      const k=e.code;
      if(k==='Escape'||k==='Backspace')return back();
      if(k==='KeyI'||k==='KeyP')return actions.close();
      if(k==='KeyM')return actions.map();
      if(k==='F2')return actions.camera();
      const list=[...cover.querySelectorAll('button')],at=list.indexOf(document.activeElement);
      if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Tab'].includes(k)){
        const step=k==='ArrowLeft'||k==='ArrowUp'||e.shiftKey?-1:1;
        list[at<0?0:(at+step+list.length)%list.length]?.focus();
      }
      if(k==='Enter'||k==='Space')list[Math.max(0,at)]?.click();
    }
  };
}
