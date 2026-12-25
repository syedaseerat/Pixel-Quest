/*
   PIXEL QUEST   •   The Blossom Trail
   Syeda's first JavaScript game  |  p5.js  |  600 × 400

   Paste this whole file into sketch.js in a NEW p5.js project.
   All the pictures, letters and songs come from the code.

   Start small. Try changing the FIRST coin from [160, 336] to [200, 336].
   Run the game again. Did it move right or left?

   1. STAGES       Each row of numbers describes part of your world.
   2. GAME SCREENS Only the playing screen lets time pass in the world.
   3. GAMEPLAY     Move, jump, collect coins and fight.
   4. CONTROLS     Keyboard, touch, menus, saving and loading.
   5. DRAWING      The scenery, hero and enemies are painted in layers.
   6. MUSIC        Notes are generated inside your browser.
*/

// ── DAMAGE FORMULAS ────────────────────────────────────────────────
// Change a multiplier here to design your own moves. In JavaScript * means multiply.
const titanMaxHP = 100;                // A full health bar.
const swordDamage = 5;                 // Each sword hit takes exactly 5 HP.
const petalDamage = swordDamage * 3;   // Z deals 5 × 3 = 15 damage all around you.
const moonDamage = swordDamage * 5;    // X deals 5 × 5 = 25 damage straight ahead.
const petalRadius = 132;               // Range of the petals in pixels.
const beamLength = 410;                // Range of the moonbeam in pixels.

// ── 1. STAGES ──────────────────────────────────────────────────────────
const meadowName = "THE BLOSSOM TRAIL"; // The ribbon on the title screen.

// X increases to the right. Y increases as you move DOWN the screen.
// coins       [x, y]             Centre of each coin.
// platforms   [x, y, width]      Add a fourth number to make a lift.
// spikes/gaps [start X, width]   The ground is at Y = 360.
// orbs        [x, middle Y]      Floating spiked balls move up and down.
// flags       X positions of the checkpoints.
// foes        [type, left edge, right edge] of each patrol.
const stages = [
  {
    name: "BLOSSOM MEADOWS",
    width: 2100, goal: 5,
    coins: [
      [160, 336], [268, 239], [434, 336], [588, 211], [744, 336],
      [906, 242], [1030, 336], [1234, 230], [1430, 336],
      [1560, 212], [1710, 336], [1910, 336]
    ],
    platforms: [
      [208, 264, 122], [524, 236, 124], [838, 267, 136],
      [1168, 254, 126], [1310, 179, 90], [1498, 237, 118], [1780, 266, 116]
    ],
    spikes: [[492, 52], [1156, 62], [1750, 60]],
    gaps: [[820, 80], [1510, 88]],
    orbs: [],
    flags: [1000],
    foes: [
      ["knight", 330, 442], ["cap", 632, 772],
      ["knight", 1280, 1450], ["cap", 1840, 1940]
    ]
  },
  {
    name: "ENCHANTED FOREST",
    width: 2700, goal: 8,
    coins: [
      [146, 336], [253, 237], [421, 336], [544, 201], [665, 336],
      [856, 231], [1008, 336], [1160, 213], [1340, 336], [1450, 336],
      [1614, 240], [1756, 336], [1900, 196], [2090, 336], [2270, 225],
      [2412, 336], [2534, 336]
    ],
    platforms: [
      [200, 262, 110], [480, 226, 126], [790, 256, 132, 34],
      [1095, 238, 128], [1244, 168, 102], [1542, 265, 144, 40],
      [1834, 221, 140], [2026, 269, 124], [2202, 250, 134, 28], [2388, 193, 110]
    ],
    spikes: [[266, 50], [1028, 70], [1832, 74], [2324, 52]],
    gaps: [[500, 98], [830, 92], [1566, 104], [2182, 102]],
    orbs: [[1190, 241], [1988, 251]],
    flags: [736, 1380, 2060],
    foes: [
      ["cap", 340, 453], ["bat", 560, 762], ["knight", 926, 1016],
      ["bat", 1195, 1370], ["cap", 1436, 1536], ["knight", 1692, 1806],
      ["bat", 2094, 2264], ["knight", 2398, 2540]
    ]
  },
  {
    name: "MOONLIGHT CASTLE",
    width: 3300, goal: 10,
    coins: [
      [136, 336], [248, 229], [381, 336], [520, 221], [660, 336],
      [834, 241], [944, 336], [1104, 197], [1270, 336], [1420, 336],
      [1550, 238], [1688, 336], [1835, 204], [1990, 336], [2100, 336],
      [2266, 231], [2410, 336], [2570, 216], [2744, 336], [2898, 336]
    ],
    platforms: [
      [185, 254, 126], [450, 246, 140, 36], [780, 266, 110],
      [1035, 222, 142], [1210, 166, 110], [1490, 263, 120, 36],
      [1764, 229, 142], [1914, 168, 90], [2202, 256, 128, 48],
      [2506, 241, 132], [2692, 185, 114]
    ],
    spikes: [[234, 62], [754, 76], [1328, 66], [1776, 86], [2530, 82]],
    gaps: [[470, 110], [1060, 104], [1516, 112], [2212, 120]],
    orbs: [[682, 231], [1168, 244], [1930, 234], [2394, 254], [2680, 212]],
    flags: [882, 1700, 2130, 2830],
    foes: [
      ["knight", 322, 440], ["bat", 500, 710], ["cap", 912, 1038],
      ["knight", 1194, 1310], ["bat", 1345, 1504], ["bat", 1636, 1800],
      ["knight", 1920, 2060], ["cap", 2346, 2484], ["bat", 2540, 2740],
      ["warden", 2940, 3184]
    ]
  }
];

// ── 2. GAME SCREENS ───────────────────────────────────────────────────
let gameState = "menu";
let canContinue = false;
let pendingStage = -1; // A cleared gate can save the entrance to the next stage.
let gameFrame = 0;        // Time in our world, frozen on pause.
let menuFrame = 0;        // Time on the animated menu.
let cursorRow = 0;        // Which menu item is highlighted?
let returnTo = "menu";
let hintUntil = 0;
let gameCanvas;
let smallDevice = false;

let stageIndex = 0;       // Counting starts at zero, just like enemyPositions[0].
let stage = stages[0];
let cleared = [false, false, false];
let cameraX = 0;          // Left edge of the visible part of the world.
let playerX = 68;
let playerY = 320;
const heroWidth = 24;     // We ignore the ribbon and hair for collisions.
const heroHeight = 40;
const gravity = 0.5;
let velocityY = 0;
let lives = 3;
let score = 0;
let facingRight = true;
let running = false;
let grounded = true;
let doubleJump = true;    // One more leap while in the air.
let grace = 6;            // A little time to jump just after leaving an edge.
let standingOn = -1;      // A platform's index, or -1 if none.
let attackFrames = 0;
let swordCooldown = 0;
let shieldFrames = 0;     // A few safe seconds after getting hurt.
let checkpoint = 80;      // Where the next life begins.
let collected = [];       // One true/false value per coin.
let banked = [];          // Coins we had at the last checkpoint.
let enemies = [];
let sparks = [];
let notice = "";
let noticeTime = 0;

function setup() {
  pixelDensity(1); // One drawing pixel per canvas pixel for sharp edges.
  const game = createCanvas(600, 400);
  gameCanvas = game.elt;
  brush = gameCanvas.getContext("2d");
  brush.imageSmoothingEnabled = false;
  prepareArt();   // Paint the title background once.
  readProgress();
  if (canContinue) cursorRow = 1;
  connectControls();
}

function draw() {
  hitAreas = []; // Collect the clickable buttons on this frame.
  if (gameState === "menu") {
    menuFrame = menuFrame + 1;
    paintTitle(menuFrame);
    return; // Skip the gameplay code while we are on the title.
  }
  if (gameState === "playing") {
    updateGame();
    if (gameState === "playing") {
      paintPlayfield();
      paintHUD();
      return;
    }
  }
  // All the other screens leave the positions of our characters alone.
  menuFrame = menuFrame + 1;
  drawDialog(menuFrame);
}

function changeScreen(nextScreen, row = 0) {
  gameState = nextScreen;
  cursorRow = row;
  hitAreas = [];
  hintUntil = 0;
  clearInputs();
  syncMusic();
  refreshControls();
}

function startStage(index) {
  pendingStage = -1;
  stageIndex = index;
  stage = stages[index]; // Pick one object from our array of three stages.
  lives = 3;
  checkpoint = 80;
  gameFrame = 0;
  // Every coin starts off uncollected. Every enemy gets its own position.
  banked = new Array(stage.coins.length).fill(false);
  enemies = stage.foes.map(makeEnemy);
  cooldown = {petal:0, moon:0}; // Both specials are ready at the start.
  prepareStage();
  returnToFlag();
  shieldFrames = 0;
  tell("COLLECT " + stage.goal + " COINS AND REACH THE GATE →", 170);
  canContinue = true;
  changeScreen("playing");
  saveProgress();
}

function returnToFlag() {
  playerX = checkpoint - heroWidth / 2;
  playerY = 320;
  velocityY = 0;
  facingRight = true;
  grounded = true;
  doubleJump = true;
  standingOn = -1;
  running = false;
  grace = 6;
  attackFrames = 0;
  swordCooldown = 0;
  shieldFrames = 120;
  sparks = [];
  spell = null;
  damageLabels = [];
  wave = null;
  const boss = enemies.find(enemy => enemy.type === "warden");
  if (boss && boss.hp > 0) resetTitan(boss); // His remaining HP stays the same.
  // slice() copies the array. Picking up another coin won't change our bank.
  collected = banked.slice();
  score = collected.filter(Boolean).length;
  cameraX = titanNearby() ? stage.width - width : limitTo(playerX - 200, 0, stage.width - width);
}

function pauseGame() {
  if (gameState === "playing") {
    changeScreen("paused");
    saveProgress();
  }
}

function resumeGame() {
  if (pendingStage >= 0) startStage(pendingStage);
  else if (canContinue) changeScreen("playing");
}

function tell(message, frames) {
  notice = message;
  noticeTime = frames;
}

function finishStage(result) {
  if (duelMode) {
    changeScreen(result);
    soundCue(result === "lost" ? "lost" : "won");
    return; // Practice never changes our campaign stars.
  }
  // Clearing a stage adds a permanent star in the Stages menu.
  if (result !== "lost") cleared[stageIndex] = true;
  canContinue = result === "cleared";
  pendingStage = canContinue ? stageIndex + 1 : -1;
  changeScreen(result);
  saveProgress();
  soundCue(result === "lost" ? "lost" : "won");
}

// ── 3A. THE HERO'S SPECIAL ATTACKS ──────────────────────────────────
// Z casts a ring of petals. X sends a beam in the direction we face.
// The numbers at the top of the file are the formula for each spell.
const spells = {
  petal: {key:"Z", name:"PETAL BURST", damage:petalDamage, wait:5 * 60, colour:"#ff81ac"},
  moon:  {key:"X", name:"MOONBEAM",    damage:moonDamage,  wait:10 * 60, colour:"#7bf6ff"}
};
let cooldown = {petal:0, moon:0}; // Number of playing frames until each is ready.
let spell = null;      // No spell is being cast yet.
let damageLabels = []; // Little numbers that float up from the knight.
let wave = null;       // After a heavy strike, a shockwave travels along the floor.

function castSpell(name) {
  if (gameState !== "playing" || spell || cooldown[name] > 0) return;
  const move = spells[name];
  // Record the starting point. The beam won't change direction in mid-flight.
  spell = {name, x:playerX + 12, y:playerY + 19, dir:facingRight ? 1 : -1, age:0};
  cooldown[name] = move.wait;
  attackFrames = 0; // A special takes the place of our normal swing.
  soundCue(name);
}

function advanceMagic() {
  // This only runs during play. Pause freezes BOTH timers.
  for (const name of ["petal", "moon"]) {
    if (cooldown[name] > 0) cooldown[name]--;
  }
  if (spell) {
    spell.age++;
    if (spell.age > 26) spell = null;
  }
  for (const label of damageLabels) label.age++;
  damageLabels = damageLabels.filter(label => label.age < 42);
}

function magicTouches(enemy, halfWidth, height) {
  // Apply damage on ONE frame. The remaining frames only animate the spell.
  if (!spell || spell.age !== 1) return false;
  const dx = enemy.x - spell.x;
  const top = enemy.feet - height;
  const nearestY = limitTo(spell.y, top, enemy.feet);
  const dy = Math.abs(nearestY - spell.y);
  if (spell.name === "petal") {
    // Measure the distance to the nearest point of the enemy's body.
    const side = Math.max(0, Math.abs(dx) - halfWidth);
    return Math.hypot(side, dy) <= petalRadius;
  }
  // A beam reaches forward only. Multiply by -1 when we face left.
  const ahead = dx * spell.dir;
  return ahead >= -halfWidth && ahead <= beamLength + halfWidth && dy <= 14;
}

function hitEnemy(enemy, damage, colour) {
  const titan = enemy.type === "warden";
  const before = enemy.hp;
  // If the Titan has 5 HP left and gets hit for 25, stop at zero.
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.flash = 9;
  if (titan) {
    // Show exactly how much health was lost, even on the last blow.
    damageLabels.push({x:enemy.x + enemy.dir * 50, y:enemy.feet - 127,
                       loss:before - enemy.hp, colour, age:0});
    if (before > 50 && enemy.hp <= 50 && enemy.hp > 0) {
      tell("PHASE 2   /   JUMP THE SHOCKWAVE!", 110);
      soundCue("rage");
    }
  }
  burst(enemy.x + (titan ? enemy.dir * 38 : 0), enemy.feet - (titan ? 62 : 16),
        colour, titan ? 21 : 13);
  if (enemy.hp > 0) {
    soundCue("strike");
    return;
  }
  soundCue("defeat");
  if (titan) {
    wave = null;
    enemy.fallen = gameFrame;
    for (let j=0;j<5;j++) burst(enemy.x + (j%2 ? 23 : -23), 225 + j*26, j%2 ? gold : "#87faff", 23);
    tell("THE KNIGHT TITAN HAS FALLEN!", 126);
  }
}

// ── 3B. KNIGHT TITAN ─────────────────────────────────────────────────
// Older saves use the name "warden" for the castle knight, so we keep
// that internal name. On the screen he is the Knight Titan.
function titanNearby() {
  return duelMode || (stageIndex === 2 && playerX + 12 >= 2750);
}

function resetTitan(boss) {
  boss.x = 3120;
  boss.dir = -1;
  boss.timer = 0;
  boss.warning = false;
  boss.lunging = false;
  boss.flash = 0;
  boss.cut = false;
}

function moveTitan(boss) {
  if (boss.flash > 0) boss.flash--;
  if (!titanNearby()) return;
  const dx = playerX + 12 - boss.x;
  // Walk, raise the sword, strike and rest. Lock in the direction before
  // the strike, so a player who jumps behind him is safe.
  boss.timer = (boss.timer + 1) % 202;
  boss.warning = boss.timer >= 94 && boss.timer < 140;
  boss.lunging = boss.timer >= 140 && boss.timer < 155;
  if (boss.timer < 94) {
    boss.dir = dx < 0 ? -1 : 1;
    if (Math.abs(dx) > 83) boss.x += boss.dir * 1.38;
  }
  if (boss.timer === 94) soundCue("warn");
  if (boss.timer === 120) soundCue("move");
  if (boss.lunging) boss.x += boss.dir * 2.7;
  if (boss.timer === 144) {
    soundCue("slam");
    burst(boss.x + boss.dir * 111, 353, "#ff9852", 15);
    if (boss.hp <= 50) wave = {x:boss.x + boss.dir * 110, dir:boss.dir, life:52};
  }
  if (boss.timer >= 163 && boss.timer <= 191) boss.x -= boss.dir * 1.3;
  boss.x = limitTo(boss.x, boss.left, boss.right);

  // His armoured body is solid. Only his sword and shockwave cause damage.
  if (playerY + heroHeight > boss.feet - 137 && Math.abs(playerX + 12 - boss.x) < 52) {
    const side = playerX + 12 < boss.x ? -1 : 1;
    playerX = boss.x + side * 52 - 12;
  }
}

function titanStrike(boss) {
  if (!boss.lunging || boss.timer < 144) return false;
  const left = boss.dir > 0 ? boss.x + 26 : boss.x - 151;
  return overlaps(left, 309, 125, 51);
}

function checkWave() {
  if (!wave) return false;
  wave.x += wave.dir * 5;
  wave.life--;
  if (wave.life <= 0) {
    wave = null;
    return false;
  }
  return shieldFrames === 0 && overlaps(wave.x - 12, 327, 24, 33);
}

// ── 3C. PRACTICE ─────────────────────────────────────────────────────
// The shortcut in the Stages menu leaves our campaign save untouched.
let duelMode = false;
let storedAdventure = null;

function practiseTitan() {
  if (!duelMode) {
    storedAdventure = {stageIndex, canContinue, pendingStage, run:currentRun()};
  }
  duelMode = true;
  startStage(2);
  checkpoint = 2830;
  // Start on the final stretch without extra opponents or collectibles.
  enemies = enemies.filter(enemy => enemy.type === "warden");
  returnToFlag();
  shieldFrames = 0;
  tell("PRACTICE   /   DODGE WHEN HE SWINGS", 92);
}

function leaveDuel() {
  if (!duelMode) return;
  duelMode = false;
  const saved = storedAdventure;
  canContinue = saved.canContinue;
  pendingStage = saved.pendingStage;
  stageIndex = saved.stageIndex;
  stage = stages[stageIndex];
  if (canContinue && pendingStage < 0) restoreRun(saved.run);
  storedAdventure = null;
}

