
window.addEventListener("keydown", function(e){
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)){
    e.preventDefault();
  }
}, {capture:true, passive:false});

window.addEventListener("keyup", function(e){
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)){
    e.preventDefault();
  }
}, {capture:true, passive:false});


const W = 1503;
const H = 1047;
const DEFAULT_HITBOXES = [
  {
    "name": "box_001",
    "x": 416,
    "y": 600,
    "w": 219,
    "h": 68
  },
  {
    "name": "box_002",
    "x": 775,
    "y": 562,
    "w": 102,
    "h": 114
  },
  {
    "name": "box_003",
    "x": 981,
    "y": 563,
    "w": 104,
    "h": 114
  },
  {
    "name": "box_004",
    "x": 176,
    "y": 575,
    "w": 103,
    "h": 106
  },
  {
    "name": "box_005",
    "x": 178,
    "y": 359,
    "w": 98,
    "h": 102
  },
  {
    "name": "box_006",
    "x": 54,
    "y": 809,
    "w": 1230,
    "h": 62
  },
  {
    "name": "box_007",
    "x": 1251,
    "y": 600,
    "w": 192,
    "h": 73
  },
  {
    "name": "box_008",
    "x": 58,
    "y": 84,
    "w": 43,
    "h": 741
  },
  {
    "name": "box_009",
    "x": 1252,
    "y": 603,
    "w": 32,
    "h": 233
  },
  {
    "name": "box_010",
    "x": 1395,
    "y": 73,
    "w": 52,
    "h": 531
  },
  {
    "name": "box_011",
    "x": 87,
    "y": 79,
    "w": 1313,
    "h": 139
  }
];

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;






const bg = new Image();
bg.src = "assets/background.png";
const nurse = new Image();
nurse.src = "assets/nurse_blue_scrubs.png";
const enemyImg = new Image();
enemyImg.src = "assets/enemy.png";

const phoneIcon = new Image();
phoneIcon.src = "assets/task_phone.png";

const foodIcon = new Image();
foodIcon.src = "assets/task_food.png";

const papersIcon = new Image();
papersIcon.src = "assets/task_papers.png";

const q15Icon = new Image();
q15Icon.src = "assets/task_q15.png";

const titleScreenImg = new Image();
titleScreenImg.src = "assets/title_screen.png";

let showingTitleScreen = true;

let screamPlayed = false;
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playDeathScream() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const duration = 1.15;

  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * duration, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.exponentialRampToValueAtTime(380, now + duration);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.7, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.type = "sawtooth";
  osc2.type = "square";
  osc1.frequency.setValueAtTime(880, now);
  osc1.frequency.exponentialRampToValueAtTime(210, now + duration);
  osc2.frequency.setValueAtTime(1320, now);
  osc2.frequency.exponentialRampToValueAtTime(310, now + duration);

  osc1.connect(filter);
  osc2.connect(filter);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc1.start(now);
  osc2.start(now);
  noise.start(now);
  osc1.stop(now + duration);
  osc2.stop(now + duration);
  noise.stop(now + duration);
}let hitboxes = JSON.parse(JSON.stringify(DEFAULT_HITBOXES));
let debug = false, drawing = false, dragStart = null, previewBox = null, gameOver = false;
const STORAGE_KEY = "spooky_hospital_hitboxes_generated_enemy_v1";

const playerStart = { x: 675, y: 675 };
const player = { x: playerStart.x, y: playerStart.y, speed: 2.8, dir: 0, frame: 1, tick: 0, kind: "player" };

let enemies = [];
let score = 0;
let survivalSeconds = 0;
let lastScoreTime = performance.now();
let lastSpawnTime = performance.now();

let gameOverReason = "died";
let activeTask = null;
let nextTaskTime = performance.now() + 5000 + Math.random() * 5000;
let lastTaskBeepSecond = null;
let taskPool = ["phone","lunch","papers","q15"];
let taskIndex = 0;
const phoneTaskSpot = { x: 558, y: 528, w: 88, h: 88 };
const lunchTaskSpots = [
  { x: 180, y: 392, w: 88, h: 88 },
  { x: 180, y: 608, w: 88, h: 88 },
  { x: 776, y: 582, w: 88, h: 88 },
  { x: 984, y: 582, w: 88, h: 88 }
];

