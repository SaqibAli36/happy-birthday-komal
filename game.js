// Super Komal: Collect All Cakes & Gifts Mini-Game
(function () {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const scoreEl = document.getElementById('gameScore');
  const totalEl = document.getElementById('gameTotal');
  const statusEl = document.getElementById('gameStatus');
  const startBtn = document.getElementById('startGameBtn');
  const btnLeft = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');
  const btnJump = document.getElementById('btnJump');

  const W = canvas.width;
  const H = canvas.height;
  const GRAVITY = 0.55;

  const keys = { left: false, right: false, jump: false };

  let player, platforms, items, sparkles, score, won, running;

  function resetGame() {
    player = {
      x: 40,
      y: H - 100,
      w: 34,
      h: 40,
      vx: 0,
      vy: 0,
      speed: 4.5,
      jumpPower: -12.5,
      grounded: false,
      facing: 1
    };

    platforms = [
      { x: 0, y: H - 36, w: W, h: 36 },
      { x: 110, y: H - 115, w: 120, h: 16 },
      { x: 290, y: H - 175, w: 130, h: 16 },
      { x: 480, y: H - 125, w: 120, h: 16 },
      { x: 650, y: H - 195, w: 120, h: 16 },
      { x: 170, y: H - 255, w: 115, h: 16 },
      { x: 410, y: H - 275, w: 135, h: 16 }
    ];

    items = [
      { x: 165, y: H - 150, type: '🎂', collected: false, bob: 0 },
      { x: 350, y: H - 210, type: '🎁', collected: false, bob: 1 },
      { x: 535, y: H - 160, type: '🎂', collected: false, bob: 2 },
      { x: 705, y: H - 230, type: '🎁', collected: false, bob: 3 },
      { x: 225, y: H - 290, type: '🎁', collected: false, bob: 4 },
      { x: 475, y: H - 310, type: '🎂', collected: false, bob: 5 },
      { x: 730, y: H - 72,  type: '🎂', collected: false, bob: 6 },
      { x: 310, y: H - 72,  type: '🎁', collected: false, bob: 7 }
    ];

    sparkles = [];
    score = 0;
    won = false;
    running = true;

    scoreEl.textContent = '0';
    totalEl.textContent = items.length;
    statusEl.textContent = 'Use Arrow keys / A-D + Space (or buttons below) to collect all cakes & gifts!';
    startBtn.textContent = '🔄 Restart Game';
  }

  function spawnSparkles(x, y, color) {
    for (let i = 0; i < 12; i++) {
      sparkles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6 - 1,
        life: 24,
        color
      });
    }
  }

  function update() {
    if (!running || won) return;

    // Horizontal movement
    if (keys.left) {
      player.vx = -player.speed;
      player.facing = -1;
    } else if (keys.right) {
      player.vx = player.speed;
      player.facing = 1;
    } else {
      player.vx *= 0.8;
    }

    // Jump
    if (keys.jump && player.grounded) {
      player.vy = player.jumpPower;
      player.grounded = false;
    }

    player.vy += GRAVITY;
    player.x += player.vx;
    player.y += player.vy;

    // Screen bounds
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > W) player.x = W - player.w;

    // Platform collisions (top-only landing like Mario)
    player.grounded = false;
    for (const p of platforms) {
      const withinX = player.x + player.w > p.x + 4 && player.x < p.x + p.w - 4;
      const landing = player.vy >= 0 &&
        player.y + player.h >= p.y &&
        player.y + player.h <= p.y + p.h + 12;
      if (withinX && landing) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
    }

    // Fall safety
    if (player.y > H) {
      player.y = H - 100;
      player.x = 40;
      player.vy = 0;
    }

    // Collect cakes & gifts
    items.forEach((it) => {
      it.bob += 0.08;
      if (it.collected) return;
      const dx = (player.x + player.w / 2) - it.x;
      const dy = (player.y + player.h / 2) - it.y;
      if (Math.hypot(dx, dy) < 30) {
        it.collected = true;
        score++;
        scoreEl.textContent = score;
        spawnSparkles(it.x, it.y, it.type === '🎂' ? '#ff5ca8' : '#ffd166');
        if (score === items.length) {
          won = true;
          statusEl.textContent = '🎉 Yay Komal! You collected ALL the cakes & gifts! Happy Birthday! 💖';
          if (typeof launchConfetti === 'function') launchConfetti(140);
          if (typeof launchFireworks === 'function') launchFireworks();
        }
      }
    });

    // Sparkles update
    sparkles = sparkles.filter((s) => s.life > 0);
    sparkles.forEach((s) => {
      s.x += s.vx;
      s.y += s.vy;
      s.life--;
    });
  }

  function drawKomal(p) {
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    ctx.scale(p.facing, 1);

    // Dress
    ctx.fillStyle = '#ff6ea9';
    ctx.beginPath();
    ctx.moveTo(-12, 18);
    ctx.lineTo(12, 18);
    ctx.lineTo(8, -2);
    ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#ffe0d2';
    ctx.beginPath();
    ctx.arc(0, -10, 12, 0, Math.PI * 2);
    ctx.fill();

    // Hair & cute bow
    ctx.fillStyle = '#4a2c40';
    ctx.beginPath();
    ctx.arc(0, -13, 12, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9b72ff';
    ctx.beginPath();
    ctx.arc(-8, -20, 4, 0, Math.PI * 2);
    ctx.arc(-2, -21, 4, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#2d1a2e';
    ctx.beginPath();
    ctx.arc(4, -9, 2, 0, Math.PI * 2);
    ctx.fill();

    // Happy blush
    ctx.fillStyle = '#ff99c8';
    ctx.beginPath();
    ctx.arc(7, -6, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    // Pastel sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#ffe8f5');
    sky.addColorStop(1, '#e8f3ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Soft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    [[120, 65], [380, 50], [640, 80]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 8, 26, 0, Math.PI * 2);
      ctx.arc(cx + 46, cy, 20, 0, Math.PI * 2);
      ctx.fill();
    });

    // Platforms
    platforms.forEach((p, idx) => {
      ctx.fillStyle = idx === 0 ? '#a8e6cf' : '#ffc2df';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = idx === 0 ? '#69c9a3' : '#ff6ea9';
      ctx.fillRect(p.x, p.y, p.w, 6);
    });

    // Collectibles
    ctx.font = '26px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    items.forEach((it) => {
      if (it.collected) return;
      const offsetY = Math.sin(it.bob) * 5;
      ctx.fillText(it.type, it.x, it.y + offsetY);
    });

    // Player
    drawKomal(player);

    // Sparkles
    sparkles.forEach((s) => {
      ctx.globalAlpha = s.life / 24;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (won) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(W / 2 - 210, H / 2 - 55, 420, 110);
      ctx.strokeStyle = '#ff5ca8';
      ctx.lineWidth = 4;
      ctx.strokeRect(W / 2 - 210, H / 2 - 55, 420, 110);
      ctx.fillStyle = '#c22575';
      ctx.font = 'bold 26px Fredoka, sans-serif';
      ctx.fillText('🎉 Happy Birthday Komal! 🎉', W / 2, H / 2 - 12);
      ctx.font = '18px Quicksand, sans-serif';
      ctx.fillText('All cakes & gifts collected! You win! 💖', W / 2, H / 2 + 24);
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) {
      if (running) e.preventDefault();
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'Space' || e.code === 'KeyW') keys.jump = true;
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'Space' || e.code === 'KeyW') keys.jump = false;
  });

  // Touch / Mouse button controls
  function bindBtn(btn, key) {
    if (!btn) return;
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[key] = true; });
    btn.addEventListener('pointerup', () => { keys[key] = false; });
    btn.addEventListener('pointerleave', () => { keys[key] = false; });
  }
  bindBtn(btnLeft, 'left');
  bindBtn(btnRight, 'right');
  bindBtn(btnJump, 'jump');

  startBtn.addEventListener('click', resetGame);

  resetGame();
  loop();
})();
