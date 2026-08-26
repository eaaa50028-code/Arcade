/* ==========================================================================
   NEON ARCADE - MOTORES DE JUEGOS A 60 FPS (DELTA-TIME OPTIMIZADO)
   Física fluida, control sin latencia, soporte teclado + touch
   ========================================================================== */

class BaseGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.isPaused = false;
    this.isGameOver = false;
    this.score = 0;
    this.lives = 3;
    this.highScore = 0;
    this.keys = new Set();
    this.lastTimestamp = performance.now();
    this.animId = null;

    this.onKeyDown = (e) => {
      this.keys.add(e.code);
      if (e.code === 'Space') {
        if (this.isGameOver) this.reset();
        else if (this.handleSpace) this.handleSpace();
      }
    };
    this.onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    this.loop = this.loop.bind(this);
  }

  start() {
    this.lastTimestamp = performance.now();
    this.animId = requestAnimationFrame(this.loop);
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  updateHUD() {
    const sEl = document.getElementById('hudScoreVal');
    const hEl = document.getElementById('hudHighScoreVal');
    const lEl = document.getElementById('hudLivesVal');
    if (sEl) sEl.textContent = String(this.score).padStart(4, '0');
    if (hEl) hEl.textContent = String(this.highScore).padStart(4, '0');
    if (lEl) lEl.textContent = '❤'.repeat(Math.max(0, this.lives));
  }

  saveHighScore(key) {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(key, this.highScore);
    }
  }

  loop(timestamp) {
    const dt = Math.min(32, timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;

    if (!this.isPaused && !this.isGameOver) {
      this.update(dt);
    }

    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  }

  drawGameOver(title = 'GAME OVER') {
    this.ctx.fillStyle = 'rgba(6, 6, 12, 0.85)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.font = '16px "Press Start 2P"';
    this.ctx.fillStyle = '#ff007f';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(title, this.canvas.width / 2, this.canvas.height / 2 - 15);

    this.ctx.font = '9px "Press Start 2P"';
    this.ctx.fillStyle = '#fee440';
    this.ctx.fillText('PRESIONA ESPACIO O REINICIAR', this.canvas.width / 2, this.canvas.height / 2 + 20);
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    if (this.cleanup) this.cleanup();
  }
}

/* ==========================================================================
   1. CYBER SNAKE
   ========================================================================== */
class SnakeGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.grid = 16;
    this.cols = Math.floor(canvas.width / this.grid);
    this.rows = Math.floor(canvas.height / this.grid);
    this.highScore = parseInt(localStorage.getItem('neon_snake_hi') || '0', 10);
    this.moveInterval = 0.085;
    this.moveTimer = 0;
    this.particles = [];
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const u = document.getElementById('touchUp');
    const d = document.getElementById('touchDown');
    const l = document.getElementById('touchLeft');
    const r = document.getElementById('touchRight');
    if (u) u.onclick = () => { if (this.dir.y === 0) this.nextDir = { x: 0, y: -1 }; };
    if (d) d.onclick = () => { if (this.dir.y === 0) this.nextDir = { x: 0, y: 1 }; };
    if (l) l.onclick = () => { if (this.dir.x === 0) this.nextDir = { x: -1, y: 0 }; };
    if (r) r.onclick = () => { if (this.dir.x === 0) this.nextDir = { x: 1, y: 0 }; };
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.food = this.spawnFood();
    this.particles = [];
    this.updateHUD();
  }

  spawnFood() {
    let fx, fy, safe;
    do {
      safe = true;
      fx = Math.floor(Math.random() * this.cols);
      fy = Math.floor(Math.random() * this.rows);
      for (let s of this.snake) {
        if (s.x === fx && s.y === fy) { safe = false; break; }
      }
    } while (!safe);
    return { x: fx, y: fy };
  }

  update(dt) {
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) { if (this.dir.y === 0) this.nextDir = { x: 0, y: -1 }; }
    else if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) { if (this.dir.y === 0) this.nextDir = { x: 0, y: 1 }; }
    else if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) { if (this.dir.x === 0) this.nextDir = { x: -1, y: 0 }; }
    else if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) { if (this.dir.x === 0) this.nextDir = { x: 1, y: 0 }; }

    this.moveTimer += dt;
    if (this.moveTimer >= this.moveInterval) {
      this.moveTimer = 0;
      this.dir = this.nextDir;
      const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };

      if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
        this.hitWall();
        return;
      }
      for (let s of this.snake) {
        if (s.x === head.x && s.y === head.y) {
          this.hitWall();
          return;
        }
      }

      this.snake.unshift(head);
      if (head.x === this.food.x && head.y === this.food.y) {
        this.score += 10;
        this.saveHighScore('neon_snake_hi');
        window.SoundEngine.playScore();
        this.food = this.spawnFood();
        this.updateHUD();
      } else {
        this.snake.pop();
      }
    }
  }

  hitWall() {
    this.lives--;
    window.SoundEngine.playHit();
    this.updateHUD();
    if (this.lives <= 0) {
      this.isGameOver = true;
      window.SoundEngine.playGameOver();
    } else {
      this.snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      this.dir = { x: 1, y: 0 };
      this.nextDir = { x: 1, y: 0 };
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#06060e';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Rejilla
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.canvas.width; x += this.grid) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.canvas.height); ctx.stroke();
    }
    for (let y = 0; y < this.canvas.height; y += this.grid) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.canvas.width, y); ctx.stroke();
    }

    // Comida
    ctx.fillStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 8;
    ctx.fillRect(this.food.x * this.grid + 2, this.food.y * this.grid + 2, this.grid - 4, this.grid - 4);

    // Serpiente
    this.snake.forEach((s, idx) => {
      ctx.fillStyle = idx === 0 ? '#00f5d4' : '#9d4edd';
      ctx.shadowColor = idx === 0 ? '#00f5d4' : 'transparent';
      ctx.shadowBlur = idx === 0 ? 10 : 0;
      ctx.fillRect(s.x * this.grid + 1, s.y * this.grid + 1, this.grid - 2, this.grid - 2);
    });
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('SNAKE DESTROYED');
  }
}

/* ==========================================================================
   2. NEON PONG & HYPER HOCKEY
   ========================================================================== */
class PongGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_pong_hi') || '0', 10);
    this.paddleW = 10;
    this.paddleH = 65;
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const u = document.getElementById('touchUp');
    const d = document.getElementById('touchDown');
    if (u) {
      u.ontouchstart = () => this.keys.add('ArrowUp');
      u.ontouchend = () => this.keys.delete('ArrowUp');
    }
    if (d) {
      d.ontouchstart = () => this.keys.add('ArrowDown');
      d.ontouchend = () => this.keys.delete('ArrowDown');
    }
  }

  reset() {
    this.score = 0;
    this.aiScore = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.playerY = (this.canvas.height - this.paddleH) / 2;
    this.aiY = (this.canvas.height - this.paddleH) / 2;
    this.ballX = this.canvas.width / 2;
    this.ballY = this.canvas.height / 2;
    this.ballVx = 300;
    this.ballVy = 180;
    this.updateHUD();
  }

  update(dt) {
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) this.playerY -= 360 * dt;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) this.playerY += 360 * dt;
    this.playerY = Math.max(0, Math.min(this.canvas.height - this.paddleH, this.playerY));

    // IA
    const aiCenter = this.aiY + this.paddleH / 2;
    if (this.ballVx > 0) {
      if (aiCenter < this.ballY - 10) this.aiY += 240 * dt;
      else if (aiCenter > this.ballY + 10) this.aiY -= 240 * dt;
    }
    this.aiY = Math.max(0, Math.min(this.canvas.height - this.paddleH, this.aiY));

    // Bola
    this.ballX += this.ballVx * dt;
    this.ballY += this.ballVy * dt;

    if (this.ballY <= 4 || this.ballY >= this.canvas.height - 12) {
      this.ballVy = -this.ballVy;
      window.SoundEngine.playBeep(320, 0.04);
    }

    // Colisión Jugador
    if (
      this.ballX <= 28 + this.paddleW && this.ballX >= 22 &&
      this.ballY + 8 >= this.playerY && this.ballY <= this.playerY + this.paddleH
    ) {
      this.ballVx = Math.abs(this.ballVx) * 1.04;
      const offset = (this.ballY - (this.playerY + this.paddleH / 2)) / (this.paddleH / 2);
      this.ballVy = offset * 260;
      window.SoundEngine.playBeep(520, 0.05);
    }

    // Colisión IA
    if (
      this.ballX >= this.canvas.width - 32 - this.paddleW && this.ballX <= this.canvas.width - 24 &&
      this.ballY + 8 >= this.aiY && this.ballY <= this.aiY + this.paddleH
    ) {
      this.ballVx = -Math.abs(this.ballVx) * 1.04;
      const offset = (this.ballY - (this.aiY + this.paddleH / 2)) / (this.paddleH / 2);
      this.ballVy = offset * 260;
      window.SoundEngine.playBeep(440, 0.05);
    }

    // Puntos
    if (this.ballX < 0) {
      this.lives--;
      window.SoundEngine.playHit();
      this.updateHUD();
      if (this.lives <= 0) {
        this.isGameOver = true;
        window.SoundEngine.playGameOver();
      } else {
        this.ballX = this.canvas.width / 2;
        this.ballY = this.canvas.height / 2;
        this.ballVx = 300;
      }
    } else if (this.ballX > this.canvas.width) {
      this.score += 15;
      this.saveHighScore('neon_pong_hi');
      window.SoundEngine.playScore();
      this.updateHUD();
      this.ballX = this.canvas.width / 2;
      this.ballY = this.canvas.height / 2;
      this.ballVx = -300;
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#070712';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Centro
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    for (let y = 10; y < this.canvas.height; y += 18) {
      ctx.fillRect(this.canvas.width / 2 - 2, y, 4, 10);
    }

    // Paletas
    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 10;
    ctx.fillRect(24, this.playerY, this.paddleW, this.paddleH);

    ctx.fillStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.fillRect(this.canvas.width - 24 - this.paddleW, this.aiY, this.paddleW, this.paddleH);

    // Bola
    ctx.fillStyle = '#fee440';
    ctx.shadowColor = '#fee440';
    ctx.fillRect(this.ballX, this.ballY, 10, 10);
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('MATCH OVER');
  }
}

/* ==========================================================================
   3. RETRO BREAKOUT
   ========================================================================== */
class BreakoutGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_breakout_hi') || '0', 10);
    this.paddleW = 75;
    this.paddleH = 10;
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const l = document.getElementById('touchLeft');
    const r = document.getElementById('touchRight');
    if (l) {
      l.ontouchstart = () => this.keys.add('ArrowLeft');
      l.ontouchend = () => this.keys.delete('ArrowLeft');
    }
    if (r) {
      r.ontouchstart = () => this.keys.add('ArrowRight');
      r.ontouchend = () => this.keys.delete('ArrowRight');
    }
  }

  initBricks() {
    this.bricks = [];
    const rows = 4, cols = 8;
    const colors = ['#ff007f', '#9d4edd', '#00f5d4', '#fee440'];
    const w = 58, h = 14, pad = 8, top = 40, left = 20;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.bricks.push({
          x: left + c * (w + pad),
          y: top + r * (h + pad),
          w, h,
          color: colors[r],
          alive: true
        });
      }
    }
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.paddleX = (this.canvas.width - this.paddleW) / 2;
    this.ballX = this.canvas.width / 2;
    this.ballY = this.canvas.height - 45;
    this.ballVx = 220;
    this.ballVy = -220;
    this.initBricks();
    this.updateHUD();
  }

  update(dt) {
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) this.paddleX -= 380 * dt;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) this.paddleX += 380 * dt;
    this.paddleX = Math.max(0, Math.min(this.canvas.width - this.paddleW, this.paddleX));

    this.ballX += this.ballVx * dt;
    this.ballY += this.ballVy * dt;

    if (this.ballX <= 0 || this.ballX >= this.canvas.width - 8) {
      this.ballVx = -this.ballVx;
      window.SoundEngine.playBeep(360, 0.03);
    }
    if (this.ballY <= 0) {
      this.ballVy = -this.ballVy;
      window.SoundEngine.playBeep(360, 0.03);
    }

    // Paleta
    if (
      this.ballY + 8 >= this.canvas.height - 25 && this.ballY <= this.canvas.height - 15 &&
      this.ballX + 8 >= this.paddleX && this.ballX <= this.paddleX + this.paddleW
    ) {
      this.ballVy = -Math.abs(this.ballVy);
      const hit = (this.ballX - (this.paddleX + this.paddleW / 2)) / (this.paddleW / 2);
      this.ballVx = hit * 280;
      window.SoundEngine.playBeep(560, 0.04);
    }

    // Bloques
    let count = 0;
    for (let b of this.bricks) {
      if (!b.alive) continue;
      count++;
      if (
        this.ballX + 8 >= b.x && this.ballX <= b.x + b.w &&
        this.ballY + 8 >= b.y && this.ballY <= b.y + b.h
      ) {
        b.alive = false;
        this.ballVy = -this.ballVy;
        this.score += 20;
        this.saveHighScore('neon_breakout_hi');
        window.SoundEngine.playScore();
        this.updateHUD();
        break;
      }
    }

    if (count === 0) {
      window.SoundEngine.playCoin();
      this.initBricks();
    }

    if (this.ballY > this.canvas.height) {
      this.lives--;
      window.SoundEngine.playHit();
      this.updateHUD();
      if (this.lives <= 0) {
        this.isGameOver = true;
        window.SoundEngine.playGameOver();
      } else {
        this.ballX = this.canvas.width / 2;
        this.ballY = this.canvas.height - 45;
        this.ballVx = 220 * (Math.random() > 0.5 ? 1 : -1);
        this.ballVy = -220;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#080812';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (let b of this.bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 6;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 10;
    ctx.fillRect(this.paddleX, this.canvas.height - 25, this.paddleW, this.paddleH);

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.fillRect(this.ballX, this.ballY, 8, 8);
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('OUT OF SPHERES');
  }
}

/* ==========================================================================
   4. PIXEL INVADERS & SPACE DEFENDER
   ========================================================================== */
class InvadersGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_invaders_hi') || '0', 10);
    this.bullets = [];
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const l = document.getElementById('touchLeft');
    const r = document.getElementById('touchRight');
    const a = document.getElementById('touchActionA');
    if (l) l.onclick = () => { this.playerX = Math.max(10, this.playerX - 25); };
    if (r) r.onclick = () => { this.playerX = Math.min(this.canvas.width - 34, this.playerX + 25); };
    if (a) a.onclick = () => this.fire();
  }

  handleSpace() {
    this.fire();
  }

  fire() {
    if (this.bullets.length < 3) {
      this.bullets.push({ x: this.playerX + 10, y: this.canvas.height - 35 });
      window.SoundEngine.playLaser();
    }
  }

  initInvaders() {
    this.invaders = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        this.invaders.push({
          x: 50 + c * 55,
          y: 40 + r * 35,
          w: 24, h: 16,
          color: r === 0 ? '#ff007f' : (r === 1 ? '#9d4edd' : '#00f5d4'),
          alive: true
        });
      }
    }
    this.invDir = 1;
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.playerX = this.canvas.width / 2 - 12;
    this.bullets = [];
    this.initInvaders();
    this.updateHUD();
  }

  update(dt) {
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) this.playerX -= 280 * dt;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) this.playerX += 280 * dt;
    this.playerX = Math.max(10, Math.min(this.canvas.width - 34, this.playerX));

    // Balas
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y -= 440 * dt;
      if (b.y < 0) { this.bullets.splice(i, 1); continue; }

      for (let inv of this.invaders) {
        if (inv.alive && b.x >= inv.x && b.x <= inv.x + inv.w && b.y >= inv.y && b.y <= inv.y + inv.h) {
          inv.alive = false;
          this.bullets.splice(i, 1);
          this.score += 50;
          this.saveHighScore('neon_invaders_hi');
          window.SoundEngine.playScore();
          this.updateHUD();
          break;
        }
      }
    }

    // Invasores
    let shift = false;
    for (let inv of this.invaders) {
      if (!inv.alive) continue;
      if ((this.invDir === 1 && inv.x >= this.canvas.width - 40) || (this.invDir === -1 && inv.x <= 15)) {
        this.invDir *= -1;
        shift = true;
        break;
      }
    }

    let aliveCount = 0;
    for (let inv of this.invaders) {
      if (!inv.alive) continue;
      aliveCount++;
      inv.x += this.invDir * 75 * dt;
      if (shift) inv.y += 12;

      if (inv.y + inv.h >= this.canvas.height - 40) {
        this.lives--;
        window.SoundEngine.playHit();
        this.updateHUD();
        if (this.lives <= 0) {
          this.isGameOver = true;
          window.SoundEngine.playGameOver();
          return;
        } else {
          this.initInvaders();
        }
      }
    }

    if (aliveCount === 0) {
      window.SoundEngine.playCoin();
      this.initInvaders();
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#06060e';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 8;
    ctx.fillRect(this.playerX + 8, this.canvas.height - 35, 8, 12);
    ctx.fillRect(this.playerX, this.canvas.height - 27, 24, 6);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fee440';
    for (let b of this.bullets) ctx.fillRect(b.x, b.y, 4, 8);

    for (let inv of this.invaders) {
      if (!inv.alive) continue;
      ctx.fillStyle = inv.color;
      ctx.shadowColor = inv.color;
      ctx.shadowBlur = 6;
      ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
      ctx.fillStyle = '#000';
      ctx.fillRect(inv.x + 4, inv.y + 4, 4, 4);
      ctx.fillRect(inv.x + 16, inv.y + 4, 4, 4);
    }
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('INVASION FAILED');
  }
}

/* ==========================================================================
   5. CYBER FLAPPY
   ========================================================================== */
class FlappyGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_flappy_hi') || '0', 10);
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const jump = () => this.jump();
    this.canvas.onmousedown = jump;
    const a = document.getElementById('touchActionA');
    if (a) a.onclick = jump;
  }

  handleSpace() {
    this.jump();
  }

  jump() {
    this.vy = -260;
    window.SoundEngine.playJump();
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.droneY = this.canvas.height / 2;
    this.vy = 0;
    this.pipes = [];
    this.updateHUD();
  }

  update(dt) {
    this.vy += 700 * dt;
    this.droneY += this.vy * dt;

    if (this.pipes.length === 0 || this.pipes[this.pipes.length - 1].x < this.canvas.width - 170) {
      const gap = 110;
      const topH = Math.floor(Math.random() * (this.canvas.height - gap - 60)) + 30;
      this.pipes.push({ x: this.canvas.width, topH, gap, passed: false });
    }

    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const p = this.pipes[i];
      p.x -= 160 * dt;

      if ((p.x < 70 && p.x + 30 > 40) && (this.droneY < p.topH || this.droneY + 16 > p.topH + p.gap)) {
        this.handleHit();
        break;
      }

      if (!p.passed && p.x < 40) {
        p.passed = true;
        this.score += 10;
        this.saveHighScore('neon_flappy_hi');
        window.SoundEngine.playScore();
        this.updateHUD();
      }

      if (p.x < -40) this.pipes.splice(i, 1);
    }

    if (this.droneY > this.canvas.height - 18 || this.droneY < 0) {
      this.handleHit();
    }
  }

  handleHit() {
    this.lives--;
    window.SoundEngine.playHit();
    this.updateHUD();
    if (this.lives <= 0) {
      this.isGameOver = true;
      window.SoundEngine.playGameOver();
    } else {
      this.droneY = this.canvas.height / 2;
      this.vy = 0;
      this.pipes = [];
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#080812';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (let p of this.pipes) {
      ctx.fillStyle = '#9d4edd';
      ctx.shadowColor = '#9d4edd';
      ctx.shadowBlur = 8;
      ctx.fillRect(p.x, 0, 30, p.topH);
      ctx.fillRect(p.x, p.topH + p.gap, 30, this.canvas.height - (p.topH + p.gap));
    }
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fee440';
    ctx.shadowColor = '#fee440';
    ctx.shadowBlur = 10;
    ctx.fillRect(40, this.droneY, 18, 14);
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('DRON CRASHED');
  }
}

