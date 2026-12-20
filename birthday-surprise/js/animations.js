/* Ambient effects: stars, hearts, petals, confetti, sparkles */
(function () {
  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function createStars(container, count) {
    if (!container) return;
    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star ' + pick(['', 'star-gold', 'star-pink', '', '']);
      const size = rand(1.5, 3.5);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = rand(0, 100) + '%';
      s.style.top = rand(0, 100) + '%';
      s.style.setProperty('--twinkle-duration', rand(2.4, 5.5).toFixed(2) + 's');
      s.style.setProperty('--twinkle-delay', rand(0, 6).toFixed(2) + 's');
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  function createFloatingHearts(container, count) {
    if (!container) return;
    container.innerHTML = '';
    const hearts = ['\u2764', '\u2665', '\u2763', '\u2661'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'floating-heart ' + pick(['', '', 'heart-small', 'heart-tiny', 'heart-gold']);
      h.textContent = pick(hearts);
      h.style.left = rand(0, 100) + '%';
      h.style.setProperty('--float-duration', rand(10, 18).toFixed(2) + 's');
      h.style.setProperty('--float-delay', rand(0, 14).toFixed(2) + 's');
      h.style.setProperty('--drift', rand(-70, 70).toFixed(0) + 'px');
      h.style.fontSize = rand(12, 28).toFixed(0) + 'px';
      h.style.opacity = rand(0.25, 0.55).toFixed(2);
      frag.appendChild(h);
    }
    container.appendChild(frag);
  }

  function createPetals(container, count) {
    if (!container) return;
    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.style.left = rand(0, 100) + '%';
      p.style.setProperty('--size', rand(12, 22).toFixed(0) + 'px');
      p.style.setProperty('--fall-duration', rand(7, 13).toFixed(2) + 's');
      p.style.setProperty('--fall-delay', rand(0, 10).toFixed(2) + 's');
      p.style.setProperty('--drift', rand(-100, 100).toFixed(0) + 'px');
      const size = rand(10, 20);
      p.style.width = size + 'px';
      p.style.height = (size * 1.2) + 'px';
      frag.appendChild(p);
    }
    container.appendChild(frag);
  }

  function burstConfetti(container, options) {
    if (!container) return;
    const opts = Object.assign({ count: 110, hearts: 22, petals: 18 }, options || {});
    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    const colors = ['#f2c6cf', '#f7d9a8', '#e8a0b2', '#fff1d6', '#d8899a', '#fce4c8', '#f0b8c8', '#d4a85a'];

    for (let i = 0; i < opts.count; i++) {
      const c = document.createElement('span');
      c.className = 'confetti-piece confetti ' + pick(['square', 'circle', 'ribbon']);
      const w = rand(6, 12);
      const h = rand(10, 20);
      c.style.width = w + 'px';
      c.style.height = h + 'px';
      c.style.left = rand(0, 100) + '%';
      c.style.background = pick(colors);
      c.style.setProperty('--dur', rand(3.8, 7).toFixed(2) + 's');
      c.style.setProperty('--drift', rand(-140, 140).toFixed(0) + 'px');
      c.style.setProperty('--rot', rand(360, 1200).toFixed(0) + 'deg');
      c.style.animationDelay = rand(0, 2.2).toFixed(2) + 's';
      frag.appendChild(c);
    }

    for (let i = 0; i < opts.hearts; i++) {
      const h = document.createElement('span');
      h.className = 'celebration-heart';
      h.textContent = pick(['\u2764', '\u2665', '\u2763']);
      h.style.left = rand(5, 95) + '%';
      h.style.fontSize = rand(16, 36).toFixed(0) + 'px';
      h.style.setProperty('--dur', rand(4.5, 7.5).toFixed(2) + 's');
      h.style.setProperty('--drift', rand(-70, 70).toFixed(0) + 'px');
      h.style.animationDelay = rand(0, 2.8).toFixed(2) + 's';
      frag.appendChild(h);
    }

    for (let i = 0; i < opts.petals; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.style.left = rand(0, 100) + '%';
      p.style.setProperty('--fall-duration', rand(5.5, 9).toFixed(2) + 's');
      p.style.setProperty('--fall-delay', rand(0, 2.5).toFixed(2) + 's');
      p.style.setProperty('--drift', rand(-100, 100).toFixed(0) + 'px');
      const size = rand(12, 22);
      p.style.width = size + 'px';
      p.style.height = (size * 1.2) + 'px';
      frag.appendChild(p);
    }

    container.appendChild(frag);
  }

  function spawnSparkles(container, count) {
    if (!container) return;
    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle-dot';
      s.style.left = rand(5, 95) + '%';
      s.style.top = rand(10, 85) + '%';
      s.style.setProperty('--dur', rand(2.2, 4.5).toFixed(2) + 's');
      s.style.animationDelay = rand(0, 4).toFixed(2) + 's';
      const size = rand(3, 6);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  window.Ambient = { createStars, createFloatingHearts, createPetals, burstConfetti, spawnSparkles };
})();
