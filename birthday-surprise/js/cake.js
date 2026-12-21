/* Cake stage: real cake photo, swipe to cut */
(function () {
  'use strict';

  function byId(id){ return document.getElementById(id); }

  function init(opts) {
    const o = opts || {};
    const onCutComplete = o.onCutComplete || function () {};
    const playCut = o.playCut || function () {};
    const playBlow = o.playBlow || function () {};

    const cake = byId('cake');
    const cutLine = byId('cake-cut-line');
    const slice = byId('cake-slice');
    const cavity = byId('cake-slice-cavity');
    const hint = byId('drag-hint');
    const crumbs = byId('cake-crumbs');
    const reveal = byId('cake-reveal');
    const instruction = byId('cake-instruction');
    const blowBtn = byId('blow-btn');
    const guide = byId('cut-guide');
    const scene = byId('cake-scene');
    const trailPath = byId('swipe-trail-path');
    const flash = byId('cake-flash');
    const realCake = byId('real-cake-img');
    if (!scene) { onCutComplete(); return; }

    let doneCut = false;
    let readyToCut = false;
    let swipeActive = false;
    let pointerId = null;
    let startPt = null;

    if (cake) cake.classList.remove('cut');
    if (slice) slice.classList.remove('lift');
    if (cavity) cavity.classList.remove('show');
    if (cutLine) { cutLine.style.transition = 'none'; cutLine.style.height = '0'; cutLine.style.opacity = '0'; }
    if (hint) { hint.style.display = 'none'; hint.classList.add('hidden'); }
    if (crumbs) crumbs.innerHTML = '';
    if (reveal) reveal.classList.remove('show');
    if (guide) guide.classList.remove('show');
    if (trailPath) trailPath.setAttribute('d','');
    if (flash) flash.classList.remove('show');
    scene.classList.remove('cake-swipe-active');
    scene.style.touchAction = '';

    if (instruction) { instruction.textContent = 'Make a wish, then tap the button to cut your cake! ❤️'; instruction.classList.add('ready'); }
    if (blowBtn) {
      blowBtn.disabled = false; blowBtn.classList.remove('hidden'); blowBtn.style.display = '';
      blowBtn.innerHTML = '<span class="blow-btn-icon">🎂</span> Cut the Cake';
      blowBtn.onclick = function(e){
        e.preventDefault();
        if (doneCut) return;
        playBlow();
        readyToCut = true;
        blowBtn.classList.add('hidden'); blowBtn.style.display='none';
        if (instruction) instruction.textContent = 'Now swipe down to cut a sweet slice! ❤️';
        if (guide) guide.classList.add('show');
        if (hint) { hint.classList.remove('hidden'); hint.style.display=''; hint.innerHTML = '<span class="drag-hint-arrow">&#8595;</span> swipe down to cut'; }
        scene.classList.add('cake-swipe-active');
        scene.style.touchAction = 'none';
      };
    } else {
      readyToCut = true;
    }

    function localPoint(e){
      const r = scene.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    }
    function toPct(p){ return { x: (p.x / p.w) * 100, y: (p.y / p.h) * 100 }; }
    function clearTrail(){ if (trailPath) trailPath.setAttribute('d',''); }

    function onPointerDown(e){
      if (!readyToCut || doneCut || pointerId !== null) return;
      const p = localPoint(e);
      swipeActive = true; pointerId = e.pointerId; startPt = p;
      scene.setPointerCapture && scene.setPointerCapture(e.pointerId);
      clearTrail();
      if (trailPath) trailPath.setAttribute('d', 'M ' + toPct(p).x.toFixed(2) + ' ' + toPct(p).y.toFixed(2));
      e.preventDefault();
    }
    function onPointerMove(e){
      if (!swipeActive || e.pointerId !== pointerId || doneCut) return;
      const p = localPoint(e);
      if (trailPath) {
        const d = trailPath.getAttribute('d') || '';
        const pt = toPct(p);
        trailPath.setAttribute('d', d + ' L ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2));
      }
      e.preventDefault();
    }
    function onPointerUp(e){
      if (!swipeActive || e.pointerId !== pointerId || doneCut) return;
      swipeActive = false; pointerId = null;
      const endPt = localPoint(e);
      evaluateSwipe(startPt, endPt);
      e.preventDefault();
    }
    function onPointerCancel(e){ if (e.pointerId === pointerId) { swipeActive=false; pointerId=null; clearTrail(); } }

    function evaluateSwipe(start, end){
      if (!start || !end) return;
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const minDist = Math.min(start.w, start.h) * 0.20;
      const verticalOk = dy > start.h * 0.18;
      if (dist >= minDist && verticalOk) {
        performCut();
      } else {
        if (instruction) instruction.textContent = "Almost there! Swipe down across the cake ❤️";
        clearTrail();
      }
    }

    function spawnCrumbs() {
      if (!crumbs) return;
      crumbs.innerHTML = '';
      const colors = ['#F8C8DC','#f3d6a5','#FFF8F0','#e8cfa5','#D98AA8','#f7e7c2'];
      for (let i=0;i<14;i++){
        const c=document.createElement('span');
        c.className='crumb';
        const size=4+Math.random()*8;
        c.style.width=size+'px'; c.style.height=(size*(0.6+Math.random()*0.6))+'px';
        c.style.background=colors[i%colors.length];
        c.style.left=(42+Math.random()*16)+'%';
        c.style.top=(25+Math.random()*45)+'%';
        c.style.position='absolute'; c.style.borderRadius='2px'; c.style.opacity='1';
        c.style.transition='transform 900ms ease-out, opacity 900ms ease-out';
        crumbs.appendChild(c);
        const tx=(Math.random()-0.5)*150; const ty=30+Math.random()*110; const rot=(Math.random()-0.5)*220;
        requestAnimationFrame(function(){ c.style.transform='translate('+tx+'px,'+ty+'px) rotate('+rot+'deg)'; setTimeout(function(){ c.style.opacity='0'; }, 700); });
      }
    }

    function performCut() {
      if (doneCut) return;
      doneCut = true;
      scene.classList.remove('cake-swipe-active');
      scene.style.touchAction = '';
      if (guide) guide.classList.remove('show');
      if (hint) { hint.style.display='none'; hint.classList.add('hidden'); }
      if (cutLine) { cutLine.style.transition = 'height 0.5s ease, opacity 0.2s ease'; cutLine.style.opacity='1'; cutLine.style.height='72%'; }
      if (flash) { flash.classList.remove('show'); void flash.offsetWidth; flash.classList.add('show'); }
      clearTrail();
      setTimeout(function(){
        if (cake) cake.classList.add('cut');
        if (slice) slice.classList.add('lift');
        if (cavity) cavity.classList.add('show');
        if (instruction) instruction.textContent = "A sweet slice, just for you! \u2764\uFE0F";
        spawnCrumbs();
        playCut();
        setTimeout(function(){ onCutComplete(); }, 900);
      }, 280);
    }

    scene.addEventListener('pointerdown', onPointerDown);
    scene.addEventListener('pointermove', onPointerMove);
    scene.addEventListener('pointerup', onPointerUp);
    scene.addEventListener('pointercancel', onPointerCancel);
  }

  window.CakeStage = { init: init };
})();