/* ==========================================================================
   6. BLOCK STACKER (PUZLE ARCADE)
   ========================================================================== */
class StackerGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_stacker_hi') || '0', 10);
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const drop = () => this.placeBlock();
    this.canvas.onmousedown = drop;
    const a = document.getElementById('touchActionA');
    if (a) a.onclick = drop;
  }

  handleSpace() {
    this.placeBlock();
  }

  placeBlock() {
    if (this.isGameOver) { this.reset(); return; }

    const prev = this.stack[this.stack.length - 1];
    const cur = this.currentBlock;
    const diff = cur.x - prev.x;

    if (Math.abs(diff) >= cur.w) {
      this.lives--;
      window.SoundEngine.playHit();
      this.updateHUD();
      if (this.lives <= 0) {
        this.isGameOver = true;
        window.SoundEngine.playGameOver();
      }
      return;
    }

    // Recortar bloque
    const newW = cur.w - Math.abs(diff);
    const newX = diff > 0 ? cur.x : prev.x;

    this.stack.push({ x: newX, y: cur.y, w: newW, color: cur.color });
    this.score += 25;
    this.saveHighScore('neon_stacker_hi');
    window.SoundEngine.playScore();
    this.updateHUD();

    const colors = ['#00f5d4', '#ff007f', '#9d4edd', '#fee440', '#39ff14'];
    this.currentBlock = {
      x: 0,
      y: cur.y - 18,
      w: newW,
      dir: 1,
      speed: 160 + this.stack.length * 10,
      color: colors[this.stack.length % colors.length]
    };

    if (this.currentBlock.y < 30) {
      // Bajar toda la torre
      this.stack.forEach(b => b.y += 18);
      this.currentBlock.y += 18;
    }
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.stack = [{ x: 180, y: this.canvas.height - 30, w: 120, color: '#00f5d4' }];
    this.currentBlock = {
      x: 0,
      y: this.canvas.height - 48,
      w: 120,
      dir: 1,
      speed: 170,
      color: '#ff007f'
    };
    this.updateHUD();
  }

  update(dt) {
    const cur = this.currentBlock;
    cur.x += cur.dir * cur.speed * dt;
    if (cur.x + cur.w >= this.canvas.width) {
      cur.x = this.canvas.width - cur.w;
      cur.dir = -1;
    } else if (cur.x <= 0) {
      cur.x = 0;
      cur.dir = 1;
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#090914';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Bloques fijos
    for (let b of this.stack) {
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 8;
      ctx.fillRect(b.x, b.y, b.w, 16);
    }

    // Bloque activo
    if (!this.isGameOver) {
      const cur = this.currentBlock;
      ctx.fillStyle = cur.color;
      ctx.shadowColor = cur.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(cur.x, cur.y, cur.w, 16);
    }
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('TOWER COLLAPSED');
  }
}

/* ==========================================================================
   7. COSMIC RACER & RETRO DRIFT
   ========================================================================== */
class RacerGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_racer_hi') || '0', 10);
    this.lanes = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
    this.currentLane = 1;
    this.traffic = [];
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const l = document.getElementById('touchLeft');
    const r = document.getElementById('touchRight');
    if (l) l.onclick = () => { if (this.currentLane > 0) this.currentLane--; };
    if (r) r.onclick = () => { if (this.currentLane < 2) this.currentLane++; };
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.currentLane = 1;
    this.playerX = this.lanes[1];
    this.traffic = [];
    this.spawnTimer = 0;
    this.updateHUD();
  }

  update(dt) {
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) {
      this.playerX -= 360 * dt;
    }
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) {
      this.playerX += 360 * dt;
    }
    this.playerX = Math.max(40, Math.min(this.canvas.width - 70, this.playerX));

    this.score += Math.floor(10 * dt);
    this.saveHighScore('neon_racer_hi');
    this.updateHUD();

    this.spawnTimer += dt;
    if (this.spawnTimer > 0.8) {
      this.spawnTimer = 0;
      const l = Math.floor(Math.random() * 3);
      this.traffic.push({ x: this.lanes[l] - 15, y: -40, speed: 220 + Math.random() * 80 });
    }

    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const t = this.traffic[i];
      t.y += t.speed * dt;

      // Colisión
      if (Math.hypot(t.x - this.playerX, t.y - (this.canvas.height - 50)) < 26) {
        this.traffic.splice(i, 1);
        this.lives--;
        window.SoundEngine.playHit();
        this.updateHUD();
        if (this.lives <= 0) {
          this.isGameOver = true;
          window.SoundEngine.playGameOver();
        }
        continue;
      }

      if (t.y > this.canvas.height + 40) this.traffic.splice(i, 1);
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#06060c';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Carretera Synthwave
    ctx.strokeStyle = '#9d4edd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 0); ctx.lineTo(30, this.canvas.height);
    ctx.moveTo(this.canvas.width - 30, 0); ctx.lineTo(this.canvas.width - 30, this.canvas.height);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.setLineDash([16, 16]);
    ctx.beginPath();
    ctx.moveTo(this.canvas.width * 0.38, 0); ctx.lineTo(this.canvas.width * 0.38, this.canvas.height);
    ctx.moveTo(this.canvas.width * 0.62, 0); ctx.lineTo(this.canvas.width * 0.62, this.canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Coche Jugador
    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 10;
    ctx.fillRect(this.playerX, this.canvas.height - 50, 24, 36);

    // Tráfico
    for (let t of this.traffic) {
      ctx.fillStyle = '#ff007f';
      ctx.shadowColor = '#ff007f';
      ctx.fillRect(t.x, t.y, 24, 34);
    }
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('VEHICLE WRECKED');
  }
}

/* ==========================================================================
   8. ASTEROID BLITZ & ORBITAL STRIKE
   ========================================================================== */
class AsteroidsGame extends BaseGame {
  constructor(canvas) {
    super(canvas);
    this.highScore = parseInt(localStorage.getItem('neon_asteroids_hi') || '0', 10);
    this.reset();
    this.bindTouch();
    this.start();
  }

  bindTouch() {
    const l = document.getElementById('touchLeft');
    const r = document.getElementById('touchRight');
    const u = document.getElementById('touchUp');
    const a = document.getElementById('touchActionA');
    if (l) l.onclick = () => { this.angle -= 0.3; };
    if (r) r.onclick = () => { this.angle += 0.3; };
    if (u) u.onclick = () => { this.thrust(); };
    if (a) a.onclick = () => { this.fire(); };
  }

  handleSpace() {
    this.fire();
  }

  fire() {
    if (this.bullets.length < 5) {
      this.bullets.push({
        x: this.shipX + Math.cos(this.angle) * 14,
        y: this.shipY + Math.sin(this.angle) * 14,
        vx: Math.cos(this.angle) * 320,
        vy: Math.sin(this.angle) * 320,
        life: 1.2
      });
      window.SoundEngine.playLaser();
    }
  }

  thrust() {
    this.shipVx += Math.cos(this.angle) * 12;
    this.shipVy += Math.sin(this.angle) * 12;
  }

