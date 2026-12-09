// x와 y는 화면 비율, pace는 각 점의 기본 속도에 대한 배율이다.
const dots = [
  { x: 0.04, y: 0.485, pace: 1.45, route: [0, 0, 0, 0] },
  { x: 0.04, y: 0.54, pace: 0.72, route: [0.04, 0.09, 0.11, 0.08] },
  { x: 0.07, y: 0.58, pace: 1.62, route: [-0.07, 0.08, -0.04, 0.06] },
  { x: 0.075, y: 0.51, pace: 0.93, route: [0.08, 0.13, 0.05, 0] },
  { x: 0.125, y: 0.535, pace: 0.82, route: [0.03, -0.05, -0.18, -0.18], pauseSeconds: 4 },
  { x: 0.13, y: 0.585, pace: 0.61, route: [0, -0.05, -0.08, -0.09] },
  { x: 0.18, y: 0.555, pace: 1.18, route: [0, 0, 0.12, 0.14] },
  { x: 0.235, y: 0.51, pace: 1.09, route: [-0.02, -0.12, -0.18, -0.18], pauseSeconds: 2 },
];
let startTime;
const benchX = 0.75;

function drawBench() {
  push();
  translate(width * benchX, height * 0.3425);
  const unit = height * 0.01;
  rectMode(CENTER);
  fill('#887463');
  rect(-5 * unit, unit, unit, 5 * unit);
  rect(5 * unit, unit, unit, 5 * unit);
  fill('#D8C6AF');
  rect(0, 0, 15 * unit, 5 * unit, unit / 2);
  fill('#A68C72');
  rect(0, -3 * unit, 15 * unit, unit, unit / 3);
  pop();
}
const trees = [
  { x: 0.28, y: 0.63, radius: 0.026 },
  { x: 0.45, y: 0.55, radius: 0.037 },
  { x: 0.67, y: 0.66, radius: 0.031 },
];

function drawTree(tree) {
  push();
  translate(tree.x * width, tree.y * height);
  const r = tree.radius * height;
  fill('#D9D3C5');
  square(-0.75 * r, -0.75 * r, 1.5 * r, 0.15 * r);
  fill('#91A88B');
  circle(-0.28 * r, 0.12 * r, 1.25 * r);
  circle(0.29 * r, 0.08 * r, 1.18 * r);
  fill('#AAC0A2');
  circle(0, -0.28 * r, 1.28 * r);
  pop();
}

function pathAroundTree(tree, dot, x, pathY, diameter) {
  const clearance = tree.radius * height * 1.1 + diameter;
  const dx = abs(x - tree.x * width);
  const blend = constrain(1 - (dx - clearance) / (0.08 * width), 0, 1);
  if (!blend) return pathY;
  const treeY = tree.y * height;
  const passesAbove = dot.y + routeOffset(dot, tree.x) < tree.y;
  const safeY = passesAbove ? min(pathY, treeY - clearance) : max(pathY, treeY + clearance);
  return lerp(pathY, safeY, blend * blend * (3 - 2 * blend));
}

function canvasHeight() {
  return floor(min(windowWidth / 2, windowHeight));
}

// 시작점과 네 경유점 사이를 부드럽게 이어 원래 동선으로 보행한다.
function routeOffset(dot, screenX) {
  const stops = [dot.x, 0.35, 0.55, 0.75, 1];
  let offset = 0;
  for (let i = 0; i < dot.route.length; i++) {
    if (screenX <= stops[i + 1]) {
      const t = constrain((screenX - stops[i]) / (stops[i + 1] - stops[i]), 0, 1);
      return lerp(offset, dot.route[i], t * t * (3 - 2 * t));
    }
    offset = dot.route[i];
  }
  return offset;
}

function setup() {
  const h = canvasHeight();
  createCanvas(2 * h, h);
  noStroke();
  describe('주황색 어린이, 파란색 어른, 보라색 노인이 서로 다른 길을 걷는다. 길에 놓인 가로수 화단 세 곳을 위나 아래로 비켜 가고 두 점은 오른쪽 위에 잠시 머문다.');
  startTime = millis();
}

function draw() {
  background(255);
  drawBench();
  for (const tree of trees) drawTree(tree);
  const diameter = constrain(min(width, height) * 0.016, 5, 12);
  const seconds = (millis() - startTime) / 1000;
  for (const dot of dots) {
    // 순간 속도가 아니라 평소 걸음 속도로 구분해 쉬는 동안에도 같은 색을 유지한다.
    if (dot.pace >= 1.4) fill('#DB5500');
    else if (dot.pace >= 0.9) fill('#0072B2');
    else fill('#874098');
    const { x, y, pace, pauseSeconds = 0 } = dot;
    const speed = width * 0.09 * pace;
    let walkingSeconds = seconds;
    if (pauseSeconds > 0) {
      const slowingSeconds = 1.5;
      // 등감속 구간의 평균 속도는 평소의 절반이다.
      const slowingStart = (benchX - x) * width / speed - slowingSeconds / 2;
      const sinceSlowing = max(0, seconds - slowingStart);
      const startingSeconds = 1.5;
      const delayPerCycle = (slowingSeconds + startingSeconds) / 2 + pauseSeconds;
      const cycle = (width + diameter) / speed + delayPerCycle;
      const phase = sinceSlowing % cycle;
      const slowing = min(phase, slowingSeconds);
      const paused = constrain(phase - slowingSeconds, 0, pauseSeconds);
      const starting = constrain(phase - slowingSeconds - pauseSeconds, 0, startingSeconds);
      const startingDelay = starting - starting * starting / (2 * startingSeconds);
      walkingSeconds -= floor(sinceSlowing / cycle) * delayPerCycle
        + slowing * slowing / (2 * slowingSeconds) + paused + startingDelay;
    }
    const centerX = (x * width + speed * walkingSeconds + diameter / 2) % (width + diameter) - diameter / 2;
    const sway = sin(walkingSeconds * TWO_PI * pace) * diameter * 0.35;
    let pathY = (y + routeOffset(dot, centerX / width)) * height;
    for (const tree of trees) {
      pathY = pathAroundTree(tree, dot, centerX, pathY, diameter);
    }
    circle(centerX, pathY + sway, diameter);
  }
}

function windowResized() {
  const h = canvasHeight();
  resizeCanvas(2 * h, h);
}
