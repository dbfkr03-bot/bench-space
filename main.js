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
  describe('주황색 어린이 두 명은 빠르게, 파란색 어른 세 명은 중간 속도로, 보라색 노인 세 명은 천천히 걷는다. 두 점은 위쪽에 잠시 머문다.');
  startTime = millis();
}

function draw() {
  background(255);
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
      const slowingStart = (0.75 - x) * width / speed - slowingSeconds / 2;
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
    circle(centerX, (y + routeOffset(dot, centerX / width)) * height + sway, diameter);
  }
}

function windowResized() {
  const h = canvasHeight();
  resizeCanvas(2 * h, h);
}
