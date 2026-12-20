(function () {
  'use strict';
  let doneCut = false;
  let candlesOut = false;
  let swipeActive = false;
  let pointerId = null;
  let startPt = null;
  let lastPt = null;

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
    const candles = Array.from(document.querySelectorAll('.candle'));
    if (!cake || !scene) { onCutComplete(); return; }

    doneCut = false;
    candlesOut = false;
    swipeActive = false;
    pointerId = null;
    startPt = null;
    lastPt = null;
    cake.classList.remove('cut');
    if (slice) slice.classList.remove('lift');
    if (cavity) cavity.classList.remove('show');
    if (cutLine) { cutLine.style.transition = 'none'; cutLine.style.height = '0'; cutLine.style.opacity = '0'; cutLine.style.transform = 'translateX(-50%) rotate(0deg)'; }
    if (hint) { hint.style.display = 'none'; hint.classList.add('hidden'); hint.innerHTML = '<span class="drag-hint-arrow">&#8595;</span> swipe down to cut'; }
    if (crumbs) crumbs.innerHTML = '';
    if (reveal) reveal.classList.remove('show');
    if (instruction) { instruction.textContent = 'Blow out your candles, my love! 🕯️❤️'; instruction.classList.remove('ready'); }
    if (guide) guide.classList.remove('show');
    if (trailPath) trailPath.setAttribute('d','');
    if (flash) flash.classList.remove('show');
    scene.classList.remove('cake-swipe-active');
    scene.style.touchAction = '';
    candles.forEach(function(c){ c.classList.remove('out','smoking'); c.disabled = false; c.style.pointerEvents=''; });
    if (blowBtn) { blowBtn.disabled = false; blowBtn.classList.remove('hidden'); blowBtn.style.display = ''; }

    function allOut() { return candles.length > 0 && candles.every(function(c){ return c.classList.contains('out'); }); }

    function updateAfterBlow() {
      const remaining = candles.filter(function(c){ return !c.classList.contains('out'); }).length;
      if (remaining > 0) {
        if (instruction) instruction.textContent = remaining === 1 ? 'One more candle... make your wish! ✨' : 'Keep going... blow out the candles! 💨';
      }
      if (allOut() && !candlesOut) {
        candlesOut = true;
        if (instruction) { instruction.textContent = "Now swipe down to cut your sweet slice! \u2764\uFE0F"; instruction.classList.add('ready'); }
        if (blowBtn) { blowBtn.classList.add('hidden'); blowBtn.style.display = 'none'; }
        if (guide) guide.classList.add('show');
        if (hint) { hint.classList.remove('hidden'); hint.style.display = ''; hint.innerHTML = '<span class="drag-hint-arrow">&#8595;</span> swipe down to cut'; }
        scene.classList.add('cake-swipe-active');
        scene.style.touchAction = 'none';
      }
    }

    function blowCandle(candle, play) {
      if (!candle || candle.classList.contains('out')) return false;
      candle.classList.add('out');
      candle.classList.add('smoking');
      candle.disabled = true;
      if (play) playBlow();
      setTimeout(function(){ candle.classList.remove('smoking'); }, 1200);
      updateAfterBlow();
      return true;
    }

    function blowAll() {
      if (candlesOut) return;
      let did = false;
      candles.forEach(function(c, i){
        if (!c.classList.contains('out')) { did = true; setTimeout(function(){ blowCandle(c, i === 0); }, i * 180); }
      });
      if (!did) updateAfterBlow();
    }

    candles.forEach(function(c){ c.onclick = function(e){ e.preventDefault(); blowCandle(c, true); }; });
    if (blowBtn) blowBtn.onclick = function(e){ e.preventDefault(); blowAll(); };

    function localPoint(e){
      const r = scene.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    }
    function toPct(p){ return { x: (p.x / p.w) * 100, y: (p.y / p.h) * 100 }; }
    function clearTrail(){ if (trailPath) trailPath.setAttribute('d',''); }

    function onPointerDown(e){
      if (!candlesOut || doneCut || pointerId !== null) return;
      const p = localPoint(e);
      swipeActive = true;
      pointerId = e.pointerId;
      startPt = p;
      lastPt = p;
      scene.setPointerCapture && scene.setPointerCapture(e.pointerId);
      clearTrail();
      if (trailPath) trailPath.setAttribute('d', 'M ' + toPct(p).x.toFixed(2) + ' ' + toPct(p).y.toFixed(2));
      e.preventDefault();
    }
    function onPointerMove(e){
      if (!swipeActive || e.pointerId !== pointerId || doneCut) return;
      const p = localPoint(e);
      lastPt = p;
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
      const minDist = Math.min(start.w, start.h) * 0.28;
      const verticalOk = dy > start.h * 0.28 && Math.abs(dx) < start.w * 0.22;
      const startedNearMiddle = Math.abs(start.x - start.w * 0.5) < start.w * 0.28;
      const endedNearMiddle = Math.abs(end.x - start.w * 0.5) < start.w * 0.30;
      if (dist >= minDist && verticalOk && startedNearMiddle && endedNearMiddle) {
        performCut({x:start.w*0.5, y:start.h*0.16, w:start.w, h:start.h}, {x:start.w*0.5, y:start.h*0.82, w:start.w, h:start.h});
      } else {
        if (instruction) { instruction.textContent = "Almost there! Swipe straight down the glowing line \u2764\uFE0F"; instruction.classList.add('ready'); }
        if (guide) guide.classList.add('show');
        setTimeout(function(){ if(!doneCut) clearTrail(); }, 250);
      }
    }

    function spawnCrumbs() {
      if (!crumbs) return;
      crumbs.innerHTML = '';
      const colors = ['#F8C8DC','#f3d6a5','#FFF8F0','#e8cfa5','#D98AA8','#f7e7c2'];
      for (let i=0;i<18;i++){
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
        const tx=(Math.random()-0.5)*170; const ty=30+Math.random()*120; const rot=(Math.random()-0.5)*260;
        requestAnimationFrame(function(){ c.style.transform='translate('+tx+'px,'+ty+'px) rotate('+rot+'deg)'; setTimeout(function(){ c.style.opacity='0'; }, 700); });
      }
    }

    function performCut(start, end) {
      if (doneCut) return;
      doneCut = true;
      scene.classList.remove('cake-swipe-active');
      scene.style.touchAction = '';
      if (guide) guide.classList.remove('show');
      if (hint) { hint.style.display='none'; hint.classList.add('hidden'); }
      if (cutLine) {
        cutLine.style.transition = 'height 0.6s ease, opacity 0.2s ease';
        cutLine.style.opacity = '1';
        cutLine.style.height = '78%';
        cutLine.style.transform = 'translateX(-50%) rotate(0deg)';
      }
      if (flash) { flash.classList.remove('show'); void flash.offsetWidth; flash.classList.add('show'); }
      clearTrail();
      setTimeout(function(){
        cake.classList.add('cut');
        if (slice) slice.classList.add('lift');
        if (cavity) cavity.classList.add('show');
        const leftHalf = byId('cake-left');
        const rightHalf = byId('cake-right');
        if (leftHalf) leftHalf.style.transform = 'translateX(-8px) rotate(-1.5deg)';
        if (rightHalf) rightHalf.style.transform = 'translateX(8px) rotate(1.5deg)';
        if (instruction) instruction.textContent = "A sweet slice, just for you! \u2764\uFE0F";
        spawnCrumbs();
        playCut();
        setTimeout(function(){ onCutComplete(); }, 1000);
      }, 320);
    }

    scene.addEventListener('pointerdown', onPointerDown);
    scene.addEventListener('pointermove', onPointerMove);
    scene.addEventListener('pointerup', onPointerUp);
    scene.addEventListener('pointercancel', onPointerCancel);
    scene.addEventListener('pointerleave', function(){});
  }

  window.CakeStage = { init: init };
})();