// Left-bottom-most corner door area.
// Right-side door area.
const courtPapersTaskSpot = { x: 1308, y: 334, w: 88, h: 88 };

// Patient-room doors along the top wall.
const q15TaskSpots = [
  { x: 163, y: 200, w: 82, h: 82 },
  { x: 333, y: 200, w: 82, h: 82 },
  { x: 503, y: 200, w: 82, h: 82 },
  { x: 673, y: 200, w: 82, h: 82 },
  { x: 843, y: 200, w: 82, h: 82 },
  { x: 1013, y: 200, w: 82, h: 82 },
  { x: 1183, y: 200, w: 82, h: 82 }
];

// Approximate top-wall patient-room door spawn points.
const topDoorSpawns = [
  {x: 190, y: 220},
  {x: 355, y: 220},
  {x: 520, y: 220},
  {x: 690, y: 220},
  {x: 860, y: 220},
  {x: 1030, y: 220},
  {x: 1200, y: 220}
];

const keys = {};

function makeEnemy(x, y, mode = "chase") {
  return {
    x, y,
    speed: mode === "wander" ? 0.68 : 0.86,
    dir: 0,
    frame: 1,
    tick: 0,
    kind: "enemy",
    mode,
    wanderDx: 0,
    wanderDy: 1,
    nextTurnTime: performance.now() + 700 + Math.random() * 1200
  };
}

function playAlarmBeep() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(980, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.32, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

function playPickupSound() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.12);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

function playTaskCompleteSound() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.35, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
  gain.connect(audioCtx.destination);

  const freqs = [440, 660, 880, 1320];
  freqs.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = i === 3 ? "square" : "triangle";
    osc.frequency.setValueAtTime(freq, now + i * 0.08);
    osc.connect(gain);
    osc.start(now + i * 0.08);
    osc.stop(now + i * 0.08 + 0.22);
  });
}


function spawnEnemy() {
  const spawn = topDoorSpawns[Math.floor(Math.random() * topDoorSpawns.length)];
  // Small horizontal jitter so repeated spawns from same door do not overlap perfectly.
  const jitter = Math.floor(Math.random() * 25) - 12;

  // Enemy #1 chases, #2 wanders, #3 chases, #4 wanders, etc.
  const nextEnemyNumber = enemies.length + 1;
  const mode = nextEnemyNumber % 2 === 0 ? "wander" : "chase";
  enemies.push(makeEnemy(spawn.x + jitter, spawn.y, mode));
}

function startRun() {
  player.x = playerStart.x;
  player.y = playerStart.y;
  player.dir = 0;
  player.frame = 1;
  player.tick = 0;

  enemies = [makeEnemy(1150, 300, "chase")];
  score = 0;
  survivalSeconds = 0;
  lastScoreTime = performance.now();
  lastSpawnTime = performance.now();
  screamPlayed = false;
  gameOverReason = "died";
  activeTask = null;
  nextTaskTime = performance.now() + 5000 + Math.random() * 5000;
  lastTaskBeepSecond = null;
  taskPool = ["phone","lunch","papers","q15"];
  for (let i = taskPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [taskPool[i], taskPool[j]] = [taskPool[j], taskPool[i]];
  }
  taskIndex = 0;
  gameOver = false;
}

function loadHitboxes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { hitboxes = JSON.parse(saved); } catch(e) { hitboxes = JSON.parse(JSON.stringify(DEFAULT_HITBOXES)); }
  }
}

function saveHitboxes(downloadFile = true) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(hitboxes, null, 2));
  if (downloadFile) {
    const blob = new Blob([JSON.stringify(hitboxes, null, 2)], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "hitboxes.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  }
}

function reloadIncludedHitboxes() {
  localStorage.removeItem(STORAGE_KEY);
  hitboxes = JSON.parse(JSON.stringify(DEFAULT_HITBOXES));
}

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return {x:Math.round((e.clientX-r.left)*canvas.width/r.width), y:Math.round((e.clientY-r.top)*canvas.height/r.height)};
}

