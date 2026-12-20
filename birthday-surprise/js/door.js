/* Door stage: magical double-door opening, then handwritten letter reveal (user-controlled) */
(function () {
  'use strict';
  let opened = false;
  let letterShown = false;

  function revealLetter() {
    if (letterShown) return;
    letterShown = true;
    const letterWrap = document.getElementById('letter-wrap');
    if (letterWrap) letterWrap.classList.add('show');
    const heading = document.getElementById('letter-heading');
    const paras = Array.from(document.querySelectorAll('#letter-body .letter-para'));
    const signoff = document.querySelector('.letter-signoff');
    const signature = document.querySelector('.letter-signature');
    const heart = document.querySelector('.letter-final-heart');
    if (heading) { heading.classList.add('show'); }
    paras.forEach(function (p, i) {
      setTimeout(function () { p.classList.add('show'); }, 700 + i * 900);
    });
    const base = 700 + paras.length * 900 + 350;
    if (signoff) setTimeout(function(){ signoff.classList.add('show'); }, base);
    if (signature) setTimeout(function(){ signature.classList.add('show'); }, base + 500);
    if (heart) { setTimeout(function(){ heart.style.display='block'; heart.style.opacity='1'; heart.classList.add('show'); }, base + 900); }
    // petals/hearts layer
    const layer = document.getElementById('door-petal-layer');
    if (layer && window.Ambient && !layer.dataset.spawned) {
      layer.dataset.spawned = '1';
      window.Ambient.createPetals(layer, 22);
      for(let i=0;i<14;i++){
        const h=document.createElement('span');
        h.className='floating-heart';
        h.textContent=['\u2764','\u2665','\u2763'][i%3];
        h.style.left=(5+Math.random()*90)+'%';
        h.style.bottom='-20px';
        h.style.setProperty('--float-duration',(7+Math.random()*5).toFixed(2)+'s');
        h.style.setProperty('--float-delay',(Math.random()*2.5).toFixed(2)+'s');
        h.style.setProperty('--drift',((Math.random()-0.5)*70).toFixed(0)+'px');
        h.style.fontSize=(14+Math.random()*20).toFixed(0)+'px';
        h.style.opacity='0.75';
        h.style.color=['#f4a9bf','#f7d7a8','#ffd6e5'][i%3];
        layer.appendChild(h);
      }
    }
  }

  function init(opts) {
    const o = opts || {};
    const playDoor = o.playDoor || function () {};
    const onDoorOpened = o.onDoorOpened || function () {};
    const doorFrame = document.getElementById('door-frame');
    const tapBtn = document.getElementById('door-tap-btn');
    const letterWrap = document.getElementById('letter-wrap');
    const doorScene = document.getElementById('door-scene');
    if (!doorFrame) return;

    opened = false;
    letterShown = false;
    doorFrame.classList.remove('open','opening');
    if (doorScene) doorScene.classList.remove('opened');
    if (letterWrap) { letterWrap.classList.remove('show'); }
    // reset letter animation classes for replay safety
    const heading = document.getElementById('letter-heading');
    const paras = Array.from(document.querySelectorAll('#letter-body .letter-para'));
    const signoff = document.querySelector('.letter-signoff');
    const signature = document.querySelector('.letter-signature');
    const heart = document.querySelector('.letter-final-heart');
    [heading, signoff, signature, heart].forEach(function(el){ if(el){ el.classList.remove('show'); if(el===heart){ el.style.display='none'; el.style.opacity='0'; } } });
    paras.forEach(function(p){ p.classList.remove('show'); });
    const layer = document.getElementById('door-petal-layer');
    if (layer) { layer.dataset.spawned=''; /* keep petals harmless; don't remove to avoid layout */ }
    if (tapBtn) { tapBtn.disabled = false; tapBtn.style.opacity = ''; tapBtn.style.pointerEvents = ''; tapBtn.style.display = ''; }

    function openDoor() {
      if (opened) return;
      opened = true;
      playDoor();
      if (tapBtn) { tapBtn.style.opacity = '0'; tapBtn.style.pointerEvents = 'none'; }
      // build up light then open
      doorFrame.classList.add('opening');
      setTimeout(function(){
        doorFrame.classList.add('open');
        if (doorScene) doorScene.classList.add('opened');
      }, 450);
      // User tapped door: open it, then reveal the handwritten note
      setTimeout(function(){
        revealLetter();
        onDoorOpened();
      }, 1400);
    }

    doorFrame.onclick = function (e) { e.preventDefault(); openDoor(); };
    doorFrame.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDoor(); } };
    if (tapBtn) tapBtn.onclick = function (e) { e.preventDefault(); openDoor(); };
  }

  window.DoorStage = { init: init, revealLetter: revealLetter };
})();


