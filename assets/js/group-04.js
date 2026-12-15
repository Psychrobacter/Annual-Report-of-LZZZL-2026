
(() => {
  var dlg = document.getElementById('starDialog');
  var svg = document.getElementById('starSvg');
  var note = document.getElementById('starNote');
  var cta = document.getElementById('starCta');
  if (!dlg || !svg || !cta) return;

  var NS = 'http://www.w3.org/2000/svg';
  var W = 900, H = 600;
  var built = false, nodes = [], edges = [], active = -1, groups = [];
  var world = null, k = 1, tx = 0, ty = 0, dragMoved = false;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function short(s, n) {
    var a = Array.from(s || '');
    return a.length > n ? a.slice(0, n).join('') + '…' : a.join('');
  }

  function layout(src, edgeList) {
    var cx = W / 2, cy = H / 2 - 4;
    var rings = [1, 5, 10, 14], RX = [0, 132, 236, 338], RY = [0, 90, 158, 232];
    var out = [], k = 0;
    rings.forEach(function (cnt, ring) {
      for (var c = 0; c < cnt && k < src.length; c++, k++) {
        var n = src[k];
        var ang = (c / cnt) * Math.PI * 2 + (ring === 2 ? 0.42 : ring === 3 ? 0.16 : 0);
        out.push({
          q: n.q, name: n.name, degree: n.degree, msgs: n.msgs,
          x: cx + Math.cos(ang) * RX[ring],
          y: cy + Math.sin(ang) * RY[ring]
        });
      }
    });
    var idx = {};
    out.forEach(function (n, i) { idx[n.q] = i; });
    var pairs = [];
    edgeList.forEach(function (e) {
      if (idx[e.a] === undefined || idx[e.b] === undefined) return;
      pairs.push([idx[e.a], idx[e.b]]);
    });
    for (var it = 0; it < 260; it++) {
      var f = 1 - it / 260;
      for (var i = 0; i < out.length; i++) {
        for (var j = i + 1; j < out.length; j++) {
          var ax = out[i].x, ay = out[i].y, bx = out[j].x, by = out[j].y;
          var dx = bx - ax, dy = by - ay;
          var d2 = dx * dx + dy * dy || 1;
          if (d2 > 40000) continue;
          var d = Math.sqrt(d2);
          var push = (66 - d) / d * 0.5 * f;
          if (push <= 0) continue;
          out[i].x -= dx * push; out[i].y -= dy * push;
          out[j].x += dx * push; out[j].y += dy * push;
        }
      }
    }
    out.forEach(function (n) {
      n.x = Math.max(58, Math.min(W - 58, n.x));
      n.y = Math.max(52, Math.min(H - 58, n.y));
    });
    return { nodes: out, pairs: pairs };
  }

  function build() {
    var data = (typeof REPORT !== 'undefined' ? REPORT : window.REPORT).data.net;
    var src = data.nodes.slice(0, 30);
    var maxDeg = 1, maxW = 1;
    src.forEach(function (n) { if (n.degree > maxDeg) maxDeg = n.degree; });
    data.edges.forEach(function (e) { if (e.w > maxW) maxW = e.w; });

    var res = layout(src, data.edges);
    nodes = res.nodes;
    var idx = {};
    nodes.forEach(function (n, i) { idx[n.q] = i; });
    edges = [];
    data.edges.forEach(function (e) {
      if (idx[e.a] === undefined || idx[e.b] === undefined) return;
      edges.push({ i: idx[e.a], j: idx[e.b], w: e.w });
    });

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var defs = el('defs', null, svg);
    var grad = el('radialGradient', { id: 'starGlow', cx: '50%', cy: '46%', r: '62%' }, defs);
    el('stop', { offset: '0', 'stop-color': '#fdf0f4' }, grad);
    el('stop', { offset: '1', 'stop-color': '#f6dde7' }, grad);
    el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#starGlow)' }, svg);

    world = el('g', { id: 'starWorld' }, svg);
    var ringsG = el('g', { opacity: '.55' }, world);
    [132, 236, 338].forEach(function (rx) {
      el('ellipse', {
        cx: W / 2, cy: H / 2 - 4, rx: rx, ry: rx * 0.68,
        fill: 'none', stroke: '#d3a1b4', 'stroke-width': '.8', 'stroke-dasharray': '3 7'
      }, ringsG);
    });

    var gE = el('g', null, world);
    var gN = el('g', null, world);
    groups = [];

    edges.forEach(function (e) {
      var a = nodes[e.i], b = nodes[e.j];
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var cxp = mx + (W / 2 - mx) * 0.22, cyp = my + (H / 2 - my) * 0.22;
      var baseOp = 0.12 + (e.w / maxW) * 0.30;
      var baseW = 0.5 + (e.w / maxW) * 1.8;
      var p = el('path', {
        d: 'M' + a.x + ' ' + a.y + 'Q' + cxp + ' ' + cyp + ' ' + b.x + ' ' + b.y,
        fill: 'none', stroke: '#b0496b',
        'stroke-width': baseW.toFixed(2), 'stroke-opacity': baseOp.toFixed(2),
        class: 'st-edge', 'stroke-linecap': 'round'
      }, gE);
      e.el = p;
      e.baseOp = baseOp;
      e.baseW = baseW;
    });

    nodes.forEach(function (n, i) {
      var r = 13 + (n.degree / maxDeg) * 9;
      var g = el('g', { class: 'st-node', tabindex: '0', role: 'button' }, gN);
      g.setAttribute('aria-label', n.name + '，与 ' + n.degree + ' 人有过互动，' + n.msgs + ' 条消息');
      el('circle', { cx: n.x, cy: n.y, r: r + 5, fill: '#ffffff', 'fill-opacity': '.5', stroke: 'none' }, g);
      el('circle', { cx: n.x, cy: n.y, r: r, fill: '#fff8fb', stroke: '#b0496b', 'stroke-width': '1.5' }, g);
      var ini = el('text', {
        x: n.x, y: n.y + 4, 'text-anchor': 'middle',
        'font-size': '12', 'font-weight': '700', fill: '#8c3a55', 'pointer-events': 'none'
      }, g);
      ini.textContent = Array.from(n.name)[0];
      var t = el('text', {
        x: n.x, y: n.y + r + 15, 'text-anchor': 'middle',
        'font-size': '10.5', fill: '#4b3340', 'letter-spacing': '.2'
      }, g);
      t.textContent = short(n.name, 8);
      g.addEventListener('pointerenter', function () { focus(i); });
      g.addEventListener('pointerleave', function () { focus(active); });
      g.addEventListener('click', function () { if (dragMoved) return; active = i; focus(i); say(n); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); active = i; focus(i); say(n); }
      });
      groups.push(g);
    });
    built = true;
  }

  function focus(i) {
    var on = (i === undefined || i === null) ? -1 : i;
    edges.forEach(function (e) {
      var hit = on >= 0 && (e.i === on || e.j === on);
      var p = e.el;
      if (on < 0) {
        p.style.strokeOpacity = e.baseOp;
        p.style.strokeWidth = e.baseW + 'px';
      } else if (hit) {
        p.style.strokeOpacity = '0.78';
        p.style.strokeWidth = (e.baseW + 1.1) + 'px';
      } else {
        p.style.strokeOpacity = '0.045';
        p.style.strokeWidth = e.baseW + 'px';
      }
    });
    groups.forEach(function (g, k) { g.classList.toggle('is-active', k === on); });
  }

  function say(n) {
    note.textContent = n.name + ' · 与 ' + n.degree + ' 人有过互动 · ' + n.msgs.toLocaleString() + ' 条消息';
  }

  function applyZoom() {
    if (!world) return;
    world.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') scale(' + k + ')');
  }
  function clampZoom() {
    tx = Math.min(0, Math.max(W * (1 - k), tx));
    ty = Math.min(0, Math.max(H * (1 - k), ty));
  }
  function zoomAt(px, py, s) {
    var nk = Math.min(6, Math.max(1, k * s));
    if (nk === k) return;
    var r = nk / k;
    tx = px - (px - tx) * r;
    ty = py - (py - ty) * r;
    k = nk;
    clampZoom();
    applyZoom();
  }
  function toSvg(e) {
    var m = svg.getScreenCTM();
    if (!m) return { x: W / 2, y: H / 2 };
    var p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    var q = p.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  }
  function resetZoom() { k = 1; tx = 0; ty = 0; applyZoom(); }

  svg.addEventListener('wheel', function (e) {
    if (!world) return;
    e.preventDefault();
    var p = toSvg(e);
    zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0016));
  }, { passive: false });

  var drag = null, touchPoints = new Map(), pinch = null;
  function pinchMetrics() {
    var points = Array.from(touchPoints.values());
    if (points.length < 2) return null;
    var dx = points[1].x - points[0].x, dy = points[1].y - points[0].y;
    return {
      distance: Math.max(1, Math.hypot(dx, dy)),
      center: { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }
    };
  }
  svg.addEventListener('pointerdown', function (e) {
    if (!world || e.button !== 0) return;
    touchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    if (touchPoints.size >= 2) {
      dragMoved = true;
      drag = null;
      pinch = pinchMetrics();
      return;
    }
    dragMoved = false;
    drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, id: e.pointerId };
  });
  svg.addEventListener('pointermove', function (e) {
    if (!touchPoints.has(e.pointerId)) return;
    touchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touchPoints.size >= 2) {
      var current = pinchMetrics();
      if (!pinch) { pinch = current; dragMoved = true; return; }
      var previousCenter = toSvg({ clientX: pinch.center.x, clientY: pinch.center.y });
      var center = toSvg({ clientX: current.center.x, clientY: current.center.y });
      zoomAt(center.x, center.y, current.distance / pinch.distance);
      tx += center.x - previousCenter.x;
      ty += center.y - previousCenter.y;
      clampZoom();
      applyZoom();
      pinch = current;
      dragMoved = true;
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    var m = svg.getScreenCTM();
    var u = (m && m.a) ? 1 / m.a : 1;
    var dx = (e.clientX - drag.x) * u;
    var dy = (e.clientY - drag.y) * u;
    if (!dragMoved) {
      if (Math.abs(dx) * (m ? m.a : 1) < 3 && Math.abs(dy) * (m ? m.a : 1) < 3) return;
      dragMoved = true;
    }
    tx = drag.tx + dx;
    ty = drag.ty + dy;
    clampZoom();
    applyZoom();
  });
  function endDrag(e) {
    if (!touchPoints.has(e.pointerId)) return;
    touchPoints.delete(e.pointerId);
    try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
    if (touchPoints.size >= 2) {
      pinch = pinchMetrics();
      drag = null;
    } else if (touchPoints.size === 1) {
      var remaining = Array.from(touchPoints.entries())[0];
      drag = { x: remaining[1].x, y: remaining[1].y, tx: tx, ty: ty, id: remaining[0] };
      pinch = null;
      dragMoved = true;
    } else {
      drag = null;
      pinch = null;
    }
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('dblclick', function () { if (world) resetZoom(); });
  svg.style.touchAction = 'none';
  svg.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  svg.addEventListener('dragstart', function (e) { e.preventDefault(); });
  dlg.addEventListener('contextmenu', function (e) {
    if (e.target.closest && e.target.closest('#starSvg')) e.preventDefault();
  });

  function openStar() {
    if (!built) build();
    if (active >= 0 && nodes[active]) say(nodes[active]);
    else note.textContent = '连接度最高的 30 人 · 线越粗互动越多 · 滚轮 / 双指缩放 · 拖动平移 · 双击还原 · 点击节点查看详情';
    dlg.showModal();
  }

  cta.addEventListener('click', openStar);
  var closeBtn = document.getElementById('starClose');
  if (closeBtn) closeBtn.addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { active = -1; focus(-1); resetZoom(); });
})();