function normalizeBox(a,b) {
  return {x:Math.min(a.x,b.x), y:Math.min(a.y,b.y), w:Math.abs(a.x-b.x), h:Math.abs(a.y-b.y)};
}

window.addEventListener("keydown", e => {
  ensureAudio();
  if (showingTitleScreen && e.key === "Enter") {
    showingTitleScreen = false;
    startRun();
    return;
  }
  if (e.key.startsWith("Arrow")) e.preventDefault();
  if (gameOver && (e.key === "Enter" || e.key.toLowerCase() === "r")) { startRun(); return; }
  if (e.key.toLowerCase() === "c") {
    debug = !debug; drawing = false; previewBox = null;
    if (!debug) saveHitboxes(true);
    return;
  }
  if (debug && e.key.toLowerCase() === "z") { hitboxes.pop(); saveHitboxes(false); return; }
  if (debug && e.key.toLowerCase() === "r") { hitboxes = []; saveHitboxes(false); return; }
  if (debug && e.key.toLowerCase() === "l") { reloadIncludedHitboxes(); return; }
  keys[e.key] = true;
});
window.addEventListener("keyup", e => keys[e.key] = false);

canvas.addEventListener("mousedown", e => {
  ensureAudio();
  if (gameOver) {
    const p = canvasPoint(e);
    if (p.x >= W/2-110 && p.x <= W/2+110 && p.y >= H/2+80 && p.y <= H/2+135) startRun();
    return;
  }
  if (!debug) return;
  drawing = true;
  dragStart = canvasPoint(e);
  previewBox = {x:dragStart.x,y:dragStart.y,w:0,h:0};
});
canvas.addEventListener("mousemove", e => {
  if (debug && drawing) previewBox = normalizeBox(dragStart, canvasPoint(e));
});
window.addEventListener("mouseup", e => {
  if (!debug || !drawing) return;
  drawing = false;
  const box = normalizeBox(dragStart, canvasPoint(e));
  if (box.w >= 6 && box.h >= 6) {
    hitboxes.push({name:"box_" + String(hitboxes.length+1).padStart(3,"0"), x:box.x, y:box.y, w:box.w, h:box.h});
    saveHitboxes(false);
  }
  previewBox = null;
});

