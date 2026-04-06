/**
 * script.js — Teuku Al Jumanatul Ali Portfolio
 *
 * Struktur:
 *  BAGIAN 1 — SPLASH SCREEN
 *    1a. Canvas hex grid + partikel splash
 *    1b. Typewriter splash
 *    1c. Loading bar (anti-stuck)
 *    1d. Tombol Enter Portfolio
 *
 *  BAGIAN 2 — HALAMAN UTAMA (dipanggil setelah splash selesai)
 *    2a. Canvas background: jaringan + partikel + bintang jatuh + gelombang
 *    2b. Typewriter halaman utama
 *    2c. Scroll reveal
 *    2d. Skill bars animasi
 *    2e. Navigasi aktif + tombol scroll ke atas
 *    2f. Efek hover 3D pada kartu skill
 *    2g. Efek parallax ringan pada hero
 */


/* ============================================================
   BAGIAN 1 — SPLASH SCREEN
   Dibungkus IIFE agar tidak mencemari scope global
   ============================================================ */
(function initSplash() {

  /* --- Ambil semua elemen splash, pastikan ada semua --- */
  var splash  = document.getElementById('splash');
  var canvas  = document.getElementById('splash-canvas');
  var fillEl  = document.getElementById('sp-fill');
  var labelEl = document.getElementById('sp-label');
  var btnEl   = document.getElementById('sp-btn');
  var twEl    = document.getElementById('sp-tw');

  /* Jika ada elemen yang tidak ditemukan, hentikan splash dan langsung tampilkan main */
  if (!splash || !canvas || !fillEl || !labelEl || !btnEl || !twEl) {
    console.warn('Splash: elemen tidak lengkap, langsung ke halaman utama.');
    startMain();
    return;
  }

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0;
  var isAlive = true; /* false saat splash selesai, hentikan animasi */

  /* ── 1a. CANVAS HEX GRID + PARTIKEL ── */

  function resizeCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  /* Buat 55 partikel melayang */
  var particles = [];
  for (var i = 0; i < 55; i++) {
    particles.push({
      x:  Math.random() * window.innerWidth,
      y:  Math.random() * window.innerHeight,
      r:  Math.random() * 1.4 + 0.3,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      opacity: Math.random() * 0.45 + 0.1
    });
  }

  /* Fungsi gambar satu hexagon */
  function drawHex(x, y, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth   = 0.4;
    ctx.beginPath();
    for (var k = 0; k < 6; k++) {
      var angle = (Math.PI / 3) * k - Math.PI / 6;
      var px = x + size * Math.cos(angle);
      var py = y + size * Math.sin(angle);
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  var hexTimer = 0;

  function animateSplashCanvas() {
    if (!isAlive) return;

    ctx.clearRect(0, 0, W, H);
    hexTimer += 0.004;

    /* Gambar hex grid bergelombang */
    var cellSize = 50;
    var rows = Math.ceil(H / (cellSize * 0.75)) + 2;
    var cols = Math.ceil(W / (cellSize * 0.87)) + 2;

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var hx = c * cellSize * 0.87 + (r % 2 === 0 ? 0 : cellSize * 0.435);
        var hy = r * cellSize * 0.75;
        var dist  = Math.hypot(hx - W / 2, hy - H / 2);
        var wave  = Math.sin(dist / 80 - hexTimer * 3) * 0.5 + 0.5;
        drawHex(hx, hy, 22, wave * 0.032 + 0.007);
      }
    }

    /* Update dan gambar partikel */
    particles.forEach(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle   = '#00f5ff';
      ctx.shadowBlur  = 5;
      ctx.shadowColor = '#00f5ff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(animateSplashCanvas);
  }
  animateSplashCanvas();


  /* ── 1b. TYPEWRITER SPLASH ── */

  var splashRoles = ['Informatika Student', 'Web Developer', 'Tech Enthusiast'];
  var roleIndex = 0, charIndex = 0, isDeleting = false;

  function typeSplash() {
    if (!isAlive) return;

    var currentRole = splashRoles[roleIndex];
    twEl.textContent = isDeleting
      ? currentRole.slice(0, charIndex--)
      : currentRole.slice(0, charIndex++);

    if (!isDeleting && charIndex > currentRole.length) {
      /* Selesai mengetik, tunggu lalu hapus */
      setTimeout(function () { isDeleting = true; }, 1200);
      return setTimeout(typeSplash, 80);
    }
    if (isDeleting && charIndex < 0) {
      /* Selesai hapus, lanjut role berikutnya */
      isDeleting  = false;
      roleIndex   = (roleIndex + 1) % splashRoles.length;
    }

    setTimeout(typeSplash, isDeleting ? 45 : 85);
  }
  typeSplash();


  /* ── 1c. LOADING BAR (anti-stuck) ── */

  var loadingSteps = [
    { width: 12,  label: 'Memuat aset...'          },
    { width: 30,  label: 'Inisialisasi halaman...'  },
    { width: 52,  label: 'Merender komponen...'     },
    { width: 70,  label: 'Menerapkan style...'      },
    { width: 88,  label: 'Hampir selesai...'        },
    { width: 100, label: 'Selamat datang!'  }
  ];

  var stepIndex  = 0;      /* langkah saat ini */
  var STEP_DELAY = 520;    /* ms antar langkah */

  function runNextStep() {
    /* Tampilkan langkah saat ini */
    fillEl.style.width  = loadingSteps[stepIndex].width + '%';
    labelEl.textContent = loadingSteps[stepIndex].label;

    if (stepIndex < loadingSteps.length - 1) {
      /* Masih ada langkah berikutnya */
      stepIndex++;
      setTimeout(runNextStep, STEP_DELAY);
    } else {
      /* Langkah terakhir — tampilkan tombol Enter */
      setTimeout(showEnterButton, 450);
    }
  }

  function showEnterButton() {
    labelEl.style.color  = '#00f5ff';
    btnEl.style.display  = 'inline-flex'; /* tombol muncul */
  }

  /* Mulai loading setelah 800ms */
  setTimeout(runNextStep, 800);


  /* ── 1d. TOMBOL ENTER PORTFOLIO ── */

  var isExiting = false; /* cegah klik ganda */

  btnEl.addEventListener('click', function () {
    if (isExiting) return;
    isExiting = true;
    isAlive   = false; /* hentikan canvas splash */

    /* Animasi splash keluar */
    splash.classList.add('exit');

    /* Setelah animasi selesai, tampilkan halaman utama */
    setTimeout(function () {
      splash.style.display = 'none';
      var mainEl = document.getElementById('main');
      mainEl.classList.add('show');
      startMain(); /* inisialisasi halaman utama */
    }, 820);
  });

})(); /* end initSplash */


/* ============================================================
   BAGIAN 2 — HALAMAN UTAMA
   Dipanggil oleh tombol Enter setelah splash selesai
   ============================================================ */
function startMain() {

  /* ── 2a. CANVAS BACKGROUND ── */

  var canvas = document.getElementById('bg-canvas');
  var ctx    = canvas.getContext('2d');

  function resizeBgCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeBgCanvas();
  window.addEventListener('resize', resizeBgCanvas);


  /* -- Partikel naik dari bawah -- */
  var risingParticles = [];

  function createParticle(randomY) {
    return {
      x:       Math.random() * canvas.width,
      y:       randomY ? Math.random() * canvas.height : canvas.height + 10,
      size:    Math.random() * 1.8 + 0.3,
      speedY:  -(Math.random() * 0.6 + 0.2),
      speedX:  (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.6 + 0.1,
      life:    0,
      maxLife: Math.random() * 300 + 200
    };
  }

  for (var i = 0; i < 80; i++) {
    risingParticles.push(createParticle(true));
  }

  function updateParticle(p) {
    p.x += p.speedX;
    p.y += p.speedY;
    p.life++;

    /* Reset partikel yang sudah mati */
    if (p.life > p.maxLife || p.y < -10) {
      var fresh = createParticle(false);
      Object.assign(p, fresh);
      return;
    }

    /* Fade in / fade out berdasarkan umur */
    var fade = Math.min(p.life / 60, 1) * Math.min((p.maxLife - p.life) / 60, 1);

    ctx.save();
    ctx.globalAlpha = p.opacity * fade;
    ctx.fillStyle   = '#00f5ff';
    ctx.shadowBlur  = 6;
    ctx.shadowColor = '#00f5ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }


  /* -- Bintang jatuh (shooting stars) -- */
  var shootingStars = [];

  function createStar() {
    return {
      x:     Math.random() * canvas.width,
      y:     Math.random() * canvas.height * 0.5,
      len:   Math.random() * 120 + 60,
      speed: Math.random() * 8 + 5,
      opacity: 0,
      timer:   0,
      delay:   Math.random() * 400
    };
  }

  for (var j = 0; j < 4; j++) {
    shootingStars.push(createStar());
  }

  function updateStar(s) {
    s.timer++;
    if (s.timer < s.delay) return;

    s.x       += s.speed;
    s.y       += s.speed * 0.4;
    s.opacity  = Math.min(s.opacity + 0.08, 0.85);

    /* Reset jika sudah keluar layar */
    if (s.x > canvas.width + 100) {
      Object.assign(s, createStar());
      return;
    }

    /* Gambar garis gradien */
    ctx.save();
    ctx.globalAlpha = s.opacity;
    var grad = ctx.createLinearGradient(
      s.x - s.len, s.y - s.len * 0.4,
      s.x, s.y
    );
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, '#00f5ff');
    ctx.strokeStyle = grad;
    ctx.lineWidth   = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.x - s.len, s.y - s.len * 0.4);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
    ctx.restore();
  }


  /* -- Jaringan titik bergerak -- */
  var networkNodes = [];

  for (var n = 0; n < 32; n++) {
    networkNodes.push({
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4
    });
  }

  function updateNetwork() {
    /* Gerakkan setiap node */
    networkNodes.forEach(function (node) {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > canvas.width)  node.vx *= -1;
      if (node.y < 0 || node.y > canvas.height)  node.vy *= -1;
    });

    /* Gambar garis antar node yang berdekatan */
    for (var a = 0; a < networkNodes.length; a++) {
      for (var b = a + 1; b < networkNodes.length; b++) {
        var dist = Math.hypot(
          networkNodes[a].x - networkNodes[b].x,
          networkNodes[a].y - networkNodes[b].y
        );
        if (dist < 165) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / 165) * 0.11;
          ctx.strokeStyle = '#00f5ff';
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(networkNodes[a].x, networkNodes[a].y);
          ctx.lineTo(networkNodes[b].x, networkNodes[b].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }


  /* -- Gelombang lingkaran (pulse) -- */
  var pulseWaves = [];
  var pulseTimer = 0;

  function spawnPulse() {
    pulseWaves.push({
      x:       Math.random() * canvas.width,
      y:       Math.random() * canvas.height,
      radius:  0,
      maxR:    Math.random() * 120 + 80,
      opacity: 0.35
    });
  }

  function updatePulses() {
    pulseWaves = pulseWaves.filter(function (pw) {
      pw.radius  += 1.2;
      pw.opacity -= 0.006;
      if (pw.opacity <= 0) return false;

      ctx.save();
      ctx.globalAlpha = pw.opacity;
      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth   = 0.8;
      ctx.beginPath();
      ctx.arc(pw.x, pw.y, pw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    });
  }


  /* -- Loop animasi utama -- */
  function animateBg() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    /* Spawn gelombang pulse setiap 90 frame */
    pulseTimer++;
    if (pulseTimer % 90 === 0) spawnPulse();

    updateNetwork();
    risingParticles.forEach(updateParticle);
    shootingStars.forEach(updateStar);
    updatePulses();

    requestAnimationFrame(animateBg);
  }
  animateBg();


  /* ── 2b. TYPEWRITER HALAMAN UTAMA ── */

  var mainRoles = [
    'Mahasiswa Informatika',
    'Web Developer',
    'Problem Solver',
    'Future Software Engineer',
    'Tech Enthusiast'
  ];
  var mRoleIdx = 0, mCharIdx = 0, mDeleting = false;
  var mainTwEl = document.getElementById('tw');

  function typeMain() {
    var current = mainRoles[mRoleIdx];
    mainTwEl.textContent = mDeleting
      ? current.slice(0, mCharIdx--)
      : current.slice(0, mCharIdx++);

    if (!mDeleting && mCharIdx > current.length) {
      setTimeout(function () { mDeleting = true; }, 1400);
      return setTimeout(typeMain, 80);
    }
    if (mDeleting && mCharIdx < 0) {
      mDeleting  = false;
      mRoleIdx   = (mRoleIdx + 1) % mainRoles.length;
    }

    setTimeout(typeMain, mDeleting ? 48 : 88);
  }
  typeMain();


  /* ── 2c. SCROLL REVEAL ── */

  var revealElements = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right'
  );

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, index) {
      if (entry.isIntersecting) {
        /* Delay bertahap agar muncul satu per satu */
        setTimeout(function () {
          entry.target.classList.add('on');
        }, index * 80);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ── 2d. SKILL BARS ANIMASI ── */

  var skillsSection = document.querySelector('.skills-wrapper');

  var skillObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        /* Isi semua bar skill satu per satu */
        document.querySelectorAll('.skill-bar-fill').forEach(function (bar, i) {
          setTimeout(function () {
            bar.style.width = bar.dataset.w + '%';
          }, i * 80);
        });
        skillObserver.disconnect(); /* hanya trigger sekali */
      }
    });
  }, { threshold: 0.2 });

  if (skillsSection) skillObserver.observe(skillsSection);


  /* ── 2e. NAVIGASI AKTIF + SCROLL TOP ── */

  var sections      = document.querySelectorAll('section');
  var navLinks      = document.querySelectorAll('.nav-links a');
  var scrollTopBtn  = document.getElementById('scroll-top-btn');

  window.addEventListener('scroll', function () {
    /* Tombol scroll ke atas */
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('show', window.scrollY > 400);
    }

    /* Tandai link navigasi yang sedang aktif */
    var currentSection = '';
    sections.forEach(function (sec) {
      if (window.scrollY >= sec.offsetTop - 130) {
        currentSection = sec.id;
      }
    });
    navLinks.forEach(function (link) {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === '#' + currentSection
      );
    });
  });


  /* ── 2f. EFEK HOVER 3D PADA KARTU SKILL ── */

  document.querySelectorAll('.skill-feat').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect   = card.getBoundingClientRect();
      var centerX = rect.left + rect.width  / 2;
      var centerY = rect.top  + rect.height / 2;
      var rotX = ((e.clientY - centerY) / (rect.height / 2)) * -6;
      var rotY = ((e.clientX - centerX) / (rect.width  / 2)) *  6;
      card.style.transform = 'translateY(-5px) perspective(600px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg)';
    });
    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
    });
  });


  /* ── 2g. PARALLAX RINGAN PADA HERO AVATAR ── */

  var heroAvatar = document.querySelector('.hero-avatar');

  if (heroAvatar) {
    document.addEventListener('mousemove', function (e) {
      var moveX = (e.clientX / window.innerWidth  - 0.5) * 12;
      var moveY = (e.clientY / window.innerHeight - 0.5) * 12;
      heroAvatar.style.transform = 'translate(' + moveX + 'px, ' + moveY + 'px)';
    });
  }

} /* end startMain */
