// x와 y는 화면 비율, pace는 각 점의 기본 속도에 대한 배율이다.
const dots = [
  { x: 0.04, y: 0.485, pace: 1.08 },
  { x: 0.04, y: 0.54, pace: 0.94 },
  { x: 0.07, y: 0.58, pace: 1.12 },
  { x: 0.075, y: 0.51, pace: 0.9 },
  { x: 0.125, y: 0.535, pace: 1.04, turnsUp: true },
  { x: 0.13, y: 0.585, pace: 0.88 },
  { x: 0.18, y: 0.555, pace: 0.97 },
  { x: 0.235, y: 0.51, pace: 1.07, turnsUp: true },
];
let startTime;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
  fill(255, 0, 0);
  describe('빨간 점 여덟 개가 각자의 보행 리듬으로 오른쪽으로 이동하다가 두 점만 위쪽으로 완만하게 갈라진다.');
  startTime = millis();
}

function draw() {
  background(255);
  const diameter = constrain(min(width, height) * 0.016, 5, 12);
  const seconds = (millis() - startTime) / 1000;
  const travel = seconds * width * 0.09;
  for (const { x, y, pace, turnsUp } of dots) {
    const centerX = (x * width + travel * pace + diameter / 2) % (width + diameter) - diameter / 2;
    const sway = sin(seconds * TWO_PI * pace) * diameter * 0.35;
    const progress = constrain((centerX / width - 0.35) / 0.4, 0, 1);
    const rise = turnsUp ? height * 0.18 * (1 - cos(PI * progress)) / 2 : 0;
    circle(centerX, y * height + sway - rise, diameter);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