// ── 3. GAMEPLAY ───────────────────────────────────────────────────────
// Helpers keep our tests short enough to read.
function limitTo(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function overlaps(x, y, w, h) {
  // Check BOTH horizontal edges and BOTH vertical edges of the rectangle.
  return playerX + heroWidth > x && playerX < x + w &&
         playerY + heroHeight > y && playerY < y + h;
}

function platformY(platform, time) {
  const lift = platform[3] || 0; // Platforms with only three numbers stay still.
  return platform[1] + Math.round(lift * Math.sin(time * 0.037));
}

function coinHeight(coin) {
  // A coin above a moving lift follows the lift.
  for (const platform of stage.platforms) {
    const [x, y, w, lift] = platform;
    if (lift && coin[0] >= x && coin[0] <= x + w && coin[1] === y - 25) {
      return platformY(platform, gameFrame) - 25;
    }
  }
  return coin[1];
}

function orbY(orb) {
  // Drawing and collision detection use this exact same height.
  return orb[1] + Math.round(74 * Math.sin(gameFrame * 0.048 + orb[0]));
}

function movePlayer() {
  // Move left or right and face the direction we are walking.
  const direction = Number(holding("right")) - Number(holding("left"));
  running = direction !== 0;
  if (running) facingRight = direction > 0;
  playerX = playerX + direction * 3.5;
  playerX = limitTo(playerX, duelMode ? 2710 : 0, stage.width - heroWidth);

  // Take off from a lift at its current height.
  if (standingOn >= 0) {
    playerY = platformY(stage.platforms[standingOn], gameFrame) - heroHeight;
  }
  if (jumpQueued && (grace > 0 || doubleJump)) {
    if (grace === 0) {
      doubleJump = false;
      burst(playerX + 12, playerY + 38, "#94fff2", 9);
    }
    velocityY = -11;
    grace = 0;
    standingOn = -1;
    soundCue("jump");
  }
  jumpQueued = false; // Holding the key won't use both jumps.

  const previousFeet = playerY + heroHeight;
  playerY = Math.max(48, playerY + velocityY);
  if (playerY === 48 && velocityY < 0) velocityY = 0;
  velocityY = velocityY + gravity;
  grounded = false;
  standingOn = -1;

  // Land only when falling. We can jump up through a platform from below.
  if (velocityY >= 0) {
    for (let i = 0; i < stage.platforms.length; i++) {
      const p = stage.platforms[i];
      const top = platformY(p, gameFrame);
      const overIt = playerX + heroWidth > p[0] && playerX < p[0] + p[2];
      const wasAbove = previousFeet <= Math.max(top, platformY(p, gameFrame - 1));
      if (overIt && wasAbove && playerY + heroHeight >= top) {
        landOn(top);
        standingOn = i;
        break;
      }
    }
    // A pit has no floor. Give the boots a little room at each edge.
    const overGap = stage.gaps.some(([x,w]) => playerX + 6 > x && playerX + 18 < x + w);
    if (!overGap && playerY + heroHeight >= 360 && previousFeet <= 360) landOn(360);
  }
  if (grounded) {
    grace = 6;
    doubleJump = true;
  } else {
    grace = Math.max(0, grace - 1);
  }

  // Instead of stopping at the canvas edge, scroll the view with the player.
  const approach = stageIndex === 2 ? limitTo((playerX - 2610) * 0.60, 0, 120) : 0;
  const target = duelMode ? stage.width - width : limitTo(playerX - 219 + approach, 0, stage.width - width);
  cameraX += (target - cameraX) * 0.14;
}

function landOn(top) {
  if (velocityY > 5) burst(playerX + 12, top - 3, "#fff2c6", 5);
  playerY = top - heroHeight;
  velocityY = 0;
  grounded = true;
}

function loseHeart() {
  lives = lives - 1;
  if (lives <= 0) {
    finishStage("lost");
    return;
  }
  soundCue("hurt");
  // The flag keeps earlier coins safe. Defeated enemies stay defeated.
  returnToFlag();
  tell(checkpoint === 80 ? "TRY AGAIN!" : "BACK AT THE FLAG", 78);
  saveProgress();
}

function checkTreasure() {
  for (let i = 0; i < stage.coins.length; i++) {
    if (collected[i]) continue; // Skip the coins we already picked up.
    const coin = stage.coins[i];
    const y = coinHeight(coin);
    if (overlaps(coin[0] - 9, y - 9, 18, 18)) {
      collected[i] = true;
      score = score + 1;
      burst(coin[0], y, gold, 12);
      soundCue("coin");
      if (score === stage.goal) tell(stageIndex === 2 ? "FIND THE KNIGHT TITAN →" : "GATE OPEN →", 94);
    }
  }

  // Walk past a flag to keep all the coins gathered so far.
  for (const flag of stage.flags) {
    if (flag > checkpoint && playerX + 12 >= flag) {
      checkpoint = flag;
      banked = collected.slice();
      burst(flag, 290, "#8affdf", 15);
      tell("CHECKPOINT   /   " + score + " COINS SAVED", 96);
      soundCue("flag");
      saveProgress();
    }
  }

  // The last gate also needs the Knight Titan's key.
  if (overlaps(stage.width - 94, 268, 66, 92)) {
    if (score < stage.goal) {
      const missing = stage.goal - score;
      tell("← FIND " + missing + (missing === 1 ? " MORE COIN" : " MORE COINS"), 45);
    } else if (wardenAlive()) {
      tell("DEFEAT THE KNIGHT TITAN", 45);
    } else {
      finishStage(stageIndex === stages.length - 1 ? "won" : "cleared");
    }
  }
}

function wardenAlive() {
  return enemies.some(enemy => enemy.type === "warden" && enemy.hp > 0);
}

// An object holds everything we need to know about ONE enemy.
function makeEnemy([type, left, right], index) {
  return {
    type, left, right,
    x: (left + right) / 2,
    feet: type === "bat" ? 239 : 360,
    dir: index % 2 === 0 ? -1 : 1,
    hp: type === "warden" ? titanMaxHP : 1, cut:false,
    flash: 0, timer: 0, lunging: false, warning: false
  };
}

function startAttack() {
  if (gameState !== "playing" || swordCooldown > 0 || spell) return;
  // Each sword swing can hit several targets, but only once per target.
  for (const enemy of enemies) enemy.cut = false;
  attackFrames = 14;   // Duration of one swing.
  swordCooldown = 19; // Time before the next swing.
  soundCue("sword");
}

function moveEnemy(enemy, index) {
  if (enemy.type === "warden") return moveTitan(enemy);
  const dx = playerX + 12 - enemy.x;
  const near = Math.abs(dx) < 158;
  const toward = dx < 0 ? -1 : 1;
  let speed = 1;

  if (enemy.flash > 0) enemy.flash--;
  enemy.warning = false;
  enemy.lunging = false;
  if (enemy.type === "bat") {
    // Swoop down from the canopy, then climb back up.
    const phase = gameFrame * 0.045 + index;
    enemy.feet = 267 + Math.round(73 * Math.sin(phase));
    speed = 1.7;
  } else if (enemy.type === "cap") {
    // Mushroom caps spend a moment resting between hops.
    const hop = (gameFrame + index * 35) % 90;
    const height = Math.max(0, Math.sin(hop * Math.PI / 49)) * 54;
    enemy.feet = 360 - Math.round(height);
    if (hop === 0 && near) enemy.dir = toward;
    speed = hop < 49 ? 1.55 : 0;
  } else if (enemy.type === "knight") {
    // Stay in the patrol area so knights can't follow us into a pit.
    if (near) enemy.dir = toward;
    speed = near ? 1.35 : 0.72;
  }
  if (enemy.flash === 0) enemy.x += speed * enemy.dir;
  if (enemy.x <= enemy.left || enemy.x >= enemy.right) {
    enemy.x = limitTo(enemy.x, enemy.left, enemy.right);
    if (!near || enemy.type === "bat" || enemy.type === "cap") enemy.dir *= -1;
  }
}

function fight(enemy) {
  const boss = enemy.type === "warden";
  const reach = boss ? 40 : 13;
  const tall = boss ? 146 : enemy.type === "knight" ? 34 : 26;
  const dx = enemy.x - (playerX + 12);
  const inFront = facingRight ? dx : -dx;
  const inRange = inFront >= -reach && inFront <= 56 + reach;
  const level = playerY + 44 >= enemy.feet - tall && playerY - 4 <= enemy.feet;

  if (magicTouches(enemy, reach, tall)) {
    const power = spells[spell.name];
    hitEnemy(enemy, power.damage, power.colour);
  } else if (attackFrames > 0 && !enemy.cut && inRange && level) {
    enemy.cut = true; // The next frame of this same swing cannot deal damage again.
    hitEnemy(enemy, swordDamage, gold);
  }
  if (enemy.hp <= 0 || shieldFrames > 0) return false;
  if (boss) return titanStrike(enemy);
  const blade = enemy.type === "knight" ? 10 : 0;
  const left = enemy.x - reach - (enemy.dir < 0 ? blade : 0);
  return overlaps(left, enemy.feet - tall, reach * 2 + blade, tall);
}

function burst(x, y, colour, count) {
  for (let i = 0; i < count; i++) {
    // Give each spark a slightly different speed and lifetime.
    const angle = i * 2.4;
    const speed = 1 + (i % 4) * 0.6;
    sparks.push({x, y, colour, vx: Math.cos(angle) * speed,
                 vy: Math.sin(angle) * speed - 1, life: 12 + i % 14});
  }
}

function ageSparks() {
  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.14;
    s.life--;
  }
  sparks = sparks.filter(s => s.life > 0);
}

function updateGame() {
  gameFrame++;
  advanceMagic();
  const boss = enemies.find(enemy => enemy.type === "warden");
  if (boss && boss.hp === 0 && duelMode) {
    // Give the last hit time to sparkle before the win screen.
    if (gameFrame - boss.fallen >= 58) finishStage("won");
    else ageSparks();
    return;
  }
  if (noticeTime > 0) noticeTime--;
  if (shieldFrames > 0) shieldFrames--;
  if (swordCooldown > 0) swordCooldown--;
  // Hold Space or the Sword button for repeated swings.
  if (holding("attack") && swordCooldown === 0) startAttack();
  ageSparks();
  movePlayer();

  // A life only gets subtracted once. Each hit immediately ends this frame.
  if (playerY > 406) return loseHeart();
  if (shieldFrames === 0) {
    for (const [x,w] of stage.spikes) {
      if (overlaps(x + 3, 342, w - 6, 18)) return loseHeart();
    }
    for (const orb of stage.orbs) {
      if (overlaps(orb[0] - 12, orbY(orb) - 12, 24, 24)) return loseHeart();
    }
  }

  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    if (enemy.hp === 0) continue;
    moveEnemy(enemy, i);
    if (fight(enemy)) return loseHeart();
  }
  if (attackFrames > 0) attackFrames--;
  if (checkWave()) return loseHeart();
  if (!duelMode) checkTreasure();
}

// ── 4. CONTROLS ──────────────────────────────────────────────────────────
// Keys, mouse clicks and touch all use the same commands.
const heldArrows = new Set();
const heldFingers = new Map();
let touchStrip, statusLine;
let jumpQueued = false;   // Remember a quick tap between two frames.

function holding(direction) {
  // A direction can be held by either an arrow key or a finger.
  return heldArrows.has(direction) || Array.from(heldFingers.values()).includes(direction);
}

function clearInputs() {
  jumpQueued = false;
  heldArrows.clear();
  heldFingers.clear();
  if (touchStrip) {
    for (let button of touchStrip.children) button.classList.remove("held");
  }
}

function choose(command) {
  // First click on Play Music starts the title tune.
  if (command === "musicButton") {
    if (audioReady() || !musicOn) musicOn = !musicOn;
    unlockSound();
    syncMusic();
    saveSettings();
    return;
  }

  unlockSound();
  if (command === "petal" || command === "moon") {
    castSpell(command);
    return;
  }
  if (command === "continue" && !canContinue) {
    hintUntil = menuFrame + 115;
    soundCue("locked");
    return;
  }
  if (command !== "quit" && command !== "sounds") soundCue("select");

  // Each command has just one job. No menu item changes the rules of combat.
  if (command === "new") {
    startStage(0);
  } else if (command === "duel" || (command === "restart" && duelMode)) {
    practiseTitan();
  } else if (command === "restart") {
    startStage(stageIndex);
  } else if (command === "stages") {
    changeScreen("stages", pendingStage >= 0 ? pendingStage : stageIndex);
  } else if (command.startsWith("stage-")) {
    startStage(Number(command.slice(6)));
  } else if (command === "next") {
    startStage(stageIndex + 1);
  } else if (command === "pause") {
    pauseGame();
  } else if (command === "resume" || command === "continue") {
    resumeGame();
  } else if (command === "title") {
    leaveDuel();
    changeScreen("menu", gameState === "stages" ? 2 : canContinue ? 1 : 0);
  } else if (command === "options") {
    returnTo = gameState; // Either "menu" or "paused".
    changeScreen("options");
  } else if (command === "help") {
    changeScreen("help");
  } else if (command === "back") {
    if (gameState === "help") changeScreen("options", 2);
    else changeScreen(returnTo, returnTo === "menu" ? 3 : 2);
  } else if (command === "music") {
    musicOn = !musicOn;
    syncMusic();
    saveSettings();
  } else if (command === "sounds") {
    effectsOn = !effectsOn;
    soundCue("select");
    saveSettings();
  } else if (command === "quit") {
    // End the game session quietly. The player's browser stays open.
    saveProgress();
    changeScreen("quit");
  }
}

function moveCursor(direction) {
  // Wrap from last to first (and first to last), skipping a locked Continue.
  const rows = rowsForMenu();
  if (!rows.length) return;
  do {
    cursorRow = (cursorRow + direction + rows.length) % rows.length;
  } while (rows[cursorRow][0] === "continue" && !canContinue);
  soundCue("move");
  refreshControls();
}

const arrowNames = {
  ArrowLeft:"left", KeyA:"left", ArrowRight:"right", KeyD:"right",
  ArrowUp:"up", KeyW:"up", Space:"attack"
};