  spawnAsteroids() {
    this.asteroids = [];
    for (let i = 0; i < 5; i++) {
      this.asteroids.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height * 0.4,
        vx: (Math.random() - 0.5) * 80,
        vy: (Math.random() - 0.5) * 80,
        r: 20
      });
    }
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isPaused = false;
    this.shipX = this.canvas.width / 2;
    this.shipY = this.canvas.height / 2;
    this.shipVx = 0;
    this.shipVy = 0;
    this.angle = -Math.PI / 2;
    this.bullets = [];
    this.spawnAsteroids();
    this.updateHUD();
  }

  update(dt) {
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) this.angle -= 3.2 * dt;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) this.angle += 3.2 * dt;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) {
      this.shipVx += Math.cos(this.angle) * 220 * dt;
      this.shipVy += Math.sin(this.angle) * 220 * dt;
    }

    this.shipX += this.shipVx * dt;
    this.shipY += this.shipVy * dt;
    this.shipVx *= 0.98;
    this.shipVy *= 0.98;

    // Pantalla infinita
    if (this.shipX < 0) this.shipX = this.canvas.width;
    if (this.shipX > this.canvas.width) this.shipX = 0;
    if (this.shipY < 0) this.shipY = this.canvas.height;
    if (this.shipY > this.canvas.height) this.shipY = 0;

    // Balas
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) { this.bullets.splice(i, 1); continue; }

      for (let j = this.asteroids.length - 1; j >= 0; j--) {
        const ast = this.asteroids[j];
        if (Math.hypot(b.x - ast.x, b.y - ast.y) < ast.r) {
          this.bullets.splice(i, 1);
          this.asteroids.splice(j, 1);
          this.score += 40;
          this.saveHighScore('neon_asteroids_hi');
          window.SoundEngine.playScore();
          this.updateHUD();
          break;
        }
      }
    }

    if (this.asteroids.length === 0) {
      window.SoundEngine.playCoin();
      this.spawnAsteroids();
    }

    // Asteroides y colisión con nave
    for (let ast of this.asteroids) {
      ast.x += ast.vx * dt;
      ast.y += ast.vy * dt;
      if (ast.x < 0) ast.x = this.canvas.width;
      if (ast.x > this.canvas.width) ast.x = 0;
      if (ast.y < 0) ast.y = this.canvas.height;
      if (ast.y > this.canvas.height) ast.y = 0;

      if (Math.hypot(this.shipX - ast.x, this.shipY - ast.y) < ast.r + 10) {
        this.lives--;
        window.SoundEngine.playHit();
        this.updateHUD();
        if (this.lives <= 0) {
          this.isGameOver = true;
          window.SoundEngine.playGameOver();
        } else {
          this.shipX = this.canvas.width / 2;
          this.shipY = this.canvas.height / 2;
          this.shipVx = 0;
          this.shipVy = 0;
        }
        break;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#06060c';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Nave
    ctx.save();
    ctx.translate(this.shipX, this.shipY);
    ctx.rotate(this.angle);
    ctx.strokeStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Balas
    ctx.fillStyle = '#fee440';
    for (let b of this.bullets) ctx.fillRect(b.x - 2, b.y - 2, 4, 4);

    // Asteroides
    ctx.strokeStyle = '#9d4edd';
    ctx.shadowColor = '#9d4edd';
    ctx.shadowBlur = 6;
    for (let ast of this.asteroids) {
      ctx.beginPath();
      ctx.arc(ast.x, ast.y, ast.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    if (this.isGameOver) this.drawGameOver('HULL COMPROMISED');
  }
}

/* ==========================================================================
   9. FACTORY Y DISPATCHER PRINCIPAL DE JUEGOS
   ========================================================================== */
function createGameInstance(gameData, canvas) {
  switch (gameData.type) {
    case 'snake':
      return new SnakeGame(canvas);
    case 'pong':
    case 'hockey':
      return new PongGame(canvas);
    case 'breakout':
      return new BreakoutGame(canvas);
    case 'invaders':
    case 'defender':
      return new InvadersGame(canvas);
    case 'flappy':
      return new FlappyGame(canvas);
    case 'stacker':
      return new StackerGame(canvas);
    case 'racer':
    case 'runner':
      return new RacerGame(canvas);
    case 'asteroids':
      return new AsteroidsGame(canvas);
    default:
      return new BreakoutGame(canvas);
  }
}

window.createGameInstance = createGameInstance;
