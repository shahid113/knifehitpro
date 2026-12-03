// Mobile navigation toggle
const menuBtn = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// Interactive Hero Mini-Game Demo
const canvas = document.getElementById('demoCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('demoScore');
  const statusEl = document.getElementById('demoStatus');

  let logAngle = 0;
  let attached = [-Math.PI / 2, 0.4, 2.2];
  let throwing = false;
  let projT = 0;
  let score = 0;
  let hitFlash = 0;
  let clashFlash = 0;
  let lastTime = performance.now();

  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const dist = (a, b) => Math.abs(wrap(a - b));

  function drawKnife(x, y, rot, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Blade
    ctx.fillStyle = '#f1f7f8';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(0, -34);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();

    // Guard
    ctx.fillStyle = '#e9b24c';
    ctx.fillRect(-10, -2, 20, 5);

    // Handle
    ctx.fillStyle = '#7d4227';
    ctx.fillRect(-5.5, 3, 11, 26);

    ctx.restore();
  }

  function triggerThrow() {
    if (throwing) return;
    throwing = true;
    projT = 0;
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerThrow();
  });

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    logAngle = wrap(logAngle + 1.35 * dt);
    hitFlash = Math.max(0, hitFlash - dt * 4);
    clashFlash = Math.max(0, clashFlash - dt * 3);

    if (throwing) {
      projT += dt / 0.13;
      if (projT >= 1) {
        throwing = false;
        const candidate = wrap(Math.PI / 2 - logAngle);
        const hitKnife = attached.some((a) => dist(a, candidate) < 0.27);
        if (hitKnife) {
          clashFlash = 1;
          score = 0;
          attached = [-Math.PI / 2, 0.4, 2.2];
          if (statusEl) statusEl.textContent = 'CLASH! RESET';
        } else {
          attached.push(candidate);
          hitFlash = 1;
          score += 10;
          if (attached.length >= 9) {
            attached = [-Math.PI / 2, 0.4];
            score += 50;
            if (statusEl) statusEl.textContent = 'LOG CLEARED! +50';
          } else if (statusEl) {
            statusEl.textContent = 'NICE HIT!';
          }
        }
        if (scoreEl) scoreEl.textContent = `SCORE: ${score}`;
      }
    }

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h * 0.36;
    const r = 64;
    const launcherY = h * 0.82;

    ctx.clearRect(0, 0, w, h);

    // Log + attached knives
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(logAngle);

    attached.forEach((a) => {
      ctx.save();
      ctx.rotate(a - Math.PI / 2);
      drawKnife(0, r + 10, 0, 0.85);
      ctx.restore();
    });

    // Bark & cut wood
    ctx.fillStyle = '#6b351a';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(-10, -10, 4, 0, 0, r);
    grad.addColorStop(0, '#f3d47e');
    grad.addColorStop(0.7, '#daa24a');
    grad.addColorStop(1, '#ba7333');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(74,40,22,0.35)';
    ctx.lineWidth = 1.4;
    [0.25, 0.5, 0.75].forEach((k) => {
      ctx.beginPath();
      ctx.arc(0, 0, r * k, 0, Math.PI * 2);
      ctx.stroke();
    });

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 248, 225, ${hitFlash * 0.45})`;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (clashFlash > 0) {
      ctx.fillStyle = `rgba(255, 59, 48, ${clashFlash * 0.22})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Projectile or waiting launcher knife
    if (throwing) {
      const y = launcherY + (cy + r + 10 - launcherY) * projT;
      drawKnife(cx, y, 0, 0.9);
    } else {
      drawKnife(cx, launcherY, 0, 0.95);
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
