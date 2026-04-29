let state = "playing"; 
// "playing" | "success"

let targetX, targetY;
let teleports = 0;
let maxTeleports = 3;

let hoverStart = 0;
let hoverTimeRequired = 500;
let hovering = false;

let confetti = [];
let noiseGraphics;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('Courier New');
  textAlign(CENTER, CENTER);

  noiseGraphics = createGraphics(width, height);
  noiseGraphics.noStroke();
  noiseGraphics.fill(255, 25);

  for (let i = 0; i < 50000; i++) {
    noiseGraphics.rect(random(width), random(height), 1, 1);
  }

  noCursor();
  startGame();
}

// ---------------- GAME CONTROL ----------------
function startGame() {
  state = "playing";

  targetX = random(100, width - 100);
  targetY = random(100, height - 100);

  teleports = 0;
  hovering = false;
  confetti = [];
}

function triggerSuccess() {
  state = "success";
  spawnConfetti();
}

// ---------------- MAIN LOOP ----------------
function draw() {
  background(10);

  drawBaseScene();

  if (state === "playing") {
    updateGameplay();
  }

  if (state === "success") {
    updateConfetti();
    drawSuccessScreen();
  }

  drawCursor();
}

// ---------------- SCENE ----------------
function drawBaseScene() {
  fill(0, 240);
  rect(0, 0, width, height);

  erase();
  circle(mouseX, mouseY, 220);
  noErase();

  image(noiseGraphics, 0, 0);
}

// ---------------- GAMEPLAY ----------------
function updateGameplay() {
  drawHintText();
  handleDetection();

  let d = dist(mouseX, mouseY, targetX, targetY);

  if (d < 120) {
    let alpha = map(d, 0, 120, 255, 0);
    fill(200, alpha);
    textSize(80);
    text("404", targetX, targetY);
  }

}

function drawTarget() {
  noFill();
  stroke(255);
  circle(targetX, targetY, 20);
}

// ---------------- DETECTION ----------------
function handleDetection() {
  let d = dist(mouseX, mouseY, targetX, targetY);

  if (d < 100) {
    if (!hovering) {
      hovering = true;
      hoverStart = millis();
    }

    if (millis() - hoverStart > hoverTimeRequired) {
      if (teleports < maxTeleports) {
        teleport();
      } else {
        triggerSuccess();
      }
      hovering = false;
    }
  } else {
    hovering = false;
  }
}

function teleport() {
  targetX = random(100, width - 100);
  targetY = random(100, height - 100);
  teleports++;
}

// ---------------- UI ----------------
function drawHintText() {
  fill(120);
  textSize(18);
  text("Agent… sweep the area.", width / 2, height / 2 + 140);
}

function drawSuccessScreen() {
  fill(200);
  textSize(20);
  text("Target secured.", width / 2, height / 2 - 100);
  drawButton();
}

function drawButton() {
  push();

  rectMode(CENTER);

  let bw = 160;
  let bh = 40;

  let bx = width / 2;
  let by = height / 2;

  stroke(200);
  noFill();
  rect(bx, by, bw, bh);

  noStroke();
  fill(200);
  textSize(14);
  text("Play Again", bx, by);

  pop();
}

// ---------------- CONFETTI ----------------
function spawnConfetti() {
  confetti = [];

  let pg = createGraphics(200, 120);
  pg.pixelDensity(1);
  pg.background(0);
  pg.fill(255);
  pg.textAlign(CENTER, CENTER);
  pg.textSize(80);
  pg.text("404",100, 26);

  pg.loadPixels();

  for (let y = 0; y < pg.height; y += 4) {
    for (let x = 0; x < pg.width; x += 4) {

      let i = (x + y * pg.width) * 4;
      let b = pg.pixels[i];

      if (b > 50) {
        confetti.push({
          homeX: width / 2 + x - 100,
          homeY: height / 2 + y - 60,
          x: random(width),
          y: random(-200, 0),
          vx: random(-2, 2),
          vy: random(-6, -2),
          size: random(3, 6),
          settling: false
        });
      }
    }
  }
}

function updateConfetti() {
  for (let c of confetti) {

    if (!c.settling) {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.2;

      if (frameCount % 40 === 0) {
        c.settling = true;
      }

    } else {
      c.x += (c.homeX - c.x) * 0.08;
      c.y += (c.homeY - c.y) * 0.08;
    }

    noStroke();
    fill(255, 215, 0);
    rect(c.x, c.y, c.size, c.size);
  }
}

// ---------------- INPUT ----------------
function mousePressed() {
  if (state !== "success") return;

  let bw = 160;
  let bh = 40;
  let bx = width / 2;
  let by = height / 2;

  if (
    mouseX > bx - bw / 2 &&
    mouseX < bx + bw / 2 &&
    mouseY > by - bh / 2 &&
    mouseY < by + bh / 2
  ) {
    startGame();
  }
}

// ---------------- CURSOR ----------------
function drawCursor() {
  stroke(255);
  strokeWeight(2);

  line(mouseX - 8, mouseY, mouseX + 8, mouseY);
  line(mouseX, mouseY - 8, mouseX, mouseY + 8);

  noStroke();
}

// ---------------- RESIZE ----------------
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  startGame();
}