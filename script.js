// Happy Birthday Komal! Interactive Anime Party Script
const curtain = document.getElementById('curtain');
const openGiftBtn = document.getElementById('openGiftBtn');
const musicBtn = document.getElementById('musicBtn');
const confettiBtn = document.getElementById('confettiBtn');
const fireworkBtn = document.getElementById('fireworkBtn');
const surpriseWishBtn = document.getElementById('surpriseWishBtn');
const blowCandleBtn = document.getElementById('blowCandleBtn');
const liveSpeaker = document.getElementById('liveSpeaker');
const liveWishText = document.getElementById('liveWishText');
const wishCountEl = document.getElementById('wishCount');
const girlCards = document.querySelectorAll('.girl-card');
const noteModal = document.getElementById('noteModal');
const closeModal = document.getElementById('closeModal');
const moreSparkleBtn = document.getElementById('moreSparkleBtn');

let wishCount = 1;
let activeGirlIdx = 0;

const squadWishes = [
  { name: '🌸 Hana-chan says:', text: '"Happy Birthday Komal! May your smile shine brighter than all the stars tonight! ✨"' },
  { name: '🎀 Mika-chan says:', text: '"Happy Birthday Komal!! Wishing you infinite strawberry cake, hugs & magical moments! 🎂"' },
  { name: '⭐ Yuki-chan says:', text: '"Cheers to you, Komal! You deserve the happiest, sparkliest year ever! 🌟"' },
  { name: '🍓 Aoi-chan says:', text: '"Happy Birthday Komal! May every single wish in your heart come true! 💖"' },
  { name: '💖 Sakura-chan says:', text: '"We could wish you Happy Birthday a thousand times and it still wouldn’t be enough, Komal! 🎉"' }
];

function setActiveWish(index) {
  activeGirlIdx = index % squadWishes.length;
  girlCards.forEach((card, i) => {
    card.classList.toggle('active', i === activeGirlIdx);
  });
  liveSpeaker.textContent = squadWishes[activeGirlIdx].name;
  liveWishText.textContent = squadWishes[activeGirlIdx].text;
  wishCount++;
  wishCountEl.textContent = wishCount;
}

// Auto-loop wishes every 3.8 seconds
setInterval(() => {
  setActiveWish(activeGirlIdx + 1);
}, 3800);

girlCards.forEach((card) => {
  card.addEventListener('click', () => {
    const idx = Number(card.dataset.index);
    setActiveWish(idx);
    launchConfetti(45);
  });
});

// Web Audio API: Sweet Music-Box "Happy Birthday" Melody (No external MP3 needed!)
let audioCtx = null;
let isPlaying = false;
let isStartingMusic = false;
let melodyTimer = null;
let activeOscillators = [];

const notes = [
  // G4 G4 A4 G4 C5 B4
  [392.00, 0.35], [392.00, 0.25], [440.00, 0.6], [392.00, 0.6], [523.25, 0.6], [493.88, 1.1],
  // G4 G4 A4 G4 D5 C5
  [392.00, 0.35], [392.00, 0.25], [440.00, 0.6], [392.00, 0.6], [587.33, 0.6], [523.25, 1.1],
  // G4 G4 G5 E5 C5 B4 A4
  [392.00, 0.35], [392.00, 0.25], [783.99, 0.6], [659.25, 0.6], [523.25, 0.6], [493.88, 0.6], [440.00, 1.0],
  // F5 F5 E5 C5 D5 C5
  [698.46, 0.35], [698.46, 0.25], [659.25, 0.6], [523.25, 0.6], [587.33, 0.6], [523.25, 1.3]
];

function stopAllMusicNodes() {
  clearTimeout(melodyTimer);
  melodyTimer = null;
  activeOscillators.forEach((osc) => {
    try { osc.stop(); osc.disconnect(); } catch (_) {}
  });
  activeOscillators = [];
}

function playTone(freq, startTime, duration) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);

  activeOscillators.push(osc);
  osc.onended = () => {
    activeOscillators = activeOscillators.filter((node) => node !== osc);
  };
}

function playBirthdayLoop() {
  if (!isPlaying) return;
  clearTimeout(melodyTimer);
  melodyTimer = null;

  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  let t = audioCtx.currentTime + 0.05;
  notes.forEach(([freq, dur]) => {
    playTone(freq, t, dur);
    t += dur + 0.06;
  });
  const totalMs = Math.max(500, (t - audioCtx.currentTime) * 1000 + 600);
  melodyTimer = setTimeout(() => {
    if (isPlaying) playBirthdayLoop();
  }, totalMs);
}

async function toggleMusic(forcePlay = false) {
  if (isStartingMusic) return;
  isStartingMusic = true;
  try {
    if (forcePlay && isPlaying) return;
    isPlaying = forcePlay ? true : !isPlaying;

    if (isPlaying) {
      stopAllMusicNodes();
      musicBtn.textContent = '⏸️ Pause Music';
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      playBirthdayLoop();
    } else {
      musicBtn.textContent = '🎵 Play Music';
      stopAllMusicNodes();
      if (audioCtx && audioCtx.state === 'running') {
        await audioCtx.suspend();
      }
    }
  } finally {
    isStartingMusic = false;
  }
}

