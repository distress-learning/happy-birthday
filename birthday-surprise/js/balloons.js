/* Balloons stage: R U M A N letters reveal only on pop */
(function () {
  'use strict';

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function init(opts) {
    const o = opts || {};
    const cfg = o.config || {};
    const onAllPopped = o.onAllPopped || function () {};
    const playPop = o.playPop || function () {};

    const field = document.getElementById('balloon-field');
    const counter = document.getElementById('balloons-remaining');
    const msgEl = document.getElementById('balloon-message');
    const lettersRow = document.getElementById('balloon-letters-row');
    const nameReveal = document.getElementById('name-reveal');
    const confetti = document.getElementById('balloon-confetti');
    if (!field) { onAllPopped(); return; }

    field.innerHTML = '';
    if (msgEl) { msgEl.textContent = ''; msgEl.className = 'balloon-message'; }
    if (nameReveal) nameReveal.classList.remove('show');
    if (confetti) confetti.innerHTML = '';
    if (lettersRow) { lettersRow.style.display = ''; lettersRow.querySelectorAll('.slot-letter').forEach(function(s, i){ s.classList.remove('revealed'); s.textContent=''; s.setAttribute('data-slot', String(i)); }); }

    let done = false;
    let popCount = 0;

    const letters = (cfg.balloonLetters && cfg.balloonLetters.length) ? cfg.balloonLetters.slice(0,5) : ['R','U','M','A','N'];
    const messages = (cfg.balloonMessages && cfg.balloonMessages.length) ? cfg.balloonMessages : [
      'Remember, you are special to me. ❤️',
      'You make my world beautiful. 🌸',
      'My favourite person, always. 💕',
      'A smile of yours makes my day. 😘',
      'Never forget how much you are loved. ❤️'
    ];
    const colors = (cfg.balloonColors && cfg.balloonColors.length) ? cfg.balloonColors : ['#F8C8DC','#D98AA8','#800F2F','#B76E79','#E8CFA5'];
    const total = letters.length;
    if (counter) counter.textContent = String(total);

    function showMessage(text) {
      if (!msgEl) return;
      msgEl.textContent = text;
      msgEl.classList.remove('show');
      void msgEl.offsetWidth;
      msgEl.classList.add('show');
    }

    function revealLetter(index, letter) {
      if (!lettersRow) return;
      const slot = lettersRow.querySelector('.slot-letter[data-slot="' + index + '"]');
      if (slot && !slot.classList.contains('revealed')) {
        slot.textContent = letter;
        slot.classList.add('revealed');
      }
    }

    function spawnBurstAt(x, y, parent) {
      for (let i = 0; i < 12; i++) {
        const p = document.createElement('span');
        p.className = 'pop-particle';
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        p.style.setProperty('--tx', (Math.cos(i/12*Math.PI*2) * rand(24,64)).toFixed(0)+'px');
        p.style.setProperty('--ty', (Math.sin(i/12*Math.PI*2) * rand(24,64)).toFixed(0)+'px');
        p.style.background = ['#FFF8F0','#F8C8DC','#D98AA8','#E8CFA5','#B76E79'][i%5];
        parent.appendChild(p);
        setTimeout(function(){ p.remove(); }, 800);
      }
    }

    function spawnFinalSparkles(container) {
      for (let i=0;i<36;i++){
        const s=document.createElement('span');
        s.className='pop-particle pop-sparkle';
        s.style.left = (10 + Math.random()*80) + '%';
        s.style.top = (10 + Math.random()*70) + '%';
        s.style.setProperty('--tx', ((Math.random()-0.5)*220).toFixed(0)+'px');
        s.style.setProperty('--ty', ((Math.random()-0.5)*220).toFixed(0)+'px');
        s.style.background = ['#E8CFA5','#FFF8F0','#F8C8DC','#D98AA8','#B76E79'][i%5];
        container.appendChild(s);
        setTimeout(function(){ s.remove(); }, 1400);
      }
      if (window.Ambient && confetti) {
        window.Ambient.burstConfetti(confetti, { count: 70, hearts: 18, petals: 14 });
      }
    }

    for (let i = 0; i < total; i++) {
      (function(index){
        const letter = letters[index];
        const message = messages[index] || '';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'balloon balloon-float';
        b.setAttribute('aria-label', 'Pop balloon ' + (index+1));
        b.dataset.letter = letter;
        const color = colors[index % colors.length];
        const size = rand(78, 100);
        const left = 6 + (index * (84 / Math.max(total - 1, 1))) + rand(-3, 3);
        const dur = rand(5.4, 8.4);
        const delay = rand(0, 2.2);
        const drift = rand(-24, 24);
        const sway = rand(3, 7) * (index % 2 ? -1 : 1);
        b.style.setProperty('--balloon-color', color);
        b.style.setProperty('--balloon-size', size.toFixed(0) + 'px');
        b.style.left = Math.max(4, Math.min(84, left)) + '%';
        b.style.setProperty('--float-dur', dur.toFixed(2) + 's');
        b.style.setProperty('--float-delay', delay.toFixed(2) + 's');
        b.style.setProperty('--drift', drift.toFixed(0) + 'px');
        b.style.setProperty('--sway', sway.toFixed(1) + 'deg');
        b.style.bottom = rand(-6, 16) + '%';
        // NOTE: letter is hidden inside balloon and only revealed in slot on pop
        b.innerHTML = '<span class="balloon-shape"><span class="balloon-shine"></span></span><span class="balloon-knot"></span><span class="balloon-string"></span>';
        function pop() {
          if (done || b.classList.contains('popped')) return;
          const rect = b.getBoundingClientRect();
          const pr = field.getBoundingClientRect();
          const cx = rect.left - pr.left + rect.width/2;
          const cy = rect.top - pr.top + rect.height/2;
          b.classList.add('popped');
          b.setAttribute('aria-hidden', 'true');
          b.disabled = true;
          playPop();
          spawnBurstAt(cx, cy, field);
          revealLetter(index, letter);
          // floating letter pop effect
          const fly = document.createElement('span');
          fly.className = 'fly-letter';
          fly.textContent = letter;
          fly.style.left = cx + 'px';
          fly.style.top = cy + 'px';
          field.appendChild(fly);
          setTimeout(function(){ fly.remove(); }, 900);
          showMessage(message);
          popCount++;
          const remaining = Math.max(0, total - popCount);
          if (counter) counter.textContent = String(remaining);
          setTimeout(function () { if (b && b.parentNode) b.parentNode.removeChild(b); }, 420);
          if (remaining === 0 && !done) {
            done = true;
            setTimeout(function () {
              if (msgEl) { msgEl.textContent = ''; msgEl.classList.remove('show'); }
              if (lettersRow) lettersRow.style.display = 'none';
              if (nameReveal) nameReveal.classList.remove('show');
              spawnFinalSparkles(field);
              onAllPopped();
            }, 900);
          }
        }
        b.addEventListener('click', function (e) { e.preventDefault(); pop(); });
        b.addEventListener('pointerdown', function(){}, {passive:true});
        field.appendChild(b);
      })(i);
    }
  }

  window.BalloonsStage = { init: init };
})();
