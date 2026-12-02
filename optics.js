(function () {
  window.DatumOptics = function initOptics(playClick) {
    const irisCanvas = document.getElementById('irisCanvas');
    const vfCanvas = document.getElementById('vfCanvas');
    if (!irisCanvas || !vfCanvas) return;

    const iCtx = irisCanvas.getContext('2d');
    const vCtx = vfCanvas.getContext('2d');
    const slider = document.getElementById('apertureSlider');
    const stops = document.getElementById('stopButtons');
    const focalGroup = document.getElementById('focalGroup');
    const focusGroup = document.getElementById('focusGroup');
    const pupilEl = document.getElementById('pupilReadout');
    const metaEl = document.getElementById('vfMeta');
    const dofEl = document.getElementById('vfDof');
    const focusEl = document.getElementById('vfFocusLabel');

    const state = {
      targetF: 1.4,
      f: 1.4,
      focal: 35,
      targetZoom: 1,
      zoom: 1,
      focusPlane: 'near',
      targetNearBlur: 0,
      nearBlur: 0,
      reticleX: 0.5,
      reticleY: 0.52
    };

    const lights = [
      { x: 0.13, y: 0.27, r: 16, c: 'rgba(232, 206, 166, 0.82)' },
      { x: 0.27, y: 0.21, r: 22, c: 'rgba(198, 180, 148, 0.72)' },
      { x: 0.74, y: 0.25, r: 19, c: 'rgba(218, 226, 238, 0.76)' },
      { x: 0.86, y: 0.33, r: 14, c: 'rgba(232, 206, 166, 0.68)' },
      { x: 0.62, y: 0.19, r: 11, c: 'rgba(242, 240, 236, 0.72)' },
      { x: 0.38, y: 0.3, r: 15, c: 'rgba(186, 202, 224, 0.6)' }
    ];

    function syncSize(canvas) {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, rect.width);
      const h = Math.max(240, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      return { w: w, h: h, dpr: dpr };
    }

    function drawHex(ctx, x, y, r, rot) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = rot + (i * Math.PI) / 3;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    function syncLabels() {
      const f = state.targetF;
      const pupil = (9.0 / f).toFixed(2);
      const shutter = Math.max(125, Math.round(2500 / (f * f)));
      const dof = (f * f * (state.focal === 85 ? 0.11 : 0.22)).toFixed(2);
      if (pupilEl) pupilEl.textContent = 'Entrance Pupil ' + pupil + ' mm';
      if (metaEl) metaEl.textContent = state.focal + 'mm · f/' + f.toFixed(1) + ' · 1/' + shutter + 's · ISO 100';
      if (dofEl) dofEl.textContent = 'Depth of Field: ' + dof + ' m';
      if (focusEl) focusEl.textContent = state.focusPlane === 'near' ? 'Focus: Near (1.1 m)' : 'Focus: Infinity';
    }

    function setFocusPlane(plane) {
      state.focusPlane = plane;
      state.targetNearBlur = plane === 'far' ? 1 : 0;
      if (plane === 'near') {
        state.reticleX = 0.5;
        state.reticleY = 0.52;
      } else {
        state.reticleX = 0.25;
        state.reticleY = 0.28;
      }
      if (focusGroup) {
        focusGroup.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b.dataset.plane === plane);
        });
      }
      syncLabels();
    }

    function drawIris() {
      const d = syncSize(irisCanvas);
      iCtx.setTransform(d.dpr, 0, 0, d.dpr, 0, 0);
      iCtx.clearRect(0, 0, d.w, d.h);

      const cx = d.w / 2;
      const cy = d.h / 2;
      const outerR = Math.min(d.w, d.h) * 0.38;

      const housing = iCtx.createRadialGradient(cx, cy, outerR * 0.78, cx, cy, outerR * 1.12);
      housing.addColorStop(0, '#14161a');
      housing.addColorStop(0.75, '#2b2e36');
      housing.addColorStop(1, '#0d0e11');
      iCtx.beginPath();
      iCtx.arc(cx, cy, outerR * 1.08, 0, Math.PI * 2);
      iCtx.fillStyle = housing;
      iCtx.fill();

      iCtx.strokeStyle = 'rgba(255,255,255,0.16)';
      iCtx.lineWidth = 1;
      for (let t = 0; t < 36; t++) {
        const a = (t * Math.PI * 2) / 36;
        const tick = t % 3 === 0 ? 7 : 3.5;
        iCtx.beginPath();
        iCtx.moveTo(cx + Math.cos(a) * (outerR * 1.02), cy + Math.sin(a) * (outerR * 1.02));
        iCtx.lineTo(cx + Math.cos(a) * (outerR * 1.02 + tick), cy + Math.sin(a) * (outerR * 1.02 + tick));
        iCtx.stroke();
      }

      const norm = (state.f - 1.4) / 2.6;
      const openR = outerR * (0.76 - norm * 0.52);
      const rot = norm * 0.42;

      iCtx.save();
      iCtx.beginPath();
      iCtx.arc(cx, cy, outerR * 0.93, 0, Math.PI * 2);
      iCtx.clip();
      iCtx.fillStyle = '#08090b';
      iCtx.fillRect(cx - outerR, cy - outerR, outerR * 2, outerR * 2);

      for (let i = 0; i < 6; i++) {
        const a1 = rot + (i * Math.PI) / 3;
        const a2 = a1 + Math.PI / 3;
        const x1 = cx + Math.cos(a1) * openR;
        const y1 = cy + Math.sin(a1) * openR;
        const x2 = cx + Math.cos(a2) * openR;
        const y2 = cy + Math.sin(a2) * openR;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const nx = uy;
        const ny = -ux;

        iCtx.beginPath();
        iCtx.moveTo(x1 - ux * outerR * 0.6, y1 - uy * outerR * 0.6);
        iCtx.lineTo(x2 + ux * outerR * 1.1, y2 + uy * outerR * 1.1);
        iCtx.lineTo(x2 + ux * outerR * 1.1 + nx * outerR, y2 + uy * outerR * 1.1 + ny * outerR);
        iCtx.lineTo(x1 - ux * outerR * 0.6 + nx * outerR, y1 - uy * outerR * 0.6 + ny * outerR);
        iCtx.closePath();

        const bg = iCtx.createLinearGradient(x1, y1, x1 + nx * outerR * 0.7, y1 + ny * outerR * 0.7);
        bg.addColorStop(0, '#343841');
        bg.addColorStop(0.5, '#202228');
        bg.addColorStop(1, '#131519');
        iCtx.fillStyle = bg;
        iCtx.fill();
        iCtx.strokeStyle = 'rgba(255,255,255,0.22)';
        iCtx.lineWidth = 1.1;
        iCtx.stroke();
      }

      drawHex(iCtx, cx, cy, openR, rot);
      const gl = iCtx.createRadialGradient(cx - openR * 0.25, cy - openR * 0.25, 2, cx, cy, openR);
      gl.addColorStop(0, 'rgba(138, 194, 182, 0.28)');
      gl.addColorStop(0.55, 'rgba(34, 48, 76, 0.36)');
      gl.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
      iCtx.fillStyle = gl;
      iCtx.fill();
      iCtx.restore();

      iCtx.fillStyle = '#edede9';
      iCtx.font = '500 11px "DM Mono", monospace';
      iCtx.textAlign = 'center';
      iCtx.fillText('f/' + state.f.toFixed(1), cx, cy + outerR + 22);
    }

    function drawHistogram(w) {
      const hx = w - 134;
      const hy = 16;
      const hw = 118;
      const hh = 42;
      const norm = (state.f - 1.4) / 2.6;

      vCtx.fillStyle = 'rgba(10, 11, 14, 0.72)';
      vCtx.fillRect(hx, hy, hw, hh);
      vCtx.strokeStyle = 'rgba(255,255,255,0.14)';
      vCtx.lineWidth = 1;
      vCtx.strokeRect(hx, hy, hw, hh);

      const bins = 28;
      const bw = (hw - 8) / bins;
      vCtx.fillStyle = 'rgba(212, 215, 220, 0.62)';
      for (let i = 0; i < bins; i++) {
        const u = i / (bins - 1);
        const peak1 = Math.exp(-Math.pow((u - (0.28 + norm * 0.1)) / 0.16, 2));
        const peak2 = 0.62 * Math.exp(-Math.pow((u - (0.72 - norm * 0.14)) / 0.14, 2));
        const val = Math.min(1, peak1 * 0.85 + peak2);
        const bh = Math.max(2, val * (hh - 10));
        vCtx.fillRect(hx + 4 + i * bw, hy + hh - 4 - bh, Math.max(1.5, bw - 1), bh);
      }

      vCtx.fillStyle = '#8b909a';
      vCtx.font = '400 7.5px "DM Mono", monospace';
      vCtx.textAlign = 'left';
      vCtx.fillText('HISTOGRAM · EV 0.0', hx + 5, hy + 11);
    }

    function drawViewfinder() {
      const d = syncSize(vfCanvas);
      vCtx.setTransform(d.dpr, 0, 0, d.dpr, 0, 0);
      vCtx.clearRect(0, 0, d.w, d.h);

      const shallow = 1 - (state.f - 1.4) / 2.6;
      const bgBlur = shallow * 9.5 * (1 - state.nearBlur);
      const fgBlur = shallow * 8.5 * state.nearBlur;

      vCtx.save();
      vCtx.translate(d.w / 2, d.h / 2);
      vCtx.scale(state.zoom, state.zoom);
      vCtx.translate(-d.w / 2, -d.h / 2);

      const sky = vCtx.createLinearGradient(0, 0, 0, d.h);
      sky.addColorStop(0, '#0a0c11');
      sky.addColorStop(0.55, '#161921');
      sky.addColorStop(1, '#0c0d10');
      vCtx.fillStyle = sky;
      vCtx.fillRect(0, 0, d.w, d.h);

      vCtx.save();
      vCtx.filter = 'blur(' + bgBlur.toFixed(1) + 'px)';
      const skyline = [
        [0.04, 0.34, 0.14],
        [0.19, 0.23, 0.12],
        [0.33, 0.39, 0.12],
        [0.57, 0.24, 0.13],
        [0.72, 0.31, 0.15],
        [0.88, 0.38, 0.11]
      ];
      vCtx.fillStyle = '#1e2129';
      skyline.forEach(function (b) {
        vCtx.fillRect(d.w * b[0], d.h * b[1], d.w * b[2], d.h * (0.74 - b[1]));
      });

      lights.forEach(function (lt) {
        const rad = lt.r * (0.32 + (bgBlur / 9.5) * 1.18);
        vCtx.fillStyle = lt.c;
        if (state.f > 1.85) {
          drawHex(vCtx, d.w * lt.x, d.h * lt.y, rad, 0.28);
          vCtx.fill();
        } else {
          vCtx.beginPath();
          vCtx.arc(d.w * lt.x, d.h * lt.y, rad, 0, Math.PI * 2);
          vCtx.fill();
        }
      });
      vCtx.restore();

      const groundY = d.h * 0.72;
      const plinth = vCtx.createLinearGradient(0, groundY, 0, d.h);
      plinth.addColorStop(0, '#17191f');
      plinth.addColorStop(1, '#0c0d10');
      vCtx.fillStyle = plinth;
      vCtx.fillRect(0, groundY, d.w, d.h - groundY);

      vCtx.save();
      vCtx.filter = 'blur(' + fgBlur.toFixed(1) + 'px)';
      const sx = d.w * 0.5;
      const sy = d.h * 0.52;
      const cw = Math.min(d.w * 0.21, 134);
      const ch = Math.min(d.h * 0.44, 196);

      const cyl = vCtx.createLinearGradient(sx - cw / 2, sy, sx + cw / 2, sy);
      cyl.addColorStop(0, '#30343d');
      cyl.addColorStop(0.28, '#d4d8df');
      cyl.addColorStop(0.55, '#898f9a');
      cyl.addColorStop(0.84, '#24272f');
      cyl.addColorStop(1, '#4c515d');

      vCtx.fillStyle = cyl;
      vCtx.fillRect(sx - cw / 2, sy - ch / 2, cw, ch);

      vCtx.fillStyle = '#14161b';
      vCtx.fillRect(sx - cw / 2, sy - ch * 0.18, cw, ch * 0.22);
      vCtx.strokeStyle = 'rgba(255,255,255,0.22)';
      for (let g = 0; g < 16; g++) {
        const gx = sx - cw / 2 + 4 + g * ((cw - 8) / 15);
        vCtx.beginPath();
        vCtx.moveTo(gx, sy - ch * 0.16);
        vCtx.lineTo(gx, sy + ch * 0.02);
        vCtx.stroke();
      }

      vCtx.fillStyle = '#c6b89e';
      vCtx.fillRect(sx - cw * 0.34, sy + ch * 0.14, cw * 0.26, 3.5);
      vCtx.fillStyle = '#121418';
      vCtx.font = '500 8.5px "DM Mono", monospace';
      vCtx.textAlign = 'left';
      vCtx.fillText('APO-35', sx - cw * 0.34, sy + ch * 0.28);
      vCtx.fillText('1.1M LOCK', sx - cw * 0.34, sy + ch * 0.38);
      vCtx.restore();
      vCtx.restore();

      const vigAlpha = 0.42 * shallow + 0.12;
      const vig = vCtx.createRadialGradient(d.w / 2, d.h / 2, d.w * 0.28, d.w / 2, d.h / 2, d.w * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,' + vigAlpha.toFixed(2) + ')');
      vCtx.fillStyle = vig;
      vCtx.fillRect(0, 0, d.w, d.h);

      drawHistogram(d.w);

      const rx = d.w * state.reticleX;
      const ry = d.h * state.reticleY;
      const rr = 22;
      vCtx.strokeStyle = '#c6b89e';
      vCtx.lineWidth = 1.4;
      vCtx.strokeRect(rx - rr, ry - rr, rr * 2, rr * 2);
    }

    function setF(val) {
      state.targetF = Math.max(1.4, Math.min(4.0, Number(val)));
      if (slider) slider.value = state.targetF.toFixed(1);
      if (stops) {
        stops.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', Math.abs(Number(b.dataset.stop) - state.targetF) < 0.06);
        });
      }
      syncLabels();
    }

    if (slider) {
      slider.addEventListener('input', function () {
        setF(slider.value);
        if (playClick) playClick(420 + Number(slider.value) * 55);
      });
    }

    if (stops) {
      stops.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        setF(btn.dataset.stop);
        if (playClick) playClick(560);
      });
    }

    if (focalGroup) {
      focalGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        state.focal = Number(btn.dataset.focal);
        state.targetZoom = state.focal === 85 ? 1.45 : 1.0;
        focalGroup.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        syncLabels();
        if (playClick) playClick(500);
      });
    }

    if (focusGroup) {
      focusGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        setFocusPlane(btn.dataset.plane);
        if (playClick) playClick(480);
      });
    }

    vfCanvas.addEventListener('click', function (e) {
      const rect = vfCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const hitSubject = nx > 0.36 && nx < 0.64 && ny > 0.28 && ny < 0.78;
      setFocusPlane(hitSubject ? 'near' : 'far');
      state.reticleX = Math.max(0.1, Math.min(0.9, nx));
      state.reticleY = Math.max(0.12, Math.min(0.82, ny));
      if (playClick) playClick(620);
    });

    function loop() {
      state.f += (state.targetF - state.f) * 0.14;
      state.zoom += (state.targetZoom - state.zoom) * 0.12;
      state.nearBlur += (state.targetNearBlur - state.nearBlur) * 0.12;
      drawIris();
      drawViewfinder();
      requestAnimationFrame(loop);
    }

    syncLabels();
    requestAnimationFrame(loop);
  };
})();