function footBoxFor(ch, nx = ch.x, ny = ch.y) {
  if (ch.kind === "enemy") return {x:nx+20, y:ny+73, w:22, h:10};
  return {x:nx+19, y:ny+78, w:18, h:10};
}
function touchBoxFor(ch) {
  if (ch.kind === "enemy") return {x:ch.x+14, y:ch.y+18, w:34, h:58};
  return {x:ch.x+13, y:ch.y+18, w:32, h:58};
}
function intersects(a,b) {
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
function canMove(ch,nx,ny) {
  const f = footBoxFor(ch,nx,ny);
  return !hitboxes.some(b => intersects(f,b));
}
function moveCharacter(ch,dx,dy) {
  if (canMove(ch,ch.x+dx,ch.y)) ch.x += dx;
  if (canMove(ch,ch.x,ch.y+dy)) ch.y += dy;
}
function setDir(ch,dx,dy) {
  ch.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
}
function updatePlayer() {
  let dx=0, dy=0;
  if (keys.ArrowUp) { dy-=player.speed; player.dir=3; }
  if (keys.ArrowDown) { dy+=player.speed; player.dir=0; }
  if (keys.ArrowLeft) { dx-=player.speed; player.dir=1; }
  if (keys.ArrowRight) { dx+=player.speed; player.dir=2; }
  if (dx && dy) { dx*=0.7071; dy*=0.7071; }
  if (dx || dy) { moveCharacter(player,dx,dy); player.tick++; player.frame=Math.floor(player.tick/8)%3; }
  else player.frame = 1;
}
function chooseRandomWanderDirection(enemy, now) {
  const dirs = [
    {x: 0, y: -1},
    {x: 0, y: 1},
    {x: -1, y: 0},
    {x: 1, y: 0},
    {x: 0.7071, y: 0.7071},
    {x: -0.7071, y: 0.7071},
    {x: 0.7071, y: -0.7071},
    {x: -0.7071, y: -0.7071}
  ];
  const d = dirs[Math.floor(Math.random() * dirs.length)];
  enemy.wanderDx = d.x;
  enemy.wanderDy = d.y;
  enemy.nextTurnTime = now + 650 + Math.random() * 1600;
}

function updateEnemy(enemy) {
  let dx = 0;
  let dy = 0;

  if (enemy.mode === "wander") {
    const now = performance.now();
    if (now >= enemy.nextTurnTime || (enemy.wanderDx === 0 && enemy.wanderDy === 0)) {
      chooseRandomWanderDirection(enemy, now);
    }

    dx = enemy.wanderDx * enemy.speed;
    dy = enemy.wanderDy * enemy.speed;

    // If the random-walk enemy hits a wall/furniture, pick a new direction.
    const oldX = enemy.x;
    const oldY = enemy.y;
    moveCharacter(enemy, dx, dy);
    if (Math.abs(enemy.x - oldX) < 0.01 && Math.abs(enemy.y - oldY) < 0.01) {
      chooseRandomWanderDirection(enemy, now);
    }

    setDir(enemy, enemy.wanderDx, enemy.wanderDy);
  } else {
    const dx0 = (player.x+29) - (enemy.x+31);
    const dy0 = (player.y+62) - (enemy.y+69);
    const dist = Math.hypot(dx0,dy0) || 1;
    dx = dx0/dist*enemy.speed;
    dy = dy0/dist*enemy.speed;
    if (dx && dy) { dx*=0.7071; dy*=0.7071; }
    setDir(enemy,dx,dy);
    moveCharacter(enemy,dx,dy);
  }

  enemy.tick++;
  enemy.frame = Math.floor(enemy.tick/10)%3;
}
function updateScoreAndSpawns(now) {
  while (now - lastScoreTime >= 1000) {
    score += 10;
    survivalSeconds += 1;
    lastScoreTime += 1000;
  }

  while (now - lastSpawnTime >= 10000) {
    spawnEnemy();
    lastSpawnTime += 10000;
  }
}

function rectsTouch(a, b) {
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
function playerTaskBox() {
  return { x: player.x + 8, y: player.y + 22, w: 42, h: 56 };
}
function startPhoneTask(now) {
  activeTask = {
    type: "phone",
    title: "ANSWER THE PHONE",
    startTime: now,
    deadline: now + 10000,
    spot: phoneTaskSpot
  };
  lastTaskBeepSecond = null;
  try { playAlarmBeep(); } catch(e) {}
}

function startLunchTask(now) {
  activeTask = {
    type: "lunch",
    title: "CLEAN UP FROM LUNCH",
    startTime: now,
    deadline: now + 10000,
    spots: lunchTaskSpots,
    remaining: lunchTaskSpots.map((_, i) => i)
  };
  lastTaskBeepSecond = null;
  try { playAlarmBeep(); } catch(e) {}
}

function startCourtPapersTask(now) {
  activeTask = {
    type: "papers",
    title: "GO GET THE COURT PAPERS",
    startTime: now,
    deadline: now + 10000,
    spot: courtPapersTaskSpot
  };
  lastTaskBeepSecond = null;
  try { playAlarmBeep(); } catch(e) {}
}

function startQ15Task(now) {
  activeTask = {
    type: "q15",
    title: "DO THE Q-15's",
    startTime: now,
    deadline: now + 10000,
    spots: q15TaskSpots,
    remaining: q15TaskSpots.map((_, i) => i)
  };
  lastTaskBeepSecond = null;
  try { playAlarmBeep(); } catch(e) {}
}
function completeTask() {
  score += 50;
  try { playTaskCompleteSound(); } catch(e) {}
  activeTask = null;
  nextTaskTime = performance.now() + 5000 + Math.random() * 5000;
  lastTaskBeepSecond = null;
}
function failTask() {
  gameOverReason = "fired";
  gameOver = true;
}
function updateTask(now) {
  if (!activeTask) {
    if (now >= nextTaskTime) {
      if (taskIndex >= taskPool.length) {
        taskIndex = 0;
        for (let i = taskPool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [taskPool[i], taskPool[j]] = [taskPool[j], taskPool[i]];
        }
      }
      const nextTask = taskPool[taskIndex++];
      if (nextTask === "phone") startPhoneTask(now);
      else if (nextTask === "lunch") startLunchTask(now);
      else if (nextTask === "papers") startCourtPapersTask(now);
      else startQ15Task(now);
    }
    return;
  }

  const remainingMs = activeTask.deadline - now;
  const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));

  if (lastTaskBeepSecond !== remainingSeconds) {
    lastTaskBeepSecond = remainingSeconds;
    try { playAlarmBeep(); } catch(e) {}
  }

  if (activeTask.type === "phone" || activeTask.type === "papers") {
    if (rectsTouch(playerTaskBox(), activeTask.spot)) {
      try { playPickupSound(); } catch(e) {}
      completeTask();
      return;
    }
  } else if (activeTask.type === "lunch" || activeTask.type === "q15") {
    const beforeCount = activeTask.remaining.length;
    activeTask.remaining = activeTask.remaining.filter(i => {
      return !rectsTouch(playerTaskBox(), activeTask.spots[i]);
    });
    if (activeTask.remaining.length < beforeCount) {
      try { playPickupSound(); } catch(e) {}
    }
    if (activeTask.remaining.length === 0) {
      completeTask();
      return;
    }
  }

  if (remainingMs <= 0) failTask();
}

