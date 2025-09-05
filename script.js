const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highscore");
const menu = document.getElementById("menu");
const restartMenu = document.getElementById("restart");
const pausedMenu = document.getElementById("paused");
const finalScoreText = document.getElementById("finalScore");

// Load images
const bg = new Image();
bg.src = "https://raw.githubusercontent.com/sourabhv/FlappyBirdClone/master/assets/sprites/background-day.png";

const birdImg = new Image();
birdImg.src = "https://raw.githubusercontent.com/sourabhv/FlappyBirdClone/master/assets/sprites/yellowbird-midflap.png";

const pipeTop = new Image();
pipeTop.src = "https://raw.githubusercontent.com/sourabhv/FlappyBirdClone/master/assets/sprites/pipe-green.png";

const pipeBottom = new Image();
pipeBottom.src = "https://raw.githubusercontent.com/sourabhv/FlappyBirdClone/master/assets/sprites/pipe-green.png";

const groundImg = new Image();
groundImg.src = "https://raw.githubusercontent.com/sourabhv/FlappyBirdClone/master/assets/sprites/base.png";

// Load sounds
const flapSound = new Audio("https://www.soundjay.com/button/beep-07.wav");
const pointSound = new Audio("https://www.soundjay.com/button/beep-09.wav");
const hitSound = new Audio("https://www.soundjay.com/button/beep-10.wav");

// Bird
let birdX, birdY, birdSize, gravity, velocity, jump;

// Pipes
let pipes, pipeWidth, pipeGap, pipeSpeed;

// Ground scroll
let groundX;

// Score
let score, gameOver, gameStarted, paused;

// High Score (saved in localStorage)
let highScore = localStorage.getItem("flappyHighScore") || 0;
highScoreDisplay.textContent = "High Score: " + highScore;

// Controls
document.addEventListener("keydown", (e) => {
  if ((e.code === "Space" || e.code === "ArrowUp") && gameStarted && !gameOver && !paused) {
    velocity = jump;
    flapSound.currentTime = 0;
    flapSound.play();
  }
  if (e.code === "KeyP" && gameStarted && !gameOver) {
    togglePause();
  }
});

function drawBird() {
  ctx.drawImage(birdImg, birdX - birdSize / 2, birdY - birdSize / 2, birdSize, birdSize);
}

function drawPipes() {
  pipes.forEach(pipe => {
    // Top pipe (flipped)
    ctx.save();
    ctx.translate(pipe.x + pipeWidth / 2, pipe.top);
    ctx.scale(1, -1);
    ctx.drawImage(pipeTop, -pipeWidth / 2, 0, pipeWidth, pipeTop.height);
    ctx.restore();

    // Bottom pipe
    ctx.drawImage(pipeBottom, pipe.x, canvas.height - pipe.bottom - groundImg.height, pipeWidth, pipeBottom.height);
  });
}

function drawGround() {
  groundX -= pipeSpeed;
  if (groundX <= -canvas.width) groundX = 0;
  ctx.drawImage(groundImg, groundX, canvas.height - groundImg.height);
  ctx.drawImage(groundImg, groundX + canvas.width, canvas.height - groundImg.height);
}

function update() {
  if (!gameStarted || gameOver || paused) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

  // Bird physics
  velocity += gravity;
  birdY += velocity;
  drawBird();

  // Pipes movement
  pipes.forEach(pipe => {
    pipe.x -= pipeSpeed;

    // Collision
    if (
      birdX + birdSize / 2 > pipe.x &&
      birdX - birdSize / 2 < pipe.x + pipeWidth &&
      (birdY - birdSize / 2 < pipe.top || birdY + birdSize / 2 > canvas.height - pipe.bottom - groundImg.height)
    ) {
      hitSound.play();
      endGame();
    }

    // Score update
    if (pipe.x + pipeWidth === birdX) {
      score++;
      pointSound.currentTime = 0;
      pointSound.play();
      scoreDisplay.textContent = "Score: " + score;
    }
  });

  // Remove old pipes
  if (pipes.length && pipes[0].x < -pipeWidth) {
    pipes.shift();
  }

  drawPipes();

  // Add new pipes
  if (!pipes.length || pipes[pipes.length - 1].x < canvas.width - 200) {
    let topHeight = Math.random() * (canvas.height - pipeGap - 200) + 50;
    let bottomHeight = canvas.height - topHeight - pipeGap - groundImg.height;
    pipes.push({ x: canvas.width, top: topHeight, bottom: bottomHeight });
  }

  // Ground
  drawGround();

  // Bird hits ground or ceiling
  if (birdY + birdSize / 2 > canvas.height - groundImg.height || birdY - birdSize / 2 < 0) {
    hitSound.play();
    endGame();
  }

  requestAnimationFrame(update);
}

function startGame() {
  // Reset values
  birdX = 50;
  birdY = 150;
  birdSize = 30;
  gravity = 0.6;
  velocity = 0;
  jump = -10;
  pipes = [];
  pipeWidth = 60;
  pipeGap = 140;
  pipeSpeed = 2;
  groundX = 0;
  score = 0;
  gameOver = false;
  gameStarted = true;
  paused = false;
  scoreDisplay.textContent = "Score: 0";
  menu.style.display = "none";
  restartMenu.style.display = "none";
  pausedMenu.style.display = "none";
  update();
}

function endGame() {
  gameOver = true;
  gameStarted = false;

  // Update high score
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("flappyHighScore", highScore);
    highScoreDisplay.textContent = "High Score: " + highScore;
  }

  finalScoreText.textContent = "Game Over! Final Score: " + score;
  restartMenu.style.display = "block";
}

function togglePause() {
  paused = !paused;
  if (paused) {
    pausedMenu.style.display = "block";
  } else {
    pausedMenu.style.display = "none";
    update();
  }
}

// Show start menu on page load
menu.style.display = "block";