function gameKeyDown(event) {
  // Leave browser shortcuts such as Ctrl+S alone.
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const k = event.code;
  if (!["Escape","KeyP","KeyM","Enter","NumpadEnter","Space","ArrowUp","ArrowDown",
        "ArrowLeft","ArrowRight","KeyA","KeyD","KeyS","KeyW","KeyZ","KeyX"].includes(k)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (k === "KeyM") {
    if (gameState !== "quit") choose("musicButton");
    return;
  }
  unlockSound();

  if (gameState === "playing") {
    if (k === "Escape" || k === "KeyP") choose("pause");
    // Face the new direction immediately, even on a very quick tap.
    if (arrowNames[k] === "left") facingRight = false;
    if (arrowNames[k] === "right") facingRight = true;
    if (k === "Space") startAttack();
    if (k === "KeyZ") castSpell("petal");
    if (k === "KeyX") castSpell("moon");
    if (arrowNames[k] === "up") jumpQueued = true;
    if (arrowNames[k]) heldArrows.add(arrowNames[k]);
    return;
  }

  // Escape goes back one screen. P also resumes a paused game.
  if (k === "Escape" || (k === "KeyP" && gameState === "paused")) {
    if (gameState === "paused") choose("resume");
    else if (gameState === "options" || gameState === "help") choose("back");
    else if (gameState !== "menu") choose("title");
    return;
  }

  // Move the small golden sword in any menu, then activate its row.
  if (gameState === "stages" && k === "ArrowLeft") moveCursor(-1);
  if (gameState === "stages" && k === "ArrowRight") moveCursor(1);
  if (k === "ArrowUp" || k === "KeyW") moveCursor(-1);
  if (k === "ArrowDown" || k === "KeyS") moveCursor(1);
  if (k === "Enter" || k === "NumpadEnter" || k === "Space") {
    choose(rowsForMenu()[cursorRow][0]);
  }
}

function buttonAt(event) {
  // Convert the displayed window size back to the 600 × 400 canvas.
  const bounds = gameCanvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * width / bounds.width;
  const y = (event.clientY - bounds.top) * height / bounds.height;
  return hitAreas.find(b => x >= b.x && x < b.x+b.w && y >= b.y && y < b.y+b.h);
}

function refreshControls() {
  const running = gameState === "playing";
  if (touchStrip) {
    touchStrip.style.display = running ? "flex" : "none";
    gameCanvas.style.width = running ? "min(100vw, calc(150dvh - 96px))" : "min(100vw,150dvh)";
    gameCanvas.style.height = "auto";
  }
  gameCanvas.style.cursor = "default";
  const item = rowsForMenu()[cursorRow];
  statusLine.textContent = running ? "Playing. Use arrows to move and jump, Space for sword, Z for Petal Burst, X for Moonbeam, P to pause." :
    gameState + ". " + (item ? item[1] : "");
}

function connectControls() {
  gameCanvas.tabIndex = 0;
  gameCanvas.setAttribute("aria-label", "Pixel Quest. Use arrow keys and Enter to choose, M for music.");
  gameCanvas.style.touchAction = "none";
  gameCanvas.style.imageRendering = "pixelated";
  // Let the regular editor scale down the game on a narrow preview pane.
  if (typeof window.p5 !== "undefined") {
    gameCanvas.style.width = "min(600px, 100vw, 150vh)";
    gameCanvas.style.height = "auto";
    gameCanvas.style.display = "block";
  }

  // A screen reader can announce keyboard selections without cluttering the art.
  statusLine = document.createElement("span");
  statusLine.setAttribute("aria-live", "polite");
  statusLine.style.cssText = "position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden";
  gameCanvas.after(statusLine);
  window.addEventListener("keydown",gameKeyDown);
  window.addEventListener("keyup",event => heldArrows.delete(arrowNames[event.code]));
  gameCanvas.addEventListener("pointerdown",event => {
    if (event.button !== 0) return;
    event.preventDefault();
    gameCanvas.focus({preventScroll:true});
    const button = buttonAt(event);
    if(button) choose(button.action);
    else if(gameState!=="quit") unlockSound();
  });
  gameCanvas.addEventListener("pointermove",event => {
    if (event.pointerType==="touch") return;
    const b=buttonAt(event);
    gameCanvas.style.cursor = b ? "pointer" : "default";
    if (!b || b.index<0 || b.index===cursorRow) return;
    if (b.action==="continue" && !canContinue) return;
    cursorRow=b.index;
    soundCue("move");
    refreshControls();
    gameCanvas.style.cursor="pointer";
  });

  // If the window loses focus, nothing keeps attacking in the background.
  window.addEventListener("blur", pauseGame);
  window.addEventListener("pagehide", () => { pauseGame(); saveProgress(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseGame();
    syncMusic();
  });
  smallDevice = window.matchMedia("(pointer: coarse)").matches;
  if (smallDevice) createTouchStrip();
  refreshControls();
}

function createTouchStrip() {
  // These optional mobile buttons sit below the canvas and leave the game visible.
  touchStrip = document.createElement("div");
  touchStrip.style.cssText = "gap:4px;padding:6px 0;height:58px;box-sizing:border-box;width:min(100%,600px);touch-action:none";
  gameCanvas.after(touchStrip);
  const controls = [["left","←"],["right","→"],["up","JUMP"],["attack","SWORD"],["petal","Z"],["moon","X"]];
  for (let [name,label] of controls) {
    const button = document.createElement("button");
    button.textContent = label;
    button.style.cssText = "flex:1;min-width:0;padding:0;background:#3c264e;color:#ffe6a1;border:2px solid #b76c90;border-radius:6px;font:bold clamp(11px,3.6vw,16px) monospace;touch-action:none;user-select:none";
    if (spells[name]) {
      button.style.color = spells[name].colour;
      button.setAttribute("aria-label",spells[name].name);
    }
    touchStrip.appendChild(button);
    button.onpointerdown = e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      heldFingers.set(e.pointerId,name);
      if (name === "left" || name === "right") facingRight = name === "right";
      button.classList.add("held");
      if(name==="up") jumpQueued = true;
      if (name === "attack") startAttack();
      if (spells[name]) castSpell(name);
    };
    button.onlostpointercapture = e => {
      heldFingers.delete(e.pointerId);
      button.classList.remove("held");
    };
    button.oncontextmenu = e => e.preventDefault();
  }
}

// ── LOCAL PROGRESS ─────────────────────────────────────────────────────────
// Continue always works for a paused run in this tab. With storage available,
// the last paused run survives a reload in the same browser too.
const oldSaveKey = "pixelquest.realms.run.v1";
const saveKey = "pixelquest.realms.run.v2";
const starKey = "pixelquest.realms.stars.v1";
const audioKey = "pixelquest.blossom.sound.v1";

function saveSettings() {
  try {
    localStorage.setItem(audioKey, JSON.stringify([musicOn, effectsOn]));
  } catch { /* Sound choices still work in memory. */ }
}

function currentRun() {
  // Save a stable picture of the action. The practice mode gets its own objects.
  return {stageIndex,playerX,playerY,velocityY,cameraX,lives,collected,banked,
    checkpoint,facingRight,attackFrames,swordCooldown,shieldFrames,gameFrame,
    grounded,doubleJump,grace,standingOn,enemies,spell,cooldown,wave,combatVersion:2};
}

function restoreRun(run) {
  ({stageIndex,playerX,playerY,velocityY,cameraX,lives,collected,banked,checkpoint,
    facingRight,attackFrames,swordCooldown,shieldFrames,gameFrame,grounded,
    doubleJump,grace,standingOn,enemies} = run);
  stage = stages[stageIndex];
  score = collected.filter(Boolean).length;
  cooldown = run.cooldown || {petal:0,moon:0};
  spell = run.spell || null;
  wave = run.wave || null;
  sparks = [];
  damageLabels = [];
  noticeTime = 0;
  prepareStage();
}

function saveProgress() {
  if (duelMode) return; // Practising can't overwrite your game.
  try {
    localStorage.setItem(starKey, JSON.stringify(cleared));
    const data = pendingStage >= 0 ? {pendingStage} : currentRun();
    // A completed game stores null, so we don't revive an older run.
    localStorage.setItem(saveKey, JSON.stringify(canContinue ? data : null));
  } catch { /* Continue still works in the current tab. */ }
}

function readProgress() {
  try {
    const prefs = JSON.parse(localStorage.getItem(audioKey));
    if (Array.isArray(prefs) && prefs.length === 2 && prefs.every(v => typeof v === "boolean")) {
      [musicOn,effectsOn] = prefs;
    }
    const stars = JSON.parse(localStorage.getItem(starKey));
    if (Array.isArray(stars) && stars.length === stages.length && stars.every(v => typeof v === "boolean")) {
      cleared = stars;
    }
    const run = JSON.parse(localStorage.getItem(saveKey) ?? localStorage.getItem(oldSaveKey));
    if (!run) return;
    if ([1,2].includes(run.pendingStage)) {
      pendingStage = run.pendingStage;
      canContinue = true;
      return;
    }
    // Check the type and size of the saved arrays before using them.
    if (![0,1,2].includes(run.stageIndex) || ![1,2,3].includes(run.lives)) return;
    const level = stages[run.stageIndex];
    if (![80,...level.flags].includes(run.checkpoint)) return;
    if (![run.playerX,run.playerY,run.velocityY,run.cameraX,run.attackFrames,run.swordCooldown,
          run.shieldFrames,run.gameFrame,run.grace].every(Number.isFinite)) return;
    if (!Number.isInteger(run.standingOn) || run.standingOn < -1 || run.standingOn >= level.platforms.length) return;
    for (const array of [run.collected,run.banked]) {
      if (!Array.isArray(array) || array.length !== level.coins.length ||
          !array.every(value => typeof value === "boolean")) return;
    }
    if (![run.facingRight,run.grounded,run.doubleJump].every(v => typeof v === "boolean")) return;
    if (!Array.isArray(run.enemies) || run.enemies.length !== level.foes.length) return;
    for (let i = 0; i < level.foes.length; i++) {
      const e = run.enemies[i];
      if (!e || e.type !== level.foes[i][0] || e.left !== level.foes[i][1] || e.right !== level.foes[i][2]) return;
      if (![e.x,e.feet,e.hp,e.dir,e.timer,e.flash].every(Number.isFinite)) return;
    }
    const boss = run.enemies.find(e => e.type === "warden");
    if (run.combatVersion === 2) {
      if (!run.cooldown || ![run.cooldown.moon,run.cooldown.petal].every(Number.isFinite)) return;
      if (run.spell && (!["moon","petal"].includes(run.spell.name) ||
          ![run.spell.age,run.spell.dir,run.spell.x,run.spell.y].every(Number.isFinite))) return;
      if (run.wave && ![run.wave.life,run.wave.dir,run.wave.x].every(Number.isFinite)) return;
      if (boss && (boss.hp < 0 || boss.hp > titanMaxHP)) return;
    } else if (boss) {
      // Older bosses had five health segments. Keep the same fraction of life.
      boss.hp = limitTo(boss.hp, 0, 5) * titanMaxHP / 5;
      if (boss.hp > 0) resetTitan(boss);
    }
    restoreRun(run);
    canContinue = true;
  } catch { /* A fresh game starts with New Game selected. */ }
}

// ── MENU SCREENS ──────────────────────────────────────────────────────────
// The same menu definitions are used by the keyboard and the pointer.
// The first item in each pair is the command, the second is its caption.
function rowsForMenu() {
  if (gameState === "menu") {
    return [["new","NEW GAME"], ["continue","CONTINUE"], ["stages","STAGES"], ["options","OPTIONS"], ["quit","QUIT"]];
  }
  if (gameState === "paused") {
    return [["resume","RESUME"], ["restart","RESTART"], ["options","OPTIONS"], ["title","QUIT TO TITLE"]];
  }
  if (gameState === "options") {
    return [["music","MUSIC"], ["sounds","SOUND FX"], ["help","HOW TO PLAY"], ["back","BACK"]];
  }
  if (gameState === "help") return [["back","BACK"]];
  if (gameState === "stages") {
    return [...stages.map((s,i) => ["stage-"+i,s.name]), ["duel","TITAN DUEL"], ["title","BACK"]];
  }
  if (duelMode && (gameState === "won" || gameState === "lost")) {
    return [["duel","DUEL AGAIN"], ["title","TITLE SCREEN"]];
  }
  if (gameState === "cleared") return [["next","NEXT STAGE"], ["title","TITLE SCREEN"]];
  if (gameState === "lost") return [["restart","RETRY STAGE"], ["title","TITLE SCREEN"]];
  if (gameState === "won") return [["new","PLAY AGAIN"], ["title","TITLE SCREEN"]];
  if (gameState === "quit") return [["title","BACK TO MENU"]];
  return [];
}

// The mouse can click any area registered here. Coordinates use game pixels.
let hitAreas = [];
function clickable(x, y, w, h, action, index = -1) {
  hitAreas.push({x, y, w, h, action, index});
}

function ornateFrame(x, y, w, h) {
  // Gold trim, rose inset, shadow and four tiny studs.
  stepped(x-2,y+3,w+4,h+4,10,"#180f30bd");
  stepped(x,y,w,h,8,"#20112f");
  stepped(x+3,y+3,w-6,h-6,6,"#ed9669");
  stepped(x+3,y+3,w-6,h-10,6,"#ffdb85");
  stepped(x+5,y+5,w-10,h-10,5,"#7e4262");
  stepped(x+7,y+7,w-14,h-14,4,"#261c43");
  pixelBox(x+9,y+7,w-18,2,"#56416c");
  for(const xx of [x+5,x+w-10]) {
    for (const yy of [y+5,y+h-10]) {
      pixelBox(xx-1,yy-1,7,7,ink);
      pixelBox(xx,yy,5,5,"#ffac75");
      pixelBox(xx,yy,3,3,pearl);
    }
  }
}

function littleSword(x, y, t) {
  // The golden cursor points at the selected line.
  const move = Math.round(Math.sin(t * .12)*2);
  pSprite(x+move, y, 2, [
    "....g..........","....y..........","....yhhhhhhhh..",
    "gcggwcccccccch.","....ybbbbbbbb..","....g..........","....a.........."
  ],{h:"#fffee5",c:"#ffe28c",b:"#fa9a57",y:"#ffcb51",g:"#ff9964",a:"#f86766",w:"#fffdea"});
}

function drawMenuRows(top, w, t) {
  const rows = rowsForMenu();
  for(let i=0; i<rows.length; i++) {
    const [command, caption] = rows[i];
    const y=top+33*i;
    const selected=i===cursorRow;
    const locked=command==="continue" && !canContinue;
    const x=300-w/2;
    if (selected) {
      stepped(x,y,w,29,4,"#823765");
      stepped(x+2,y+1,w-4,25,3,"#b94269");
      pixelBox(x+5,y+1,w-10,2,"#fe9286");
      pixelBox(x+5,y+26,w-10,1,"#f66f7a");
      littleSword(x+4,y+7,t);
      glint(x+w-17,y+13,3,gold);
    }
    const tone=locked ? "#9789b0" : selected ? "#fff3b1" : "#fff1db";
    if (command==="music" || command==="sounds") {
      const enabled = command==="music" ? musicOn : effectsOn;
      lettering(caption,x+40,y+7,2,tone,"left");
      lettering(enabled?"ON":"OFF",x+w-36,y+7,2,enabled?"#9df7cd":"#efb5ce","right");
    } else {
      lettering(caption,300,y+9,2,selected?"#732349":"#170e2d");
      lettering(caption,300,y+7,2,tone);
      if (locked) {
        pSprite(361,y+6,2,[".aaa.","a...a","a...a","aaaaa","aa.aa","aaaaa","aaaaa"],{a:tone});
      }
    }
    clickable(x,y-1,w,32,command,i);
  }
}

function corners(t) {
  // A small button also lets the player hear the tune before starting.
  const caption = !musicOn?"MUSIC OFF":audioReady()?"MUSIC ON":"PLAY MUSIC";
  const w=90, x=600-w-12;
  stepped(x,11,w,23,5,"#241532e8");
  pixelBox(x+4,32,w-8,1,"#9b4e79");
  pSprite(x+8,16,2,["..aaa","..a.a","..a..","..a..","aaa..","aaa.."],{a:musicOn?"#ffcd74":"#c197aa"});
  lettering(caption,x+24,19,1,pearl,"left");
  clickable(x-4,5,w+9,34,"musicButton");
}

function hintKey(x,y,label) {
  const w=label.length*6 + 10;
  stepped(x, y, w, 15, 2,"#fff2d8");
  pixelBox(x+1,y+13,w-2,2,"#cd9fbb");
  lettering(label,x+w/2,y+3,1,"#382043");
  return x+w+6;
}

function footHelp(title) {
  if (smallDevice) {
    lettering(title?"TAP A MENU ITEM":"TAP TO SELECT",300,378,1,pearl);
    return;
  }
  // Show only controls that make sense on this screen.
  let x=title?188:185;
  x=hintKey(x,374,"↑↓");
  lettering("MOVE",x,378,1,pearl,"left");
  x=hintKey(x+42,374,"ENTER");
  lettering("SELECT",x,378,1,pearl,"left");
  x=hintKey(x+54,374,title?"M":"ESC");
  lettering(title?"MUSIC":"BACK",x,378,1,pearl,"left");
}

function paintTitle(t) {
  // The animated landscape is independent of our paused game.
  titleScenery(t,true);
  ornateFrame(196,175,208,183);
  drawMenuRows(186,184,t);
  corners(t);
  footHelp(true);
  if (hintUntil > t) {
    stepped(205,354,190,17,4,ink);
    lettering("START A NEW GAME FIRST",300,359,1,pearl);
  }
}

function drawDialog(t) {
  if (gameState === "stages") return stageCards(t);
  // Draw the frame behind the menu. No physics updates happen on this path.
  const overGame = gameState==="cleared" || gameState==="paused" || gameState==="lost" || gameState==="won" ||
    ((gameState==="options" || gameState==="help") && returnTo==="paused");
  if(overGame) paintPlayfield();
  else titleScenery(t,gameState==="quit");
  pixelBox(0,0,600,400, gameState==="quit"?"#22153888":"#140e2fb3");
  if(gameState==="quit") {
    ornateFrame(168,200,264,103);
    lettering("SEE YOU SOON!",300,222,2,gold);
    drawMenuRows(256,234,t);
    return;
  }
  if(gameState==="help") {
    ornateFrame(71,24,458,352);
    lettering("HOW TO PLAY",300,46,3,gold);
    lettering("COLLECT COINS AND REACH THE GATE",300,84,2,pearl);
    lettering("FLAGS KEEP YOUR COINS SAFE. HITS COST ONE HEART.",300,111,1,"#ffbaca");
    const tips = [["← →","MOVE"],["↑ ↑","DOUBLE JUMP"],["SPACE","SWORD    /   5 HP"],
                  ["Z","PETAL BURST / 15 HP"],["X","MOONBEAM / 25 HP"],["P / ESC","PAUSE"],["M","MUSIC"]];
    tips.forEach(([a,b],i)=>{
      const shade=i===3?spells.petal.colour:i===4?spells.moon.colour:pearl;
      lettering(a,214,134+i*22,2,"#ffba8d","right");
      lettering(b,238,134+i*22,2,shade,"left");
    });
    lettering("Z HITS ALL AROUND YOU. FACE YOUR TARGET FOR X.",300,298,1,"#abffe2");
    lettering("JUMP WHEN THE TITAN SIGNALS JUMP NOW!",300,313,1,"#ffbaca");
    drawMenuRows(332,216,t);
    return;
  }
  // The pause menu, sound settings and both endings share the same style.
  const end = ["cleared","won","lost"].includes(gameState);
  const heading={cleared:"STAGE CLEAR",paused:"PAUSED",options:"OPTIONS",won:"YOU WIN!",lost:"GAME OVER"}[gameState];
  const accent=gameState==="lost"?"#ff8496":gold;
  const y=end?95:80, w=end?344:274;
  ornateFrame(300-w/2,y,w,end?203:232);
  lettering(heading,302,y+28,4,"#9e3c66", "center",1);
  lettering(heading,300,y+25,4,accent,"center",1);
  pixelBox(300-w/2+24,y+68,w-48,1,"#a4607c");
  glint(299,y+67,4,"#ffb289");
  if(end) {
    const line=gameState==="lost" ? "NO HEARTS LEFT" :
      gameState==="won" ? "THE TITAN HAS FALLEN" : stage.name + "   " + score + "/" + stage.coins.length;
    lettering(line,300,y+87,2,pearl);
    drawMenuRows(y+116,236,t);
  } else {
    drawMenuRows(y+83,240,t);
    footHelp(false);
  }
}

// The HUD uses the same pixel alphabet as the logo and menu.
function paintHUD() {
  if (duelMode) {
    stepped(10,10,348,32,5,"#251538f5");
    littleSword(21,19,gameFrame);
    lettering("TITAN DUEL",68,19,2,gold,"left");
    lettering("PRACTICE",299,22,1,"#f5cfff");
  } else {
    stepped(10,10,104,32,5,"#2a1a42ef");
    drawMedallion(27,26);
    lettering(score + "/" + stage.goal,41,19,2,score>=stage.goal ? "#77ffce" : pearl,"left");
    stepped(121,10,237,32,5,"#2a1a42ef");
    lettering((stageIndex+1) + " / " + stage.name,239,16,1,pearl);
    // A gold trail across the top shows where you are in this stage.
    const trailX = x => Math.round(136 + 207 * x / stage.width);
    const here = trailX(playerX+12);
    pixelBox(136,31,208,3,"#6c507f");
    pixelBox(136,31,here-136,3,gold);
    for(const flag of stage.flags) pixelBox(trailX(flag)-1,29,3,7,flag<=checkpoint?"#77ffce":"#b17ba4");
    glint(343,31,3,pearl);
    stepped(here-4,28,9,9,3,"#f3507a");
    pixelBox(here-2,29,4,3,pearl);
  }
  const boss = enemies.find(e => e.type==="warden");
  const fighting = boss && titanNearby() && boss.hp > 0;
  if (boss && titanNearby() && (boss.hp>0 || gameFrame-boss.fallen<55)) titanBar(boss);
  spellButton("petal",8);
  spellButton("moon",450);
  let hint = noticeTime>0 ? notice : "";
  if (stageIndex===0 && playerX<336 && gameFrame>170) {
    hint = smallDevice ? "TAP JUMP TWICE FOR AN EXTRA LEAP" : "← → MOVE    ↑ ↑ DOUBLE JUMP    SPACE SWORD";
  }
  if (fighting && boss.warning) hint = boss.hp <= 50 ? "JUMP THE SHOCKWAVE!" : "GET READY TO JUMP!";
  if (fighting && boss.timer >= 120 && boss.timer <= 144) hint = "JUMP NOW!";
  if (fighting && !hint) hint = "SPACE   /   SWORD   5 HP";
  if (hint) {
    const half = 12 + hint.length*3;
    stepped(300-half,372,half*2,21,4,"#1d143af7");
    lettering(hint,300,379,1,pearl);
  }
  stepped(365,10,91,32,5,"#2a1a42ef");
  for(let i=0;i<3;i++) {
    const left=i<lives;
    pSprite(374+i*26,18,2,[".rrr..rrr.","rwwrrrrrrr","rwbrrrrrrr","rrrrrrrrrr",".rrrrrrrd.","..rrrrrd..","...rrrd...","....dd...."],
      left?{r:"#ff4767",w:pearl,b:"#ff8992",d:"#b52964"}:{r:"#675276",w:"#9d7899",b:"#755273",d:"#4a365d"});
  }
  // Pause is a visible button as well as a keyboard shortcut.
  stepped(464,10,36,32,5,"#2a1a42ef");
  pSprite(474,18,3,["..aaa","..a.a","..a..","..a..","aaa..","aaa.."],{a:musicOn?gold:"#a891ad"});
  if (!musicOn) {
    for(let j=0; j<10;j++) pixelBox(471+2*j,35-2*j,3,3,"#ff7891");
  }
  clickable(462,6,41,41,"musicButton");
  stepped(508,10,82,32,5,"#2a1a42ef");
  pixelBox(518,19,4,14,pearl);
  pixelBox(525,19,4,14,pearl);
  lettering("PAUSE",539,22,1,pearl,"left");
  clickable(505,5,91,42,"pause");
}

function drawMedallion(x,y) {
  // The eight-pixel radius matches the coin collision test.
  stepped(x-8,y-8,16,16,5,"#713747");
  stepped(x-7,y-7,14,14,4,"#ffac29");
  stepped(x-6,y-6,12,11,4,"#fff195");
  stepped(x-4,y-4,8,9,2,"#ffbd33");
  pixelBox(x-2,y-3,3,7,"#fff8b5");
  pixelBox(x-5,y-5,3,2,"#fffdeb");
}

// The Stages menu doubles as a place to practise any single world.
let postcards;
function stageCards(t) {
  if (!postcards) {
    // Miniatures use the same paintings as the levels themselves.
    artSeed = 531;
    postcards = [
      makeLayer(() => {storySky(0,false); flowerPath(600);}),
      makeLayer(() => {forestSky(); forestPath(600);}),
      makeLayer(() => {castleSky(); castlePath(600);})
    ];
  }
  titleScenery(t,false);
  pixelBox(0,0,600,400,"#1c1336b5");
  lettering("CHOOSE A STAGE",301,43,4,"#8e395e","center",1);
  lettering("CHOOSE A STAGE",300,40,4,gold,"center",1);
  lettering(canContinue ? "STAGES START A NEW RUN. TITAN DUEL KEEPS YOUR SAVE." : "CHOOSE ANY WORLD TO EXPLORE",300,84,1,pearl);
  stages.forEach((s,i) => {
    const x=14+193*i;
    const y=i===cursorRow ? 110 : 118;
    const mid=x+93;
    ornateFrame(x,y,186,174);
    if(i===cursorRow) stepped(x+8,y+8,170,158,3,"#923958");
    brush.drawImage(postcards[i],x+11,y+11,164,88);
    pixelBox(x+11,y+98,164,2,i===cursorRow ? gold : "#895881");
    stepped(x+15,y+15,32,22,4,ink);
    lettering("0"+(i+1),x+31,y+19,2,gold);
    // Split the name across two lines so it fits the little postcard.
    const words=s.name.split(" ");
    lettering(words[0],mid,y+107,2,pearl);
    lettering(words[1],mid,y+125,2,pearl);
    lettering(s.goal+" COINS"+(i===2?" + BOSS":""),mid,y+149,1,"#ffdf88");
    if(cleared[i]) {
      stepped(x+104,y+15,66,18,3,ink);
      glint(x+114,y+23,4,gold);
      lettering("CLEARED",x+125,y+21,1,"#93ffd5","left");
    }
    if(i===cursorRow) glint(mid-1,y-1,6+Math.round(2*Math.sin(t*.12)),pearl);
    clickable(x,y,186,174,"stage-"+i,i);
  });
  stepped(103,306,247,39,6,cursorRow===3?"#bf3468":"#35234a");
  stepped(105,308,243,35,5,cursorRow===3?"#c1406c":"#4c315d");
  littleSword(119,318,t);
  lettering("TITAN DUEL",240,318,2,gold);
  glint(327,324,4,"#95fbff");
  clickable(103,306,247,39,"duel",3);
  stepped(369,306,125,39,6,cursorRow===4?"#b94269":ink);
  lettering("BACK",432,318,2,pearl);
  if (cursorRow===4) littleSword(373,318,t);
  clickable(369,306,125,39,"title",4);
  lettering("PRACTICE AGAINST THE FINAL BOSS",226,352,1,"#ffdbbe");
  footHelp(false);
}

// The bar is 320 pixels wide at full health. After a hit it shows 95/100.
function titanBar(boss) {
  const rage = boss.hp <= 50;
  const edge = rage ? "#ff9860" : "#dfab60";
  const glow = rage ? "#ff593d" : "#ff356b";
  stepped(104,51,392,55,9,"#1a1132");
  stepped(106,53,388,51,7,edge);
  stepped(108,55,384,47,6,"#261531");
  lettering("KNIGHT TITAN",140,62,2,pearl,"left");
  lettering(boss.hp+"/"+titanMaxHP+" HP",460,62,2,rage?"#ffae70":gold,"right");
  // A fraction of the full bar is still filled.
  const amount = Math.round(320 * boss.hp / titanMaxHP);
  pixelBox(138,81,324,15,"#120c21");
  pixelBox(140,83,320,11,"#54304e");
  if (amount>0) {
    pixelBox(140,83,amount,11,glow);
    pixelBox(140,83,amount,3,rage ? "#ffd26b" : "#ff85ac");
    pixelBox(140,92,amount,2,"#af2549");
    pixelBox(138+amount,83,2,10,pearl);
  }
  for (let i=1;i<10;i++) pixelBox(139+i*32,83,2,11,"#341b4269");
  for (const x of [122,476]) {
    glint(x,77,8,edge);
    glint(x,77,5,glow);
    pixelBox(x,77,2,2,pearl);
  }
}

function spellButton(name,x) {
  const power=spells[name];
  const left=cooldown[name];
  const colour=left>0?"#aca0bf":power.colour;
  stepped(x,366,142,30,5,"#171031");
  stepped(x+2,368,138,26,4,"#32234c");
  stepped(x+5,370,22,21,3,colour);
  lettering(power.key,x+16,374,2,"#281335");
  lettering(power.name,x+34,372,1,colour,"left");
  lettering(power.damage+" HP",x+34,383,1,pearl,"left");
  const clock=left>0?Math.ceil(left/60)+"S":"READY";
  lettering(clock,x+130,383,1,left>0?"#ffbc9c":"#acffce","right");
  if (name==="petal") flowers(x+121,375,2,colour);
  else {
    pixelDisk(x+121,375,5,colour,1);
    pixelDisk(x+123,373,4,"#32234c",1);
  }
  const readyFraction = 1 - left / power.wait;
  pixelBox(x+5,393,Math.round(132*readyFraction),2,power.colour);
  clickable(x,361,142,39,name);
}

// ── ART STUDIO ────────────────────────────────────────────────────────────
// The title is a drawing, built one layer at a time. All positions are pixels.
// We paint the slow parts once on spare canvases and reuse them like stamps.
let brush, skyLayer, valleyLayer, blossomLayer, logoLayer;
const ink = "#261838";
const pearl = "#fff5da";
const gold = "#ffce68";

function makeLayer(paint, sheetWidth = 600) {
  // Temporarily point our brush at a new, transparent canvas.
  const saved = brush;
  const sheet = document.createElement("canvas");
  sheet.width = sheetWidth;
  sheet.height = 400;
  brush = sheet.getContext("2d");
  brush.imageSmoothingEnabled = false;
  paint();
  brush = saved;
  return sheet;
}

function prepareArt() {
  // The same seed gives the scenery its own stable pattern of leaves.
  artSeed = 1153;
  skyLayer = makeLayer(paintDawn);
  valleyLayer = makeLayer(paintValley);
  blossomLayer = makeLayer(paintGarden);
  logoLayer = makeLayer(paintLogo);
}

let artSeed = 1153;
function scatter(limit) {
  // This generator is just for scenery. It never moves the game's coins.
  artSeed = artSeed * 16807 % 2147483647;
  return Math.floor(artSeed / 2147483647 * limit);
}

function pixelBox(x, y, w, h, colour) {
  // Snap each rectangle to the pixel grid for crisp edges.
  brush.fillStyle = colour;
  brush.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function stepped(x, y, w, h, cut, colour) {
  // A rectangular panel with pixel steps cut out of its four corners.
  pixelBox(x + cut, y, w - 2 * cut, h, colour);
  pixelBox(x, y + cut, w, h - 2 * cut, colour);
  const lip = Math.ceil(cut / 3);
  pixelBox(x + lip, y + lip, w - 2 * lip, h - 2 * lip, colour);
}

function pixelDisk(x, y, r, colour, step = 2, ratio = 1) {
  // Draw circles in short rows, with optional squashing for clouds.
  for (let j = -r; j < r; j += step) {
    const w = Math.round(Math.sqrt(Math.max(0, r*r - (j + step/2)**2)) * ratio / step) * step;
    pixelBox(x - w, y + j, w * 2, step, colour);
  }
}

function glint(x, y, s, colour) {
  // Two crossing bars make a tiny four-point star.
  pixelBox(x - s, y, s * 2 + 2, 2, colour);
  pixelBox(x, y - s, 2, s * 2 + 2, colour);
  if (s >= 4) pixelBox(x - 1, y - 1, 4, 4, colour);
}

function stripeSky(top, bottom, colours) {
  const wash = brush.createLinearGradient(0, top, 0, bottom);
  colours.forEach((colour, i) => wash.addColorStop(i/(colours.length - 1), colour));
  pixelBox(0, top, 600, bottom - top, wash);
}

function paintDawn() {
  // Violet at the top and warm rose gold where the sun meets the water.
  stripeSky(0, 236, ["#514998","#8974c9","#bd93dc","#f5a7ca","#ffbdad","#ffd198","#fff0b8"]);
  const glow = brush.createRadialGradient(416,192,14,416,192,125);
  glow.addColorStop(0, "#fff4aa");
  glow.addColorStop(1, "#ffdc8600");
  pixelBox(265, 48, 335, 200, glow);
  for (let i = 0; i < 105; i++) {
    const y = scatter(135);
    const size = 1 + scatter(2);
    pixelBox(scatter(600), y, size, size, "#ffead998");
  }
  // Distant wisps spreading across the sky.
  for (let i = 0; i < 65; i++) {
    pixelBox(scatter(600), 75 + scatter(145), 10 + scatter(75), 1 + scatter(3), "#ffe3b13d");
  }
  // Low sun with small horizontal bands of cloud passing in front.
  pixelDisk(417, 195, 35, "#ffe59b66");
  pixelDisk(417, 195, 29, "#fff4b5");
  pixelDisk(417, 195, 26, "#fffbd9");
  pixelBox(379, 201, 54, 2, "#ffdc99");
  pixelBox(396, 207, 61, 2, "#ffdc99");
  pixelBox(366, 212, 83, 3, "#ffdc99");
}

// Layer several overlapping, flat-bottomed puffs for a sunlit cloud.
function cloudBank(x, y, n, palette) {
  const puffs=[];
  for (let i = 0; i < n; i++) {
    const r = 4 + scatter(8) + Math.floor(Math.sin(i / n * Math.PI) * 11);
    puffs.push([x+i*16,r]);
  }
  // One shared rim of sunlight along the top.
  for(const [px,r] of puffs) pixelDisk(px,y-r,r,palette[0],2,1.65);
  for(const [px,r] of puffs) pixelDisk(px+2,y-r+5,r-2,palette[1],2,1.65);
  for(const [px,r] of puffs) {
    const shade = Math.floor(r*.58);
    pixelDisk(px+4,y-shade+3,shade,palette[2],2,1.77);
    pixelBox(px-26, y+2, scatter(48)+25, 3, palette[1]);
  }
  pixelBox(x-22, y+8, n * 15+34, 2, palette[0]);
}

function pine(x, floor, h, colour, light) {
  // Tapered, jagged tiers of pine branches.
  pixelBox(x-1, floor-h, 2, h, colour);
  for (let j=0; j<3; j++) {
    const start = floor-h + Math.floor(j*h*0.22);
    for (let k=0; k<h*0.46; k+=2) {
      const w = Math.floor(k*0.33 + scatter(2) + j/2);
      pixelBox(x-w, start+k, w*2+1, 2, colour);
      if (light && scatter(3) > 0) pixelBox(x-w, start+k, Math.max(1,w*.45), 2, light);
    }
  }
}

function ridge(base, amplitude, colour, phase, trees) {
  // Use waves of different lengths to make each mountain ridge distinct.
  let rough = 0;
  for (let x=0; x<600; x+=2) {
    rough = rough*0.87 + scatter(5)-2;
    const h = Math.sin(x*.029+phase)*.46 + Math.sin(x*.011+phase)*.64 + Math.sin(x*.071)*.15;
    const y = Math.floor(base + h*amplitude + rough);
    pixelBox(x,y,2,247-y,colour);
    if (trees && scatter(3) === 0) pine(x,y+2,5+scatter(12),colour);
  }
}

function turret(x, base, w, h, roof, flag) {
  const y = base-h;
  const wall = "#795391", sun = "#b875a1", dark = "#493d79";
  // Sunlit edge, darker right wall, windows and the stone ledge.
  pixelBox(x-w/2, y, w, h, wall);
  pixelBox(x-w/2, y, w*.33, h, sun);
  pixelBox(x+w*.25, y, w*.25, h, "#604683");
  for (let row=0; row<h-10; row+=12) {
    for (let col = -w/2+3; col < w/2-2; col += 6) {
      pixelBox(x+col,y+row+5,2,5,scatter(3)===0 ? "#ffd58b" : dark);
    }
  }
  pixelBox(x-w/2-2,y-3,w+4,5,dark);
  pixelBox(x-w/2-1,y,w+1,2,"#b477a0");
  // Conical, tiled roof with a gold finial.
  for (let i=0; i<roof; i+=2) {
    const reach = Math.floor(1 + (w/2+3)*Math.pow(i/roof,1.4));
    pixelBox(x-reach,y-roof+i,reach*2,2,dark);
    pixelBox(x-reach,y-roof+i,Math.round(reach*.68),2, i%6===0 ? "#e084a3" : "#9b628e");
  }
  pixelBox(x-1,y-roof-4,2,5, dark);
  pixelBox(x-1,y-roof-5,2,2,"#ffee9f");
  if (flag) {
    pixelBox(x-1,y-roof-11,1,10,dark);
    pixelBox(x-11,y-roof-10,10,5,"#da456f");
    pixelBox(x-17,y-roof-9,7,3,"#f87386");
    pixelBox(x-15,y-roof-6,6,2,"#da456f");
  }
}

function paintValley() {
  // Distant peach clouds, then receding lavender ridges.
  const warm = ["#ffe2ad","#ffbdad","#ee9fb6"];
  const cool = ["#ffc6b3","#ec98bf","#be7eba"];
  cloudBank(88,165,10,warm);
  cloudBank(250,188,7,warm);
  cloudBank(452,144,12,cool);
  cloudBank(-10,127,12,cool);
  cloudBank(237,35,13,["#f6aacc","#cc8acc","#a77ac6"]);
  ridge(202,27,"#f19eab",1.86,false);
  ridge(217,23,"#ca83aa",2.1,false);
  ridge(232,20,"#a36da3",-.95,true);

  // A castle at the eastern edge of the meadow.
  turret(547,215,14,34,17,false);
  turret(522,208,16,44,25,false);
  turret(495,215,14,45,24,false);
  turret(509,215,21,55,30,true);
  stepped(482,183,52,32,2,"#644884");
  for(let x=482;x<535;x+=7) pixelBox(x,179,4,7,"#724e8d");
  turret(480,216,12,29,19,true);
  turret(535,214,16,41,23,false);
  turret(516,216,12,26,17,false);
  for (let i=0; i<4; i++) pixelBox(491 + 5*i,190,2,6,"#ffc181");
  // The lake has dark edges and a path of sunlight under the sunset.
  stripeSky(236,400,["#ffbeab","#be83b5","#8971ac","#56508c","#312b5f"]);
  for(let i=0; i<670; i++) {
    const y=236 + scatter(152);
    const x=scatter(600);
    pixelBox(x,y,scatter(36)+3,1+scatter(2), i%2 ? "#ffdbe02c" : "#62387827");
  }
  for(let i=0;i<90;i++) {
    const y=236+scatter(107);
    const x=415+scatter(62)-31;
    pixelBox(x,y,2+scatter(22),1+scatter(2),y<258 ? "#ffe3ae" : "#ffcb9e85");
  }
  // Pine-covered shores with misty, broken reflections in the water.
  for (let side of [-1,1]) {
    for(let layer=0;layer<3;layer++) {
      const count = (side<0 ? 270 : 192)-layer*33;
      const tint = ["#76589a","#52427e","#343665"][layer];
      for(let n=0;n<count;n+=2) {
        const x=side<0?n:600-n;
        const bottom=239+layer*22 + 2*Math.sin(n*.05);
        const h=Math.floor((1-n/count)*(58+layer*9 + 17*Math.sin(n*.04+layer)));
        pixelBox(x,bottom-h,2,h+2,tint);
        if (n%4===0 && h>2) pine(x,bottom-h+4,Math.floor((scatter(28)+6)*h/48)+4,tint);
        if (n%5===0) pixelBox(x,bottom+4+scatter(6),scatter(9),2,tint+"70");
      }
    }
  }
}

// Cluster blossoms in light and shadow, like little bunches of pixels.
function spray(cx, cy, radius, shades) {
  const lumps = [];
  for (let i=0; i<27; i++) {
    const a = scatter(629)*.01;
    const d = Math.sqrt(scatter(100)/100) * radius;
    lumps.push([Math.round(cx+Math.cos(a)*d), Math.round(cy+Math.sin(a)*d*.63), 6+scatter(radius*.37)]);
  }
  // Low branches cast deep shadows. Highest flowers catch the sunset.
  lumps.sort((a,b)=>b[1]-a[1]);
  for (const [x,y,r] of lumps) {
    const tint = Math.min(2,Math.max(0,Math.round(1-(y-cy)/radius*1.8)));
    pixelDisk(x,y,r,shades[tint],3,1.18);
    for (let j=0;j<r*1.1;j++) {
      const px=x + scatter(r*2+7)-r-4;
      const py=y + scatter(r*2)-r;
      const col=shades[Math.max(0,Math.min(4,tint + (py<y?1:0)+scatter(3)-1))];
      pixelBox(px,py,scatter(5)+2,scatter(3)+2,col);
    }
  }
  for (let k=0;k<radius*2;k++) {
    const x=cx+scatter(radius*2.5)-radius*1.25;
    const y=cy+scatter(radius*1.5)-radius*.75;
    pixelBox(x,y,2+scatter(3),2+scatter(2),shades[2+scatter(3)]);
  }
}

function branch(x1,y1,x2,y2,size) {
  const span=Math.max(Math.abs(x1-x2),Math.abs(y1-y2));
  for(let i=0; i<=span; i+=2) {
    const x=x1+(x2-x1)*i/span, y=y1+(y2-y1)*i/span;
    const w=Math.floor(size*(1-.46*i/span));
    pixelBox(x-w,y-w,2*w,2*w,"#2e203f");
    pixelBox(x+w*.36,y-w,w*.52,w*1.9,"#572948");
    if (scatter(4)>0) pixelBox(x+w*.84,y-w,w*.2,w*1.32,"#994060");
  }
}

function flowers(x,y,s,c) {
  // Five blocky petals with a warm yellow centre.
  pixelBox(x-s,y-s*2,2*s,s*4,c);
  pixelBox(x-s*2,y-s,s*4,s*2,c);
  pixelBox(x-s/2,y-s/2,s,s,"#ffd975");
}

function paintGarden() {
  const cherry = ["#902e66","#c74678","#ec6585","#ff9ca0","#ffdab7"];
  const edge = ["#612653","#913265","#b54175","#ea6085","#ff989f"];
  const bushes = ["#292444","#38305c","#574077","#925080","#d8668b"];
  // A twisting tree frames the left side of the title.
  branch(-6,310,35,219,27);
  branch(32,230,18,123,21);
  branch(25,204,69,153,12);
  branch(64,160,106,150,8);
  branch(91,155,126,119,5);
  branch(66,157,82,100,7);
  branch(19,124,52,62,16);
  branch(22,146,5,77,9);
  branch(610,225,576,107,19);
  branch(580,124,552,92,9);
  branch(601,183,555,150,7);
  for (const [x,y,r] of [[32,82,58],[9,133,49],[92,108,42],[133,116,24],[51,23,65],[105,12,39],[148,0,24],[18,1,65],
    [579,82,52],[545,64,28],[525,26,42],[579,13,53],[596,117,37],[557,139,19],[586,153,25]]) {
    spray(x,y,r,cherry);
  }
  spray(92,218,29,bushes);
  spray(44,229,42,bushes);
  spray(12,205,23,edge);
  spray(584,251,47,bushes);
  spray(587,219,25,edge);
  spray(558,238,20,cherry);
  spray(8,110,37,edge);
  spray(597,3,36,edge);
  spray(2,3,48,edge);
  // Overhanging grassy banks and layered rocky ledges.
  for (let x=0;x<600;x+=2) {
    let y = x<204 ? 307-10*Math.sin(x*.018) : x>424 ? 303+33*Math.cos((x-421)*.017) : 367;
    if(x>159 && x<204) y+=Math.floor((x-159)/10)*10;
    y += x<195 ? scatter(3) : scatter(10);
    pixelBox(x,y,2,400-y,"#2c2143");
    pixelBox(x,y+1,2,12+scatter(18),"#482654");
    pixelBox(x,y+8,2,3+scatter(14),"#63315d");
    pixelBox(x,y,2,5+scatter(5),"#af446b");
    pixelBox(x,y,2,3+scatter(2),"#ef737a");
    pixelBox(x,y,2,1+scatter(2),"#ffc087");
    if(x%8===0) pixelBox(x,y+25+scatter(38),scatter(16)+3,6+scatter(15),"#382349");
    // Tiny sprigs and field flowers.
    if ((x<95 || x>152) && scatter(3)>0) {
      const h=2+scatter(15);
      pixelBox(x,y-h,2,h, "#704467");
      pixelBox(x+2,y-h-3,2,5,"#ec807b");
      if(scatter(5)===1) flowers(x,y-h-3,1+scatter(2),["#fff4c8","#ffa49b","#ec5891"][scatter(3)]);
    }
  }
  // Shadowed shrubs in the closest layer.
  for(const [x,y,r] of [[-3,303,60],[54,340,44],[118,366,47],[587,315,68],[512,361,45],[439,390,34],[19,395,75]]) {
    spray(x,y,r,bushes);
  }
  for(const [x,y,r] of [[19,352,37],[572,393,47],[590,312,24],[-10,270,32]]) spray(x,y,r,edge);
  for(let i=0;i<56;i++) {
    const x = scatter(180);
    flowers(i%2 ? x-3 : 606-x, 316+scatter(85)+x*.15,1+scatter(2), cherry[1+scatter(4)]);
  }
  // Darken the bottom edge behind the control hints.
  stripeSky(336,400,["#21183e00","#20153579","#180f2ddd"]);
}

// ── HAND-LETTERED PIXEL TEXT ────────────────────────────────────────────
// Each string is seven rows of five little lights, stored as pairs of
// hexadecimal digits. The painter reads the switches from left to right.
const pixelAlphabet = {
  A:"0e11111f111111", B:"1e11111e11111e", C:"0f10101010100f",
  D:"1e11111111111e", E:"1f10101e10101f", F:"1f10101e101010",
  G:"0f10101311110f", H:"1111111f111111", I:"0e04040404040e",
  J:"0702020212120c", K:"11121418141211", L:"1010101010101f",
  M:"111b1515111111", N:"11191915131311", O:"0e11111111110e",
  P:"1e11111e101010", Q:"0e11111115120d", R:"1e11111e141211",
  S:"0f10100e01011e", T:"1f040404040404", U:"1111111111110e",
  V:"11111111110a04", W:"1111111515150a", X:"11110a040a1111",
  Y:"11110a04040404", Z:"1f01020408101f",
  0:"0e11131519110e", 1:"040c040404040e", 2:"1e01010e10101f",
  3:"1e01010e01011e", 4:"02060a121f0202", 5:"1f10101e01011e",
  6:"0e10101e11110e", 7:"1f010204080808", 8:"0e11110e11110e",
  9:"0e11110f01010e", "/":"00010204081000", "!":"04040404040004",
  "-":"0000000e000000", ".":"00000000000c0c", ":":"00040000000400",
  "?":"0e110102040004", "<":"00020408040200", ">":"00080402040800",
  "+":"0004041f040400", "%":"19190204081313", "'":"04040400000000",
  "↑":"040e1504040404", "↓":"04040404150e04", "←":"0004081f080400",
  "→":"0004021f020400", " ":"00000000000000"
};

function lettering(words, x, y, size, colour, align = "center", bold = 0) {
  // Beginning of the row, adjusted for left, centre or right alignment.
  const length = (words.length * 6 - 1) * size + bold;
  if (align === "center") x -= Math.floor(length / 2);
  if (align === "right") x -= length;
  brush.fillStyle = colour;
  for (const letter of words) {
    const bits = pixelAlphabet[letter] || pixelAlphabet["?"];
    // The five bits in each row indicate which pixels to fill.
    for (let row=0; row<7; row++) {
      const lights = parseInt(bits.slice(row*2,row*2+2),16);
      for (let col=0; col<5; col++) {
        if (lights & (16 >> col)) {
          brush.fillRect(Math.round(x + col*size), Math.round(y + row*size), size + bold, size);
        }
      }
    }
    x += size*6;
  }
}

// Each capital in the logo has been drawn on a separate 7 by 9 grid.
const capitals = {
  P:["1111110","1111111","1100011","1100011","1111111","1111110","1100000","1100000","1100000"],
  I:["11111","11111","01110","01110","01110","01110","01110","11111","11111"],
  X:["1100011","1100011","1110111","0111110","0011100","0111110","1110111","1100011","1100011"],
  E:["1111111","1111111","1100000","1111110","1111110","1100000","1100000","1111111","1111111"],
  L:["110000","110000","110000","110000","110000","110000","110000","111111","111111"],
  Q:["0111110","1111111","1100011","1100011","1100011","1101011","1101111","1111111","0111110","0000111"],
  U:["1100011","1100011","1100011","1100011","1100011","1100011","1100011","1111111","0111110"],
  S:["0111111","1111111","1100000","1111110","0111111","0000011","0000011","1111111","1111110"],
  T:["1111111","1111111","0011100","0011100","0011100","0011100","0011100","0011100","0011100"]
};

function paintLogo() {
  // Build the letter faces first, so we can add one continuous keyline.
  const tiles = [];
  let left=75;
  for (const ch of "PIXEL QUEST") {
    if (ch===" ") {left += 31; continue;}
    const grid = capitals[ch];
    const tall = ch==="P" || ch==="Q";
    const w=tall?6:5, h=tall?7:6, top=tall?49:57;
    grid.forEach((row,y)=>row.split("").forEach((lit,x)=>{
      if(lit==="1") tiles.push([left+x*w,top+y*h,w,h,y,!grid[y-1]||grid[y-1][x]==="0",row[x-1]!=="1"]);
    }));
    left += grid[0].length*w + 8;
  }
  const shift = Math.round((600 - (left-8) - 75)/2);
  // Stacked dark outline, pink extrusion, shaded edges and lemon highlights.
  for (const [n,down,colour] of [[6,10,"#281632"],[6,0,"#281632"],[4,9,"#722953"],
       [4,6,"#be4168"],[4,2,"#4c2044"],[3,0,"#531f41"],[1,2,"#de644e"]]) {
    for(const [x,y,w,h] of tiles) pixelBox(x+shift-n,y+down-n,w+2*n,h+2*n,colour);
  }
  const grades = ["#fffde3","#fffad3","#fff4ad","#ffe077","#ffd15b","#ffbc50","#ffab52","#ff9256","#ff834c","#ed6252"];
  for(const [x,y,w,h,i,above,edge] of tiles) {
    pixelBox(x+shift,y,w,h,grades[i]);
    if(above) pixelBox(x+shift,y,w,3,"#fffdea");
    if(edge) pixelBox(x+shift,y,2,h, i<4?"#fffdf0":"#ffe38a");
  }
  // A little rose jewel separates the two words.
  const gemX=75+shift+214;
  pSprite(gemX-14,71,2,[
    "...##..##...", "..#cc##cc#..", ".#hccccccc#.", ".#hhcppppc#.",
    ".#ccpppppp#.", ".#pppppppp#.", "..#pppppp#..","...#pprr#...",
    "....#rr#....", ".....##....."
  ],{"#":ink,p:"#f44574",c:"#ff8292",h:"#fff6bb",r:"#9d2755"});

  // A folded ribbon hangs under the wordmark.
  for (const side of [-1,1]) {
    for (let i=0;i<24;i+=2) {
      const t=11-Math.abs(i-11);
      pixelBox(300+side*127 - (side<0?28:0) + (side<0?t:0),142+i,28-t,2,"#351a42");
      if(i>1 && i<22) pixelBox(300+side*127 - (side<0?25:0) + (side<0?t:0),142+i,25-t,2,"#933360");
    }
  }
  stepped(172,133,256,31,5,"#311b43");
  stepped(175,135,250,25,4,"#ffac78");
  stepped(177,137,246,21,3,"#8c315f");
  pixelBox(180,138,240,2,"#bf4272");
  lettering(meadowName,300,141,2,pearl);
  glint(193,146,4,"#ffcc6f");
  glint(405,146,4,"#ffcc6f");
}

function pSprite(x, y, size, rows, colours) {
  // A dot in the pattern is a transparent pixel.
  rows.forEach((row,j)=> {
    for (let i=0; i<row.length; i++) {
      if (colours[row[i]]) pixelBox(x+i*size,y+j*size,size,size,colours[row[i]]);
    }
  });
}

// Our adventurer faces the castle. Her ribbon and her eyes animate separately.
function titleHero(t) {
  const x=84, y=206;
  const up=Math.sin(t*.044)>0 ? -2:0;
  const c={"#":"#261732",h:"#5b294e",u:"#913c61",a:"#d36976",
    x:"#ffbb96",o:"#ffdfb9",w:"#fffad6",b:"#ff91a4",p:"#f34576",
    s:"#b8285e",g:"#ffbc53",k:"#6e407c",v:"#a779bc",d:"#392549"};
  // A soft patch of shadow anchors the boots to the ground.
  pixelDisk(x+40, y+95, 4,"#351b4f9e",2,6);
  // Boots stay firmly on the ledge while the adventurer breathes.
  pSprite(x+12,y+78,3,[
    "...#k##...##k#.", "...#x##...#xo#.", "...#hh#...#hh#.",
    "..#hgg#...#ggu#","..#####...#####"
  ],c);
  const base = y+up;
  // A fluttering scarf and loose ribbon ends.
  for(let i=0;i<13;i++) {
    const ry=base+55+Math.round(Math.sin(t*.09-i*.62)*3)+i*.7;
    pixelBox(x+18-i*3,ry,4,11,"#452041");
    pixelBox(x+18-i*3,ry+2,4,7,i<8?c.p:c.s);
    pixelBox(x+18-i*3,ry+2,4,2,c.b);
  }
  pSprite(x,base,3,[
    "....###...##...........", "...#gbp#.#pb#..........",
    "...#bpp##ppb#..........", "...#spggpps######......",
    "..##spg##shhhhuuu#.....", ".#u##s##hhuaaaauuu#....",
    ".#uu###hhuuauuhhuuu#...", "#huuh#hhuuuhhhuuhhu#...",
    "#huh#hhuuhhhhhhhhhhu#..", "#hh##hhuhhhhhuhhhhhh#..",
    ".#h##hhuhhhuh#hh##hh#..", ".#h#hhuhhh#xo#h#oo##...",
    "..##hhhhh#xooo#oooo#...", "..#hhhhhh#xoooooooo#...",
    ".#hhhhd#hh#xooooooo#...", ".#hhhdh#hh#xxobbooo#...",
    "#uhhdhh#dhh#xxooow#....", "#hhhhhd###hh######.....",
    "#hdddh#..#pswwpp#......", ".#ddh#..#ppsggsp#......",
    "..#h#..#bpwppwpsp#.....", "...#...#bbwsppspw#.....",
    "......#sp#gggggg#x#....", "......#xx#pbbppp##g....",
    "......###pbbpppss#.....", ".......#pbwpbppspp#....",
    "......#bpwwppbppss#....", "......#wwbwwwwwbww#....",
    "......#############...."
  ],c);
  // Blink once in a while.
  pixelBox(x+50,base+39,4,7,ink);
  pixelBox(x+50,base+39,2,2,pearl);
  if (t%236<7) {pixelBox(x+49,base+39,6,7,c.o);pixelBox(x+49,base+43,6,2,ink);}
  // Silver blade with a blue edge, a gold crossguard and a star.
  for(let i=0;i<19;i++) {
    const xx=x+56+i*2, yy=base+69-i*2;
    pixelBox(xx,yy-3,6,9,ink);
  }
  for(let i=0;i<19;i++) {
    const xx=x+56+i*2, yy=base+69-i*2;
    pixelBox(xx+1,yy-2,4,6,"#85cbeb");
    pixelBox(xx+1,yy-2,3,3,"#fffdf0");
  }
  pixelBox(x+93,base+28,4,5,ink);
  pixelBox(x+93,base+30,2,4,pearl);
  for(let i=0;i<8;i++) pixelBox(x+54+i*2,base+55+i*2,6,6,ink);
  for(let i=0;i<8;i++) pixelBox(x+55+i*2,base+56+i*2,4,4,gold);
  pixelBox(x+60,base+61,6,6,c.s);
  pixelBox(x+61,base+62,3,3,c.b);
  if(t%147 < 27) glint(x+90,base+34,3+Math.round(Math.sin(t%147*.11)*4),pearl);
}

function storySky(t, title) {
  brush.drawImage(skyLayer,0,0);
  // Sunlit stars blink at different rates.
  for (let i=1;i<26;i++) {
    const x=i*47%599, y=i*71%143;
    const s=Math.sin(t*.041+i*1.7);
    if(s>0) glint(x,y,Math.round(s*3), "#fff4df");
  }
  brush.drawImage(valleyLayer,0,0);
  // Bright ripples in the sun's reflection.
  for (let i=0;i<47;i++) {
    const y=237+i*13%94;
    const x=370+i*23%84+Math.sin(t*.025+i)*6;
    const l= Math.sin(t*.039+i*4.1);
    if (l>0) pixelBox(x,y,Math.floor(19*l)+2,2,"#fff4b0bf");
  }
  // Little birds fly in a loose formation.
  for(let i=0;i<5;i++) {
    const x=105+((t*.21+i*13)%346), y=182+(i*23)%11+Math.sin(i+t*.02)*4;
    const wing=Math.sin(t*.14+i)>0?-2:1;
    pixelBox(x,y,3,2,"#753c6e");
    pixelBox(x+3,y+wing,3,1,"#753c6e");
    pixelBox(x-3,y+wing,3,1,"#753c6e");
  }
  if (title) {
    brush.drawImage(blossomLayer,0,0);
    titleHero(t);
  }
}

function petalsAndLights(t) {
  // Offset each petal's start time and speed, just like our original array.
  for(let i=0;i<38;i++) {
    const y = (i*149+t*(.23+i%5*.081))%420-10;
    const x = (i*71+t*.21+30*Math.sin(t*.024+i))%640-15;
    const lean = Math.sign(Math.cos(i+t*.04));
    const size = 2+i%3;
    pixelBox(x,y,size+1,size-1,"#fc8096");
    pixelBox(x+lean*2,y-2,size,size-1,"#ffcebb");
  }
  for(let i=0;i<46;i++) {
    const x=i*113%600 + Math.cos(t*.016+i)*7, y=155+(i*79%217)+Math.sin(t*.023+i)*6;
    const glow=Math.sin(t*.044 + i*42);
    if (glow>0) {
      pixelBox(x-2,y-2,6,6,"#ffca6139");
      pixelBox(x,y,2,2,"#ffe88f");
      if(glow>.91) glint(x,y,3,pearl);
    }
  }
}

function titleScenery(t, logo) {
  storySky(t,true);
  petalsAndLights(t);
  if (!logo) return;
  const bob = Math.round(Math.sin(t*.028)*2);
  brush.drawImage(logoLayer,0,bob);
  // A travelling glint across the wordmark.
  [[93,51],[230,108],[352,56],[496,87],[303,33],[149,91]].forEach(([x,y],i) => {
    const pulse=Math.sin(t*.045+i*2.3);
    if (pulse>.34) glint(x,y+bob,Math.round(7*pulse), "#fffce6");
  });
}

// ── 5. DRAWING • CHARACTERS ──────────────────────────────────────────
// Each little picture is a grid. A dot means "leave this pixel empty".
// A letter paints a coloured square. The same dress can have three colours.
const costumes = [
  {p:"#fa4073", b:"#ff98a9", s:"#b71c58", j:"#f52b68", light:"#ffc2bb"},
  {p:"#23c9ab", b:"#a1f6ce", s:"#187888", j:"#3bf8be", light:"#91fff2"},
  {p:"#9664eb", b:"#ddafff", s:"#623baf", j:"#74eaff", light:"#dda6ff"}
];
const girl = {
  "#":"#21132e", d:"#391c3b", h:"#63274a", u:"#9c3b60", a:"#e07b88",
  e:"#512550", x:"#ed977b", o:"#ffdbb6", w:"#fffbe0", g:"#ffbe42",
  k:"#522758", v:"#8f4c85", r:"#ff777e"
};

function drawHero(t) {
  // Move only our local drawing origin. Undo it at the end of the function.
  const cx = Math.round(playerX + 12);
  const feet = Math.round(playerY + heroHeight);
  const walking = running && grounded;
  const phase = Math.floor(t / 5) % 4;
  const step = walking ? [0,1,0,-1][phase] : 0;
  const lift = !grounded ? -2 : walking ? (step === 0 ? -2 : 0) : Math.sin(t * .065) > .3 ? -1 : 0;
  const c = {...girl, ...costumes[stageIndex]};
  brush.save();
  brush.translate(cx, feet);
  brush.scale(facingRight ? 1 : -1, 1);
  if (grounded) pixelDisk(0, 0, 3, "#2e183e8c", 2, 5);
  if (shieldFrames > 0) {
    // A blinking protective halo shows the grace period after a hit.
    if (t % 10 < 3) brush.globalAlpha = .64;
    for (let i = 0; i < 9; i++) {
      const angle = t * .07 + i * .698;
      glint(Math.cos(angle) * 25, -24 + Math.sin(angle) * 29, 2, "#a5ffff");
    }
  }
  // Alternating boots. One knee rises while she jumps.
  for (const side of [-1, 1]) {
    const bent = !grounded ? (side === -1 ? 4 : 0) : step === side ? 3 : 0;
    const stride = !grounded ? 3 : step !== 0 ? 3 : 0;
    pSprite(-5 + side * (6 + stride), -12 - bent, 2, [
      ".###.", ".#o#.", ".#w#.", "#vkk#", "#hgg#", "#####"
    ], c);
  }
  brush.translate(0, lift);
  // Hair and silk stream farther behind her when running.
  const wind = running || !grounded ? 5 : 1;
  const sway = Math.round(Math.sin(t * .14) * 2);
  pSprite(-22 - wind, -43 + sway, 2, [
    ".....####...", "...##auuh#..", "..#uahhhhh#.", "..#uhhhhhd#.",
    "..#uhhddhh#.", "..#uhhhhhd#.", "...#huhhh#..", "...#huuhh#..",
    "..#hhuhhd#..", "..#hhuhhd#..", ".#uhhuhhd#..", "#huhhhhdd#..",
    "#hhhhddd#...", ".#hd##d#....", "..##..#....."
  ], c);
  for (let i = 0; i < 11; i++) {
    const x = -9 - i * 2.3;
    const y = -21 + Math.sin(t * .12 - i * .5) * 2 + i * (.85 - wind * .15);
    pixelBox(x, y, 4, 7, ink);
    pixelBox(x, y + 1, 4, 4, c.p);
    pixelBox(x, y + 1, 3, 1, c.b);
  }
  // Lacy skirt, golden belt, puff sleeves and a tiny heart brooch.
  pSprite(-14, -25, 2, [
    "....######....", "...#bpwwbp#...", "..#bpwpgspb#..", "..#wwsppspw#..",
    "..#oo#gggg#o#.", "...##bbppps##.", "...#bwbppbps#.", "..#bbppwppbss#",
    ".#wwbwwbwwbww#", ".#############"
  ], c);
  // Face framed by a sweep of chestnut hair.
  pSprite(-17, -51, 2, [
    "......######......", "....##uuaaau##....", "...#uuauuuuuhu#...",
    "..#huuuuhhhhuuh#..", ".#hhuuhhhuhhhhhh#.", ".#huuhhhuhhhhhhuh#",
    ".#hhuhhuhhhh#hhh##", ".#hhhhhhohh#o#h#o#",
    ".#hhhhh#xo#ooo#oo#", ".#hhuh#xooooooooo#", ".#hhuhooooooooooo#",
    "..#hd#xoooooooooo#", "..#hd#xxrrooooor#", "...#hg#xxoooooo#.",
    "....##.########.."
  ], c);
  // Two eyes with violet irises and tiny white reflections.
  for (const x of [-1, 11]) {
    if (t % 210 > 202) pixelBox(x, -30, 4, 2, ink);
    else {
      pixelBox(x, -34, 4, 6, ink);
      pixelBox(x, -30, 4, 2, c.e);
      pixelBox(x, -34, 2, 2, "#ffffff");
    }
  }
  pixelBox(4, -26, 4, 2, "#bf4864"); // Her little smile.
  pixelBox(8, -27, 1, 1, "#bf4864");
  pixelBox(-2, -34, 2, 2, ink);
  pixelBox(14, -34, 2, 2, ink);
  // The signature bow catches the light. A gold crown appears at the castle.
  pSprite(-27, -57 + (sway > 0 ? 1 : 0), 2, [
    ".###.....###.", "#wwb#...#bw#.", "#bbbp###pbbp#", "#bpppgggpppp#",
    "#ppsggwggspp#", "#psspgggpssp#", ".###pp#pp###.", "...#s#.#s#...", "...##...##..."
  ], c);
  if (stageIndex === 1) flowers(-14, -48, 2, pearl);
  if (stageIndex === 2) pSprite(-4, -58, 2, [
    "....g....", "g..gwg..g", "gg.ggg.gg", "gbggjbggg", ".gwgggwg.", ".#######."
  ], c);
  drawBlade(15, -15, spell ? (spell.name === "moon" ? 5 : 13) : attackFrames, t, c);
  brush.restore();
}

function drawBlade(x, y, swing, t, c) {
  // A pixel arc starts above the shoulder and ends at the opponent's feet.
  const angle = swing ? -1.05 + (14 - swing) * .111 : -.84;
  if (swing) {
    for (let i = 0; i < 21; i++) {
      const ray = angle - i * .057;
      for (let r = 35 + i * .42; r < 46; r += 2) {
        pixelBox(x + r * Math.cos(ray), y + r * Math.sin(ray), 3, 3,
            r > 43 ? pearl : c.light + (i < 9 ? "da" : "86"));
      }
    }
  }
  const length = swing ? 42 : 31;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  function bladePixel(along, across, size, colour) {
    pixelBox(x + dx * along - dy * across - size/2, y + dy * along + dx * across - size/2, size, size, colour);
  }
  for (let i = -2; i < length; i++) bladePixel(i, 0, 7, ink);
  for (let i = 6; i < length; i++) {
    bladePixel(i, 0, 4, "#87c6ff");
    bladePixel(i, -1, 2, "#fffdeb");
  }
  for (let i = -6; i < 7; i++) bladePixel(6, i, 6, ink);
  for (let i = -6; i < 7; i++) bladePixel(6, i, 3, gold);
  bladePixel(6, 0, 4, c.j);
  bladePixel(0, 0, 4, c.o);
  if (swing || t % 94 < 9) glint(x + length * dx, y + length * dy, 3, pearl);
}

const monsterInk = {
  "#":"#1b1435", d:"#322046", m:"#59417d", p:"#9762bb", b:"#b0aaff",
  w:"#fff7d7", s:"#7180b2", u:"#9dbfe1", l:"#d8ecff", g:"#ffc64c",
  r:"#e33156", a:"#ff7656", t:"#821d49", c:"#4beadc", e:"#fc8fcb"
};

function drawEnemy(enemy, t) {
  const col = monsterInk;
  brush.save();
  brush.translate(Math.round(enemy.x), Math.round(enemy.feet));
  brush.scale(enemy.dir, 1);
  const bob = Math.sin(t * .19 + enemy.left) > 0 ? -2 : 0;
  if (enemy.feet === 360) pixelDisk(0, 0, 3, "#37154288", 2, 5);
  if (enemy.type === "knight") {
    // Crimson plume, a dark visor and a short iron blade.
    for (const s of [-1,1]) {
      stepped(5*s-5, -8 + s*bob, 10, 8, 2, ink);
      pixelBox(5*s-4, -6 + s*bob, 7, 3, col.s);
    }
    pSprite(-20, -46 + bob, 2, [
      "..######..........", ".#aarrtr##........", "#arrt##rr#........",
      "#rt#...#g#........", ".##..###g####.....", "....#luuuwull#....",
      "...#lluusgsssu#...", "..#luussugsssus#..", "..#ususssguuuuu##.",
      "..#usssmgggggggg#.", "..#sss##ddddddd#..", "..#msm#ddggddgg#..",
      "...#ms#d#rrddrr#..", "...#msu#dddddd#...", "....#msuugggug#...",
      "...#rttttrrrr#....", "..#tt#ulussgsu#...", ".#rt#usssuggsm##..",
      "#tt##usm#usss#sg#.", "###..#m##mggm###..", ".....#########...."
    ], col);
    pSprite(11, -30 + bob, 2, [".......#", "......#w", ".....#wl", "....#wl#",
      "...#wl#.", ".g#wl#..", "..gg#...", ".#ggg...", "#g#..g.."], col);
  } else if (enemy.type === "cap") {
    // A spotted jumping mushroom.
    pSprite(-18, -34 + bob, 2, [
      "......######......", "....##aaarrt##....", "...#awwaarrwwr#...",
      "..#awwwarrrwwrr#..", ".#aarraarrrrrrrr#.", ".#arrrrwwwrrrwwt#.",
      "#arwwrrwwwrrrwwrt#", "#rrwwrrrrrrrrrrtt#", "#rttttttttttttttt#",
      ".##gggggggggggg##.", "...#wwwwwwwwww#...", "...#w#wwwwww#w#...",
      "...#ww##ww##ww#...", "..#ggw##ww##wgg#..", "..#gggggggggggg#..",
      "...#ttt####ttt#...", "...####....####..."
    ], col);
  } else if (enemy.type === "bat") {
    // Mirror two wings around a single body.
    for (const side of [-1,1]) {
      brush.save();
      brush.scale(side, 1);
      pSprite(4, bob ? -34 : -23, 2, bob ? [
        ".......###..", ".....##bp#..", "....#bppp##.", "...#bpppmmp#",
        "..#bpmmmd###", ".#bpmmmd#...", "#bpmddmd#...", "#pmd##d#....",
        "#md#..#.....", "###........."
      ] : [
        "....#####...", "..##bpppp##.", ".#pppmmmmpp#", "#pmmdmmmd##.",
        "#mmd##md#...", "#md#..#d#...", ".##....##..."
      ], col);
      brush.restore();
    }
    pSprite(-12, -28 + bob, 2, [
      ".##......##.", ".#p#....#p#.", ".#ep####pe#.", ".#mbbpppmm#.",
      "#bpmppmmmmd#", "#pmdmmmmddd#", "#ddccddccdd#", ".#dwwddwwd#.",
      ".#ddwrrwdd#.", "..#mdwwdm#..", "...#pmmmd#..", "....####...."
    ], col);
  } else {
    drawTitan(enemy, t);
  }
  brush.restore();
}

// ── KNIGHT TITAN • hand-drawn pixel armour ────────────────────────────
// The boss faces right in this drawing. drawEnemy mirrors him when he turns.
function drawTitan(boss, t) {
  const rage = boss.hp <= 50;
  const energy = rage ? "#ff6531" : "#30ecff";
  const c = {"#":"#150f2a", d:"#241c41", n:"#392a60", v:"#55448a", s:"#7d79b2",
    b:"#abb6e0", w:"#eefaff", m:"#7e3a59", a:"#d6793e", g:"#ffc14e", l:"#fff6aa",
    r:"#ec2a54", f:"#9f173f", h:"#55183d", x:energy, o:rage ? "#ffdb56" : "#c7ffff"};
  const bob = boss.lunging ? 5 : boss.warning ? -4 : Math.round(Math.sin(t*.068)*2);
  const stepping = boss.timer < 94 && Math.abs(playerX + 12 - boss.x) > 84;
  const stride = stepping ? Math.round(Math.sin(t*.125)*5) : 0;
  const flash = boss.flash > 4;
  if (flash) { c.b="#ffffff"; c.s="#ffdec2"; c.n="#975275"; }
  pixelDisk(0,-3,7,"#100d30be",2,9);
  // A long torn cloak flows behind the knight.
  for (let row=0; row<35; row++) {
    const flutter = Math.sin(t*.085-row*.24) * row*.26;
    const x = -38 - row*1.42+flutter, y=-114+row*3+bob;
    const length = 64 + row*.35;
    pixelBox(x-3,y,length+5,4,c["#"]);
    if (row<34) {
      pixelBox(x,y,length,3,c.h);
      pixelBox(x+2,y,6,3,c.r);
      pixelBox(x+8,y,9,3,c.f);
      pixelBox(x+23,y,11+flutter,3,c.f);
      pixelBox(x+25,y,4+flutter*.4,3,c.r);
      if (row===31 || row===32) pixelBox(x+3,y,length-6,3,c.g);
    }
  }
  // Greaves and broad sabatons. The feet move in opposite directions.
  for (const side of [-1,1]) {
    const lift = Math.min(0,side*stride);
    const hip = side*(20+stride);
    stepped(hip-16,-76,32,44,5,c["#"]);
    pixelBox(hip-12,-66,24,22,c.n);
    pixelBox(hip+5,-61,5,14,c.v);
    pixelBox(hip-11,-56,23,3,c.g);
    pSprite(side*(23+stride)-21,-49+lift,3,[
      "..#########...", ".#svvvvvvn#...", "#bsvvnnddd#...", "#bggaaaagm#...",
      ".#nnvnnnd#....", ".#bsvvnnd#....", ".#bsnvndd#....", ".#bsnnddd#....",
      ".#bsgggga#....", ".#bvanvnn##...", ".#sgmnnvvbn#..", "#nvmndnvsssb#.",
      "#naaaaggggggg#", "#dravvvvvvvv##", "##############", ".############."
    ], c);
  }
  brush.save();
  brush.translate(boss.lunging ? 6 : 0,bob);
  // Mirrored layers form the two halves of the breastplate.
  for (const side of [-1,1]) {
    brush.save();
    brush.scale(side,1);
    pSprite(-1,-122,3,[
      "##########......", "ndnnnnnnng#.....", "ssvvvssvgga#....",
      "bbsssbsganv#....", "gsbbssgavnv#....", "xgggggannd#.....",
      "xoxsmvnnvd#.....", "xxgsnnnggg#.....", "ggmsgggnvn#.....",
      "nmmnnnvsd#......", "svnnnvvnd#......", "ggggggggg#......",
      "nnnnavvvn#......", "nnnnnavvvn#.....", "vvvnnnavvnd#....",
      "ddnnnnngsvn#....", "vvvnnnngsvnd#...", "svnndddngsnn#...",
      "avvsssvvngaan#..", "gaggggggggggg#..", "mnnnnddddddd#...",
      "#ddddd######....", ".######........."
    ],c);
    // A pointed gold-edged shoulder, dark arm and steel gauntlet.
    pSprite(24,-115,3,[
      ".......##.......", "......#gl#......", "....##ggg#......", "...#bwggga##....",
      "..#wwbsgsvng#...", ".#wbbsvssnnga#..", "#bssvvvvvnnng#..", "#svvvnngggggga#.",
      "#ngggggmmnnnnn#.", "#amdnnvvvsssv#..", ".#ndnnnvvvnn#...", "..#mnnddddnd#...",
      "..#gggggggaa#...", "..#bnvnnnnvd#...", "..#bsnvnnvvd#...", "..#svvnvvnd#....",
      "..#ggggggga#....", ".#bbsssvvvn#....", ".#bvvvnnnvd#....", ".#vmvvnvndd#....",
      ".#n#ndn#nd#.....", "..########......"
    ],c);
    brush.restore();
  }
  // A glowing diamond in the centre of the chest.
  halo(0,-101,32,energy);
  for (let i=-11;i<=11;i+=2) {
    const w = 11-Math.abs(i);
    pixelBox(-w,-101+i,w*2,2,w>6 ? c.x : c.g);
  }
  glint(-1,-102,6,c.o);
  // Gold waist clasp, red scarf and the helmet's three-pointed crown.
  stepped(-10,-90,21,11,2,c.a);
  pixelBox(-7,-89,15,6,c.g);
  pixelBox(-3,-89,7,5,c.r);
  stepped(-33,-132,67,17,5,c.h);
  stepped(-31,-130,63,11,4,c.f);
  pixelBox(-24,-123,38,4,c.r);
  pSprite(-37,-189,3,[
    "...........##............", "..##......#gl#.......##..", "..#l#....#glg#......#l#..",
    "..#lg#...#lggg#....#lg#..", "..#lgg####ggag####ggga#..",
    "..#gga#bbgggaggss#ggga#..", "..#bgagssgggxggvvggagv#..", "...#bgaggggoxogggaags#...",
    "...#bsggggggxgggggags#...", "...#bbsvagaagaagavvsv#...", "...#bssvvnanggannvvvn#...",
    "...#bssaaggggggggaaav#...", "...#ssg#ddddagdddd#gv#...", "...#vsg#xxddagddxx#gn#...",
    "...#vvg#doxdagdxod#gn#...", "...#vvg#dddxagxddd#gn#...", "...#vvsgaaddgadaaagvn#...",
    "....#nsvvgadgdagvvvn#....", ".....#nssngvgvgnsvn#.....", "......##svnvgnvnn##......",
    "........#agggggga#.......", ".........#######........."
  ],c);
  // Flame-like light leaks out through the visor.
  const pulse = Math.sin(t*.13);
  for (const side of [-1,1]) {
    halo(side*13,-146,13+pulse*3,energy);
    pixelBox(side*13-3,-148,6,3,c.o);
    if (rage || boss.warning) pixelBox(side*15-7,-148,17,2,c.x);
  }
  if (boss.warning) {
    halo(1,-211,22,"#ff503d");
    stepped(-10,-223,22,25,5,"#461334");
    stepped(-8,-221,18,21,4,"#ea344c");
    lettering("!",1,-218,2,boss.timer>=120?gold:pearl);
  }
  titanSword(boss,t,c);
  brush.restore();
}

function titanSword(boss,t,c) {
  // Build the long sword from small squares along the blade's angle.
  const x=44,y=-65;
  const ready = -.76 + Math.sin(t*.07)*.034;
  let angle = ready;
  if (boss.warning) angle = ready - .67 * Math.min(1,(boss.timer-94)/25);
  if (boss.lunging) angle = -1.43 + 1.81 * Math.min(1,(boss.timer-140)/5);
  if (boss.timer>=155) angle = .38 + (ready-.38) * Math.min(1,(boss.timer-155)/28);
  const dx=Math.cos(angle),dy=Math.sin(angle);
  function metal(i,offset,size,tint) {
    pixelBox(x+dx*i-dy*offset-size/2,y+dy*i+dx*offset-size/2,size,size,tint);
  }
  if (boss.lunging) {
    for(let j=0;j<44;j++) {
      const a=angle-j*.035;
      const r=110-j*.18;
      pixelBox(x+Math.cos(a)*r-4,y+Math.sin(a)*r-4,9,9,"#ff7954b5");
      pixelBox(x+Math.cos(a)*r,y+Math.sin(a)*r,4,4,"#fff3b8");
    }
  }
  const glow=boss.warning ? "#ff634a" : c.x;
  const point=x+105*dx, tipY=y+105*dy;
  if (boss.warning) halo(point,tipY,42,glow);
  for (let i=-15; i<=105; i+=2) metal(i,0,i<16?11:i<95?21:Math.max(5,21-(i-95)*1.6),ink);
  for (let i=-13; i<16; i+=3) metal(i,0,6,i%2?c.g:c.a);
  for (let i=18; i<=101; i+=2) {
    const w=Math.min(15,Math.max(3,15-(i-90)));
    metal(i,0,w,c.s);
    metal(i,-w*.22,w*.54,c.w);
    metal(i,w*.26,w*.25,c.v);
  }
  for (let i=23;i<93;i+=2) metal(i,0,4,glow);
  for (let i=35;i<=80;i+=15) metal(i,0,5,c.o);
  for (let i=-19;i<=19;i++) metal(14+Math.abs(i)*.25,i,9,ink);
  for (let i=-18;i<=18;i++) metal(14+Math.abs(i)*.25,i,5,c.g);
  metal(15,0,14,c.a);
  metal(15,0,10,c.g);
  metal(15,0,6,glow);
  metal(-13,0,8,c.g);
  if (boss.warning || t%120<16) glint(point,tipY,5,pearl);
}

// Red dashes show the reach of the next attack while the sword is raised.
function dangerStrip(boss) {
  if (!boss.warning || boss.hp <= 0) return;
  const start = boss.dir > 0 ? boss.x + 23 : boss.x - 190;
  pixelBox(start,354,167,6,"#ff375986");
  for (let i=0; i<14; i++) {
    pixelBox(start+i*12,356,7,3,(gameFrame+i)%12<6 ? "#ff545a" : "#ffcd7b");
  }
}

function showWave() {
  if (!wave) return;
  halo(wave.x,344,30,"#ff6737");
  for(let i=0;i<10;i++) {
    const y = 354-(9-i)*3;
    const x = wave.x - wave.dir*i*4;
    pixelBox(x-4,y,10,360-y,"#ff4952");
    pixelBox(x-2,y+2,6,358-y,"#ffad43");
    pixelBox(x-2,y+1,4,4,pearl);
  }
}

// Tiny five-petal blossoms spiral out of the hero's sword.
function showMagic() {
  if (!spell) return;
  const {x,y,dir,age,name} = spell;
  const tint=spells[name].colour;
  const fade=Math.min(1,(27-age)/12);
  brush.save();
  brush.globalAlpha=fade;
  if (name === "petal") {
    const radius = petalRadius * (1 - Math.pow(1-Math.min(1,age/19),3));
    halo(x,y,83,"#ff668c");
    for (let arm=0;arm<5;arm++) {
      for (let j=0;j<22;j++) {
        const angle = arm*Math.PI*.4 + age*.109 - j*.034;
        const r=radius*(1-j*.009);
        const px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r;
        pixelBox(px-3,py-2,7,5,"#ff437c94");
        pixelBox(px,py,4,3,j<12?pearl:tint);
        if(j===0) glint(px,py,6,pearl);
      }
    }
    for (let i=0;i<24;i++) {
      const angle = i*2.4+age*.046;
      const r = radius * (.26 + (i%8)*.097);
      const a=x+Math.cos(angle)*r, b=y+Math.sin(angle)*r;
      if (i%3===0) {
        for(let j=0;j<5;j++) {
          const turn=j*1.257+age*.087;
          const ax=a+Math.cos(turn)*5, by=b+Math.sin(turn)*5;
          pixelBox(ax-3,by-3,7,7,"#e33177");
          pixelBox(ax-2,by-3,5,5,j%2?"#fff2e7":"#ffbbd7");
        }
        pixelBox(a-2,b-2,5,5,gold);
      } else {
        pixelBox(a,b,7,3,"#ff629d");
        pixelBox(a+2,b-2,4,3,pearl);
      }
    }
  } else {
    // The beam stays level with the point where we fired it.
    brush.translate(x,y);
    brush.scale(dir,1);
    const radius=10+Math.floor(Math.sin(age*.28)*3);
    for(let i=0;i<beamLength;i+=4) {
      const w=Math.min(4,beamLength-i);
      const edge = radius + Math.sin(i*.103+age*.66)*3;
      pixelBox(i,-edge-6,w,edge*2+12,"#4aaffc4a");
      pixelBox(i,-edge,w,edge*2,"#198ae1");
      pixelBox(i,-edge+3,w,edge*2-5,tint);
      pixelBox(i,-3,w,6,"#fffeef");
      if(i%12===0) {
        pixelBox(i,Math.sin(i*.038+age*.45)*16,9,3,"#cdfaff");
        pixelBox(i,Math.cos(i*.04+age*.44)*19,8,2,"#b2baff");
      }
    }
    for (let k=0;k<18;k++) {
      const px = (17*k+age*10)%(beamLength-5);
      glint(px,Math.sin(k*7.4+age*.08)*27,k%3+1,pearl);
    }
    for (let i=0;i<56;i++) {
      const a=i*.112+age*.062;
      pixelBox(16+Math.cos(a)*12,Math.sin(a)*35,3,3,"#dbfcff");
    }
    halo(19,0,36,tint);
    glint(20,0,17,pearl);
  }
  brush.restore();
}

function paintDamage() {
  for (const hit of damageLabels) {
    const caption = "-" + hit.loss;
    const x = Math.round(hit.x);
    const y = Math.round(hit.y - hit.age*1.5);
    const size = hit.loss > swordDamage ? 3 : 2;
    const wide = caption.length*6*size;
    stepped(x-wide/2-4,y-4,wide+8,size*7+8,4,"#190f32e6");
    lettering(caption,x,y,size,hit.colour);
  }
}

// ── PAINTING THE THREE WORLDS ─────────────────────────────────────────
// The distant sky stands still. Trees move more slowly than our boots.
// This effect is called parallax. It makes the world feel deep.
let farView, treeView, groundView;
const gardenRoses = ["#782e64","#b94370","#e66186","#ff97a5","#ffd9b9"];
const deepLeaves = ["#12163e","#203361","#20517b","#267394","#369b99"];
const mistLeaves = ["#28204b","#463060","#64417d","#8e5085","#cf698b"];

function prepareStage() {
  artSeed = 451 + stageIndex * 889;
  farView = stageIndex === 0 ? null : makeLayer(stageIndex === 1 ? forestSky : castleSky);
  const stripWidth = Math.ceil(600 + (stage.width - 600) * .48);
  treeView = makeLayer(() => {
    if (stageIndex === 0) flowerPath(stripWidth);
    if (stageIndex === 1) forestPath(stripWidth);
    if (stageIndex === 2) castlePath(stripWidth);
  }, stripWidth);
  // Platforms move, so we keep them separate from this still image.
  groundView = makeLayer(paintGround, stage.width);
}

// A soft pool of light for the moon, fireflies and enchanted lanterns.
function halo(x, y, size, colour) {
  const glow = brush.createRadialGradient(x,y,1,x,y,size);
  glow.addColorStop(0,colour + "99");
  glow.addColorStop(1,colour + "00");
  pixelBox(x-size,y-size,size*2,size*2,glow);
}

function flowerPath(w) {
  // Rolling hedges and small twisting cherry trees on the near bank.
  for (let x = 0; x < w; x += 4) {
    const h = Math.floor(310 + Math.sin(x * .016)*14 + Math.sin(x * .039)*6);
    pixelBox(x,h,4,400-h,"#604275");
    if (scatter(6) === 0) pine(x,h+5,16+scatter(34),"#714e85","#9c6492");
  }
  for (let x = 12; x < w + 80; x += 448 + scatter(126)) {
    const y = 120 + scatter(60);
    branch(x,341,x+26,256,17);
    branch(x+24,264,x+8,y,13);
    branch(x+22,235,x+65,y+22,9);
    branch(x+65,y+22,x+98,y+6,5);
    branch(x+10,y+60,x-58,y+12,7);
    branch(x+10,y+17,x+34,y-32,6);
    for (const [dx,dy,r] of [[-48,8,53],[2,-7,65],[87,3,42],[48,-31,46],[96,23,27]]) {
      spray(x+dx,y+dy,r,gardenRoses);
    }
    // Hanging cherry clusters and a tiny pair of lanterns.
    for (const dx of [-58,66]) {
      pixelBox(x+dx,y+27,2,46,"#833453");
      stepped(x+dx-7,y+64,16,22,4,"#9f3859");
      stepped(x+dx-5,y+66,12,17,4,"#ffa85e");
      pixelBox(x+dx-1,y+67,4,14,"#fff2a8");
      pixelBox(x+dx-2,y+86,6,4,"#e06978");
    }
  }
  for (let x = 0; x < w + 44; x += 33 + scatter(53)) {
    spray(x,326+scatter(19),26+scatter(24),mistLeaves);
    if (scatter(3) === 0) spray(x+27,344,16+scatter(12),gardenRoses);
  }
}

function forestSky() {
  stripeSky(0,400,["#0e123e","#244786","#3d91ae","#77d9cc","#214478","#111235"]);
  halo(318,182,182,"#94ffe9");
  // Faded trunks and light shafts in the mist behind the waterfall.
  for (let i = 0; i < 28; i++) {
    const x = scatter(610);
    pixelBox(x,0,5 + scatter(14),272,"#272e632b");
    for (let j = 0; j < 30; j++) pixelBox(x-j*2,140-j*2,7,4,"#272e6318");
  }
  for (const x of [136,206,247,395,463]) {
    for (let y=0; y<270; y+=3) pixelBox(x-y*.43,y,14+scatter(5),3,"#a2fffc13");
  }
  for (let x = 0; x < 600; x += 4) {
    const y = 232 + 16 * Math.sin(x * .03);
    pixelBox(x, y, 4, 48, "#266183");
    if (scatter(2)===1) pine(x,y+7,29+scatter(61),"#286b89","#347e90");
  }
  for (const [x,y,w] of [[0,164,133],[105,201,101],[370,183,111],[440,137,160]]) {
    pixelBox(x,y,w,280-y,"#294373");
    for (let k = x; k < x+w; k += 17) {
      pixelBox(k,y,14,55+scatter(60),"#253968");
      pixelDisk(k,y,9+scatter(9),"#27748b");
      if (scatter(2)) pine(k,y,27+scatter(61),"#244374","#286589");
    }
    // Pale turquoise seams in the rock become a waterfall.
    const lip = x + w * .56;
    pixelBox(lip, y-3, w*.31, 286-y, "#55bcbf");
    for (let i = 0; i < w*.3; i += 3) {
      pixelBox(lip+i,y-4,2,285-y,scatter(2) ? "#a2f3db" : "#72d7d0");
      pixelDisk(lip+i,282+scatter(6),4+scatter(6),"#9febd3");
    }
  }
  stripeSky(285,400,["#55bdb4","#296c8c","#10183c"]);
  for (let i=0; i<230; i++) pixelBox(scatter(600),285+scatter(66),6+scatter(30),2,"#95f3d77c");
}

// Each cap has a luminous rim, pale spots and shaded gills.
function fairyCap(x,floorY,size,purple) {
  const y = floorY - size * 1.47;
  const [shadow,mid,light] = purple ? ["#5c3690","#aa57bc","#ffc5ed"] : ["#126589","#27bbc5","#aaffdc"];
  halo(x,y,size*2.2,mid);
  for (let i = 0; i <= size * 1.5; i += 2) {
    const stalk = x + Math.sin(i / size * 3) * size * .19;
    pixelBox(stalk-size*.18,y+i,size*.38,3,shadow);
    pixelBox(stalk-size*.08,y+i,size*.14,3,mid);
    pixelBox(stalk-size*.15,y+i,size*.06,3,light);
  }
  pixelDisk(x,y,size*.22,shadow,2,4.68);
  for (let i=0; i<size*1.7; i+=5) pixelBox(x-size*.85+i,y-2,2,size*.15,mid);
  for (let i=0; i < size*.64; i+=2) {
    const reach = Math.round(Math.sqrt(1 - (i/(size*.65))**2) * size);
    pixelBox(x-reach,y-i-2,reach*2,2,i<4 ? light : mid);
    if (i>=4) pixelBox(x+reach*.43,y-i-1,reach*.56,2,shadow);
  }
  for (const [dx,dy] of [[-.46,-.36],[-.08,-.5],[.46,-.29],[-.73,-.21]]) {
    pixelDisk(x+dx*size,y+dy*size,Math.max(2,Math.round(size*.072)),light,2,1.43);
  }
}

function forestPath(w) {
  for (let x = 24; x < w + 140; x += 321 + scatter(120)) {
    // Crooked trees behind the playing area.
    for (let y = 0; y < 368; y += 3) {
      const a = x + Math.sin(y*.023) * 14;
      const r = 19 + Math.max(0,y-270)*.48 + Math.max(0,160-y)*.16;
      pixelBox(a-r,y,r*2,3,"#161639");
      pixelBox(a-r+3,y,r*.43,3,"#30204c");
      pixelBox(a+r*.23,y,r*.39,3,"#2c2559");
      pixelBox(a+r*.81,y,r*.2,3,"#304374");
      if (y%17>2) pixelBox(a+r*.84,y,r*.065,3,"#3c6191");
      if (y < 220) pixelBox(a+(219-y)*.78,y,8+(212-y)*.18,3,"#1a1b40");
    }
    for (let i = 0; i < 5; i++) {
      const v = x-99 + scatter(241);
      const l = 90+scatter(115);
      pixelBox(v,0,2,l,"#12344a");
      for (let y = 41; y<l-16; y+=12) {
        pixelBox(v-6,y,6,4,"#21616f");
        pixelBox(v+2,y+6,6,5,"#288785");
      }
      halo(v,l,26,"#41ffd4");
      stepped(v-4,l-3,10,14,4,"#33bda9");
      pixelBox(v-2,l,5,8,"#c9fff1");
    }
    fairyCap(x+28,326,47+scatter(26),true);
    fairyCap(x+74,344,32+scatter(13),false);
    fairyCap(x-38,346,38+scatter(26),false);
    fairyCap(x-55,289,25,true);
  }
  for (let x = 0; x < w+65; x+=56) {
    spray(x,12+scatter(50),46+scatter(32),deepLeaves);
    spray(x,355+scatter(8),28+scatter(18),deepLeaves);
    if (scatter(3) === 0) fairyCap(x+6,360,14+scatter(12),true);
  }
}

function castleSky() {
  stripeSky(0,400,["#10123c","#312669","#6f57a5","#c277b4","#53468a","#191742"]);
  for (let i=0; i<220; i++) pixelBox(scatter(600),scatter(240),2,2,"#e5dafea6");
  halo(394,117,123,"#fcdeff");
  pixelDisk(394,117,54,"#ffeffd48");
  pixelDisk(394,117,45,"#eddefa");
  pixelDisk(396,115,41,"#fff6d8");
  for (let i=0; i<16; i++) pixelDisk(375+scatter(35),90+scatter(51),3+scatter(6),"#ecd9f035");
  cloudBank(373,160,13,["#edafe1","#956cbd","#6452a6"]);
  cloudBank(-22,131,16,["#bf96d5","#8060b3","#524b93"]);
  for (let i=0; i<30; i++) {
    pixelBox(scatter(600),65+scatter(150),25+scatter(112),1+scatter(3),"#ffaee72e");
  }
  ridge(226,33,"#735b9d",.3,true);
  // A city of tapering blue spires at several distances.
  for (let i=0;i<2;i++) {
    for (let x=-8; x<618; x+=23+scatter(46)) {
      const base=294+i*33;
      const w=14+scatter(25)+i*15;
      const y=base-62-scatter(81);
      const roof=23+scatter(54);
      const wall=i===0?"#52488a":"#372e75";
      const shadow=i===0?"#463779":"#27245b";
      pixelBox(x,y,w,base-y,wall);
      pixelBox(x+w*.55,y,w*.45,base-y,shadow);
      for (let yy=0; yy<roof; yy+=2) {
        const d = 1 + Math.floor(w*.66*(yy/roof)**1.5);
        pixelBox(x+w/2-d,y-roof+yy,d*2,3,shadow);
        pixelBox(x+w/2-d,y-roof+yy,3,3,"#9c71b4");
      }
      pixelBox(x-3,y,w+6,5,"#5e529b");
      pixelBox(x+w/2-1,y-roof-5,2,5,gold);
      for (let wy=y+11; wy<base; wy+=18) {
        for (let wx=x+5; wx<x+w-4; wx+=9) {
          stepped(wx,wy,4,8,2,scatter(4)===1?"#ffbe99":shadow);
        }
      }
    }
    pixelBox(0,293+i*33,600,108,i?"#1b1a4c":"#453a80");
  }
}

function castlePath(w) {
  // Battlements, inset windows and banners stitched in gold.
  for(let x=0;x<w+24;x+=36) {
    pixelBox(x,307,36,83,"#282051");
    pixelBox(x,293,21,22,"#292157");
    pixelBox(x,293,21,4,"#7963a0");
    pixelBox(x,311,36,4,"#493a7c");
    pixelBox(x+3,319,29,18,"#32285d");
    pixelBox(x+3,337,29,2,"#221943");
  }
  for(let x=28;x<w+70;x+=476) {
    for (let y=0;y<335;y+=22) {
      pixelBox(x-35,y,70,22,"#211a48");
      pixelBox(x-32,y+1,56,20,"#37275f");
      pixelBox(x-10,y+1,36,19,"#42306d");
      pixelBox(x+30,y,5,20,"#694e89");
      pixelBox(x-31+((y/22)%2)*29,y,3,22,"#261e50");
      if (y<146) {
        const d = Math.round((146-y)**2/130);
        pixelBox(x-35-d,y,75+d*2,22,"#231a4c");
        pixelBox(x+35+d,y,6,22,"#7a629d");
      }
    }
    for (const side of [-1,1]) {
      const a = x+side*80;
      pixelBox(a-19,0,38,121,"#651e51");
      pixelBox(a-16,0,32,123,"#aa2a62");
      pixelBox(a-13,0,26,123,"#85215a");
      for(let i=0;i<18;i+=2) pixelBox(a-18+i,120+i,36-i*2,2,"#93295b");
      pixelBox(a-19,58,38,4,"#ffac70");
      glint(a-1,89,11,"#f4a760");
      glint(a-1,89,5,"#fff4be");
    }
    for(let i=0;i<2;i++) {
      const a=x-19+i*22;
      stepped(a-3,134,23,98,11,"#1a1640");
      stepped(a,137,16,92,7,"#8b5789");
      stepped(a+2,140,12,86,7,"#f3a575");
      pixelBox(a+5,151,5,67,"#ffecb0");
      pixelBox(a+6,141,3,85,"#753b67");
      for(let y=160; y<230; y+=23) pixelBox(a,y,16,3,"#753b67");
      halo(a+6,188,44,"#fc9372");
    }
    for(let y of [122,230,301]) {
      pixelBox(x-40,y,81,13,"#171539");
      pixelBox(x-39,y+1,78,7,"#49386c");
      pixelBox(x-37,y+1,76,2,"#8276a9");
    }
  }
}

function paintScene() {
  if (stageIndex === 0) storySky(gameFrame, false);
  else brush.drawImage(farView, 0, 0);
  brush.drawImage(treeView, -Math.round(cameraX*.48), 0);
  // A hint of mist pushes the treeline away from the playable path.
  pixelBox(0,0,600,400,["#eb95a418","#1610411f","#39205716"][stageIndex]);
  if (stageIndex === 0) petalsAndLights(gameFrame);
  else {
    for (let i=0; i<73; i++) {
      const x = ((i*1537 + gameFrame*.14 - cameraX*.25 + 1250) % 625) + 8*Math.sin(gameFrame*.025+i);
      const y = i*227%338 + Math.sin(gameFrame*.036+i*5)*11;
      const pulse = Math.sin(gameFrame*.04+i*3.91);
      if (pulse<-.04) continue;
      const light = stageIndex===1 ? "#cfff78" : "#f4ecff";
      if (stageIndex===1) pixelDisk(x,y,6,light+"21");
      pixelBox(x,y,2,2,light);
      if (pulse>.84) glint(x,y,2,light);
    }
  }
}

// ── PLATFORMS, TREASURE AND HAZARDS ──────────────────────────────────
const ledgeColours = [
  ["#281934","#703859","#38604a","#69ae52","#c8ef77"],
  ["#100e32","#342758","#11616d","#1ca789","#9cffe2"],
  ["#161334","#45376b","#514772","#9785c0","#e1cbff"]
];

function paintGround() {
  const c = ledgeColours[stageIndex];
  // Draw solid paths between the gaps. The final empty gap ends the path.
  let left = 0;
  for (const [x,w] of [...stage.gaps,[stage.width,0]]) {
    const length = x-left;
    pixelBox(left,360,length,40,c[0]);
    for (let y=370; y<400; y+=13) {
      for (let k=left; k<x-3;) {
        const ww = Math.min(x-k-2,stageIndex===2 ? 32 : 10+scatter(25));
        pixelBox(k+2,y,ww,11,c[1]);
        pixelBox(k+3,y+2,ww-2,9,stageIndex===0?"#512644":stageIndex===1?"#251744":"#332858");
        if (scatter(3)===0) pixelBox(k+2,y+2,ww*.35,3,c[1]);
        k += ww+2;
      }
    }
    pixelBox(left,360,length,14,c[2]);
    pixelBox(left,360,length,7,c[3]);
    pixelBox(left,360,length,3,c[4]);
    for (let k=left+3; k<x-9; k+=5) {
      if (stageIndex === 2) {
        if ((k-left)%25===3) {
          pixelBox(k,362,2,10,c[2]);
          pixelBox(k+2,362,3,8,c[4]);
        }
        continue;
      }
      const h = 4+scatter(9);
      pixelBox(k,366,6,h,c[2]);
      pixelBox(k,363,5,h*.7,c[3]);
      if (scatter(3)) pixelBox(k,355+scatter(5),2,7,c[3]);
      if (scatter(9)===1) {
        pixelBox(k,350,2,10,c[2]);
        flowers(k+1,349,2,stageIndex===0 ? ["#ffd7db","#ff789d",pearl][scatter(3)] : "#bda5ff");
      }
    }
    if (w > 0) {
      // Mark both sides of a pit with red warning stripes.
      for (const k of [x-12,x+w]) {
        pixelBox(k,360,12,5,"#fb6556");
        pixelBox(k+3,360,5,5,"#ffe381");
      }
      pixelBox(x,386,w,14,"#e9405c");
      for (let j=0;j<w;j+=6) pixelBox(x+j,383+scatter(6),6,5,"#ff994d");
    }
    left=x+w;
  }
  for (const [x,w] of stage.spikes) {
    pixelBox(x,355,w,5,ink);
    const count = Math.round(w/16);
    for (let i=0; i<count; i++) {
      const tip = x+(i+.5)*w/count;
      for(let j=0;j<10;j++) {
        const s = Math.floor(j*.79);
        pixelBox(tip-s-2,338+j*2,4+s*2,2,"#4c1238");
        if (j>0) pixelBox(tip-s,338+j*2,2*s+1,2,"#ed3159");
        if (j>1) pixelBox(tip-s,338+j*2,s,2,"#ff896e");
      }
      pixelBox(tip-1,340,2,5,pearl);
    }
  }
}

function drawLedge(platform) {
  const [x, baseY, w, lift] = platform;
  const y = platformY(platform,gameFrame);
  const c = ledgeColours[stageIndex];
  if (lift) {
    // Dotted chains indicate the full range of a moving lift.
    for (const a of [x+9,x+w-10]) {
      for (let i=baseY-lift; i<baseY+lift; i+=8) pixelBox(a,i,2,5,"#fff3db85");
      pixelBox(a-2,baseY-lift,6,3,gold);
    }
  }
  stepped(x+3,y+5,w-6,18,6,c[0]);
  stepped(x+6,y+5,w-12,15,5,c[1]);
  for(let j=x+10;j<x+w-16;j+=18) {
    pixelBox(j,y+13,13,3,c[0]);
    pixelBox(j+4,y+17,7,3,c[0]);
    if (stageIndex<2 && (j-x)%36===10) {
      const h=8 + j%19;
      pixelBox(j+1,y+18,2,h,c[2]);
      pixelBox(j+3,y+18,2,h,c[3]);
      pixelBox(j+5,y+19+h*.5,4,4,c[3]);
      pixelBox(j-3,y+18+h,6,4,c[2]);
    }
  }
  stepped(x-2,y-1,w+4,13,3,c[0]);
  stepped(x,y,w,10,2,c[2]);
  pixelBox(x+1,y+1,w-2,5,c[3]);
  pixelBox(x+2,y,w-4,3,c[4]);
  for (const a of [x+8,x+w-9]) {
    pixelBox(a-3,y+4,6,6,ink);
    pixelBox(a-2,y+4,4,4,gold);
    pixelBox(a-2,y+4,2,2,pearl);
  }
  if (lift) {
    const mid = x + w/2;
    stepped(mid-11,y+3,22,14,3,ink);
    lettering(Math.cos(gameFrame*.037)>0 ? "↓" : "↑",mid,y+6,1,gold);
  }
}

function drawOrb(orb) {
  const x = orb[0], y = orbY(orb);
  for(let j=orb[1]-75; j<orb[1]+75; j+=8) pixelBox(x-1,j,2,3,"#ff8979aa");
  for (let i=0;i<8;i++) {
    const a=gameFrame*.064 + i*Math.PI/4;
    const ax = Math.cos(a), ay = Math.sin(a);
    pixelBox(x+ax*13-4,y+ay*13-4,8,8,"#410e39");
    pixelBox(x+ax*14-2,y+ay*14-2,5,5,"#ffb994");
  }
  pixelDisk(x,y,14,"#410e39");
  pixelDisk(x,y,11,"#fa324d");
  pixelDisk(x,y,8,"#96143a");
  glint(x-1,y-1,5,"#fff2a0");
}

function drawFlag(x, active) {
  const c=active ? "#45efcb" : "#f65389";
  stepped(x-11,351,24,10,3,ink);
  pixelBox(x-3,276,6,82,ink);
  pixelBox(x-1,277,2,79,gold);
  glint(x-1,276,4,gold);
  for(let i=0;i<36;i+=2) {
    const y = 283+Math.sin(i*.15+gameFrame*.074)*2;
    const h = 23 - Math.max(0,i-24)*.66;
    pixelBox(x+i+3,y,3,h+3,ink);
    pixelBox(x+i+3,y+2,2,h-1,c);
    pixelBox(x+i+3,y+2,2,2,"#fff3c1");
  }
  glint(x+16,294,5,active ? "#12536b":pearl);
  if (active) glint(x+16,295,2,pearl);
}

function drawGate() {
  const x=stage.width-61;
  const open = score>=stage.goal && !wardenAlive();
  const magic=open ? "#57ffc9" : "#a761ba";
  halo(x,305,83,magic);
  // Nested stone arches surround the door.
  for (const [r,colour] of [[50,ink],[46,"#9f79a4"],[41,"#4d336f"],[35,gold],[32,ink],[29,"#402967"]]) {
    pixelDisk(x,290,r,colour);
    pixelBox(x-r,290,r*2,70,colour);
  }
  if (open) {
    for (let r=26;r>0;r-=3) {
      pixelDisk(x,290,r,r>19 ? "#5c85cf" : r>12 ? "#56cde5":"#b0fff0");
      pixelBox(x-r,290,r*2,70,r>19 ? "#5c85cf" : r>12 ? "#56cde5":"#b0fff0");
    }
    for (let i=0;i<11;i++) glint(x-22+i*13%41,352-(gameFrame*.64+i*19)%70,2,pearl);
    lettering("→",x,302,3,ink);
  } else {
    for(let i=-20;i<=20;i+=10) pixelBox(x+i,270,4,90,"#211635");
    pSprite(x-12,298,3,["..gggg..",".g....g.",".g....g.","gggggggg","gwwggggg","ggg##ggg","ggg##ggg","gggggggg"],{g:gold,w:pearl,"#":ink});
  }
  for(const a of [x-40,x+40]) {
    pixelBox(a-8,282,16,77,"#754e8d");
    pixelBox(a-6,284,4,72,"#c894b4");
    for(const y of [282,343,352]) {
      stepped(a-12,y,24,10,2,ink);
      pixelBox(a-10,y+1,20,5,"#ab769c");
      pixelBox(a-9,y+1,18,2,gold);
    }
  }
  stepped(x-11,241,22,23,6,ink);
  glint(x-1,251,7,magic);
  glint(x-1,251,3,pearl);
  const text = open ? "ENTER" : wardenAlive() ? "TITAN" : stage.goal + " COINS";
  stepped(x-42,210,84,21,4,ink);
  lettering(text,x,217,1,open?"#97ffce":gold);
}

function paintPlayfield() {
  paintScene();
  // Everything under this translation uses the world's full X coordinates.
  brush.save();
  brush.translate(-Math.round(cameraX),0);
  brush.drawImage(groundView,0,0);
  const visible = x => x > cameraX - 160 && x < cameraX + width + 100;
  if (!duelMode) {
    for (const platform of stage.platforms) if (visible(platform[0])) drawLedge(platform);
    for (const flag of stage.flags) if (visible(flag)) drawFlag(flag, flag <= checkpoint);
    if (visible(stage.width-61)) drawGate();
    for (const [x,w] of stage.gaps) {
      for (let i=0; i<7; i++) {
        const y=393-(gameFrame*.44+i*9)%20;
        pixelBox(x+((i*39)%w),y,3,3,"#ffe28e");
      }
    }
    for (const orb of stage.orbs) if (visible(orb[0])) drawOrb(orb);
    stage.coins.forEach((coin,i) => {
      if (!collected[i] && visible(coin[0])) {
        const x = coin[0];
        const y = Math.round(coinHeight(coin) + Math.sin(gameFrame*.074+i)*3);
        halo(x,y,21,"#ffd343");
        drawMedallion(x,y);
        if ((i*31 + gameFrame)%80<34) glint(x+6,y-8,3,pearl);
      }
    });
  }
  for (const enemy of enemies) {
    if (enemy.hp > 0 && visible(enemy.x)) {
      if (enemy.type === "warden") dangerStrip(enemy);
      drawEnemy(enemy, gameFrame);
    }
  }
  showWave();
  showMagic();
  drawHero(gameFrame);
  for (const s of sparks) {
    if (s.life > 12) glint(s.x,s.y,2,s.colour);
    else pixelBox(s.x,s.y,3,3,s.colour);
  }
  paintDamage();
  brush.restore(); // HUD coordinates start at the left of the canvas again.
}

// ── ORIGINAL MUSIC • "Petals on the Lake" ───────────────────────────────
// Web Audio plays the tune inside the browser. There is no MP3 download.
// The music switch and the sound-effects switch are independent.
let musicOn = true;
let effectsOn = true;
let speaker = null;
let musicBuffer = null;
let musicStage = -1;
let musicPlayer = null;
let musicGain = null;
let songPosition = 0;
let songStart = 0;
let audioGesture = false;

function audioReady() {
  return audioGesture && speaker !== null;
}

function unlockSound() {
  // Call only from a real click, tap or key press. This lets the player
  // decide when to hear the first note and works with browser autoplay rules.
  const AudioDevice = window.AudioContext || window.webkitAudioContext;
  if (!AudioDevice) return;
  try {
    if (!speaker) speaker = new AudioDevice();
    if (speaker.state === "suspended" || speaker.state === "interrupted") {
      speaker.resume().catch(()=>{audioGesture=false;});
    }
    if (!audioGesture) {
      audioGesture = true;
      syncMusic();
    }
  } catch { audioGesture = false; } // A silent device should never stop play.
}

function syncMusic() {
  // Put a bookmark in the melody while paused, muted, hidden or at an ending.
  if (!audioReady()) return;
  const inTitle = gameState === "menu" || gameState === "stages" ||
    ((gameState === "options" || gameState === "help") && returnTo === "menu");
  const shouldPlay = !document.hidden && musicOn && (inTitle || gameState === "playing");
  // Change arrangements when arriving in a new world.
  const wanted = inTitle ? 0 : stageIndex;
  if (shouldPlay && wanted !== musicStage) {
    if (musicPlayer) {
      musicGain.gain.setTargetAtTime(0,speaker.currentTime,.03);
      musicPlayer.stop(speaker.currentTime+.15);
      musicPlayer = null;
    }
    musicStage = wanted;
    musicBuffer = null;
    songPosition = 0;
  }
  if (shouldPlay && !musicPlayer) {
    // Make the music only once, then loop the finished bar sequence.
    if (!musicBuffer) musicBuffer = makeSong(speaker);
    const now = speaker.currentTime;
    musicPlayer = speaker.createBufferSource();
    musicPlayer.buffer = musicBuffer;
    musicPlayer.loop = true;
    musicGain = speaker.createGain();
    musicGain.gain.value = 0;
    musicPlayer.connect(musicGain);
    musicGain.connect(speaker.destination);
    musicPlayer.start(now, songPosition);
    songStart = now - songPosition;
  }
  if (!musicPlayer) return;
  // A tiny fade prevents clicks when entering and leaving a menu.
  const now = speaker.currentTime;
  musicGain.gain.setTargetAtTime(shouldPlay ? (inTitle ? .74 : .58) : 0, now, .018);
  if (!shouldPlay) {
    songPosition = (now - songStart) % musicBuffer.duration;
    musicPlayer.stop(now + .1);
    musicPlayer = null;
  }
}

// Each number is a pitch. The number 69 is concert A, or 440 Hz.
function noteHz(note) {
  return 440 * Math.pow(2,(note - 69)/12);
}

function makeSong(device) {
  // Sixteen bars in D major. Each row contains eight eighth-note beats.
  // 0 = silence, -1 = hold the previous note for one extra beat.
  let tune = [
    [74,-1,78,81,-1,83,81,78], [76,-1,-1,73,76,-1,81,0],
    [78,-1,74,76,78,81,-1,78], [79,-1,-1,78,76,-1,74,0],
    [71,74,76,-1,79,-1,78,76], [73,76,78,-1,81,-1,78,0],
    [79,-1,83,-1,81,79,78,74], [76,-1,-1,0,69,73,76,81],
    [86,-1,85,81,-1,78,76,74], [73,-1,76,81,85,-1,83,81],
    [83,-1,81,78,74,-1,78,81], [79,-1,-1,0,74,76,78,79],
    [83,-1,86,-1,88,86,83,79], [81,-1,85,-1,86,85,81,78],
    [79,-1,78,74,76,-1,73,69], [74,-1,-1,-1,0,69,71,73]
  ];
  // Each chord stores one bass note and four notes for the accompaniment.
  const D=[38,57,62,66,69], A=[45,57,61,64,69], Bm=[35,54,59,62,66];
  const G=[43,55,59,62,67], Em=[40,55,59,64,67], Fm=[42,54,57,61,66];
  let harmony=[D,A,Bm,G,Em,Fm,G,A,D,A,Bm,G,Em,Fm,G,D];
  let eighth = .30;
  if (musicStage === 1) {
    // "Lantern Song" alternates airy notes with space for their echoes.
    eighth = .34;
    tune = [
      [71,-1,78,0,81,-1,78,76], [74,-1,0,71,78,-1,76,0],
      [79,83,-1,0,78,76,-1,71], [73,-1,76,-1,81,0,78,76],
      [74,-1,78,83,-1,81,78,0], [79,-1,-1,74,71,-1,74,0],
      [76,-1,79,83,81,-1,79,76], [78,-1,-1,0,73,76,73,0]
    ];
    harmony=[Bm,G,Em,A,Bm,G,Em,Fm];
  }
  if (musicStage === 2) {
    // "Titan's March" uses shorter notes and a faster pulse.
    eighth = .228;
    tune = [
      [71,71,74,78,-1,74,71,73], [74,74,78,83,-1,81,78,74],
      [76,76,79,83,-1,79,76,74], [73,-1,78,81,78,-1,76,73],
      [83,-1,81,78,74,78,81,83], [86,-1,83,79,74,-1,71,74],
      [76,79,83,86,88,-1,86,83], [81,78,76,73,78,-1,74,73]
    ];
    harmony=[Bm,G,Em,Fm,Bm,G,Em,Fm];
  }
  const rate=24000;
  const frames=Math.round(tune.length*8*eighth*rate);
  const piece=device.createBuffer(2,frames,rate);
  const channelL=piece.getChannelData(0), channelR=piece.getChannelData(1);

  // Short repeating wave shapes give a mellow, old-console sound.
  const lead=[], keys=[], bass=[], chime=[];
  for(let i=0;i<2048;i++) {
    const a=i*Math.PI/1024;
    lead.push(.71*Math.sin(a)+.16*Math.sin(3*a)+.08*Math.sin(5*a)+.05*Math.sin(2*a));
    keys.push(.72*Math.sin(a)+.18*Math.sin(2*a)+.10*Math.sin(4*a));
    bass.push(.85*Math.sin(a)+.11*Math.sin(2*a)+.04*Math.sin(3*a));
    chime.push(.62*Math.sin(a)+.24*Math.sin(2*a)+.14*Math.sin(5*a));
  }
  // A note fades in and dies away. Wrap tails into bar one for a seamless loop.
  function playNote(beat,pitch,length,volume,wave,pan,decay) {
    const floor = Math.floor;
    const min = Math.min;
    const start=Math.round(beat*eighth*rate);
    const span=Math.floor(length*eighth*rate);
    const step=2048*noteHz(pitch)/rate;
    const fade=Math.exp(-decay/span);
    let amp=volume;
    for(let i=0; i<span; i++) {
      const idx=(start+i)%frames;
      const env=min(1,i/165,(span-i)/1250);
      const sample=wave[floor(i*step)%2048]*amp*env;
      channelL[idx]+=sample*(1-pan);
      channelR[idx]+=sample*(1+pan);
      amp*=fade;
    }
  }
  for(let bar=0;bar<tune.length;bar++) {
    const row=tune[bar], base=bar*8;
    for(let j=0;j<8;j++) {
      const beat=base+j;
      const chord = bar===14 && j>=4 ? A : harmony[bar];
      if (row[j]>0) {
        let notes=1;
        while(row[j+notes]===-1) notes++;
        playNote(beat,row[j],notes*.98+.18,.156,musicStage===1?keys:lead,0,1.14);
        playNote(beat+1.5,row[j],notes+.5,.037,keys,.25,3.8);
        if(j===0) playNote(beat,row[j]+12,1.8,.053,chime,-.15,5);
      }
      // Plucked arpeggios alternate between the two sides of the stereo mix.
      const pattern=musicStage===2 ? [1,2,3,2,4,2,3,2] : [1,3,2,4,1,3,4,2];
      playNote(beat+(j%2 ? .04:0),chord[pattern[j]],1.85,.067,keys,j%2 ? .33:-.33,3.9);
      if(j===0 || j===4) playNote(beat,chord[0],3.9,.137,bass,0,1.25);
      if(j===3 || j===6) playNote(beat,chord[0]+12,1.5,.055,bass,.04,2.7);
      if ((bar>=8 || musicStage===1) && j%2===1) playNote(beat,chord[3]+12,.74,.04,chime,-.2,4);
    }
  }
  return piece;
}

function soundCue(name) {
  // Tiny melodies carry information even if the player switches music off.
  if (!effectsOn || !audioReady() || document.hidden) return;
  const cues={
    petal:[79,83,86,91,95], moon:[62,69,76,81,86,93,98],
    warn:[48,55], slam:[45,38,33], rage:[47,54,59,66],
    flag:[74,78,81,86], strike:[48,57], move:[76], select:[74,81], locked:[52,50], coin:[86,93],
    sword:[76,64], defeat:[79,83,86], hurt:[58,53,46], jump:[67,74],
    won:[74,78,81,86,90,93], lost:[71,67,64,59,55]
  };
  const notes = cues[name];
  const gap = (name==="won" || name==="lost") ? .134 : .055;
  notes.forEach((pitch,i)=>{
    // Each oscillator plays one note with a short volume envelope.
    const start=speaker.currentTime+gap*i;
    const duration = name==="move" ? .067:gap*2.4;
    const osc=speaker.createOscillator();
    const gain=speaker.createGain();
    osc.type=["hurt","sword","warn","slam","rage"].includes(name) ? "triangle" : "sine";
    osc.frequency.value=noteHz(pitch);
    if (name==="jump" || name==="sword") {
      const target = name==="jump" ? pitch+5 : pitch-18;
      osc.frequency.setValueAtTime(noteHz(pitch),start);
      osc.frequency.exponentialRampToValueAtTime(noteHz(target),start+duration);
    }
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(name==="move" ? .042:.106,start+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain);
    gain.connect(speaker.destination);
    osc.start(start);
    osc.stop(start+duration+.01);
  });
}

