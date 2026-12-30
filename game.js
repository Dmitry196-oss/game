/*
 * ИГРА ДАШЕ — расширенная версия.
 * Чистый JavaScript, Canvas 2D и Web Audio API. Вся графика — SVG в коде, без внешних картинок и библиотек.
 * Мир длиннее окна: камера плавно следует за героиней. Физика работает фиксированным шагом.
 */
(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const $ = id => document.getElementById(id);
  const SAVE_KEY = "igra-dashe-unlocked-v2";
  const FIXED_STEP = 1 / 60;
  const WORLD_W = 2600;
  const FLOOR_Y = 650;

  const itemNames = ["Помада", "Тушь", "Палетка теней", "Духи", "Крем", "Крабик", "Зеркальце", "Маска"];
  const itemShort = ["ПОМАДА", "ТУШЬ", "ПАЛЕТКА", "ДУХИ", "КРЕМ", "КРАБИК", "ЗЕРКАЛЬЦЕ", "МАСКА"];
  const itemColors = ["#ef568f", "#333044", "#b47be1", "#e8a4c4", "#f3d9b8", "#ff78ae", "#8ddde1", "#9ad6cb"];
  const levelNames = [
    "Комната Даши", "Туалетный столик", "Ванная и кладовка",
    "Склад Wildberries", "Сортировочный центр", "Конвейер заказов",
    "Пункт выдачи", "Примерочные ПВЗ", "Запутанный закуток", "Главный зал ВБ"
  ];
  const themes = [
    "Уютная комната", "Комната с антресолью", "Ванная комната",
    "Склад Wildberries", "Сортировочный центр ВБ", "Верхние конвейеры",
    "Пункт выдачи заказов", "Примерочные со шторками", "Служебные коридоры ПВЗ", "Арена Алиссы"
  ];

  // Данные десяти уровней. Позиции подобраны под скорость бега 260 и прыжок 640.
  // Обычные платформы имеют ширину от 120 px, а перепады высот не превышают 105 px.
  const LEVELS = [
    { theme:"room", hazards:[[455,112,"lava"],[865,118,"water"],[1450,88,"glue"]], platforms:[[230,535,145],[425,445,145],[680,525,155],[880,435,155],[1190,500,160],[1430,410,150],[1680,510,155],[1920,430,155]], moving:[[1080,505,135,90]], items:[[145,590],[300,500],[550,585],[760,485],[1000,585],[1260,465],[1580,575],[1880,405]], crate:1710, plate:1940, panel:330, lever:2110, required:4 },
    { theme:"vanity", hazards:[[340,112,"water"],[700,110,"lava"],[1110,92,"glue"],[1550,112,"water"]], platforms:[[170,535,145],[375,445,140],[590,530,155],[800,430,150],[1030,520,155],[1245,420,145],[1480,510,155],[1720,415,150],[1945,505,150]], moving:[[920,500,125,110]], items:[[125,590],[285,500],[500,585],[720,480],[950,585],[1180,470],[1510,575],[1850,465]], crate:1700, plate:1940, panel:300, lever:2110, required:5 },
    { theme:"bath", hazards:[[285,120,"lava"],[595,100,"water"],[930,105,"glue"],[1310,115,"lava"],[1680,110,"water"]], platforms:[[150,535,150],[355,445,150],[565,525,145],[760,425,150],[975,520,150],[1190,425,155],[1410,520,145],[1620,425,155],[1840,515,150],[2040,425,145]], moving:[[1060,500,135,100]], items:[[115,585],[295,500],[510,580],[700,475],[920,580],[1140,470],[1380,580],[1790,465]], crate:1740, plate:1960, panel:280, lever:2120, required:5 },
    { theme:"warehouse", hazards:[[390,112,"lava"],[800,118,"water"],[1220,95,"glue"],[1620,120,"lava"]], platforms:[[180,535,150],[390,445,150],[620,525,155],[830,425,145],[1060,510,150],[1280,405,155],[1500,505,150],[1720,415,155],[1930,505,150]], moving:[[970,480,135,115],[1530,470,130,95]], items:[[125,585],[325,495],[550,580],[750,475],[990,565],[1210,455],[1500,565],[1840,470]], crate:1710, plate:1940, panel:310, lever:2110, required:5 },
    { theme:"warehouse", hazards:[[300,118,"water"],[650,104,"glue"],[1010,118,"lava"],[1370,105,"water"],[1720,108,"lava"]], platforms:[[130,530,145],[330,435,150],[545,525,145],[740,425,150],[950,520,155],[1160,415,150],[1370,515,155],[1590,420,155],[1805,510,150],[2010,420,150]], moving:[[870,480,130,120],[1480,470,125,105]], items:[[100,580],[275,485],[475,575],[680,470],[900,575],[1110,460],[1350,570],[1910,465]], crate:1740, plate:1960, panel:270, lever:2120, required:5 },
    { theme:"warehouse", hazards:[[265,110,"lava"],[560,105,"water"],[890,110,"glue"],[1220,115,"lava"],[1540,108,"water"],[1850,105,"glue"]], platforms:[[110,530,140],[300,430,145],[500,520,145],[690,420,145],[900,515,150],[1100,410,150],[1310,510,150],[1510,415,150],[1720,510,150],[1920,420,155]], moving:[[800,475,125,105],[1420,470,130,100]], items:[[90,575],[245,480],[430,570],[630,465],[840,570],[1050,455],[1270,565],[1810,465]], crate:1750, plate:1960, panel:255, lever:2120, required:6 },
    { theme:"pickup", hazards:[[420,110,"water"],[840,115,"lava"],[1260,92,"glue"],[1650,110,"water"]], platforms:[[190,535,145],[405,445,150],[625,525,145],[835,430,150],[1060,520,155],[1280,425,150],[1510,515,155],[1730,425,150],[1950,510,150]], moving:[[1080,485,135,110]], items:[[135,585],[335,490],[560,575],[770,480],[990,570],[1210,475],[1490,575],[1870,465]], crate:1730, plate:1960, panel:320, lever:2120, required:5 },
    { theme:"pickup", hazards:[[280,118,"lava"],[620,105,"water"],[960,110,"glue"],[1300,112,"lava"],[1650,106,"water"]], platforms:[[120,530,145],[325,430,145],[530,520,150],[735,420,150],[945,515,150],[1155,410,150],[1370,510,150],[1580,415,155],[1795,510,155],[2000,420,150]], moving:[[900,475,130,105],[1470,465,130,95]], items:[[100,575],[270,480],[470,570],[670,465],[890,570],[1100,455],[1330,565],[1900,465]], crate:1745, plate:1960, panel:260, lever:2120, required:6 },
    { theme:"pickup", hazards:[[250,110,"water"],[540,108,"lava"],[840,108,"glue"],[1150,115,"water"],[1460,108,"lava"],[1770,110,"glue"]], platforms:[[100,525,145],[300,425,145],[500,515,145],[700,415,145],[900,510,145],[1100,410,145],[1300,510,150],[1505,415,150],[1710,510,150],[1915,415,155],[2100,510,120]], moving:[[760,470,125,95],[1380,465,130,100]], items:[[80,570],[245,475],[445,565],[635,460],[845,560],[1040,455],[1250,560],[1840,460]], crate:1740, plate:1960, panel:245, lever:2120, required:6 },
    { theme:"arena", hazards:[[500,115,"lava"],[880,115,"water"],[1260,95,"glue"],[1600,112,"lava"]], platforms:[[250,535,150],[470,450,150],[710,520,150],[950,430,150],[1190,520,150],[1430,435,150],[1670,520,150],[1900,440,150]], moving:[[1050,485,140,100]], items:[[180,585],[400,500],[650,575],[880,480],[1130,575],[1370,485],[1630,575],[1860,485]], crate:0, plate:0, panel:300, lever:1540, required:5, boss:true }
  ];

  const palette = {
    lava: { fill:"#ef4e2f", light:"#ffd16a", deep:"#9d251f", label:"ЛАВА", hint:"Опасно для обеих" },
    water: { fill:"#1599df", light:"#b7fbff", deep:"#07599c", label:"ВОДА", hint:"Безопасно для обеих" },
    glue: { fill:"#8b42c6", light:"#e0b7ff", deep:"#481c79", label:"ПРОЛИТЫЙ ЛАК", hint:"Опасно для обеих" }
  };
  const wireColors = [
    { id:"red", name:"Красный", hex:"#ff5b67" },
    { id:"blue", name:"Синий", hex:"#4ba9ff" },
    { id:"yellow", name:"Жёлтый", hex:"#ffd04c" },
    { id:"green", name:"Зелёный", hex:"#54d99a" }
  ];

  let mode = 1;
  let soloHero = "dasha";
  let unlocked = clamp(Number(localStorage.getItem(SAVE_KEY) || 1), 1, 10);
  let currentLevel = 1;
  let scene = null;
  let paused = false;
  let victory = false;
  let muted = false;
  let audio = null;
  let activePlayer = 0;
  let lastFrame = 0;
  let accumulator = 0;
  let runItems = 0;
  const held = new Set();
  const pressed = new Set();
  const particles = [];
  let wireSelected = null;
  let wireConnections = new Map();
  let wireRightOrder = [];

  function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
  function dist(ax,ay,bx,by){return Math.hypot(ax-bx,ay-by);}
  function rects(a,b){return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;}
  function cx(p){return p.x+p.w/2;}
  function cy(p){return p.y+p.h/2;}
  function roundRect(x,y,w,h,r,fill,stroke=null,line=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}}

  // Короткие синтезированные звуки — внешние аудиофайлы не нужны.
  function tone(freq=520,duration=.08,type="sine"){
    if(muted)return;
    try{
      audio=audio||new(window.AudioContext||window.webkitAudioContext)();
      if(audio.state==="suspended")audio.resume();
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.type=type;osc.frequency.setValueAtTime(freq,audio.currentTime);
      gain.gain.setValueAtTime(.05,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
      osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);
    }catch(_){/* Игра работает и без Web Audio. */}
  }

  // --- Спрайты: SVG прямо в коде ---
  const SPRITES={};
  const O='stroke="#2b1b35" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  function addSprite(name,w,h,body){const img=new Image();img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*4}" height="${h*4}" viewBox="0 0 ${w} ${h}">${body}</svg>`);SPRITES[name]=img;}
  function ready(n){const i=SPRITES[n];return i&&i.complete&&i.naturalWidth>0;}
  // Рисует по высоте, ширина считается из пропорций картинки.
  function spr(n,midX,bottom,h){if(!ready(n))return false;const i=SPRITES[n],w=h*i.naturalWidth/i.naturalHeight;ctx.drawImage(i,midX-w/2,bottom-h,w,h);return true;}

  function heroine(hairBack,hairFront,dress,shade,shoe,extra){return `
    ${hairBack}
    <path ${O} fill="#ffd9c2" d="M18 49h7v13h-7zM31 49h7v13h-7z"/>
    <path ${O} fill="${shoe}" d="M16 60h10v6H12q0-6 4-6zM30 60h10q5 0 5 6H30z"/>
    <path ${O} fill="${dress}" d="M19 33h18l7 20q-16 6-32 0z"/><path fill="${shade}" d="M34 35l8 17q-4 2-9 2z"/>
    <path ${O} fill="#ffd9c2" d="M19 36l-9 11 5 3 7-9zM37 36l9 11-5 3-7-9z"/>
    <circle ${O} cx="28" cy="21" r="16" fill="#ffe0cb"/>
    ${hairFront}
    <ellipse cx="22.5" cy="23" rx="3" ry="4" fill="#3a2340"/><ellipse cx="35" cy="23" rx="3" ry="4" fill="#3a2340"/>
    <path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M23.5 21.5h0M36 21.5h0"/>
    <ellipse cx="17.5" cy="29" rx="3" ry="1.8" fill="#ff8fa8" opacity=".6"/><ellipse cx="40" cy="29" rx="3" ry="1.8" fill="#ff8fa8" opacity=".6"/>
    <path d="M25 30q4 4 8 0" fill="none" stroke="#a83d63" stroke-width="2" stroke-linecap="round"/>${extra}`;}
  addSprite("dasha",56,68,heroine(
    `<path ${O} fill="#75415e" d="M11 22Q10 2 28 3t18 19q-1 17 6 23-12 5-16-5H20q-5 10-16 5 8-8 7-23z"/>`,
    `<path ${O} fill="#8c4d6f" d="M12 21Q13 4 29 5q15 1 15 16-13-2-19-10-3 8-13 10z"/><path d="M18 10q6-5 12-3" stroke="#d58fb0" stroke-width="2.5" fill="none"/>`,
    "#f15eac","#c23c87","#8b3fb0",
    `<path ${O} fill="#ff9bcf" d="M39 8l9-5v11zM39 8l-9-5v11z"/><circle ${O} cx="39" cy="8" r="2.5" fill="#fff"/><path fill="#ffd36b" d="M28 39l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/>`));
  addSprite("helper",56,68,heroine(
    `<circle ${O} cx="9" cy="14" r="8" fill="#275b68"/><circle ${O} cx="47" cy="14" r="8" fill="#275b68"/>`,
    `<path ${O} fill="#2f7180" d="M12 22Q11 5 28 5t16 17q-7-3-9-10-10 8-23 10z"/><path d="M19 10q6-4 13-2" stroke="#7fd0d8" stroke-width="2.5" fill="none"/>`,
    "#44d5ce","#229d9a","#ffb84d",
    `<path d="M13 16Q28 4 43 16" fill="none" stroke="#ffd04c" stroke-width="4"/><path ${O} fill="#fff" d="M23 34l5 8 5-8z"/>`));
  addSprite("crate",48,48,`<rect ${O} x="2" y="2" width="44" height="44" rx="5" fill="#d99a52"/><rect x="8" y="8" width="32" height="32" fill="#b8763a" ${O}/><path ${O} fill="#e8b36b" d="M8 34L34 8h6v6L14 40H8z"/><path d="M5 6h36" stroke="#ffd9a0" stroke-width="2.5"/><path stroke="#2b1b35" stroke-width="3" stroke-linecap="round" d="M5 5h0M43 5h0M5 43h0M43 43h0"/><g transform="rotate(8 32 32)"><rect x="24" y="26" width="17" height="11" rx="2" fill="#fff" ${O}/><text x="32.5" y="34.5" font-size="8" font-weight="bold" text-anchor="middle" fill="#8b2fa8" font-family="sans-serif">WB</text></g>`);
  const beam=(a,b,c)=>`<rect ${O} x="2" y="2" width="92" height="20" rx="8" fill="${b}"/><path d="M8 7h80" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M8 18h80" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`+[14,48,82].map(x=>`<circle cx="${x}" cy="13" r="3" fill="#e9e3f0" stroke="#2b1b35" stroke-width="1.5"/>`).join("");
  addSprite("beam",96,24,beam("#ffd9f2","#c276b4","#8d4a86"));
  addSprite("beamMove",96,24,beam("#c9fff3","#4fb9ad","#2a7d7c"));
  addSprite("plateBase",88,16,`<path ${O} fill="#6d5b85" d="M8 3h72l6 11H2z"/><path d="M12 6h62" stroke="#b9a6d6" stroke-width="2"/>`);
  const button=(a,b)=>`<rect ${O} x="2" y="2" width="68" height="14" rx="6" fill="${a}"/><path d="M9 6h40" stroke="${b}" stroke-width="3" stroke-linecap="round"/>`;
  addSprite("btnUp",72,18,button("#ff5f8f","#ffc4d5"));addSprite("btnDown",72,18,button("#4fe0a6","#d6ffec"));
  const lever=(end,color)=>`<path stroke="#2b1b35" stroke-width="10" stroke-linecap="round" d="M32 55L${end} 14"/><path stroke="#d9d3e6" stroke-width="5" stroke-linecap="round" d="M32 55L${end} 14"/><circle ${O} cx="${end}" cy="14" r="10" fill="${color}"/><circle cx="${end-3}" cy="11" r="3" fill="#fff" opacity=".8"/><path ${O} fill="#775394" d="M14 72V60q18-18 36 0v12z"/><path d="M20 60q8-7 17-6" fill="none" stroke="#c4a3df" stroke-width="3"/>`;
  addSprite("leverOff",64,74,lever(13,"#ff5b67"));addSprite("leverOn",64,74,lever(51,"#54d99a"));
  const arch=inner=>`<path ${O} fill="#8a5b99" d="M2 148V32Q4 2 30 2t28 30v116z"/><path d="M8 40Q9 9 30 8" fill="none" stroke="#d9a9e6" stroke-width="3"/>${inner}`;
  addSprite("doorClosed",60,150,arch(`<path ${O} fill="#a9713f" d="M10 148V34q2-22 20-22t20 22v114z"/><path stroke="#754a27" stroke-width="2" d="M20 18v128M40 18v128"/><circle ${O} cx="42" cy="86" r="4" fill="#ffd04c"/>`));
  addSprite("doorOpen",60,150,`<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff3a8"/><stop offset="1" stop-color="#48dcc0"/></radialGradient></defs>`+arch(`<path ${O} fill="url(#g)" d="M10 148V34q2-22 20-22t20 22v114z"/><path stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round" d="M20 45v20M41 90v30M30 26v10"/>`));
  addSprite("star",60,60,`<circle cx="30" cy="30" r="29" fill="#fff2a0" opacity=".35"/><path ${O} fill="#ffd23f" d="M30 3l8 17 19 2-14 13 4 19-17-10-17 10 4-19L3 22l19-2z"/><path fill="#f5a623" d="M30 44l17 10-4-19 14-13-22 10z"/><path d="M24 20l5-10M12 25l8-1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
  const liquid=(a,b,c)=>`<path fill="${b}" d="M0 9q12-9 25 0t25 0v23H0z"/><path fill="${c}" d="M0 24q12-7 25 0t25 0v8H0z"/><path fill="none" stroke="${a}" stroke-width="3" d="M0 9q12-9 25 0t25 0"/><circle cx="14" cy="17" r="3" fill="${a}" opacity=".7"/><circle cx="37" cy="20" r="2" fill="${a}" opacity=".7"/>`;
  for(const [k,c] of Object.entries(palette))addSprite(k,50,32,liquid(c.light,c.fill,c.deep));
  addSprite("far",640,300,`<path fill="#6b4f8c" opacity=".22" d="M0 300V190h50v-60h60v90h40V90l45-35 45 35v120h50v-70h80v50h40V60h70v140h50v-50h60v-40h50v80z"/><path fill="#4d3570" opacity=".22" d="M0 300v-60q80-60 160-10t170-5 160 0 150 15v60z"/>`);
  addSprite("cloud",140,60,`<path fill="#fff" opacity=".45" d="M20 52q-22-4-12-22 10-12 24-5Q42 0 72 8q20 4 24 20 36-8 38 12 0 12-20 12z"/>`);
  function tile(n,x,y,w,h){const i=SPRITES[n],tw=h*i.naturalWidth/i.naturalHeight;ctx.save();ctx.beginPath();ctx.rect(x,y-4,w,h+4);ctx.clip();for(let dx=-(scene.time*12%tw);dx<w;dx+=tw)ctx.drawImage(i,x+dx,y,tw+.5,h);ctx.restore();}
  // Балка из трёх частей: края не растягиваются, середина повторяется.
  function beamDraw(n,x,y,w,h){if(!ready(n))return false;const i=SPRITES[n],k=i.naturalHeight/24,c=12*h/24;ctx.drawImage(i,0,0,12*k,24*k,x,y,c,h);ctx.drawImage(i,84*k,0,12*k,24*k,x+w-c,y,c,h);for(let dx=c;dx<w-c;){const part=Math.min(34*h/24,w-c-dx);ctx.drawImage(i,31*k,0,part*24/h*k,24*k,x+dx,y,part+.5,h);dx+=part;}return true;}

  function makePlayer(x,kind){
    const dasha=kind==="dasha";
    return {x,y:FLOOR_Y-56,w:34,h:56,vx:0,vy:0,kind,color:dasha?"#f15eac":"#44d5ce",hair:dasha?"#75415e":"#275b68",onGround:true,groundId:"floor",face:1,walk:0,invuln:0,spawnX:x,spawnY:FLOOR_Y-56,arrived:false};
  }
  function makeBoss(){return{x:2070,y:205,w:126,h:176,hp:100,maxHp:100,timer:0,phase:1,quiet:false,quietTimer:0,pads:[false,false],padTimes:[0,0],ammo:0,projectiles:[],speech:"Включаю громкость на максимум!",speechPhase:0,hitGlow:0};}

  function buildScene(number){
    const cfg=LEVELS[number-1];
    const players=mode===1?[makePlayer(65,soloHero)]:[makePlayer(65,"dasha"),makePlayer(112,"helper")];
    const plats=cfg.platforms.map((p,i)=>({x:p[0],y:p[1],w:p[2],h:18,id:`p${i}`,moving:false,baseX:p[0]}));
    const movers=(cfg.moving||[]).map((m,i)=>({x:m[0],y:m[1],w:m[2],h:18,id:`lift-platform-${i}`,moving:true,baseX:m[0],baseY:m[1],amp:m[3],phase:i*2.1,speed:.65,direction:1}));
    return {
      number,theme:cfg.theme,worldW:WORLD_W,platforms:plats,movers,
      hazards:cfg.hazards.map(h=>({x:h[0],y:FLOOR_Y-23,w:h[1],h:23,type:h[2]})),
      items:cfg.items.map((p,i)=>({x:p[0],y:p[1],name:itemNames[i],short:itemShort[i],color:itemColors[i],kind:i,got:false,phase:i*.7})),
      players,
      // Ящик появляется на безопасном полу справа от плиты: его можно толкнуть влево.
      // Кнопка Q возвращает его сюда, если он случайно укатился не туда.
      crate:cfg.crate?{x:cfg.plate+90,spawnX:cfg.plate+90,y:FLOOR_Y-44,w:44,h:44}:null,
      plate:cfg.plate?{x:cfg.plate,y:FLOOR_Y-8,w:76,h:8,pressed:false}:null,
      panel:{x:cfg.panel,y:FLOOR_Y-65,w:54,h:65,done:false},
      lever:cfg.lever?{x:cfg.lever,y:FLOOR_Y-74,w:30,h:74,active:false}:null,
      lift:{x:1090,y:580,w:142,h:18,minY:345,maxY:590,speed:82,dir:-1,previousY:580},
      gateX:cfg.boss?1640:2220,exitX:cfg.boss?0:2350,gateOpen:false,checkpointX:1190,checkpointReached:false,
      collected:0,required:cfg.required,wiresDone:false,leverActive:false,time:0,camera:0,
      chessDone:!!cfg.boss,
      doorReached:players.map(()=>false),boss:cfg.boss?makeBoss():null,arenaPads:cfg.boss?[{x:1810},{x:2310}]:[],
      falling:[],confetti:[],messageTimer:0
    };
  }

  function populateLevelSelect(){
    const select=$("levelSelect");select.innerHTML="";
    for(let i=1;i<=10;i++){
      const opt=document.createElement("option");opt.value=String(i);
      opt.textContent=`${i}. ${levelNames[i-1]}${i>unlocked?" · закрыт":""}`;
      opt.disabled=i>unlocked;select.appendChild(opt);
    }
    select.value=String(Math.min(unlocked,10));
  }
  function updateHud(){
    if(!scene)return;
    $("levelName").textContent=`Уровень ${scene.number}/10`;
    $("levelTheme").textContent=themes[scene.number-1];
    const itemsText=`Косметика ${scene.collected}/${scene.required}`;
    const wireText=scene.wiresDone?"Провода ✓":"Провода: E у щитка";
    const boxText=scene.plate&&scene.plate.pressed?"Груз ✓":"Груз: поставь ящик на кнопку";
    const leverText=scene.leverActive?"Рычаг ✓":"Рычаг: E у выхода";
    if(scene.boss){$("objective").textContent=`${itemsText} · Провода ${scene.wiresDone?"✓":"○"} · Алисса ${Math.ceil(scene.boss.hp)}%`;}
    else{$("objective").textContent=`${itemsText} · ${wireText} · ${boxText} · ${leverText}`;}
  }
  function showHint(text,seconds=3){if(!scene)return;scene.hint=text;scene.hintTimer=seconds;$("hint").textContent=text;$("hint").classList.remove("hidden");}
  function startLevel(number,resetRun=false){
    currentLevel=clamp(number,1,unlocked);if(resetRun)runItems=0;
    scene=buildScene(currentLevel);activePlayer=0;paused=false;victory=false;
    $("menu").classList.add("hidden");$("pause").classList.add("hidden");$("win").classList.add("hidden");$("wireOverlay").classList.add("hidden");
    $("hud").classList.remove("hidden");$("hint").classList.remove("hidden");
    showHint(currentLevel===10?"Сначала собери косметику, почини щиток и нажми грузовую кнопку. Потом — битва с Алиссой.":"Исследуй коридоры. E у щитка — провода. Ящик справа от плиты: толкай его влево. Q — вернуть ящик.",7);
    updateHud();tone(620,.12);
  }
  function restartLevel(){if(!scene)return;scene=buildScene(currentLevel);paused=false;victory=false;$("pause").classList.add("hidden");$("win").classList.add("hidden");updateHud();showHint("Уровень перезапущен. Ящик снова на безопасном месте.",2);}
  function goMenu(){paused=false;$("menu").classList.remove("hidden");$("pause").classList.add("hidden");$("win").classList.add("hidden");$("wireOverlay").classList.add("hidden");$("hud").classList.add("hidden");$("hint").classList.add("hidden");populateLevelSelect();}
  function togglePause(){if(!scene||victory||!$("wireOverlay").classList.contains("hidden"))return;paused=!paused;$("pause").classList.toggle("hidden",!paused);tone(paused?280:540,.06);}
  function completeLevel(){
    if(victory)return;victory=true;
    unlocked=Math.max(unlocked,Math.min(10,currentLevel+1));localStorage.setItem(SAVE_KEY,String(unlocked));populateLevelSelect();
    const final=currentLevel===10;
    $("winTitle").textContent=final?"Алисса стала тише!":"Уровень пройден!";
    $("winStats").textContent=final?`Финальная битва выиграна! Собрано предметов в приключении: ${runItems}. Ты прошла все десять уровней!`:`Собрано на уровне: ${scene.collected} из ${scene.items.length}. Следующий уровень открыт.`;
    $("nextBtn").textContent=final?"Сыграть снова":"Открыть следующий уровень";
    $("win").classList.remove("hidden");addConfetti(140);tone(790,.22);
  }
  function addConfetti(n){for(let i=0;i<n;i++)particles.push({x:scene?scene.camera+Math.random()*W:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*140,vy:80+Math.random()*180,life:3+Math.random()*2,max:5,color:["#ff6fb7","#6ce6d6","#ffd36b","#b58aff","#fff"][i%5],size:3+Math.random()*5,confetti:true});}
  function burst(x,y,color,n=12){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=35+Math.random()*130;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.45+Math.random()*.5,max:1,color,size:2+Math.random()*4});}}
  function respawn(p,resetToStart=false){p.x=!resetToStart&&scene.checkpointReached?scene.checkpointX:p.spawnX;p.y=p.spawnY;p.vx=0;p.vy=0;p.invuln=1.1;burst(p.x+p.w/2,p.y+p.h/2,p.color,12);tone(160,.11,"triangle");}

  // --- Одно- и двухпользовательское управление ---
  function controlsFor(index){
    if(mode===1)return index===0?{left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],jump:["ArrowUp","KeyW"],down:["ArrowDown","KeyS"]}:null;
    return index===0?{left:["ArrowLeft"],right:["ArrowRight"],jump:["ArrowUp"],down:["ArrowDown"]}:{left:["KeyA"],right:["KeyD"],jump:["KeyW"],down:["KeyS"]};
  }
  function anyHeld(codes){return codes.some(code=>held.has(code));}
  function anyPressed(codes){return codes.some(code=>pressed.has(code));}
  function updateLift(dt){
    const lift=scene.lift;lift.previousY=lift.y;
    lift.y+=lift.dir*lift.speed*dt;
    if(lift.y<lift.minY){lift.y=lift.minY;lift.dir=1;}
    if(lift.y>lift.maxY){lift.y=lift.maxY;lift.dir=-1;}
    const dy=lift.y-lift.previousY;
    for(const p of scene.players)if(p.groundId==="lift")p.y+=dy;
    // Дополнительные платформы плавно перемещаются вверх-вниз.
    for(const platform of scene.movers){
      const oldY=platform.y;
      platform.y=platform.baseY+Math.sin(scene.time*.85+platform.phase)*platform.amp;
      const platformDy=platform.y-oldY;
      for(const player of scene.players)if(player.groundId===platform.id)player.y+=platformDy;
    }
  }
  function updatePlayer(p,index,dt){
    if(p.invuln>0)p.invuln-=dt;
    const control=controlsFor(index);let dir=0,jump=false,down=false;
    if(control){dir=(anyHeld(control.right)?1:0)-(anyHeld(control.left)?1:0);jump=anyPressed(control.jump);down=anyHeld(control.down);if(anyPressed(control.down)&&p.onGround&&p.groundId.startsWith("p")){p.y+=8;p.vy=90;p.onGround=false;p.groundId="air";}}
    if(jump&&p.onGround){p.vy=-640;p.onGround=false;p.groundId="air";tone(420,.065,"triangle");}
    if(down&&!p.onGround)p.vy=Math.min(900,p.vy+950*dt);
    p.vx=dir*260;if(dir)p.face=dir;if(dir)p.walk+=dt*12;
    const previousX=p.x;p.x=clamp(p.x+p.vx*dt,0,scene.worldW-p.w);

    // Коробку можно толкать. Она едет только по полу и не проходит сквозь кнопку.
    if(scene.crate&&rects(p,scene.crate)&&p.y+p.h>scene.crate.y+9){
      if(p.vx!==0){const next=clamp(scene.crate.x+p.vx*dt,0,scene.worldW-scene.crate.w);scene.crate.x=next;if(rects(p,scene.crate))p.x=p.vx>0?scene.crate.x-p.w:scene.crate.x+scene.crate.w;}
    }
    // Закрытая дверь-шторка не пропускает героиню.
    if(!scene.gateOpen&&previousX+p.w<=scene.gateX&&p.x+p.w>scene.gateX)p.x=scene.gateX-p.w;

    const oldBottom=p.y+p.h;p.vy=Math.min(900,p.vy+1700*dt);p.y+=p.vy*dt;p.onGround=false;p.groundId="air";
    // Пол — сплошной, опасность создают отмеченные цветные лужи.
    if(p.y+p.h>=FLOOR_Y&&oldBottom<=FLOOR_Y+10&&p.vy>=0){p.y=FLOOR_Y-p.h;p.vy=0;p.onGround=true;p.groundId="floor";}
    for(const plat of [...scene.platforms,...scene.movers,{x:scene.lift.x,y:scene.lift.y,w:scene.lift.w,h:scene.lift.h,id:"lift"}]){
      if(p.vy>=0&&p.x+p.w>plat.x&&p.x<plat.x+plat.w&&oldBottom<=plat.y+12&&p.y+p.h>=plat.y&&p.y+p.h<=plat.y+27){p.y=plat.y-p.h;p.vy=0;p.onGround=true;p.groundId=plat.id;}
    }
    if(scene.crate){const c=scene.crate;if(p.vy>=0&&p.x+p.w>c.x&&p.x<c.x+c.w&&oldBottom<=c.y+10&&p.y+p.h>=c.y){p.y=c.y-p.h;p.vy=0;p.onGround=true;p.groundId="crate";}}
    if(p.y>H+170)respawn(p);
    if(p.invuln<=0){
      for(const h of scene.hazards){if(h.type==="water")continue;if(rects(p,h)){respawn(p,true);break;}}
      if(scene.boss)for(const h of scene.boss.floorAttacks||[])if(rects(p,h)){if(h.type!=="water"){respawn(p,true);break;}}
    }
    if(p.x>scene.checkpointX&&!scene.checkpointReached){scene.checkpointReached=true;showHint("Контрольная точка активирована!",2);tone(830,.11);}
  }
  function updateCollectibles(){
    for(const item of scene.items){if(item.got)continue;for(const p of scene.players){if(dist(p.x+p.w/2,p.y+p.h/2,item.x,item.y)<39){item.got=true;scene.collected++;runItems++;if(scene.boss)scene.boss.ammo++;burst(item.x,item.y,item.color,18);tone(720+scene.collected*28,.09);break;}}}
  }
  function near(p,x,y=FLOOR_Y-35,range=80){return Math.abs((p.x+p.w/2)-x)<range&&Math.abs((p.y+p.h/2)-y)<95;}
  function playerNear(x,y,range=80){return scene.players.some(p=>near(p,x,y,range));}
  function interact(){
    if(pressed.has("KeyQ")&&scene.crate){
      scene.crate.x=scene.crate.spawnX;scene.crate.y=FLOOR_Y-scene.crate.h;
      scene.crate.vx=0;showHint("Ящик возвращён на безопасную площадку рядом с кнопкой.",2.5);tone(460,.09);
      return;
    }
    if(!pressed.has("KeyE"))return;
    const player=scene.players[0];
    if(!scene.wiresDone&&playerNear(scene.panel.x+scene.panel.w/2,scene.panel.y+30,78)){openWirePuzzle();return;}
    if(scene.lever&&!scene.leverActive&&playerNear(scene.lever.x,scene.lever.y+20,80)){
      scene.leverActive=true;showHint("Рычаг опущен! Дверной механизм активирован.",2.5);tone(880,.12,"square");return;
    }
    const liftUser=scene.players.find(p=>Math.abs((p.x+p.w/2)-scene.lift.x)<120&&Math.abs(p.y+p.h-FLOOR_Y)<130);
    if(liftUser){scene.lift.dir*=-1;showHint("Лифт вызван — запрыгивай на платформу!",2);tone(520,.1);return;}
    if(scene.boss&&scene.boss.quiet){const boss=scene.boss;const attacker=scene.players.find(p=>Math.abs(p.x+p.w/2-boss.x)<185);if(attacker&&boss.ammo>0){boss.hp=Math.max(0,boss.hp-25);boss.ammo--;boss.quiet=false;boss.hitGlow=.5;burst(boss.x,boss.y+70,"#f6a8e1",30);tone(250,.2,"sawtooth");if(boss.hp<=0)completeLevel();return;}}
    if(scene.boss&&bossPadsOpen()){
      for(let i=0;i<2;i++){if(playerNear(scene.arenaPads[i].x,FLOOR_Y-30,85)){scene.boss.pads[i]=true;scene.boss.padTimes[i]=scene.boss.timer;tone(i?780:640,.12);}}
      if(scene.boss.pads[0]&&scene.boss.pads[1]&&Math.abs(scene.boss.padTimes[0]-scene.boss.padTimes[1])<=5){scene.boss.quiet=true;scene.boss.quietTimer=5;scene.boss.pads=[false,false];showHint("ТИШИНА! Подойди к Алиссе и нажми E, чтобы запустить косметику.",3);tone(990,.3);}
    }
  }
  function updateQuest(){
    if(scene.plate){
      const c=scene.crate;const crateOn=c&&c.x+c.w>scene.plate.x&&c.x<scene.plate.x+scene.plate.w&&Math.abs((c.y+c.h)-FLOOR_Y)<8;
      // Напольная кнопка принимает только тяжёлый груз-ящик: героиня сама её не заменит.
      scene.plate.pressed=!!crateOn;
    }
    const enough=scene.collected>=scene.required;
    const plate=scene.plate?scene.plate.pressed:true;
    scene.gateOpen=enough&&scene.wiresDone&&plate&&scene.leverActive;
    if(scene.gateOpen&&!scene.gateMessage){scene.gateMessage=true;showHint("ВСЕ ЗАДАНИЯ ГОТОВЫ! Дверь открыта — двигайся к выходу!",4);tone(950,.22);}
    if(scene.boss){return;}
    if(scene.gateOpen){
      const doors=mode===1?[{x:scene.exitX+20,w:46}]:[{x:scene.exitX,w:42},{x:scene.exitX+62,w:42}];
      for(let i=0;i<scene.players.length;i++)if(scene.players[i].x+scene.players[i].w>doors[i].x&&scene.players[i].x<doors[i].x+doors[i].w)scene.doorReached[i]=true;
      if(scene.doorReached.every(Boolean))completeLevel();
    }
  }

  // --- Задача с проводами: соединить пары одного цвета в отдельной панели. ---
  function openWirePuzzle(){
    if(scene.wiresDone){showHint("Электрощиток уже исправен!",2);return;}
    wireSelected=null;wireConnections=new Map();
    const shift=(scene.number*3)%4;wireRightOrder=[wireColors[(0+shift)%4],wireColors[(2+shift)%4],wireColors[(1+shift)%4],wireColors[(3+shift)%4]];
    renderWireBoard();$("wireMessage").textContent="Выбери цвет слева, затем найди такой же справа.";
    $("wireOverlay").classList.remove("hidden");tone(360,.12);
  }
  function renderWireBoard(){
    const board=$("wireBoard");
    const left=wireColors.map((c,i)=>`<button class="wire-node" data-side="left" data-color="${c.id}" ${wireConnections.has(c.id)?"disabled":""}><span class="dot" style="background:${c.hex};color:${c.hex}"></span>${c.name}</button>`).join("");
    const right=wireRightOrder.map((c,i)=>`<button class="wire-node right" data-side="right" data-color="${c.id}" ${[...wireConnections.values()].includes(c.id)?"disabled":""}>${c.name}<span class="dot" style="background:${c.hex};color:${c.hex}"></span></button>`).join("");
    const paths=[...wireConnections.entries()].map(([id,rightId])=>{const li=wireColors.findIndex(c=>c.id===id),ri=wireRightOrder.findIndex(c=>c.id===rightId),col=wireColors[li].hex,y1=51+li*43,y2=51+ri*43;return `<path d="M 145 ${y1} C 235 ${y1}, 265 ${y2}, 355 ${y2}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".95"/>`;}).join("");
    board.innerHTML=`<svg class="wire-svg" viewBox="0 0 500 220" preserveAspectRatio="none" aria-hidden="true">${paths}</svg><div class="wire-column"><h3>ЛЕВАЯ КОЛОДКА</h3>${left}</div><div class="wire-column"><h3>ПРАВАЯ КОЛОДКА</h3>${right}</div>`;
    board.querySelectorAll(".wire-node").forEach(button=>button.addEventListener("click",()=>wireClick(button.dataset.side,button.dataset.color)));
  }
  function wireClick(side,colorId){
    if(side==="left"){
      if(wireConnections.has(colorId))return;wireSelected=colorId;renderWireBoard();const target=$("wireBoard").querySelector(`[data-side="left"][data-color="${colorId}"]`);if(target)target.classList.add("selected");$("wireMessage").textContent=`Выбран провод «${wireColors.find(c=>c.id===colorId).name}». Найди такой же справа.`;return;
    }
    if(!wireSelected){$("wireMessage").textContent="Сначала выбери провод слева.";return;}
    if(colorId===wireSelected){wireConnections.set(wireSelected,colorId);wireSelected=null;tone(780,.1);}
    else{wireSelected=null;$("wireMessage").textContent="Цвета не совпали. Попробуй ещё раз!";tone(180,.1,"square");renderWireBoard();return;}
    renderWireBoard();
    if(wireConnections.size===4){scene.wiresDone=true;$("wireMessage").textContent="Провода подключены! Электричество восстановлено.";tone(980,.2);setTimeout(()=>{$("wireOverlay").classList.add("hidden");showHint("Проводка работает! Теперь поставь ящик на напольную кнопку.",4);updateHud();},700);}
  }
  $("wireClose").addEventListener("click",()=>$("wireOverlay").classList.add("hidden"));

  // --- Финальный босс: три читаемые фазы атак, две кнопки тишины и уязвимое окно. ---
  function bossPadsOpen(){return !!scene.boss&&scene.boss.timer%12>=8.5;}
  function updateBossEntry(dt){const boss=scene.boss;boss.timer+=dt;boss.hitGlow=Math.max(0,boss.hitGlow-dt);const phaseCycle=Math.floor(boss.timer/12);boss.phase=(phaseCycle%3)+1;const phrase=["Включаю громкость на максимум!","Заказ отменён!","Ставлю будильник на 6 утра!"][boss.phase-1];boss.speech=phrase;
    const t=boss.timer%12;boss.floorAttacks=[];
    if(t>1.3&&t<8.5){
      if(boss.phase===1){const idx=Math.floor((t-1.3)/1.1);if(idx>=0&&boss.lastRing!==`${phaseCycle}-${idx}`){boss.lastRing=`${phaseCycle}-${idx}`;const target=scene.players[idx%scene.players.length];const dir=Math.sign((target.x+target.w/2)-boss.x)||-1;boss.projectiles.push({x:boss.x,y:idx%2?460:575,vx:dir*290,vy:0,r:16,kind:"ring"});}}
      if(boss.phase===2){boss.floorAttacks.push({x:1690,y:627,w:210,h:23,type:"lava"},{x:2180,y:627,w:210,h:23,type:"water"});}
      if(boss.phase===3){const idx=Math.floor((t-1.3)/1.25);if(idx>=0&&boss.lastBox!==`${phaseCycle}-${idx}`){boss.lastBox=`${phaseCycle}-${idx}`;const x=1680+((phaseCycle*139+idx*177)%670);boss.projectiles.push({x,y:170,vx:0,vy:250,r:22,kind:"box"});}}
    }
    for(const p of boss.projectiles){p.x+=p.vx*FIXED_STEP;p.y+=p.vy*FIXED_STEP;if(p.kind==="box")p.vy+=480*FIXED_STEP;for(const player of scene.players){if(player.invuln<=0&&dist(player.x+player.w/2,player.y+player.h/2,p.x,p.y)<(p.kind==="box"?35:25))respawn(player);}if(p.kind==="box"&&p.y>FLOOR_Y-30){p.y=FLOOR_Y-45;p.kind="crate";p.vy=0;p.vx=0;} }
    boss.projectiles=boss.projectiles.filter(p=>p.x>-80&&p.x<WORLD_W+80&&p.y<H+100&&p.kind!=="crate");
    if(boss.pads.some((v,i)=>v&&boss.timer-boss.padTimes[i]>5))boss.pads=[false,false];
    if(boss.quiet){boss.quietTimer-=dt;if(boss.quietTimer<=0){boss.quiet=false;boss.pads=[false,false];}}
  }
  function updateBoss(dt){if(!scene.boss||!scene.gateOpen)return;if(scene.players.some(p=>p.x>scene.gateX-40))updateBossEntry(dt);}

  function updateParticles(dt){for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.confetti?80:170)*dt;}for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);}
  function update(dt){if(!scene||paused||victory||!$("wireOverlay").classList.contains("hidden"))return;scene.time+=dt;if(scene.hintTimer>0){scene.hintTimer-=dt;if(scene.hintTimer<=0&&$("hint").textContent)$("hint").classList.add("hidden");}
    updateLift(dt);for(let i=0;i<scene.players.length;i++)updatePlayer(scene.players[i],i,dt);updateCollectibles();interact();updateQuest();if(scene.boss&&scene.gateOpen)updateBoss(dt);
    const lead=scene.players[0];scene.camera=clamp(lead.x-W*.43,0,scene.worldW-W);updateParticles(dt);updateHud();pressed.clear();
  }

  // --- Рисование окружения ---
  function drawBackground(){
    const type=scene.theme;let top="#f7d8ed",bottom="#cbb2df";
    if(type==="warehouse"){top="#573568";bottom="#251b3e";}if(type==="pickup"){top="#f3dff0";bottom="#c9b5df";}if(type==="arena"){top="#30254b";bottom="#12182f";}
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const cam=scene.camera;
    for(let i=0;i<5;i++)if(ready("cloud"))spr("cloud",((i*330-cam*.05)%1650+1650)%1650-150,150+(i%3)*55,54);
    if(ready("far"))for(let x=-((cam*.1)%640);x<W;x+=640)spr("far",x+320,FLOOR_Y,300);
    if(type==="room"||type==="vanity"||type==="bath"){
      ctx.fillStyle="#fff8";for(let x=-((cam*.2)%58);x<W;x+=58)for(let y=110;y<590;y+=58){ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}
      // Окно, шторы и радиатор.
      roundRect(50-cam*.15,115,195,170,15,"#e9fbff","#fff",8);ctx.fillStyle="#9fdce9";ctx.fillRect(62-cam*.15,127,171,146);ctx.strokeStyle="#fff";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(147-cam*.15,127);ctx.lineTo(147-cam*.15,273);ctx.moveTo(62-cam*.15,200);ctx.lineTo(233-cam*.15,200);ctx.stroke();
      roundRect(30-cam*.15,105,24,195,7,"#e6a3cd");roundRect(240-cam*.15,105,24,195,7,"#e6a3cd");
      roundRect(690-cam*.15,375,250,26,8,"#b579a2","#ffe6f4",3);roundRect(720-cam*.15,400,17,125,5,"#96678e");roundRect(890-cam*.15,400,17,125,5,"#96678e");
      // Зеркало и полки.
      roundRect(760-cam*.15,165,155,190,65,"#e8a9d2","#fff",7);roundRect(775-cam*.15,180,125,160,55,"#bdf1f3","#fff8",4);
      if(type==="vanity"){roundRect(1040-cam*.15,260,190,18,8,"#b36d9c","#fff",2);for(let i=0;i<4;i++){roundRect(1060+i*40-cam*.15,225,30,35,6,["#ed6eaa","#353040","#9e7bd8","#e5a5c4"][i]);}}
      if(type==="bath"){roundRect(1030-cam*.15,220,220,170,20,"#9adfdf","#fff",5);roundRect(1050-cam*.15,235,180,140,16,"#d9fbfa");ctx.fillStyle="#3b9fa7";ctx.font="bold 22px system-ui";ctx.fillText("SPA",1105-cam*.15,315);}
    }else if(type==="warehouse"){
      for(let x=-((cam*.22)%235);x<W+235;x+=235){roundRect(x,115,190,410,10,"#ffffff12","#d889d0",5);for(let y=175;y<500;y+=105){ctx.fillStyle="#df9ad2";ctx.fillRect(x+4,y,182,9);for(let j=0;j<3;j++)drawParcel(x+13+j*56,y-49,46,43,j);}}
      roundRect(455-cam*.1,78,340,50,12,"#792e89","#f4b7e5",3);ctx.fillStyle="#fff";ctx.font="bold 25px system-ui";ctx.textAlign="center";ctx.fillText("WILDBERRIES",625-cam*.1,111);ctx.textAlign="left";
      // Конвейерная лента на заднем плане.
      roundRect(0,500,W,28,8,"#33243f","#df8dd0",3);for(let x=0;x<W;x+=54){ctx.fillStyle="#e8b3dc";ctx.beginPath();ctx.arc(x+18,514,8,0,Math.PI*2);ctx.fill();}
    }else if(type==="pickup"){
      for(let i=0;i<5;i++){const x=i*245-(cam*.16%245);roundRect(x+26,150,180,330,12,"#fff7fb","#be83b8",4);ctx.fillStyle=i%2?"#ad8bda":"#e68cbb";for(let s=0;s<6;s++){ctx.beginPath();ctx.moveTo(x+31+s*28,158);ctx.lineTo(x+39+s*28,462);ctx.lineTo(x+52+s*28,462);ctx.lineTo(x+45+s*28,158);ctx.closePath();ctx.fill();}ctx.fillStyle="#70446f";ctx.font="bold 12px system-ui";ctx.fillText(`ПРИМЕРОЧНАЯ ${i+1}`,x+47,140);}
      roundRect(800-cam*.14,320,380,145,14,"#9d5a91","#f6d2ed",4);roundRect(830-cam*.14,290,320,35,9,"#f4add4","#fff",3);ctx.fillStyle="#fff";ctx.font="bold 21px system-ui";ctx.fillText("ВЫДАЧА ЗАКАЗОВ",865-cam*.14,314);
    }else{
      for(let i=0;i<8;i++){ctx.strokeStyle=`rgba(168,133,255,${.2-i*.018})`;ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(650,280,210+i*35,160+i*23,0,Math.PI,Math.PI*2);ctx.stroke();}
      roundRect(30,100,260,45,12,"#542f79","#bc91ee",2);ctx.fillStyle="#fff";ctx.font="bold 18px system-ui";ctx.fillText("ГЛАВНЫЙ ЗАЛ ВБ",49,129);
    }
    // Декоративные таблички-зоны, чтобы длинные коридоры не выглядели пустыми.
    for(let x=150;x<W+100;x+=520){const labelX=x-(cam*.5%520);if(!scene.boss&&labelX<scene.exitX-scene.camera+140&&labelX+120>scene.exitX-scene.camera-30)continue;roundRect(labelX,300,120,31,9,"#251b35aa","#ffffff33",1);ctx.fillStyle="#fff";ctx.font="bold 12px system-ui";ctx.fillText(type==="warehouse"?"СЕКТОР WB":type==="pickup"?"ПРИМЕРОЧНАЯ":"ЗОНА BEAUTY",labelX+12,321);}
    // Пол с разметкой плитки.
    const floor=ctx.createLinearGradient(0,FLOOR_Y,0,H);floor.addColorStop(0,type==="warehouse"||type==="arena"?"#554166":"#c18daf");floor.addColorStop(1,type==="warehouse"||type==="arena"?"#231a39":"#89658d");ctx.fillStyle=floor;ctx.fillRect(0,FLOOR_Y,W,H-FLOOR_Y);
    ctx.strokeStyle="#ffffff24";ctx.lineWidth=2;for(let x=-((cam%80));x<W;x+=80){ctx.beginPath();ctx.moveTo(x,FLOOR_Y);ctx.lineTo(x,H);ctx.stroke();}ctx.strokeStyle="#ffffff28";ctx.beginPath();ctx.moveTo(0,FLOOR_Y+24);ctx.lineTo(W,FLOOR_Y+24);ctx.stroke();
  }
  function drawParcel(x,y,w,h,variant=0){const colors=["#b77acb","#9b69b8","#c88ad1","#a870ba"];roundRect(x,y,w,h,5,colors[variant%4],"#f5d2f2",2);ctx.fillStyle="#f3d8e9";ctx.fillRect(x+w*.43,y+2,w*.14,h-4);ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText("WB",x+w/2,y+h*.63);ctx.textAlign="left";}
  function drawPlatforms(){
    for(const p of [...scene.platforms,...scene.movers]){const x=p.x-scene.camera;if(x+p.w<0||x>W)continue;if(beamDraw(p.moving?"beamMove":"beam",x,p.y-2,p.w,p.h+6))continue;const isWarehouse=scene.theme==="warehouse"||scene.theme==="pickup";roundRect(x,p.y,p.w,p.h,7,isWarehouse?"#89519e":"#b778aa","#ffe6f7",2);const shine=ctx.createLinearGradient(0,p.y,0,p.y+p.h);shine.addColorStop(0,"#ffd9f2");shine.addColorStop(1,"#bd6eb0");ctx.fillStyle=shine;ctx.fillRect(x+7,p.y+3,p.w-14,4);if(p.moving){ctx.fillStyle="#fff";for(let xx=x+15;xx<x+p.w-12;xx+=29){ctx.beginPath();ctx.moveTo(xx,p.y+12);ctx.lineTo(xx+8,p.y+7);ctx.lineTo(xx+8,p.y+16);ctx.closePath();ctx.fill();}}}
    // Шахта и подвижная кабина лифта.
    const l=scene.lift,x=l.x-scene.camera;roundRect(x-14,l.minY-25,l.w+28,FLOOR_Y-l.minY+30,10,"#271f3a55","#d3a9df",3);ctx.strokeStyle="#d9c4e7";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-7,l.minY);ctx.lineTo(x-7,FLOOR_Y);ctx.moveTo(x+l.w+7,l.minY);ctx.lineTo(x+l.w+7,FLOOR_Y);ctx.stroke();if(!beamDraw("beamMove",x,l.y-2,l.w,l.h+6))roundRect(x,l.y,l.w,l.h,7,"#d68abd","#fff1fb",3);ctx.fillStyle="#fff";for(let xx=x+18;xx<x+l.w-10;xx+=30){ctx.beginPath();ctx.arc(xx,l.y+9,4,0,Math.PI*2);ctx.fill();}roundRect(x+l.w+20,505,28,42,7,"#4e3865","#f9d5f0",2);ctx.fillStyle="#9ff5e7";ctx.font="bold 18px system-ui";ctx.fillText("↕",x+l.w+26,533);ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.fillText("ЛИФТ · E",x-5,l.minY-34);
  }
  function drawHazards(){
    for(const h of scene.hazards){const x=h.x-scene.camera;if(x+h.w<0||x>W)continue;const c=palette[h.type];if(ready(h.type))tile(h.type,x,h.y-3,h.w,h.h+3);else{const grad=ctx.createLinearGradient(0,h.y,0,h.y+h.h);grad.addColorStop(0,c.light);grad.addColorStop(.35,c.fill);grad.addColorStop(1,c.deep);roundRect(x,h.y,h.w,h.h,9,grad,c.light,2);
      ctx.fillStyle=h.type==="lava"?"#ffca65aa":h.type==="water"?"#d9ffffaa":"#edc9ff99";for(let i=0;i<Math.floor(h.w/25);i++){const wx=x+12+i*25+Math.sin(scene.time*3+i)*3;ctx.beginPath();ctx.ellipse(wx,h.y+5,9,3,0,0,Math.PI*2);ctx.fill();}}
      roundRect(x+Math.max(3,h.w/2-43),h.y-28,Math.min(h.w-6,86),22,7,c.deep,"#ffffffcc",1);ctx.fillStyle="#fff";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText(c.label,x+h.w/2,h.y-12);ctx.textAlign="left";
    }
    if(scene.boss&&scene.boss.floorAttacks)for(const h of scene.boss.floorAttacks){const x=h.x-scene.camera,c=palette[h.type];roundRect(x,h.y,h.w,h.h,8,c.fill,c.light,2);ctx.fillStyle="#fff";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText(c.label,x+h.w/2,h.y-6);ctx.textAlign="left";}
  }
  function drawCrate(){if(!scene.crate)return;const c=scene.crate,x=c.x-scene.camera;if(spr("crate",x+c.w/2,c.y+c.h+1,c.h+3))return;roundRect(x,c.y,c.w,c.h,5,"#b27bca","#f7d9ff",3);ctx.strokeStyle="#edc8ef";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+6,c.y+6);ctx.lineTo(x+c.w-6,c.y+c.h-6);ctx.moveTo(x+c.w-6,c.y+6);ctx.lineTo(x+6,c.y+c.h-6);ctx.stroke();ctx.fillStyle="#fff";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText("WB",x+c.w/2,c.y+26);ctx.font="bold 9px system-ui";ctx.fillText("ТОЛКАЙ ←",x+c.w/2,c.y+38);ctx.textAlign="left";}
  function drawPlate(){if(!scene.plate)return;const p=scene.plate,x=p.x-scene.camera;if(ready("btnUp")&&ready("plateBase")){spr(p.pressed?"btnDown":"btnUp",x+p.w/2,p.y+(p.pressed?12:6),18);spr("plateBase",x+p.w/2,p.y+p.h+1,14);}else roundRect(x,p.y,p.w,p.h,4,p.pressed?"#76e4ca":"#e7b0d7","#fff",2);ctx.fillStyle="#fff";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText(p.pressed?"НАЖАТО ✓":"НАПОЛЬНАЯ КНОПКА",x+p.w/2,p.y-10);ctx.textAlign="left";}
  function drawPanelAndLever(){
    const p=scene.panel,x=p.x-scene.camera;roundRect(x,p.y,p.w,p.h,8,p.done?"#427f72":"#51405f","#eee0f6",3);roundRect(x+7,p.y+8,p.w-14,24,5,p.done?"#8ce9ca":"#20182d");ctx.fillStyle=p.done?"#244e4c":"#9ff4de";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText(p.done?"POWER ✓":"WIRES",x+p.w/2,p.y+25);ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.fillText("E · ПРОВОДА",x+p.w/2,p.y-9);ctx.textAlign="left";
    if(scene.lever){const l=scene.lever,lx=l.x-scene.camera;if(!spr(l.active?"leverOn":"leverOff",lx,l.y+l.h,74)){roundRect(lx-13,l.y+35,26,38,7,"#644476","#f8e3fc",2);ctx.strokeStyle=l.active?"#8bf4d2":"#ffdbf2";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(lx,l.y+54);ctx.lineTo(lx+(l.active?13:-9),l.y+8);ctx.stroke();}ctx.fillStyle="#fff";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText(l.active?"РЫЧАГ ✓":"E · РЫЧАГ",lx,l.y-2);ctx.textAlign="left";}
  }
  function drawGateAndDoors(){
    const gx=scene.gateX-scene.camera;if(gx>-30&&gx<W+30){roundRect(gx-12,380,24,270,7,scene.gateOpen?"#60cbb4":"#6e536f","#efcbe9",3);if(!scene.gateOpen){for(let y=392;y<642;y+=24){ctx.fillStyle="#f1d4ed";ctx.fillRect(gx-10,y,20,7);}ctx.fillStyle="#fff";ctx.font="bold 13px system-ui";ctx.textAlign="center";ctx.fillText("ЗАКРЫТО",gx,365);ctx.textAlign="left";}else{ctx.fillStyle="#fff";ctx.font="bold 14px system-ui";ctx.textAlign="center";ctx.fillText("ОТКРЫТО",gx,365);ctx.textAlign="left";}}
    if(scene.boss)return;
    const doors=mode===1?[{x:scene.exitX+20,label:"ВЫХОД"}]:[{x:scene.exitX,label:"ВЫХОД 1"},{x:scene.exitX+62,label:"ВЫХОД 2"}];
    doors.forEach((d,i)=>{const x=d.x-scene.camera;if(!spr(scene.gateOpen?"doorOpen":"doorClosed",x+24,651,138)){roundRect(x,520,48,130,9,scene.gateOpen?"#67cdbc":"#79577f","#fff0fb",3);roundRect(x+7,528,34,112,6,scene.gateOpen?"#c8fff0":"#bc9dc3");ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x+35,585,3,0,Math.PI*2);ctx.fill();}ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(d.label,x+24,510);ctx.textAlign="left";if(scene.doorReached[i]){ctx.fillStyle="#9affdd";ctx.font="bold 23px system-ui";ctx.fillText("✓",x+15,590);}});
  }

  function drawItemShape(item,x,y){
    ctx.save();ctx.translate(x,y);ctx.shadowColor=item.color;ctx.shadowBlur=10;
    switch(item.kind){
      case 0: // lipstick
        roundRect(-7,-12,14,25,3,"#e94f91","#fff",1.4);roundRect(-5,-21,10,10,2,"#d8c3d5");roundRect(-4,-28,8,9,2,"#c52f75");break;
      case 1: // mascara
        roundRect(-6,-19,12,34,5,"#272332","#fff",1.4);ctx.fillStyle="#fff";ctx.fillRect(-2,-24,4,6);ctx.fillStyle="#e7d0ed";ctx.fillRect(-3,-8,6,3);break;
      case 2: // palette
        roundRect(-19,-13,38,27,6,"#a16fd0","#fff",1.5);["#f56f9e","#f4c56a","#8c72dd","#6ecdc7"].forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(-11+i*7.5,0,4,0,Math.PI*2);ctx.fill();});break;
      case 3: // perfume bottle
        roundRect(-13,-12,26,25,6,"#9adfe1","#fff",1.7);roundRect(-6,-21,12,9,3,"#e4b7d7");roundRect(-4,-26,8,5,2,"#fff");ctx.fillStyle="#fff";ctx.fillRect(-7,-5,14,3);break;
      case 4: // cream jar
        roundRect(-15,-8,30,22,6,"#f2d5b9","#fff",1.5);roundRect(-15,-14,30,7,3,"#fff1df");ctx.fillStyle="#d28da9";ctx.font="bold 8px system-ui";ctx.textAlign="center";ctx.fillText("CARE",0,6);break;
      case 5: // claw clip
        ctx.strokeStyle="#f15b9f";ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,13,Math.PI,Math.PI*2);ctx.moveTo(-13,0);ctx.lineTo(-8,9);ctx.lineTo(-4,0);ctx.lineTo(0,10);ctx.lineTo(4,0);ctx.lineTo(8,9);ctx.lineTo(13,0);ctx.stroke();break;
      case 6: // mirror
        ctx.beginPath();ctx.ellipse(0,-2,14,19,0,0,Math.PI*2);ctx.fillStyle="#a5e5ee";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-10);ctx.lineTo(4,-16);ctx.stroke();break;
      default: // face mask
        roundRect(-17,-15,34,28,8,"#9bd9cf","#fff",1.5);ctx.fillStyle="#5ba9a4";ctx.beginPath();ctx.ellipse(-7,-2,4,3,0,0,Math.PI*2);ctx.ellipse(7,-2,4,3,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fff";ctx.beginPath();ctx.arc(0,8,6,0,Math.PI);ctx.stroke();
    }
    ctx.restore();
  }
  function drawItems(){for(const item of scene.items){if(item.got)continue;const x=item.x-scene.camera,y=item.y+Math.sin(scene.time*3+item.phase)*4;if(x<-50||x>W+50)continue;if(spr("star",x,y+27,54)){ctx.save();ctx.translate(x,y+1);ctx.scale(.55,.55);drawItemShape(item,0,0);ctx.restore();}else{ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,y,23,0,Math.PI*2);ctx.fill();ctx.strokeStyle=item.color;ctx.lineWidth=3;ctx.stroke();drawItemShape(item,x,y);}roundRect(x-43,y+26,86,17,7,"#241831dd","#ffffff44",1);ctx.fillStyle="#fff";ctx.font="bold 9px system-ui";ctx.textAlign="center";ctx.fillText(item.short,x,y+38);ctx.textAlign="left";}}
  function drawPlayer(p,index){
    if(p.invuln>0&&Math.floor(scene.time*16)%2===0)return;const x=p.x-scene.camera,y=p.y+(p.onGround?Math.sin(p.walk)*1.5:0);ctx.fillStyle="#1a122c55";ctx.beginPath();ctx.ellipse(x+p.w/2,y+p.h+3,19,5,0,0,Math.PI*2);ctx.fill();
    if(ready(p.kind)){const walking=p.onGround&&Math.abs(p.vx)>5;ctx.save();ctx.translate(x+p.w/2,y+p.h+2);ctx.rotate(walking?Math.sin(p.walk)*.07:0);ctx.scale(p.face<0?-1:1,1);spr(p.kind,0,0,68);ctx.restore();ctx.fillStyle="#fff";ctx.strokeStyle="#2b1b35";ctx.lineWidth=3;ctx.font="bold 11px system-ui";ctx.textAlign="center";const n=p.kind==="dasha"?"ДАША":"ПОДРУГА";ctx.strokeText(n,x+17,y-16);ctx.fillText(n,x+17,y-16);ctx.textAlign="left";return;}
    // Чёткий силуэт: ноги, костюм, лицо, волосы и большой цветовой знак.
    roundRect(x+5,y+34,10,21,5,p.kind==="dasha"?"#9f3f79":"#247f83");roundRect(x+20,y+34,10,21,5,p.kind==="dasha"?"#9f3f79":"#247f83");
    roundRect(x+2,y+22,30,26,9,p.color);roundRect(x+8,y+28,18,8,5,"#ffffff55");
    ctx.fillStyle="#ffdfc9";ctx.beginPath();ctx.arc(x+17,y+14,14,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(x+17,y+10,14,Math.PI,Math.PI*2);ctx.lineTo(x+31,y+20);ctx.quadraticCurveTo(x+23,y+16,x+5,y+21);ctx.closePath();ctx.fill();
    ctx.fillStyle="#493447";ctx.beginPath();ctx.arc(x+12,y+15,1.7,0,Math.PI*2);ctx.arc(x+22,y+15,1.7,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#b45b78";ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x+17,y+19,4,.1,Math.PI-.1);ctx.stroke();
    if(p.kind==="dasha"){ctx.fillStyle="#ff9bcf";ctx.beginPath();ctx.arc(x+7,y+6,5,0,Math.PI*2);ctx.arc(x+27,y+6,5,0,Math.PI*2);ctx.fill();}
    else{roundRect(x+8,y+1,18,6,3,"#64f0e2");}
    // Без внешней обводки: персонажи различаются цветом одежды и причёской.
    ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(p.kind==="dasha"?"ДАША":"ПОДРУГА",x+17,y-9);ctx.textAlign="left";
  }
  function drawBoss(){
    if(!scene.boss||!scene.gateOpen)return;const b=scene.boss,x=b.x-scene.camera,y=b.y+Math.sin(scene.time*2)*8;const attacking=b.timer%12>1.3&&b.timer%12<8.5;
    if(attacking){ctx.strokeStyle=b.phase===1?"#9af9eeaa":b.phase===2?"#ff8b67aa":"#c8a4ffbb";ctx.lineWidth=4;ctx.setLineDash([10,8]);ctx.beginPath();ctx.ellipse(x,y+100,130+Math.sin(scene.time*8)*12,35,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);roundRect(x-120,95,240,30,10,"#241a35dd","#fff5",1);ctx.fillStyle="#fff";ctx.font="bold 14px system-ui";ctx.textAlign="center";ctx.fillText(b.phase===1?"ТЕЛЕГРАФИЯ: ЗВУКОВЫЕ КОЛЬЦА":b.phase===2?"ТЕЛЕГРАФИЯ: ВОЛНЫ ЛАВЫ И ВОДЫ":"ТЕЛЕГРАФИЯ: ПАДАЮЩИЕ ЗАКАЗЫ",x,115);ctx.textAlign="left";}
    ctx.save();ctx.translate(x,y);ctx.shadowColor=b.quiet?"#83fff0":"#bc80ff";ctx.shadowBlur=30;roundRect(-65,-82,130,170,39,b.hitGlow>0?"#593b77":"#302840","#d7baff",5);ctx.shadowBlur=0;const g=ctx.createLinearGradient(-38,-20,38,20);g.addColorStop(0,"#ef66be");g.addColorStop(.5,"#9671e9");g.addColorStop(1,"#53e1d6");ctx.strokeStyle=g;ctx.lineWidth=14;ctx.beginPath();ctx.arc(0,0,39+Math.sin(scene.time*5)*3,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#171729";ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.font="bold 22px system-ui";ctx.textAlign="center";ctx.fillText("A",0,8);ctx.restore();ctx.textAlign="left";
    roundRect(x+84,120,250,42,12,"#fff3","#f1d4ff",2);ctx.fillStyle="#fff";ctx.font="bold 13px system-ui";ctx.fillText(`«${b.speech}»`,x+96,146);ctx.fillStyle="#fff";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.fillText("АЛИССА",x,y+112);ctx.textAlign="left";
    // Полоска HP.
    roundRect(430,18,420,18,9,"#20172e","#fff",2);roundRect(434,22,412*(b.hp/b.maxHp),10,5,"#f16eb7");ctx.fillStyle="#fff";ctx.font="bold 13px system-ui";ctx.textAlign="center";ctx.fillText(`ЗДОРОВЬЕ АЛИССЫ · ${Math.ceil(b.hp)}%`,640,14);ctx.textAlign="left";
    for(const p of b.projectiles){const px=p.x-scene.camera;if(p.kind==="box")drawParcel(px-19,p.y-19,38,38,2);else{ctx.strokeStyle="#adfff5";ctx.lineWidth=5;ctx.beginPath();ctx.arc(px,p.y,16,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#fff";ctx.font="bold 22px serif";ctx.fillText("♪",px-7,p.y+7);}}
    if(bossPadsOpen()&&!b.quiet){scene.arenaPads.forEach((pad,i)=>{const px=pad.x-scene.camera;roundRect(px-58,595,116,32,9,b.pads[i]?"#fff":i===0?"#e85eaa":"#46d8ce","#fff",2);ctx.fillStyle=b.pads[i]?"#563d65":"#fff";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(b.pads[i]?"ГОТОВО ✓":"E · СДЕЛАТЬ ТИШЕ",px,615);ctx.textAlign="left";});}
    if(b.quiet){roundRect(470,65,340,38,13,"#8cf5df","#fff",2);ctx.fillStyle="#254e55";ctx.font="bold 15px system-ui";ctx.textAlign="center";ctx.fillText(`ТИШИНА! E у колонки · боезапас ${b.ammo}`,640,90);ctx.textAlign="left";}
  }
  function drawParticles(){for(const p of particles){const x=p.x-scene.camera;ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;if(p.confetti)ctx.fillRect(x,p.y,p.size,p.size*1.7);else{ctx.beginPath();ctx.arc(x,p.y,p.size,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;}
  function fitCanvas(){const r=canvas.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h;}ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);}
  function draw(){fitCanvas();ctx.clearRect(0,0,W,H);if(!scene){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f7d8ee");g.addColorStop(1,"#c7ade2");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle="#a44991";ctx.font="bold 58px system-ui";ctx.textAlign="center";ctx.fillText("Игра Даше",W/2,H/2);ctx.textAlign="left";return;}
    drawBackground();drawHazards();drawPlatforms();drawItems();drawPlate();drawPanelAndLever();drawCrate();drawGateAndDoors();if(scene.boss)drawBoss();scene.players.forEach(drawPlayer);drawParticles();
  }


  // --- Шахматная мини-игра: задача на двойной удар конём. ---
  const chessInitial={knight:{x:1,y:3},king:{x:4,y:0},rook:{x:0,y:2}};
  let chessKnight={...chessInitial.knight},chessSelected=false,chessSolved=false;
  function openChessGame(){chessKnight={...chessInitial.knight};chessSelected=false;chessSolved=false;renderChessBoard();$("chessMessage").textContent="Выбери белого коня, затем клетку, откуда он атакует обе чёрные фигуры.";$("chessOverlay").classList.remove("hidden");tone(530,.1);}
  function renderChessBoard(){
    const board=$("chessBoard");board.innerHTML="";
    const files=["a","b","c","d","e"];
    for(let y=0;y<5;y++)for(let x=0;x<5;x++){
      const cell=document.createElement("button");cell.type="button";cell.className="chess-cell "+((x+y)%2?"dark":"light");
      cell.dataset.x=String(x);cell.dataset.y=String(y);
      if(x===chessKnight.x&&y===chessKnight.y){cell.textContent="♘";cell.classList.add("white-piece");if(chessSelected)cell.classList.add("picked");}
      else if(x===chessInitial.king.x&&y===chessInitial.king.y){cell.textContent="♚";cell.classList.add("black-piece");}
      else if(x===chessInitial.rook.x&&y===chessInitial.rook.y){cell.textContent="♜";cell.classList.add("black-piece");}
      else cell.textContent="";
      const coordinate=document.createElement("span");coordinate.className="chess-coordinate";coordinate.textContent=`${files[x]}${5-y}`;cell.appendChild(coordinate);
      cell.disabled=chessSolved;cell.addEventListener("click",()=>chessClick(x,y));board.appendChild(cell);
    }
  }
  function chessClick(x,y){
    if(chessSolved)return;
    if(x===chessKnight.x&&y===chessKnight.y){chessSelected=!chessSelected;renderChessBoard();$("chessMessage").textContent=chessSelected?"Конь выбран. Найди клетку для двойного удара.":"Выбор снят.";return;}
    if(!chessSelected){$("chessMessage").textContent="Сначала выбери белого коня.";return;}
    const dx=Math.abs(x-chessKnight.x),dy=Math.abs(y-chessKnight.y);
    if(!((dx===1&&dy===2)||(dx===2&&dy===1))){$("chessMessage").textContent="Конь ходит буквой «Г». Выбери клетку по правилам шахмат.";tone(190,.08,"square");return;}
    chessKnight={x,y};chessSelected=false;
    // c4 атакует одновременно чёрного короля e5 и ладью a3.
    if(x===2&&y===1){chessSolved=true;$("chessMessage").textContent="Отлично! Конь напал сразу на короля и ладью — это двойной удар.";tone(940,.2);}
    else{$("chessMessage").textContent="Ход легальный, но двойного удара пока нет. Попробуй найти клетку c4.";tone(420,.08);}
    renderChessBoard();
  }

  // --- Учебный опрос для медицинских стажёров. Это вопросы по основам безопасности и коммуникации. ---
  const medicalQuestions=[
    {q:"Когда следует выполнять гигиену рук при работе с пациентом?",a:["Только в начале смены","Перед контактом с пациентом и после него, а также по показаниям","Только если руки выглядят грязными","Только после перчаток"],correct:1,why:"Гигиена рук проводится по принципам WHO «5 моментов»; перчатки не заменяют её."},
    {q:"Как надёжнее всего подтвердить личность пациента перед процедурой?",a:["Спросить номер палаты","Уточнить два утверждённых идентификатора и сверить их с документами/браслетом","Ориентироваться на внешний вид","Спросить у соседа по палате"],correct:1,why:"Используют два независимых утверждённых идентификатора; номер палаты не считается надёжным идентификатором."},
    {q:"Пациент сообщает о возможной лекарственной аллергии, но запись неясна. Что делать стажёру?",a:["Игнорировать, если реакция была давно","Самостоятельно решить, можно ли дать препарат","Уточнить сведения, проверить документацию и обратиться к ответственному специалисту до дальнейших действий","Попросить пациента выбрать дозу"],correct:2,why:"Неопределённость нужно прояснить и передать ответственному клиницисту. Не следует действовать наугад."},
    {q:"Вы замечаете, что состояние пациента заметно ухудшилось. Какой следующий шаг наиболее уместен?",a:["Подождать до конца смены","Своевременно сообщить ответственному клиницисту и действовать по локальному протоколу эскалации","Скрыть наблюдение, чтобы не тревожить команду","Ограничиться записью в конце дня"],correct:1,why:"Раннее сообщение и соблюдение протокола эскалации помогают команде вовремя оценить ситуацию."},
    {q:"Что означает структура SBAR в передаче информации?",a:["Situation, Background, Assessment, Recommendation","Safety, Bed, Action, Review","Symptoms, Blood, Allergy, Risk","Signal, Brief, Ask, Reply"],correct:0,why:"SBAR — Situation, Background, Assessment, Recommendation: ситуация, контекст, оценка и рекомендация/запрос."},
    {q:"Как следует вести клиническую документацию?",a:["Заполнять задним числом по памяти","Записывать объективные факты своевременно, с датой/временем и по правилам учреждения","Использовать неофициальные сокращения по своему усмотрению","Удалять неудобные записи"],correct:1,why:"Документация должна быть точной, своевременной, объективной и соответствовать правилам учреждения; ошибки исправляют прозрачно."},
    {q:"Что является важной частью информированного согласия?",a:["Подпись без объяснений","Понятное объяснение цели, существенных рисков, пользы и альтернатив с проверкой понимания","Обещание гарантированного результата","Просьба родственнику решить вместо дееспособного пациента"],correct:1,why:"Согласие предполагает понятную информацию и добровольное решение; конкретный порядок определяется законом и протоколом учреждения."},
    {q:"Как безопаснее всего утилизировать использованную иглу?",a:["Надеть колпачок двумя руками","Оставить на лотке до конца смены","Сразу поместить в предназначенный контейнер для острых отходов, следуя местному протоколу","Передать коллеге из рук в руки"],correct:2,why:"Острые предметы утилизируют немедленно в подходящий контейнер; следуют локальным правилам инфекционной безопасности."}
  ];
  let medicalIndex=0,medicalScore=0,medicalAnswered=false;
  function openMedicalQuiz(){medicalIndex=0;medicalScore=0;medicalAnswered=false;renderMedicalQuestion();$("medicalQuizOverlay").classList.remove("hidden");}
  function renderMedicalQuestion(){
    const q=medicalQuestions[medicalIndex];$("medicalQuizProgress").textContent=`Вопрос ${medicalIndex+1} из ${medicalQuestions.length} · Баллы: ${medicalScore}`;
    $("medicalQuizQuestion").textContent=q.q;$("medicalQuizFeedback").textContent="Выбери один ответ.";$("medicalQuizAnswers").innerHTML="";$("medicalQuizNext").classList.add("hidden");
    q.a.forEach((answer,i)=>{const b=document.createElement("button");b.type="button";b.className="medical-answer";b.textContent=answer;b.addEventListener("click",()=>answerMedical(i));$("medicalQuizAnswers").appendChild(b);});
    medicalAnswered=false;$("medicalQuizNext").textContent=medicalIndex===medicalQuestions.length-1?"Показать результат":"Следующий вопрос";
  }
  function answerMedical(index){if(medicalAnswered)return;medicalAnswered=true;const q=medicalQuestions[medicalIndex];const buttons=[...$("medicalQuizAnswers").querySelectorAll("button")];buttons.forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add("correct");else if(i===index)b.classList.add("incorrect");});
    if(index===q.correct){medicalScore++;$("medicalQuizFeedback").textContent="Верно! "+q.why;tone(820,.11);}else{$("medicalQuizFeedback").textContent="Не совсем. Правильный ответ: "+q.a[q.correct]+". "+q.why;tone(230,.11,"triangle");}
    $("medicalQuizProgress").textContent=`Вопрос ${medicalIndex+1} из ${medicalQuestions.length} · Баллы: ${medicalScore}`;$("medicalQuizNext").classList.remove("hidden");
  }
  function nextMedicalQuestion(){if(!medicalAnswered)return;if(medicalIndex<medicalQuestions.length-1){medicalIndex++;renderMedicalQuestion();return;}
    $("medicalQuizQuestion").textContent=`Результат: ${medicalScore} из ${medicalQuestions.length}`;$("medicalQuizAnswers").innerHTML="";$("medicalQuizFeedback").textContent=medicalScore>=7?"Отличный результат! Продолжай сверяться с клиническими рекомендациями и правилами учреждения.":medicalScore>=5?"Хорошая база. Повтори пояснения к вопросам и обсуди спорные темы с наставником.":"Это тренировочный раунд. Повтори темы и разбери ответы с преподавателем или наставником.";$("medicalQuizNext").classList.add("hidden");$("medicalQuizProgress").textContent="Опрос завершён · Учебный результат";medicalAnswered=false;
    const restart=document.createElement("button");restart.type="button";restart.className="medical-answer correct";restart.textContent="Пройти ещё раз";restart.addEventListener("click",openMedicalQuiz);$("medicalQuizAnswers").appendChild(restart);
  }

  // --- Интерфейс и клавиатура ---
  document.querySelectorAll(".mode").forEach(button=>button.addEventListener("click",()=>{mode=Number(button.dataset.mode);document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("selected",b===button));$("soloChoice").classList.toggle("hidden",mode!==1);}));
  $("heroSelect").addEventListener("change",e=>soloHero=e.target.value);
  $("startBtn").addEventListener("click",()=>startLevel(Number($("levelSelect").value),true));
  $("chessOpen").addEventListener("click",openChessGame);
  $("chessClose").addEventListener("click",()=>$("chessOverlay").classList.add("hidden"));
  $("medicalQuizOpen").addEventListener("click",openMedicalQuiz);
  $("medicalQuizClose").addEventListener("click",()=>$("medicalQuizOverlay").classList.add("hidden"));
  $("medicalQuizNext").addEventListener("click",nextMedicalQuestion);
  $("resumeBtn").addEventListener("click",togglePause);
  $("restartBtn").addEventListener("click",restartLevel);
  $("pauseMenuBtn").addEventListener("click",goMenu);
  $("winMenuBtn").addEventListener("click",goMenu);
  $("nextBtn").addEventListener("click",()=>{if(currentLevel>=10){startLevel(1,true);}else startLevel(currentLevel+1,false);});
  function toggleSound(){muted=!muted;$("soundBtn").textContent=muted?"×":"♫";$("soundBtn").title=muted?"Включить звук":"Выключить звук";if(!muted)tone(650,.08);}
  $("soundBtn").addEventListener("click",toggleSound);
  window.addEventListener("keydown",event=>{
    const code=event.code;
    if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space","KeyW","KeyA","KeyS","KeyD"].includes(code))event.preventDefault();
    if(!$("chessOverlay").classList.contains("hidden")||!$("medicalQuizOverlay").classList.contains("hidden"))return;
    if(!held.has(code))pressed.add(code);keyboardHeld.add(code);held.add(code);
    if(code==="KeyM")toggleSound();
    if(code==="KeyR"&&scene&&$("menu").classList.contains("hidden"))restartLevel();

    if((code==="Escape"||code==="KeyP")&&scene&&$("menu").classList.contains("hidden"))togglePause();
    if(code==="Tab"&&mode===1&&scene&&!paused){event.preventDefault();/* В одиночном режиме один выбранный герой — Tab не создаёт второго. */}
  });
  const keyboardHeld=new Set();
  window.addEventListener("keyup",event=>{keyboardHeld.delete(event.code);if(![...fingers.values()].some(f=>f.code===event.code))held.delete(event.code);});
  window.addEventListener("blur",()=>{keyboardHeld.clear();held.clear();for(const id of [...fingers.keys()])releaseFinger(id);});

  // --- Мультитач на Pointer Events ---
  const touch=$("touch"),fingers=new Map();
  function releaseFinger(id){const f=fingers.get(id);if(!f)return;fingers.delete(id);f.button.classList.remove("down");if(![...fingers.values()].some(o=>o.code===f.code)&&!keyboardHeld.has(f.code))held.delete(f.code);}
  touch.querySelectorAll("button").forEach(button=>{
    button.addEventListener("pointerdown",e=>{e.preventDefault();const code=button.dataset.key;if(code==="KeyP"){togglePause();return;}if(!held.has(code))pressed.add(code);fingers.set(e.pointerId,{code,button});held.add(code);button.classList.add("down");button.setPointerCapture(e.pointerId);});
    for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,e=>releaseFinger(e.pointerId));
  });
  document.addEventListener("contextmenu",e=>{if(e.target.closest("#touch,#game"))e.preventDefault();});
  function syncTouch(){const on=!!scene&&!paused&&!victory&&["menu","wireOverlay","chessOverlay","medicalQuizOverlay"].every(id=>$(id).classList.contains("hidden"));touch.classList.toggle("on",on);if(!on)for(const id of [...fingers.keys()])releaseFinger(id);}

  if("serviceWorker" in navigator&&location.protocol!=="file:"){
    navigator.serviceWorker.register("./sw.js").catch(error=>console.error("Не удалось включить офлайн-режим игры:",error));
  }

  // Главный цикл: фиксированная физика 60 Гц и ограничение реального dt до 0,05 сек.
  function frame(timestamp){const raw=lastFrame?(timestamp-lastFrame)/1000:0;lastFrame=timestamp;const dt=Math.min(.05,Math.max(0,raw));if(scene&&!paused&&!victory&&$("wireOverlay").classList.contains("hidden")){accumulator+=dt;while(accumulator>=FIXED_STEP){update(FIXED_STEP);accumulator-=FIXED_STEP;}}else if(victory)updateParticles(dt);syncTouch();draw();requestAnimationFrame(frame);}

  populateLevelSelect();
  requestAnimationFrame(frame);
})();