musicBtn.addEventListener('click', () => toggleMusic(false));

// Canvas Effects: Sakura Petals, Confetti & Fireworks
const canvas = document.getElementById('fxCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let petals = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < 24; i++) {
  petals.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 4 + Math.random() * 6,
    speedY: 0.7 + Math.random() * 1.1,
    speedX: -0.4 + Math.random() * 0.8,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.04,
    color: ['#ffb7d5', '#ffd6e8', '#e2ccff'][Math.floor(Math.random() * 3)]
  });
}

function launchConfetti(count = 110) {
  const colors = ['#ff5ca8', '#9b72ff', '#ffd166', '#6ec6ff', '#ff99c8', '#a0f0c5'];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 260,
      y: canvas.height * 0.35 + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 11 - 3,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 0.25,
      alpha: 1,
      shape: 'confetti'
    });
  }
}

function launchFireworks() {
  const colors = ['#ff5ca8', '#ffd166', '#9b72ff', '#5ce1e6', '#ff85b3'];
  for (let b = 0; b < 3; b++) {
    const cx = canvas.width * (0.2 + Math.random() * 0.6);
    const cy = canvas.height * (0.18 + Math.random() * 0.32);
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42;
      const spd = 2.5 + Math.random() * 4.5;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 3,
        color: col,
        gravity: 0.08,
        alpha: 1,
        shape: 'spark'
      });
    }
  }
}

function releaseBalloons(num = 10) {
  const emojis = ['🎈', '💖', '🌸', '🎀', '✨'];
  for (let i = 0; i < num; i++) {
    const el = document.createElement('div');
    el.className = 'floating-balloon';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${5 + Math.random() * 90}vw`;
    el.style.animationDuration = `${3.5 + Math.random() * 2}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5800);
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  petals.forEach((p) => {
    p.y += p.speedY;
    p.x += p.speedX + Math.sin(p.angle) * 0.4;
    p.angle += p.spin;
    if (p.y > canvas.height + 15) {
      p.y = -15;
      p.x = Math.random() * canvas.width;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  particles = particles.filter((pt) => pt.alpha > 0.02);
  particles.forEach((pt) => {
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vy += pt.gravity;
    pt.alpha -= pt.shape === 'spark' ? 0.018 : 0.008;
    ctx.globalAlpha = Math.max(pt.alpha, 0);
    ctx.fillStyle = pt.color;
    if (pt.shape === 'spark') {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size * 0.6);
    }
  });
  ctx.globalAlpha = 1;

  requestAnimationFrame(animate);
}
animate();

// Button events
openGiftBtn.addEventListener('click', () => {
  curtain.classList.add('hidden');
  toggleMusic(true);
  launchConfetti(140);
  launchFireworks();
  releaseBalloons(12);
}, { once: true });

confettiBtn.addEventListener('click', () => launchConfetti(100));
fireworkBtn.addEventListener('click', () => launchFireworks());

surpriseWishBtn.addEventListener('click', () => {
  setActiveWish(activeGirlIdx + 1);
  launchConfetti(60);
});

blowCandleBtn.addEventListener('click', () => {
  launchFireworks();
  releaseBalloons(10);
  liveSpeaker.textContent = '🎂 Birthday Magic:';
  liveWishText.textContent = 'Wish made! May all of Komal’s dreams come true! ✨';
});

document.querySelector('.gift-pop-btn').addEventListener('click', () => {
  noteModal.classList.remove('hidden');
  launchConfetti(50);
});

document.querySelector('.balloon-pop-btn').addEventListener('click', () => {
  releaseBalloons(14);
});

closeModal.addEventListener('click', () => noteModal.classList.add('hidden'));
moreSparkleBtn.addEventListener('click', () => {
  noteModal.classList.add('hidden');
  launchConfetti(100);
  launchFireworks();
});


// Top Fullscreen / Exit Fullscreen Toggle
const fullscreenBtn = document.getElementById('fullscreenBtn');

function isFullscreenActive() {
  return Boolean(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement
  );
}

function syncFullscreenButton() {
  if (!fullscreenBtn) return;
  if (isFullscreenActive()) {
    fullscreenBtn.textContent = '🗗 Exit Full Screen';
    fullscreenBtn.title = 'Exit Full Screen';
  } else {
    fullscreenBtn.textContent = '⛶ Full Screen';
    fullscreenBtn.title = 'Enter Full Screen';
  }
}

async function toggleFullscreen() {
  try {
    if (!isFullscreenActive()) {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
  } catch (err) {
    console.warn('Fullscreen toggle failed:', err);
  } finally {
    syncFullscreenButton();
  }
}

if (fullscreenBtn) {
  fullscreenBtn.addEventListener('click', toggleFullscreen);
}

document.addEventListener('fullscreenchange', syncFullscreenButton);
document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
document.addEventListener('msfullscreenchange', syncFullscreenButton);
syncFullscreenButton();
