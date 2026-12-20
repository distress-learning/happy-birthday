/* Love Quiz stage: 7 questions, auto-reveal correct answers (3s each), then continue to door */
(function () {
  'use strict';

  const QUESTIONS = [
    {
      q: 'What would I love to do when you are feeling sad?',
      options: [
        'Make you laugh',
        'Listen to everything you want to say',
        'Give you a warm hug',
        'Remind you that you are never alone'
      ],
      correct: 1 // B
    },
    {
      q: 'What do I wish I could see every day?',
      options: [
        'Your beautiful smile',
        'Your happy face',
        'Your excited expressions',
        'Your sleepy face'
      ],
      correct: 0 // A
    },
    {
      q: 'What is my favourite part of having you in my life?',
      options: [
        'Having someone to share my thoughts with',
        'Having someone who makes me smile',
        'Having someone to dream with',
        'Having you as my person'
      ],
      correct: 3 // D
    },
    {
      q: 'What is one thing I would never want you to change?',
      options: [
        'Your smile',
        'Your beautiful heart',
        'Your innocent nature',
        'Being your authentic self'
      ],
      correct: 3 // D
    },
    {
      q: 'What is my favourite notification?',
      options: [
        'Instagram',
        'WhatsApp',
        'Your message ❤️',
        'Email'
      ],
      correct: 2 // C
    },
    {
      q: 'What is my favourite thing about you?',
      options: [
        'Being nice',
        'Everything about you ❤️',
        'Being ziddi',
        'Your anger'
      ],
      correct: 1 // B
    },
    {
      q: 'What would I choose for a perfect date?',
      options: [
        'A long drive',
        'Movie night',
        'Dinner',
        'Anywhere with you ❤️'
      ],
      correct: 3 // D
    }
  ];

  let current = 0;
  let score = 0;
  let done = false;
  let timer = null;
  let onCompleteCb = null;

  function byId(id){ return document.getElementById(id); }
  function clearTimer(){ if (timer) { clearTimeout(timer); timer = null; } }

  function init(opts) {
    const o = opts || {};
    onCompleteCb = o.onComplete || function(){};
    clearTimer();
    current = 0; score = 0; done = false;
    const intro = byId('quiz-intro');
    const main = byId('quiz-main');
    const result = byId('quiz-result');
    const envelope = byId('quiz-envelope');
    const openBtn = byId('quiz-open-btn');
    const continueBtn = byId('quiz-continue-btn');
    const finalBtn = byId('quiz-final-btn');
    const feedback = byId('quiz-feedback');
    if (intro) intro.classList.remove('hidden','opened');
    if (main) main.classList.add('hidden');
    if (result) { result.classList.add('hidden'); result.classList.remove('show'); }
    if (envelope) envelope.classList.remove('open');
    if (openBtn) { openBtn.disabled = false; openBtn.style.display = ''; }
    if (continueBtn) { continueBtn.classList.add('hidden'); continueBtn.disabled = false; continueBtn.style.display='none'; }
    if (finalBtn) { finalBtn.disabled = false; finalBtn.classList.add('hidden'); }
    if (feedback) { feedback.textContent=''; feedback.className='quiz-feedback'; }
    resetProgress();
    renderQuestion();

    if (openBtn && !openBtn._quizBound) {
      openBtn._quizBound = true;
      openBtn.addEventListener('click', function(e){
        e.preventDefault();
        if (openBtn.disabled) return;
        openBtn.disabled = true;
        if (envelope) envelope.classList.add('open');
        spawnEnvelopeHearts();
        setTimeout(function(){
          if (intro) intro.classList.add('hidden');
          if (main) { main.classList.remove('hidden'); main.classList.add('show'); }
          renderQuestion();
          revealAndSchedule();
        }, 1200);
      });
    } else if (openBtn) {
      // if re-init, ensure click works by manual trigger path not needed; but bound handler remains
    }

    // final button shown on last question; click moves to door (no auto transition)
    if (finalBtn && !finalBtn._quizBound) {
      finalBtn._quizBound = true;
      finalBtn.addEventListener('click', function(e){
        e.preventDefault();
        if (done) return;
        done = true;
        clearTimer();
        finalBtn.disabled = true;
        onCompleteCb();
      });
    }
  }

  function resetProgress() {
    document.querySelectorAll('.q-heart').forEach(function(h){ h.classList.remove('filled','current'); });
    const first = document.querySelector('.q-heart[data-q="1"]');
    if (first) first.classList.add('current');
  }

  function renderQuestion() {
    const q = QUESTIONS[current];
    const qNum = byId('quiz-qnum');
    const qText = byId('quiz-question');
    const answers = byId('quiz-answers');
    const continueBtn = byId('quiz-continue-btn');
    const feedback = byId('quiz-feedback');
    if (!q || !answers) return;
    if (qNum) qNum.textContent = 'QUESTION ' + (current + 1) + ' OF 7';
    if (qText) {
      qText.textContent = q.q;
      qText.classList.remove('q-animate');
      void qText.offsetWidth;
      qText.classList.add('q-animate');
    }
    answers.innerHTML = '';
    const labels = ['A','B','C','D'];
    q.options.forEach(function(opt, idx){
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-answer';
      btn.setAttribute('data-index', String(idx));
      btn.disabled = true; // no clicking needed
      btn.innerHTML = '<span class="ans-letter">'+labels[idx]+'</span><span class="ans-text">'+escapeHtml(opt)+'</span><span class="ans-heart" aria-hidden="true">&#10084;</span>';
      answers.appendChild(btn);
      btn.style.animationDelay = (idx * 70) + 'ms';
      btn.classList.add('ans-in');
    });
    if (continueBtn) { continueBtn.classList.add('hidden'); continueBtn.style.display='none'; }
    if (feedback) { feedback.textContent = ''; feedback.className='quiz-feedback'; }
    updateProgress();
  }

  function escapeHtml(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function revealAndSchedule() {
    clearTimer();
    const q = QUESTIONS[current];
    if (!q) return;
    const answers = Array.from(document.querySelectorAll('.quiz-answer'));
    answers.forEach(function(a, idx){
      a.disabled = true;
      const isCorrect = idx === q.correct;
      a.classList.toggle('selected', isCorrect);
      a.classList.toggle('correct-answer', isCorrect);
      a.classList.toggle('dim-answer', false);
      if (!isCorrect) { a.style.background=''; a.style.borderColor=''; }
      if (isCorrect) {
        const heart = a.querySelector('.ans-heart');
        if (heart) { heart.classList.remove('pop'); void heart.offsetWidth; heart.classList.add('pop'); }
        spawnMiniHearts(a);
      }
    });
    // count score as the "right answer" revealed (keeps score meaningful)
    // score tracks revealed questions; show as 7/7 at end
    score = current + 1;
    markHeartFilled(current + 1);

    // Auto-advance after 5s for all but last question; on last question show the final button
    if (current < QUESTIONS.length - 1) {
      timer = setTimeout(function(){
        const card = byId('quiz-card');
        if (card) { card.classList.add('card-out'); }
        setTimeout(function(){
          if (card) card.classList.remove('card-out');
          current += 1;
          renderQuestion();
          revealAndSchedule();
        }, 280);
      }, 5000);
    } else {
      const finalBtn = byId('quiz-final-btn');
      if (finalBtn) { finalBtn.classList.remove('hidden'); finalBtn.style.display=''; finalBtn.disabled = false; }
      // also keep result hidden; user proceeds from last question via button
    }
  }

  function markHeartFilled(n) {
    const h = document.querySelector('.q-heart[data-q="'+n+'"]');
    if (h) { h.classList.remove('current'); h.classList.add('filled'); }
  }
  function updateProgress() {
    document.querySelectorAll('.q-heart').forEach(function(h){
      const qn = parseInt(h.getAttribute('data-q'),10);
      h.classList.toggle('current', qn === current + 1 && !h.classList.contains('filled'));
    });
  }

  function showResult() {
    const main = byId('quiz-main');
    const result = byId('quiz-result');
    const scoreNum = byId('quiz-score-num');
    const finalBtn = byId('quiz-final-btn');
    if (main) main.classList.add('hidden');
    if (result) { result.classList.remove('hidden'); result.classList.add('show'); }
    if (finalBtn) { finalBtn.classList.remove('hidden'); finalBtn.style.display = ''; finalBtn.disabled = false; }
    // show full score (all right answers shown)
    animateScore(scoreNum, QUESTIONS.length);
    spawnResultSparkles();
  }

  function animateScore(el, target) {
    if (!el) return;
    let n = 0;
    el.textContent = '0';
    const totalMs = 900;
    const start = Date.now() + 250;
    const timerS = setInterval(function(){
      const now = Date.now();
      if (now < start) return;
      const progress = Math.min(1, (now - start) / totalMs);
      const val = Math.round(progress * target);
      el.textContent = String(val);
      if (progress >= 1) { clearInterval(timerS); el.textContent = String(target); }
    }, 60);
  }

  function spawnEnvelopeHearts() {
    const layer = byId('quiz-float-layer');
    if (!layer) return;
    for (let i=0;i<10;i++){
      const s=document.createElement('span');
      s.className='quiz-float-heart';
      s.textContent=['❤','💕','♡'][i%3];
      s.style.left=(35 + Math.random()*30)+'%';
      s.style.bottom=(20 + Math.random()*20)+'%';
      s.style.setProperty('--tx', ((Math.random()-0.5)*120).toFixed(0)+'px');
      s.style.setProperty('--ty', (-60 - Math.random()*140).toFixed(0)+'px');
      s.style.animationDelay=(Math.random()*0.3).toFixed(2)+'s';
      layer.appendChild(s);
      setTimeout(function(){ s.remove(); }, 1800);
    }
  }

  function spawnMiniHearts(anchor) {
    const rect = anchor.getBoundingClientRect();
    const host = anchor.closest('.quiz-card') || anchor.parentNode;
    const hostRect = host.getBoundingClientRect();
    for(let i=0;i<5;i++){
      const s=document.createElement('span');
      s.className='quiz-mini-heart';
      s.textContent='❤';
      s.style.left = (rect.right - hostRect.left - 28 + (Math.random()-0.5)*16) + 'px';
      s.style.top = (rect.top - hostRect.top + 10 + (Math.random()-0.5)*10) + 'px';
      s.style.setProperty('--mx', ((Math.random()-0.5)*40).toFixed(0)+'px');
      s.style.setProperty('--my', (-20 - Math.random()*35).toFixed(0)+'px');
      host.appendChild(s);
      setTimeout(function(){ s.remove(); }, 900);
    }
  }

  function spawnResultSparkles() {
    const layer = byId('quiz-float-layer');
    if (!layer) return;
    for(let i=0;i<16;i++){
      const s=document.createElement('span');
      s.className='quiz-float-heart';
      s.textContent=['❤','✨','💕','♡'][i%4];
      s.style.left=(10 + Math.random()*80)+'%';
      s.style.bottom=(5 + Math.random()*30)+'%';
      s.style.setProperty('--tx', ((Math.random()-0.5)*80).toFixed(0)+'px');
      s.style.setProperty('--ty', (-80 - Math.random()*180).toFixed(0)+'px');
      s.style.animationDelay=(Math.random()*0.8).toFixed(2)+'s';
      layer.appendChild(s);
      setTimeout(function(){ s.remove(); }, 2600);
    }
  }

  window.QuizStage = { init: init, getScore: function(){ return QUESTIONS.length; } };
})();
