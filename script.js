const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const width = canvas.width;
const height = canvas.height;

const paddleWidth = 16;
const paddleHeight = 110;
const ballSize = 16;
const winningScore = 7;

const leftPaddle = { x: 20, y: height / 2 - paddleHeight / 2, dy: 0 };
const rightPaddle = { x: width - paddleWidth - 20, y: height / 2 - paddleHeight / 2, dy: 0 };
const ball = { x: width / 2 - ballSize / 2, y: height / 2 - ballSize / 2, dx: 6, dy: 4 };

let scoreLeft = 0;
let scoreRight = 0;
let isPaused = false;
let showWinMessage = false;
let winText = '';
let isDraggingBall = false;
let dragOffset = { x: 0, y: 0 };
let lastMousePos = { x: 0, y: 0 };
let lastBallVel = { x: 6, y: 4 };

function resetBall(winner) {
  ball.x = width / 2 - ballSize / 2;
  ball.y = height / 2 - ballSize / 2;
  const speed = 6;
  const angle = (Math.random() * 0.6 - 0.3) * Math.PI;
  ball.dx = winner === 'left' ? speed : -speed;
  ball.dy = speed * Math.sin(angle);
}

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

function drawPaddle(paddle, headColor, handleColor) {
  const centerY = paddle.y + paddleHeight / 2;
  const headRadius = 30;
  const handleWidth = 10;
  const handleHeight = 42;
  const handleX = paddle.x + (paddle === leftPaddle ? paddleWidth - 6 : -handleWidth + 6);
  const handleY = centerY - handleHeight / 2;

  ctx.fillStyle = headColor;
  ctx.beginPath();
  ctx.arc(paddle.x + paddleWidth / 2 + (paddle === leftPaddle ? 6 : -6), centerY, headRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = handleColor;
  drawRoundedRect(handleX, handleY, handleWidth, handleHeight, 5);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(paddle.x + paddleWidth / 2 + (paddle === leftPaddle ? 6 : -6), centerY, headRadius - 6, 0, Math.PI * 2);
  ctx.stroke();
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  // ping-pong table surface
  const tablePadding = 28;
  ctx.fillStyle = '#0b5f2a';
  ctx.fillRect(tablePadding, tablePadding, width - tablePadding * 2, height - tablePadding * 2);
  ctx.fillStyle = '#0a4f20';
  ctx.fillRect(tablePadding + 2, tablePadding + 2, width - tablePadding * 2 - 4, height - tablePadding * 2 - 4);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(tablePadding, tablePadding, width - tablePadding * 2, height - tablePadding * 2);

  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(width / 2, tablePadding);
  ctx.lineTo(width / 2, height - tablePadding);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(width / 2 - 2, tablePadding, 4, height - tablePadding * 2);

  drawPaddle(leftPaddle, '#85b8ff', '#2b7bcb');
  drawPaddle(rightPaddle, '#ff9d85', '#d85a1b');

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x + ballSize / 2, ball.y + ballSize / 2, ballSize / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e9f7ff';
  ctx.font = '700 68px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(scoreLeft, width / 2 - 80, 90);
  ctx.fillText(scoreRight, width / 2 + 80, 90);

  if (showWinMessage) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fff';
    ctx.font = '700 42px Inter, sans-serif';
    ctx.fillText(winText, width / 2, height / 2 - 20);
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillText('Refresh the page to restart', width / 2, height / 2 + 35);
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getCanvasMousePos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function update() {
  if (isPaused || showWinMessage) return;

  leftPaddle.y += leftPaddle.dy;
  rightPaddle.y += rightPaddle.dy;

  leftPaddle.y = clamp(leftPaddle.y, 0, height - paddleHeight);
  rightPaddle.y = clamp(rightPaddle.y, 0, height - paddleHeight);

  if (!isDraggingBall) {
    ball.x += ball.dx;
    ball.y += ball.dy;
  } else {
    ball.dx = 0;
    ball.dy = 0;
  }

  if (ball.y <= 0 || ball.y + ballSize >= height) {
    ball.dy *= -1;
  }

  const hitsLeft = ball.x <= leftPaddle.x + paddleWidth && ball.x >= leftPaddle.x && ball.y + ballSize >= leftPaddle.y && ball.y <= leftPaddle.y + paddleHeight;
  const hitsRight = ball.x + ballSize >= rightPaddle.x && ball.x + ballSize <= rightPaddle.x + paddleWidth && ball.y + ballSize >= rightPaddle.y && ball.y <= rightPaddle.y + paddleHeight;

  if (hitsLeft || hitsRight) {
    ball.dx *= -1.05;
    const paddle = hitsLeft ? leftPaddle : rightPaddle;
    const relativeIntersectY = (ball.y + ballSize / 2) - (paddle.y + paddleHeight / 2);
    ball.dy = relativeIntersectY * 0.2;
  }

  if (ball.x < 0) {
    scoreRight += 1;
    if (scoreRight >= winningScore) {
      winText = 'Player 2 wins!';
      showWinMessage = true;
    }
    resetBall('right');
  }

  if (ball.x + ballSize > width) {
    scoreLeft += 1;
    if (scoreLeft >= winningScore) {
      winText = 'Player 1 wins!';
      showWinMessage = true;
    }
    resetBall('left');
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('mousedown', (event) => {
  const pos = getCanvasMousePos(event);
  const ballCenterX = ball.x + ballSize / 2;
  const ballCenterY = ball.y + ballSize / 2;
  const distance = Math.hypot(pos.x - ballCenterX, pos.y - ballCenterY);

  if (distance <= ballSize / 2) {
    isDraggingBall = true;
    dragOffset.x = ball.x - pos.x;
    dragOffset.y = ball.y - pos.y;
    lastMousePos = pos;
  }
});

canvas.addEventListener('mousemove', (event) => {
  if (!isDraggingBall) return;
  const pos = getCanvasMousePos(event);
  const deltaX = pos.x - lastMousePos.x;
  const deltaY = pos.y - lastMousePos.y;

  ball.x = clamp(pos.x + dragOffset.x, 0, width - ballSize);
  ball.y = clamp(pos.y + dragOffset.y, 0, height - ballSize);
  lastBallVel.x = deltaX * 0.75;
  lastBallVel.y = deltaY * 0.75;
  lastMousePos = pos;
});

window.addEventListener('mouseup', () => {
  if (!isDraggingBall) return;
  isDraggingBall = false;
  const releaseDx = clamp(lastBallVel.x, -12, 12);
  const releaseDy = clamp(lastBallVel.y, -10, 10);
  ball.dx = releaseDx || 6 * (Math.sign(lastBallVel.x) || 1);
  ball.dy = releaseDy || 4 * (Math.sign(lastBallVel.y) || 1);
});

window.addEventListener('mouseleave', () => {
  if (isDraggingBall) {
    isDraggingBall = false;
  }
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyW') leftPaddle.dy = -8;
  if (event.code === 'KeyS') leftPaddle.dy = 8;
  if (event.code === 'ArrowUp') rightPaddle.dy = -8;
  if (event.code === 'ArrowDown') rightPaddle.dy = 8;
  if (event.code === 'Space') {
    isPaused = !isPaused;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'KeyW' || event.code === 'KeyS') leftPaddle.dy = 0;
  if (event.code === 'ArrowUp' || event.code === 'ArrowDown') rightPaddle.dy = 0;
});

resetBall('left');
loop();
