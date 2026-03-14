const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

const COLORS = [
  '#ff4444', '#ff8800', '#ffdd00', '#44ff44',
  '#00ccff', '#aa44ff', '#ff44cc', '#ffffff',
  '#ff6699', '#66ffcc', '#ffaa33', '#33aaff'
];

class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.alpha = 1;
    this.decay = Math.random() * 0.018 + 0.01;
    this.radius = Math.random() * 2.5 + 1;
    this.gravity = 0.07;
  }

  update() {
    this.vx *= 0.97;
    this.vy *= 0.97;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.shadowBlur = 6;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  isDead() {
    return this.alpha <= 0;
  }
}

class Firework {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
    this.y = canvas.height + 10;
    this.targetY = Math.random() * (canvas.height * 0.5) + 50;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.exploded = false;
    this.particles = [];
    // Kecepatan naik tetap kuat
    this.speed = Math.random() * 3 + 10;
    this.vy = -this.speed;
    this.trail = [];
  }

  update() {
    if (!this.exploded) {
      // Simpan trail
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 10) this.trail.shift();

      // Naik ke atas
      this.y += this.vy;
      this.vy += 0.15; // gravitasi ringan saat naik

      // Meledak saat sudah sampai targetY atau kecepatan hampir 0
      if (this.y <= this.targetY || this.vy >= 0) {
        this.explode();
      }
    } else {
      this.particles.forEach(p => p.update());
      this.particles = this.particles.filter(p => !p.isDead());
    }
  }

  explode() {
    this.exploded = true;
    const count = Math.floor(Math.random() * 60) + 80;
    const multiColor = Math.random() > 0.4;

    for (let i = 0; i < count; i++) {
      const color = multiColor
        ? COLORS[Math.floor(Math.random() * COLORS.length)]
        : this.color;
      this.particles.push(new Particle(this.x, this.y, color));
    }

    // Ring sparkle putih
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const p = new Particle(this.x, this.y, '#ffffff');
      p.vx = Math.cos(angle) * 7;
      p.vy = Math.sin(angle) * 7;
      p.radius = 1.5;
      p.decay = 0.035;
      this.particles.push(p);
    }
  }

  draw() {
    if (!this.exploded) {
      for (let i = 0; i < this.trail.length; i++) {
        const t = this.trail[i];
        const alpha = (i / this.trail.length) * 0.7;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 4;
        ctx.shadowColor = this.color;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    } else {
      this.particles.forEach(p => p.draw());
    }
  }

  isDone() {
    return this.exploded && this.particles.length === 0;
  }
}

let fireworks = [];
let frameCount = 0;

// Spawn awal
fireworks.push(new Firework());
fireworks.push(new Firework());

function animate() {
  requestAnimationFrame(animate);

  ctx.fillStyle = 'rgba(10, 0, 21, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  frameCount++;

  // Spawn tiap ~1.5 detik
  if (frameCount % 90 === 0) {
    fireworks.push(new Firework());
  }
  // Sesekali 2 sekaligus
  if (frameCount % 200 === 0) {
    fireworks.push(new Firework());
    fireworks.push(new Firework());
  }

  fireworks.forEach(fw => {
    fw.update();
    fw.draw();
  });

  fireworks = fireworks.filter(fw => !fw.isDone());
}

animate();