function update() {
  if (showingTitleScreen) return;
  if (gameOver) return;
  if (!debug) {
    const now = performance.now();
    updateScoreAndSpawns(now);
    updateTask(now);
    if (gameOver) return;
    updatePlayer();
    for (const enemy of enemies) updateEnemy(enemy);
    for (const enemy of enemies) {
      if (intersects(touchBoxFor(player), touchBoxFor(enemy))) {
        gameOverReason = "died";
        gameOver = true;
        if (!screamPlayed) {
          screamPlayed = true;
          try { playDeathScream(); } catch (e) {}
        }
        break;
      }
    }
  }
}
function drawSprite(img,ch,isEnemy=false) {
  if (isEnemy) {
    const sx = (ch.dir*3 + ch.frame) * 96;
    ctx.drawImage(img, sx, 0, 96, 128, Math.round(ch.x), Math.round(ch.y), 62, 82);
  } else {
    const sx = (ch.dir*3 + ch.frame) * 128;

    // Side-facing frames have a different internal frame anchor.
    // Draw them lower so switching between up/down and left/right does not jump upward.
    const sideFacing = ch.dir === 1 || ch.dir === 2;
    const drawX = Math.round(ch.x) - 3;
    const drawY = sideFacing ? Math.round(ch.y) + 10 : Math.round(ch.y) - 10;

    ctx.drawImage(img, sx, 0, 128, 160, drawX, drawY, 64, 88);
  }
}
function drawBox(box,stroke,fill=null) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(box.x,box.y,box.w,box.h); }
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.strokeRect(box.x,box.y,box.w,box.h);
}
function drawScore() {
  ctx.font = "bold 30px monospace";
  ctx.fillStyle = "#b00000";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 4;

  const scoreText = "SCORE: " + score;
  ctx.strokeText(scoreText, 24, H - 28);
  ctx.fillText(scoreText, 24, H - 28);

  const enemyText = "ENEMY #: " + enemies.length;
  ctx.strokeText(enemyText, 24, H - 62);
  ctx.fillText(enemyText, 24, H - 62);
}
function drawGameOver() {
  ctx.fillStyle = "rgba(0,0,0,.62)"; ctx.fillRect(0,0,W,H);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 96px Georgia, serif"; ctx.fillStyle = "#7b0000";
  ctx.shadowColor = "black"; ctx.shadowBlur = 12; ctx.fillText(gameOverReason === "fired" ? "YOU\'RE FIRED" : "YOU WENT ON FMLA", W/2, H/2-30); ctx.shadowBlur = 0;
  ctx.font = "bold 28px monospace";
  ctx.fillStyle = "#c00000";
  ctx.fillText("FINAL SCORE: " + score, W/2, H/2 + 42);
  ctx.fillStyle = "#1d1d1d"; ctx.strokeStyle = "#8a0000"; ctx.lineWidth = 3;
  ctx.fillRect(W/2-110,H/2+90,220,55); ctx.strokeRect(W/2-110,H/2+90,220,55);
  ctx.font = "bold 24px monospace"; ctx.fillStyle = "#e6e6e6"; ctx.fillText("RESTART",W/2,H/2+118);
  ctx.font = "18px monospace"; ctx.fillStyle = "#c8c8c8"; ctx.fillText("Click restart or press R / Enter",W/2,H/2+170);
  ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
}

