import * as THREE from 'three';
import {drawSigil} from '../../ui/meridian.js';

export const hotels=['ORBELLA','SUNVIA','ALMERA','VELUNA','OCEVEL','LORELIO','AZALUZ','CALYRA','PAVONA','LUNARO','VIRELLE','MERILO','CIRAVIA','HALORA','SAFFRA','SEAVELA'];
export const stores=[
  ['DOS ISLOTES','CAFÉ  •  PAN  •  JUGOS'],['PALMAZUL','WASH   &   FOLD'],['ALBA FINA','CIGAR HOUSE'],['BOTÁNICA LUZ DEL MAR','HIERBAS   —   VELAS'],
  ['KEYLINE','PHONE   REPAIR'],['ROSA SOL','MERCADO   LATINO'],['MANGROVE ROW','PAWN  &  GOLD'],['BELLA CAÑA','FRUTERÍA'],
  ['MESA NUBE','BAKERY & CAFÉ'],['FAROVIA','P H A R M A C Y'],['TIDE RUSH','SURF  SUPPLY'],['SAL DEL CIELO','TACOS   Y   MÁS'],
  ['AGUAMIEL','WINE & SPIRITS'],['FIVE FINS','FRESH CATCH'],['MORRO LINDO','CAFECITO'],['PORT OCHRE','ART + DESIGN'],
  ['FONTELA','SALON   •   SPA'],['EL CAYITO','GROCERY   MARKET'],['CACTUS MOON','RECORDS'],['SHOAL ST.','FOOD  &  DRINKS']
];
const labels=['HAVENQUAY','MARBRAID','SOUTH REEF','FARO CARGO','NÜCOVE','SUNBIGHT','KAIROSA','CORAL RUN',
  'BERTH  04','LITORAL HALL','CHANNEL  8','BLUEFOLD','MARINA OFFICE','SANDPIPER CLUB','LIFEGUARD  HQ','TIDEMERE TERMINAL','SUNRAY BOWL','WAVEWAY','PARK','EXIT','LOBBY','OPEN','CHECK IN','24 HRS','PATIO','OFFICE','PARCEL  19','BAHÍA SOCIAL','301','ICE','POOL','4.39'];
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export function atlas(){
  const canvas=document.createElement('canvas');
  canvas.width=4096;canvas.height=2048;
  const ctx=canvas.getContext('2d'),slots=new Map();
const ko={
 ORBELLA:'오르벨라',SUNVIA:'선비아',ALMERA:'알메라',VELUNA:'벨루나',OCEVEL:'오스벨',LORELIO:'로렐리오',AZALUZ:'아잘루즈',CALYRA:'칼리라',
 PAVONA:'파보나',LUNARO:'루나로',VIRELLE:'비렐레',MERILO:'메릴로',CIRAVIA:'시라비아',HALORA:'할로라',SAFFRA:'사프라',SEAVELA:'시벨라',
 'DOS ISLOTES':'도스 이슬로테스',PALMAZUL:'팔마술','ALBA FINA':'알바 피나','BOTÁNICA LUZ DEL MAR':'보타니카 루즈 델 마르',KEYLINE:'키라인',
 'ROSA SOL':'로사 솔','MANGROVE ROW':'맹그로브 로','BELLA CAÑA':'베야 카냐','MESA NUBE':'메사 누베',FAROVIA:'파로비아','TIDE RUSH':'타이드 러시',
 'SAL DEL CIELO':'살 델 시엘로',AGUAMIEL:'아구아미엘','FIVE FINS':'파이브 핀스','MORRO LINDO':'모로 린도','PORT OCHRE':'포트 오커',
 FONTELA:'폰텔라','EL CAYITO':'엘 카이토','CACTUS MOON':'선인장 달','SHOAL ST.':'숄 스트리트',
 'CAFÉ  •  PAN  •  JUGOS':'카페  •  빵  •  주스','WASH   &   FOLD':'세탁   &   건조','CIGAR HOUSE':'시가 하우스','HIERBAS   —   VELAS':'허브   —   양초',
 'PHONE   REPAIR':'폰   수리','MERCADO   LATINO':'라틴   마켓','PAWN  &  GOLD':'전당  &  금','FRUTERÍA':'과일가게','BAKERY & CAFÉ':'베이커리 & 카페',
 'P H A R M A C Y':'약 국','SURF  SUPPLY':'서핑  용품','TACOS   Y   MÁS':'타코   &   그 이상','WINE & SPIRITS':'와인 & 주류',
 'FRESH CATCH':'오늘의 생선',CAFECITO:'카페','ART + DESIGN':'아트 + 디자인','SALON   •   SPA':'살롱   •   스파','GROCERY   MARKET':'식료품   마켓',
 RECORDS:'레코드','FOOD  &  DRINKS':'음식  &  음료',
 PARK:'주차',EXIT:'출구',LOBBY:'로비',OPEN:'영업중','CHECK IN':'체크인','24 HRS':'24시간',PATIO:'파티오',OFFICE:'사무실',ICE:'얼음',POOL:'수영장',
 'MARINA OFFICE':'마리나 사무소','SANDPIPER CLUB':'샌드파이퍼 클럽','LIFEGUARD  HQ':'인명구조 본부','SUNRAY BOWL':'선레이 볼',WAVEWAY:'웨이브웨이',
 SKYPORT:'스카이포트',NACRE:'나크레','GALLERY 06':'갤러리 06',ORBITAL:'오비탈',LUMEN:'루멘','ARCHIVE 1928':'아카이브 1928',
 'LIFT  +112':'리프트  +112','AIR LOCK':'에어록','WEST GATE':'서문',SOLARIUM:'솔라리움',
 'TALL LATTE':'톨 라떼','PIER CLUB':'피어 클럽','DAILY DEAL':'오늘의 특가','BAY NIGHT':'베이 나이트',VINTAGE:'빈티지','CASA RÍO':'카사 리오','LIVE JAZZ':'라이브 재즈',
 'TIL NOON':'정오까지','ON THE ROOF':'옥상에서','AFTER 8':'8시 이후','ALL STOCK':'전 상품','AT SIX':'6시에',
};
const kofn=t=>ko[t]||t;

  function slot(id,x,y,w,h){
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    slots.set(id,[(x+2)/4096,1-(y+h-2)/2048,(w-4)/4096,(h-4)/2048]);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.strokeStyle='#fff';
  }
  function text(t,x,y,font,w,spacing=0,border=0){
    ctx.font=font;ctx.letterSpacing=spacing+'px';ctx.lineWidth=border;
    if(border)ctx.strokeText(t,x,y,w);else ctx.fillText(t,x,y,w);
  }
  let i=0;
  for(const name of hotels){
    slot(name,i%8*512,Math.floor(i/8)*128,512,128);
    text(kofn(name),256,50,i%3===0?'italic 68px Georgia':'60px Segoe UI Light, sans-serif',480,8);
    text(i%2?'솔 라 나     •     스 위 트':'호 텔    &    클 럽',256,100,'17px Arial',440,3);
    ctx.restore();i++;
  }
  for(const [name,sub] of stores){
    slot(name,i%8*512,Math.floor(i/8)*128,512,128);
    text(kofn(name),256,47,['bold 60px Georgia','900 64px Arial','italic bold 64px Georgia','bold 62px Trebuchet MS'][i%4],476,i%3===0?6:1);
    text(kofn(sub),256,99,'bold 23px Arial',445,3);
    ctx.fillRect(28,94,35,2);ctx.fillRect(449,94,35,2);
    ctx.restore();i++;
  }
  for(const t of labels){
    slot(t,i%8*512,Math.floor(i/8)*128,512,128);
    text(kofn(t),256,67,i%4===1?'italic bold 80px Georgia':'bold 84px Arial',470,4);
    ctx.restore();i++;
  }
  let label=0;
  for(const name of ['MERIDIAN','SKYPORT','NACRE','GALLERY 06','ORBITAL','LUMEN','ARCHIVE 1928','LIFT  +112','AIR LOCK','WEST GATE','SOLARIUM']){
    slot(name,3456+label%2*320,1456+Math.floor(label++/2)*96,320,96);
    ctx.scale(.625,.75);
    text(kofn(name),256,66,'bold 68px Segoe UI, sans-serif',478,10);ctx.restore();i++;
  }
  slot('sigil',3460,1936,112,112);drawSigil(ctx,3,3,106,'white');ctx.restore();
  for(let j=0;j<abc.length;j++){
    slot(abc[j],j%18*128,1152+Math.floor(j/18)*152,128,152);
    text(abc[j],64,80,'110px Segoe UI Light, Arial',110,0,3.5);
    ctx.restore();
  }
  const flyers=['TALL LATTE','PIER CLUB','DAILY DEAL','BAY NIGHT','VINTAGE','CASA RÍO','LIVE JAZZ'];
  for(let j=0;j<7;j++){
    slot('flyer'+j,2304+256*j,1152,256,304);
    const accent=['#df6441','#308b8f','#e0aa34','#2f4c76','#9a5934','#c75876','#4d815e'][j];
    ctx.fillStyle='#efe1bb';ctx.fillRect(0,0,256,304);
    ctx.fillStyle=accent;ctx.fillRect(7,7,242,290);
    ctx.fillStyle='#f8ecc4';text(kofn(flyers[j]),128,43,'bold 41px Georgia',220);
    ctx.beginPath();ctx.arc(128,150,70,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=accent;
    text(['$3','09','25%','16','30%','SÓL','FRI'][j],128,153,'italic 900 66px Arial',119);
    ctx.fillStyle='#f8ecc4';text(['정오까지','옥상에서','할인','8시 이후','전 상품','축제','6시에'][j],128,250,'bold 25px Arial',222,2);
    ctx.fillRect(64,274,128,3);ctx.restore();
  }
  slot('menu',3072,1456,384,576);
  ctx.fillStyle='#1e3433';ctx.fillRect(0,0,384,576);
  ctx.strokeStyle=ctx.fillStyle='#f3dcac';ctx.lineWidth=4;ctx.strokeRect(15,15,354,546);
  text('테라스',192,76,'italic 77px Georgia',310);
  text('모 닝 카 페',192,148,'bold 18px Arial',320,2);
  for(const [j,t] of ['코르타도    4','콜드 브루    5','코코 라떼    7','라임 스프리츠    8','판 둘세    6'].entries()){
    text(t,192,214+j*54,'italic 35px Georgia',317);
  }
  ctx.fillRect(70,470,244,3);text('영업   7 — 3',192,514,'bold 29px Arial',298,3);
  ctx.restore();
  // Hand-drawn screen-print motifs used on the arts district end walls.
  for(let j=0;j<6;j++){
    slot('mural'+j,(j%3)*1024,1456+Math.floor(j/3)*296,1024,296);
    const [sea,sun,dark,leaf,foam]=[
      ['#59aaa6','#ffa14d','#143446','#106865','#ede2bc'],['#e3806f','#ffd38a','#2f2a50','#995a72','#eacfb0'],
      ['#b0d1c5','#ff7349','#21405a','#367898','#f7e4c9'],['#2c5377','#eea840','#151e40','#268f8e','#c6d8ca'],
      ['#ede0ba','#cc4a48','#2a2e3d','#457576','#9db393'],['#aa7377','#ffb85a','#2d2544','#27696e','#f2c79b']
    ][j];
    ctx.fillStyle=sea;ctx.fillRect(0,0,1024,296);
    ctx.fillStyle=sun;ctx.beginPath();ctx.arc(330+(j%3)*150,140,114,0,2*Math.PI);ctx.fill();
    for(let m=0;m<7;m++){
      ctx.fillStyle=[leaf,foam,sea,dark][m%4];ctx.beginPath();ctx.moveTo(-5,300);
      for(let x=-5;x<1035;x+=5)ctx.lineTo(x,168+m*19+Math.sin(x*.012+j+m*.45)*27+Math.sin(x*.027)*8);
      ctx.lineTo(1030,310);ctx.fill();
    }
    for(let m=0;m<10;m++){
      ctx.save();ctx.translate(m%2===0?80:956,315);ctx.rotate((m%2===0?1:-1)*(.27+m*.116));
      ctx.fillStyle=m%3?dark:leaf;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-64,-135,-5,-292,14,-330+m*14);
      ctx.bezierCurveTo(38,-210,60,-145,0,0);ctx.fill();ctx.restore();
    }
    if(j===2||j===5){
      // A roseate spoonbill in profile, the wingtips sweeping across the sun.
      ctx.save();
      ctx.translate(j===2?17:997,0);ctx.scale(j===2?1:-1,1);
      ctx.fillStyle=dark;
      ctx.fill(new Path2D('M464 160 C396 97 366 29 234 21 Q262 43 266 52 L206 42 Q242 74 267 85 L224 80 Q279 128 398 164 Z'));
      ctx.fillStyle=foam;
      ctx.fill(new Path2D('M307 182 Q336 159 422 145 C469 138 484 170 508 147 C523 130 512 105 550 92 Q570 85 590 101 L590 118 Q554 109 551 127 C553 199 504 221 425 207 L343 189 L230 201 L219 195 Z'));
      ctx.fillStyle=dark;
      ctx.fill(new Path2D('M586 103 C626 110 692 104 719 119 C750 145 707 148 671 133 L586 115 Z'));
      ctx.beginPath();ctx.arc(568,104,5,0,2*Math.PI);ctx.fill();
      ctx.fillStyle=sun;
      ctx.fill(new Path2D('M496 167 Q434 129 331 148 C268 160 203 182 124 152 Q138 181 179 185 L141 192 Q160 211 227 208 L168 220 Q245 243 340 213 L268 244 Q371 255 452 205 Z'));
      ctx.fillStyle=leaf;
      ctx.fill(new Path2D('M150 164 Q198 210 303 181 L178 201 L256 213 L195 219 Q268 240 367 204 L289 236 Q357 242 389 221 Q319 267 268 244 L340 213 Q245 243 168 220 L227 208 Q160 211 141 192 L179 185 Z'));
      ctx.restore();
    }else if(j%2===1){
      ctx.translate(533,146);
      for(let b=0;b<12;b++){
        ctx.rotate(Math.PI/6);ctx.fillStyle=b%2?dark:foam;
        ctx.beginPath();ctx.ellipse(0,76,18,74,.09,0,2*Math.PI);ctx.fill();
      }
      ctx.fillStyle=sun;ctx.beginPath();ctx.arc(0,0,38,0,2*Math.PI);ctx.fill();
      ctx.translate(-533,-146);
    }
    ctx.fillStyle=foam;
    for(let m=0;m<5;m++){
      const x=500+Math.cos(m*2.47+j)*175,y=48+m*16;
      ctx.beginPath();ctx.moveTo(x-26,y-8);ctx.quadraticCurveTo(x-7,y-8,x,y);
      ctx.quadraticCurveTo(x+6,y-9,x+28,y-8);ctx.lineTo(x,y+5);ctx.fill();
    }
    ctx.restore();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;map.name='Hand-lettered storefronts and murals';
  return {map,uv:id=>slots.get(id)??slots.get('LOBBY')};
}
