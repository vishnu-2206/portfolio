// Vishnu Rajendran portfolio: scaling thumbnails, before/after sliders, Projectile Lab
(function () {
  // Scale poster and spread thumbnails to their box width
  function fit() {
    document.querySelectorAll('.sinner').forEach(function (el) {
      var w = Number(el.getAttribute('data-w'));
      el.style.transform = 'scale(' + (el.parentElement.clientWidth / w) + ')';
    });
  }
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  fit();

  // Before/after sliders
  document.querySelectorAll('.cmp').forEach(function (box) {
    var range = box.querySelector('input');
    var before = box.querySelector('.cmp-before');
    var line = box.querySelector('.cmp-line');
    var knob = box.querySelector('.cmp-knob');
    function set(v) {
      before.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)';
      line.style.left = v + '%';
      knob.style.left = v + '%';
    }
    range.addEventListener('input', function () { set(Number(range.value)); });
    set(50);
  });

  // Projectile Lab
  var lab = document.getElementById('lab');
  if (!lab) return;
  var PLANETS = {
    earth: { label: 'Earth', g: 9.8, step: 10 },
    mars: { label: 'Mars', g: 3.71, step: 25 },
    moon: { label: 'Moon', g: 1.62, step: 50 }
  };
  var X0 = 40, GY = 440, SPAN = 900;
  var $ = function (id) { return document.getElementById(id); };
  function worldW(g) { return (900 / g) * 1.08; }
  function randTarget(g) { return Math.round((0.25 + Math.random() * 0.6) * worldW(g) * 10) / 10; }
  function physics(angle, speed, g) {
    var th = angle * Math.PI / 180, vx = speed * Math.cos(th), vy = speed * Math.sin(th);
    return { vx: vx, vy: vy, T: 2 * vy / g, R: speed * speed * Math.sin(2 * th) / g, H: vy * vy / (2 * g), angle: angle, speed: speed, g: g };
  }
  var s = { angle: 45, speed: 18, planet: 'earth', target: 52, t: 0, flying: false, shot: null, result: null, attempts: 0, hits: 0, streak: 0, score: 0, tries: 0, hint: false, earned: 0 };

  function sc() { return SPAN / worldW(PLANETS[s.planet].g); }
  function px(m) { return X0 + m * sc(); }
  function py(m) { return GY - m * sc(); }
  function pathFor(ph, upto) {
    var d = '';
    for (var i = 0; i <= 60; i++) {
      var tt = upto * i / 60, x = ph.vx * tt, y = Math.max(0, ph.vy * tt - 0.5 * ph.g * tt * tt);
      d += (i ? ' L ' : 'M ') + px(x).toFixed(1) + ' ' + py(y).toFixed(1);
    }
    return d;
  }

  function drawStatic() {
    var p = PLANETS[s.planet], W = worldW(p.g), html = '';
    for (var m = 0; m <= W; m += p.step) {
      var x = px(m).toFixed(1);
      html += '<line x1="' + x + '" y1="40" x2="' + x + '" y2="440" stroke="#D9DEF2" stroke-width="1"></line>' +
        '<text x="' + x + '" y="466" font-family="JetBrains Mono, monospace" font-size="13" fill="#55544F" text-anchor="middle">' + m + ' m</text>';
    }
    $('lab-ticks').innerHTML = html;
    var tol = 0.025 * W, tMid = px(s.target);
    $('lab-target').setAttribute('x', px(s.target - tol).toFixed(1));
    $('lab-target').setAttribute('width', (2 * tol * sc()).toFixed(1));
    $('lab-pole').setAttribute('x1', tMid.toFixed(1));
    $('lab-pole').setAttribute('x2', tMid.toFixed(1));
    $('lab-flag').setAttribute('d', 'M ' + tMid.toFixed(1) + ' 380 L ' + (tMid + 26).toFixed(1) + ' 388 L ' + tMid.toFixed(1) + ' 396 Z');
    $('lab-planet').textContent = p.label + ' · g = ' + p.g + ' m/s²';
    $('lab-dist').textContent = s.target.toFixed(1);
    document.querySelectorAll('.lab-pl').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-planet') === s.planet ? 'true' : 'false');
    });
  }

  function draw() {
    var p = PLANETS[s.planet];
    $('lab-angle-v').textContent = s.angle + '°';
    $('lab-speed-v').textContent = s.speed + ' m/s';
    $('lab-cannon').setAttribute('transform', 'rotate(' + (-s.angle) + ' 40 440)');
    var live = physics(s.angle, s.speed, p.g);
    $('lab-hint').style.display = s.hint ? '' : 'none';
    $('lab-hint').setAttribute('d', pathFor(live, live.T));
    $('lab-hintbtn').textContent = s.hint ? 'Hide hint' : 'Show hint';
    if (s.shot) {
      var sh = s.shot;
      $('lab-trail').setAttribute('d', pathFor(sh, s.t));
      $('lab-ball').style.display = '';
      $('lab-ball').setAttribute('cx', px(sh.vx * s.t).toFixed(1));
      $('lab-ball').setAttribute('cy', py(Math.max(0, sh.vy * s.t - 0.5 * sh.g * s.t * s.t)).toFixed(1));
      $('lab-work').style.display = '';
      $('lab-r').textContent = 'R = ' + sh.speed + '² × sin ' + (2 * sh.angle) + '° / ' + sh.g + ' = ' + sh.R.toFixed(1) + ' m';
      $('lab-th').textContent = 'T = ' + sh.T.toFixed(2) + ' s · H = ' + sh.H.toFixed(1) + ' m';
    } else {
      $('lab-trail').setAttribute('d', '');
      $('lab-ball').style.display = 'none';
      $('lab-work').style.display = 'none';
    }
    var r = $('lab-result');
    if (s.result) {
      r.style.display = '';
      if (s.result.hit) { r.textContent = 'Direct hit! +' + s.earned + ' ★'; r.style.background = '#1E7A4F'; }
      else if (s.result.diff < 0) { r.textContent = 'Too short by ' + Math.abs(s.result.diff).toFixed(1) + ' m'; r.style.background = '#B4441A'; }
      else { r.textContent = 'Too far by ' + s.result.diff.toFixed(1) + ' m'; r.style.background = '#B4441A'; }
    } else { r.style.display = 'none'; }
    $('lab-hits').textContent = s.hits; $('lab-att').textContent = s.attempts;
    $('lab-streak').textContent = s.streak; $('lab-score').textContent = s.score;
    lab.querySelectorAll('button, input').forEach(function (el) { el.disabled = s.flying; });
  }

  function newTarget(planet) {
    if (planet) s.planet = planet;
    s.target = randTarget(PLANETS[s.planet].g);
    s.t = 0; s.shot = null; s.result = null; s.tries = 0; s.hint = false; s.earned = 0;
    drawStatic(); draw();
  }

  function launch() {
    if (s.flying) return;
    var shot = physics(s.angle, s.speed, PLANETS[s.planet].g);
    var start = performance.now(), dur = 1700;
    s.flying = true; s.shot = shot; s.t = 0; s.result = null; draw();
    function step(now) {
      var f = (now - start) / dur;
      if (f >= 1) { finish(shot); return; }
      s.t = f * shot.T; draw();
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function finish(shot) {
    var tol = 0.025 * worldW(shot.g), diff = shot.R - s.target, hit = Math.abs(diff) <= tol;
    s.tries += 1;
    s.earned = hit ? (s.hint ? 1 : (s.tries === 1 ? 3 : s.tries === 2 ? 2 : 1)) : 0;
    s.flying = false; s.t = shot.T; s.attempts += 1;
    s.hits += hit ? 1 : 0; s.streak = hit ? s.streak + 1 : 0; s.score += s.earned;
    s.result = { hit: hit, diff: diff };
    draw();
  }

  $('lab-angle').addEventListener('input', function (e) { s.angle = Number(e.target.value); draw(); });
  $('lab-speed').addEventListener('input', function (e) { s.speed = Number(e.target.value); draw(); });
  $('lab-launch').addEventListener('click', launch);
  $('lab-hintbtn').addEventListener('click', function () { s.hint = !s.hint; draw(); });
  $('lab-new').addEventListener('click', function () { newTarget(); });
  document.querySelectorAll('.lab-pl').forEach(function (b) {
    b.addEventListener('click', function () { newTarget(b.getAttribute('data-planet')); });
  });
  drawStatic(); draw();
})();