function drawTask() {
  if (!activeTask) return;

  const now = performance.now();
  const remaining = Math.max(0, Math.ceil((activeTask.deadline - now) / 1000));
  const flashing = Math.floor(now / 250) % 2 === 0;

  function drawTaskIcon(img, spot) {
    // Draw task icons with an inset so cleaned icons and glow never clip at the rectangle edge.
    const inset = 4;
    const x = spot.x + inset;
    const y = spot.y + inset;
    const w = spot.w - inset * 2;
    const h = spot.h - inset * 2;

    if (flashing) {
      ctx.save();
      ctx.shadowColor = "#ff0000";
      ctx.shadowBlur = 16;
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
    } else {
      ctx.globalAlpha = 0.55;
      ctx.drawImage(img, x, y, w, h);
      ctx.globalAlpha = 1;
    }
  }

  if (activeTask.type === "phone") {
    drawTaskIcon(phoneIcon, activeTask.spot);
  } else if (activeTask.type === "papers") {
    drawTaskIcon(papersIcon, activeTask.spot);
  } else if (activeTask.type === "lunch") {
    for (const index of activeTask.remaining) {
      drawTaskIcon(foodIcon, activeTask.spots[index]);
    }
  } else if (activeTask.type === "q15") {
    for (const index of activeTask.remaining) {
      drawTaskIcon(q15Icon, activeTask.spots[index]);
    }
  }

  if (flashing) {
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = "bold 46px monospace";
    ctx.fillStyle = "#ff0000";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 6;
    const title = activeTask.title + "  " + remaining;
    ctx.strokeText(title, W / 2, 78);
    ctx.fillText(title, W / 2, 78);
    ctx.textAlign = "start";
  }
}


function drawTitleScreen() {
  ctx.fillStyle="black";
  ctx.fillRect(0,0,W,H);
  if (titleScreenImg.complete) {
    ctx.drawImage(titleScreenImg,0,0,W,H);
  }
  if (Math.floor(performance.now()/500)%2===0){
    ctx.textAlign="center";
    ctx.font="bold 28px monospace";
    ctx.fillStyle="#ff2020";
    ctx.strokeStyle="black";
    ctx.lineWidth=5;
    ctx.strokeText("PRESS ENTER", W/2, H-55);
    ctx.fillText("PRESS ENTER", W/2, H-55);
    ctx.textAlign="start";
  }
}

function draw() {
  if (showingTitleScreen) { drawTitleScreen(); return; }
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(bg,0,0,W,H);

  drawSprite(nurse,player,false);
  for (const enemy of enemies) drawSprite(enemyImg,enemy,true);

  drawScore();
  drawTask();

  if (debug) {
    ctx.font = "22px monospace"; ctx.fillStyle = "white";
    ctx.fillText("DEBUG HITBOX EDITOR",20,35);
    ctx.fillText("Click-drag: add | Z undo | R clear | L reload included | C save+exit",20,62);
    ctx.fillText("Boxes: " + hitboxes.length,20,89);
    for (const b of hitboxes) drawBox(b,"lime","rgba(0,255,0,.12)");
    if (previewBox) drawBox(previewBox,"yellow","rgba(255,255,0,.18)");
    drawBox(footBoxFor(player),"cyan","rgba(0,255,255,.55)");
    for (const enemy of enemies) drawBox(footBoxFor(enemy),"orange","rgba(255,140,0,.55)");
  }
  if (gameOver) drawGameOver();
}
function loop() {
  update(); draw(); requestAnimationFrame(loop);
}
loadHitboxes();
startRun();
loop();
