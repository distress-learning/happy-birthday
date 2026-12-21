/* Main stage controller (reliable, timer-based) */
(function () {
  'use strict';

  const CFG = window.BIRTHDAY_CONFIG || {};
  const stages = Array.from(document.querySelectorAll('.stage'));
  const byId = (id) => document.getElementById(id);

  const stageGate = byId('stage-1') || byId('stage-gate');
  const stageLoading = byId('stage-2') || byId('stage-loading');
  const stageBalloons = byId('stage-3') || byId('stage-balloons');
  const stageCake = byId('stage-4') || byId('stage-cake');
  const stageBouquet = byId('stage-5') || byId('stage-bouquet');
  const stageQuiz = byId('stage-6') || byId('stage-quiz');
  const stageDoor = byId('stage-7') || byId('stage-door');

  const gateForm = byId('gate-form');
  const dateInput = byId('birthdate-input');
  const gateError = byId('gate-error');
  const inputWrap = byId('input-wrap');
  const unlockBtn = byId('unlock-btn');
  const lightsBtn = byId('lights-btn');
  const lightString = byId('light-string');
  const gateInner = document.querySelector('.gate-inner');

  const revealName = byId('reveal-name');
  const bgMusic = byId('bg-music');
  const sfxUnlock = byId('sfx-unlock');
  const sfxPop = byId('sfx-pop');
  const sfxBlow = byId('sfx-blow');
  const sfxCut = byId('sfx-cut');
  const sfxDoor = byId('sfx-door');
  const sfxCelebration = byId('sfx-celebration');

  let currentStage = 1;
  let transitionTimer = null;
  let loadingTimers = [];
  let musicStarted = false;
  let musicLoadFailed = false;
  let isUnlocking = false;

  function log() { if (window && window.console) console.log.apply(console, ['[Surprise]'].concat([].slice.call(arguments))); }
  function logError(err, ctx) { if (window && window.console) console.error('[Surprise][Error]', ctx || '', err); }
  window.addEventListener('error', function (e) { logError(e.message, (e.filename || '') + ':' + (e.lineno || '')); });

  function clearTransitionTimer() { if (transitionTimer) { clearTimeout(transitionTimer); transitionTimer = null; } }
  function clearLoadingTimers() { loadingTimers.forEach(function (t) { clearTimeout(t); }); loadingTimers = []; }
  function stageEl(n) { return byId('stage-' + n) || [null, stageGate, stageLoading, stageBalloons, stageCake, stageBouquet, stageQuiz, stageDoor][n]; }

  function showOnly(el) {
    stages.forEach(function (s) {
      if (!s) return;
      const isTarget = s === el;
      s.classList.toggle('active', isTarget);
      s.hidden = !isTarget;
      s.style.display = isTarget ? 'flex' : 'none';
      s.setAttribute('aria-hidden', isTarget ? 'false' : 'true');
    });
  }

  function goToStage(stageNumber, reason) {
    try {
      clearTransitionTimer();
      if (stageNumber !== 2) clearLoadingTimers();
      currentStage = stageNumber;
      const next = stageEl(stageNumber);
      if (!next) { logError('Missing stage element for', stageNumber); return; }
      // hide all nav buttons on stage change
      document.querySelectorAll('.surprise-nav-btn').forEach(function(b){ b.classList.add('hidden'); b.disabled = false; });
      showOnly(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      log('Stage ->', stageNumber, reason ? '(' + reason + ')' : '', 'active:', next.id);
      if (stageNumber === 2) runLoadingStage();
      if (stageNumber === 3) runBalloonsStage();
      if (stageNumber === 4) runCakeStage();
      if (stageNumber === 5) runBouquetStage();
      if (stageNumber === 6) runQuizStage();
      if (stageNumber === 7) runDoorStage();
    } catch (err) {
      logError(err, 'goToStage');
      const next = stageEl(stageNumber);
      if (next) { showOnly(next); }
    }
  }

  function safeSrc(audioEl, src) {
    if (!audioEl) return;
    if (src && String(src).trim()) {
      audioEl.src = src;
      audioEl.preload = 'auto';
      audioEl.addEventListener('error', function () { log('Audio missing/failed, continuing:', src); }, { once: true });
    }
  }

  function safeSrcBgMusic(src) {
    if (!bgMusic) return;
    if (src && String(src).trim()) {
      const trySrc = String(src).trim();
      bgMusic.src = trySrc;
      bgMusic.preload = 'auto';
      bgMusic.loop = true;
      bgMusic.volume = 0.35;
      let retried = false;
      bgMusic.addEventListener('error', function () {
        // fallback: try .wav if .mp3 missing, or vice versa
        if (!retried && /\.mp3(\?|#|$)/i.test(trySrc)) {
          retried = true;
          const alt = trySrc.replace(/\.mp3(\?|#|$)/i, '.wav$1');
          log('Music mp3 failed, trying wav fallback:', alt);
          bgMusic.src = alt;
          bgMusic.load();
          return;
        }
        if (!retried && /\.wav(\?|#|$)/i.test(trySrc)) {
          retried = true;
          const alt = trySrc.replace(/\.wav(\?|#|$)/i, '.mp3$1');
          log('Music wav failed, trying mp3 fallback:', alt);
          bgMusic.src = alt;
          bgMusic.load();
          return;
        }
        musicLoadFailed = true;
        log('Background music missing/failed, continuing without music:', trySrc);
      });
      bgMusic.addEventListener('loadeddata', function () { if (!musicLoadFailed) { /* ready */ } }, { once: true });
    } else {
      musicLoadFailed = true;
    }
  }

  function applyConfig() {
    const name = CFG.name || 'My Love';
    if (revealName) revealName.textContent = name;
    safeSrcBgMusic(CFG.music);
    safeSrc(sfxUnlock, CFG.unlockSound);
    safeSrc(sfxPop, CFG.popSound);
    safeSrc(sfxBlow, CFG.blowSound);
    safeSrc(sfxCut, CFG.cutSound);
    safeSrc(sfxDoor, CFG.doorSound);
    safeSrc(sfxCelebration, CFG.celebrationSound);
  }

  function initAmbient() {
    if (!window.Ambient) return;
    window.Ambient.createStars(byId('ambient-stars'), 60);
    window.Ambient.createFloatingHearts(byId('ambient-hearts'), 16);
  }

  function playSfx(audioEl) {
    if (!audioEl || !audioEl.src) return;
    try { audioEl.currentTime = 0; const p = audioEl.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ }
  }

  async function startMusicIfNeeded() {
    if (!CFG.music || !bgMusic || !bgMusic.src || musicLoadFailed || musicStarted) return;
    try {
      bgMusic.loop = true;
      bgMusic.volume = 0.35;
      await bgMusic.play();
      musicStarted = true;
      log('Background music started.');
    } catch (e) {
      log('Background music could not start.');
    }
  }

  function normalizeDate(v) { return (v || '').trim(); }
  function isCorrectDate(value) { const expected = normalizeDate(CFG.birthDate || '2000-01-01'); const got = normalizeDate(value); return !!expected && !!got && got === expected; }

  const WRONG_DATE_MSG = "Oops! That's not the special date. Try again, sweetheart! \u2764\uFE0F";
  function showError(msg) { gateError.textContent = msg; gateError.classList.add('show'); inputWrap.classList.add('has-error'); inputWrap.classList.remove('shake'); void inputWrap.offsetWidth; inputWrap.classList.add('shake'); }
  function clearError() { gateError.textContent = ''; gateError.classList.remove('show'); inputWrap.classList.remove('has-error'); }

  function unlockSuccess() {
    if (isUnlocking) return;
    isUnlocking = true;
    clearError();
    gateInner.classList.add('unlocking');
    unlockBtn.disabled = true;
    unlockBtn.querySelector('.btn-text').textContent = 'Date Confirmed';
    playSfx(sfxUnlock);
    startMusicIfNeeded();
    log('Date correct. Going to lights page...');
    setTimeout(function(){ goToStage(2, 'date confirmed -> lights page'); }, 700);
  }

  function handleGateSubmit(e) {
    e.preventDefault();
    const value = dateInput.value;
    if (!value) { showError(WRONG_DATE_MSG); dateInput.focus(); return; }
    if (isCorrectDate(value)) { unlockSuccess(); }
    else { showError(WRONG_DATE_MSG); try { dateInput.focus({ preventScroll: true }); } catch (err) {} }
  }

  /* ---------- STAGE 2: LOADING (exactly 4s, timer-driven) ---------- */
  function runLoadingStage() {
    clearLoadingTimers();
    if (lightsBtn) { lightsBtn.disabled = false; lightsBtn.classList.remove('hidden'); lightsBtn.style.display = ''; }
  }

  /* ---------- STAGE 3: BALLOONS ---------- */
  function runBalloonsStage() {
    showNav('balloons-next-btn', false);
    if (window.BalloonsStage && typeof window.BalloonsStage.init === 'function') {
      window.BalloonsStage.init({
        config: CFG,
        onAllPopped: function () {
          if (currentStage !== 3) return;
          log('All balloons popped. Waiting for user to continue.');
          showNav('balloons-next-btn', true);
        },
        playPop: function () { playSfx(sfxPop); }
      });
    } else {
      logError('BalloonsStage missing');
      showNav('balloons-next-btn', true);
    }
  }

  /* ---------- STAGE 4: CAKE ---------- */
  function runCakeStage() {
    const reveal = byId('cake-reveal'); if (reveal) reveal.classList.remove('show');
    showNav('cake-next-btn', false);
    if (window.CakeStage && typeof window.CakeStage.init === 'function') {
      window.CakeStage.init({
        config: CFG,
        onCutComplete: function () {
          showCakeReveal();
          log('Cake reveal complete. Waiting for user to continue.');
          showNav('cake-next-btn', true);
        },
        playCut: function () { playSfx(sfxCut); },
        playBlow: function () { playSfx(sfxBlow); },
        playCelebration: function () { playSfx(sfxCelebration); }
      });
    } else { logError('CakeStage missing'); showNav('cake-next-btn', true); }
  }

  function showCakeReveal() {
    const reveal = byId('cake-reveal');
    const name = (CFG.name || 'My Love');
    const revealNameEl = byId('reveal-name');
    const revealPhotoEl = byId('reveal-photo');
    if (revealNameEl) revealNameEl.textContent = name;
    if (revealPhotoEl) {
      revealPhotoEl.src = CFG.photo || 'assets/images/photo-placeholder.svg';
      revealPhotoEl.alt = 'Photo of ' + name;
      revealPhotoEl.onerror = function () { this.onerror = null; this.src = 'assets/images/photo-placeholder.svg'; };
    }
    if (reveal) reveal.classList.add('show');
    if (window.Ambient) { const layer = byId('confetti-layer'); if (layer) window.Ambient.burstConfetti(layer, { count: 90, hearts: 18, petals: 14 }); }
    playSfx(sfxCelebration);
    const title = byId('reveal-title');
    if (title && window.CelebrationStage && window.CelebrationStage.animateTitle) { window.CelebrationStage.animateTitle(title, 'HAPPY BIRTHDAY \u2764\uFE0F'); }
  }

  function runBouquetStage() {
    const photo = byId('bouquet-photo');
    if (photo) {
      photo.src = 'assets/images/red-roses-bouquet.jpg';
      photo.alt = 'A real bouquet of red roses';
    }
    showNav('bouquet-next-btn', true);
  }

  /* ---------- STAGE 6: LOVE QUIZ ---------- */
  function runQuizStage() {
    if (window.QuizStage && typeof window.QuizStage.init === 'function') {
      window.QuizStage.init({
        config: CFG,
        onComplete: function () {
          if (currentStage !== 6) return;
          goToStage(7, 'quiz complete -> door (user click)');
        }
      });
    } else {
      logError('QuizStage missing');
      showNav('quiz-fallback-next-btn', true);
    }
  }

  /* ---------- STAGE 7: DOOR ---------- */
  function runDoorStage() {
    showNav('door-next-btn', false);
    const letterWrap = byId('letter-wrap');
    if (letterWrap) letterWrap.classList.remove('show','revealed');
    if (window.DoorStage && typeof window.DoorStage.init === 'function') {
      window.DoorStage.init({
        config: CFG,
        playDoor: function () { playSfx(sfxDoor); },
        onDoorOpened: function () {
          // Letter is revealed automatically after door opens (tap/click door).
        }
      });
    } else { logError('DoorStage missing'); }
  }

  function spawnBtnHearts(btn) {
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    for (let i=0;i<7;i++){
      const h=document.createElement('span');
      h.className='btn-heart-pop';
      h.textContent = ['❤','♡','♥'][i%3];
      h.style.left = (20 + Math.random()*60) + '%';
      h.style.top = (40 + Math.random()*20) + '%';
      h.style.setProperty('--hx', ((Math.random()-0.5)*90).toFixed(0)+'px');
      h.style.setProperty('--hy', (-20 - Math.random()*60).toFixed(0)+'px');
      h.style.color = ['#d46a86','#f08aa8','#e8cfa5','#b03060'][i%4];
      btn.appendChild(h);
      setTimeout(function(){ h.remove(); }, 950);
    }
  }

  function showNav(id, show) {
    const btn = byId(id);
    if (!btn) return;
    btn.classList.toggle('hidden', !show);
    btn.style.display = show ? '' : 'none';
    if (show) { btn.disabled = false; btn.classList.add('ready-pulse'); }
  }

  function turnOnLightsAndContinue() {
    if (!lightsBtn || lightsBtn.disabled) return;
    lightsBtn.disabled = true;
    lightsBtn.classList.add('lights-on');
    if (lightString) lightString.classList.add('on');
    document.body.classList.add('lights-on', 'lights-flash');
    log('Lights switched on. Moving to balloons.');
    setTimeout(function(){
      document.body.classList.remove('lights-flash');
      goToStage(3, 'lights on -> balloons');
    }, 1600);
  }

  function wireEvents() {
    gateForm.addEventListener('submit', handleGateSubmit);
    dateInput.addEventListener('input', clearError);
    if (lightsBtn) {
      lightsBtn.addEventListener('click', function(e){ e.preventDefault(); turnOnLightsAndContinue(); });
    }
    if (bgMusic) {
      bgMusic.addEventListener('ended', function () {
        if (musicLoadFailed) return;
        try { bgMusic.currentTime = 0; const p = bgMusic.play(); if (p && p.catch) p.catch(function(){}); } catch (e) {}
      });
    }

    document.querySelectorAll('.surprise-nav-btn[data-next]').forEach(function(btn){
      btn.addEventListener('click', function(e){
        e.preventDefault();
        const next = parseInt(btn.getAttribute('data-next'), 10);
        if (!next || btn.disabled) return;
        spawnBtnHearts(btn);
        btn.disabled = true;
        btn.classList.remove('ready-pulse');
        setTimeout(function(){ btn.classList.add('hidden'); goToStage(next, 'user clicked One More Surprise'); }, 260);
      });
    });

    const doorNext = byId('door-next-btn');
    if (doorNext) {
      doorNext.addEventListener('click', function(e){
        e.preventDefault();
        if (doorNext.disabled) return;
        spawnBtnHearts(doorNext);
        doorNext.disabled = true;
        doorNext.classList.remove('ready-pulse');
        setTimeout(function(){
          doorNext.classList.add('hidden');
          // reveal the letter (final page content) without changing stage
          if (window.DoorStage && typeof window.DoorStage.revealLetter === 'function') {
            window.DoorStage.revealLetter();
          } else {
            const lw = byId('letter-wrap');
            if (lw) { lw.classList.add('show'); }
          }
        }, 260);
      });
    }
  }

  window.App = { getConfig: function () { return CFG; }, goToStage: goToStage, getCurrentStage: function () { return currentStage; }, playSfx: playSfx, getAudio: function () { return { bgMusic: bgMusic, sfxPop: sfxPop, sfxCut: sfxCut, sfxDoor: sfxDoor, sfxCelebration: sfxCelebration, sfxUnlock: sfxUnlock, sfxBlow: sfxBlow }; } };

  function init() {
    applyConfig();
    initAmbient();
    wireEvents();
    goToStage(1, 'init');
    log('Ready. Correct date:', CFG.birthDate);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
