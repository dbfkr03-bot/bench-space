// 각 점의 위치는 화면 너비와 높이의 비율이다.
const dots = [
  [0.04, 0.485],
  [0.04, 0.54],
  [0.07, 0.58],
  [0.075, 0.51],
  [0.125, 0.535],
  [0.13, 0.585],
  [0.18, 0.555],
  [0.235, 0.51],
];
let startTime;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
  fill(255, 0, 0);
  describe('흰 화면의 왼쪽에 모인 빨간 점 여덟 개가 오른쪽으로 이동한다.');
  startTime = millis();
}

function draw() {
  background(255);
  const diameter = constrain(min(width, height) * 0.016, 5, 12);
  const travel = (millis() - startTime) / 1000 * width * 0.09;
  for (const [x, y] of dots) {
    const centerX = (x * width + travel + diameter / 2) % (width + diameter) - diameter / 2;
    circle(centerX, y * height, diameter);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
