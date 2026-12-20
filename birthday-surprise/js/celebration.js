/* Small celebration helpers (title animation) */
(function () {
  'use strict';
  function animateTitle(el, text) {
    if (!el) return;
    el.innerHTML = '';
    const str = String(text || 'HAPPY BIRTHDAY');
    for (const ch of str) {
      const span = document.createElement('span');
      span.className = 'headline-char';
      if (ch === ' ') { span.classList.add('headline-space'); span.innerHTML = '&nbsp;'; }
      else { span.textContent = ch; }
      el.appendChild(span);
    }
    const chars = Array.from(el.querySelectorAll('.headline-char:not(.headline-space)'));
    chars.forEach(function (c, i) {
      c.style.animationDelay = (i * 70) + 'ms';
      c.classList.add('revealed');
    });
  }
  window.CelebrationStage = { animateTitle: animateTitle, init: function(){} };
})();
