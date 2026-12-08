// x와 y는 화면 비율, pace는 각 점의 기본 속도에 대한 배율이다.
const dots = [
  { x: 0.04, y: 0.485, pace: 1.08 },
  { x: 0.04, y: 0.54, pace: 0.94 },
  { x: 0.07, y: 0.58, pace: 1.12 },
  { x: 0.075, y: 0.51, pace: 0.9 },
  { x: 0.125, y: 0.535, pace: 1.04, pauseSeconds: 4 },
  { x: 0.13, y: 0.585, pace: 0.88 },
  { x: 0.18, y: 0.555, pace: 0.97 },
  { x: 0.235, y: 0.51, pace: 1.07, pauseSeconds: 2 },
];
let startTime;

function canvasHeight() {
  return floor(min(windowWidth / 2, windowHeight));
}

function setup() {
  const h = canvasHeight();
  createCanvas(2 * h, h);
  noStroke();
  fill(255, 0, 0);
  describe('빨간 점 여덟 개 중 두 점이 위쪽으로 갈라져 서서히 걸음을 늦추고 각각 2초와 4초간 머문 뒤 다시 걷는다. 나머지 여섯 점은 계속 지나간다.');
  startTime = millis();
}

function draw() {
  background(255);
  const diameter = constrain(min(width, height) * 0.016, 5, 12);
  const seconds = (millis() - startTime) / 1000;
  for (const { x, y, pace, pauseSeconds = 0 } of dots) {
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
    const progress = constrain((centerX / width - 0.35) / 0.4, 0, 1);
    const rise = pauseSeconds > 0 ? height * 0.18 * (1 - cos(PI * progress)) / 2 : 0;
    circle(centerX, y * height + sway - rise, diameter);
  }
}

function windowResized() {
  const h = canvasHeight();
  resizeCanvas(2 * h, h);
}
