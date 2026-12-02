(function () {
  window.DatumOledBench = function initOledBench(playClick) {
    const canvas = document.getElementById('oledCanvas');
    const stage = document.getElementById('oledStage');
    const caliper = document.getElementById('oledCaliper');
    const modeGroup = document.getElementById('oledModeGroup');
    const speedGroup = document.getElementById('oledSpeedGroup');
    const pauseBtn = document.getElementById('oledPauseBtn');
    const badge = document.getElementById('oledOverlayBadge');
    const hzEl = document.getElementById('liveHzValue');
    const msEl = document.getElementById('liveMsValue');
    const wattEl = document.getElementById('liveWattValue');
    const pip = document.getElementById('oledPip');
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    const st = {
      mode: 'persistence',
      speed: 740,
      paused: false,
      drag: false,
      targetSplit: 0.52,
      split: 0.52,
      x144: 0,
      x60: 0,
      acc60: 0,
      lastTs: 0,
      targetHz: 144,
      liveHz: 144,
      idleTimer: 0,
      history: new Array(96).fill(1)
    };

    const cards = [
      { tag: '35MM RAW', title: 'Shutter 1/1250', meta: 'f/1.4 · ISO 100' },
      { tag: 'LTPO 4.0', title: 'Zero Frame Hold', meta: '6.94 ms interval' },
      { tag: 'TI-6AL-4V', title: 'Billet Frame', meta: '7.9 mm flat glass' },
      { tag: 'SILENT OS', title: 'Focus Mode', meta: 'Zero background sync' }
    ];

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const r = stage.getBoundingClientRect();
      w = Math.max(300, r.width);
      h = Math.max(260, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    function setTargetSplit(val) {
      st.targetSplit = Math.max(0.16, Math.min(0.84, val));
      if (caliper) caliper.setAttribute('aria-valuenow', String(Math.round(st.targetSplit * 100)));
    }

    function moveFromClientX(cx) {
      const r = stage.getBoundingClientRect();
      setTargetSplit((cx - r.left) / r.width);
    }

    if (caliper) {
      caliper.addEventListener('pointerdown', function (e) {
        st.drag = true;
        caliper.classList.add('is-grabbed');
        caliper.setPointerCapture(e.pointerId);
      });
      caliper.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') setTargetSplit(st.targetSplit - 0.05);
        if (e.key === 'ArrowRight') setTargetSplit(st.targetSplit + 0.05);
      });
    }

    stage.addEventListener('pointerdown', function (e) {
      if (st.mode === 'persistence') {
        st.drag = true;
        if (caliper) caliper.classList.add('is-grabbed');
        moveFromClientX(e.clientX);
      } else {
        st.targetHz = 144;
        st.idleTimer = 0;
      }
    });

    stage.addEventListener('pointermove', function (e) {
      if (st.mode === 'ltpo') {
        const vel = Math.hypot(e.movementX || 0, e.movementY || 0);
        st.targetHz = Math.min(144, Math.max(24, Math.round(24 + vel * 6)));
        st.idleTimer = 0;
      }
    });

    window.addEventListener('pointermove', function (e) {
      if (st.drag && st.mode === 'persistence') moveFromClientX(e.clientX);
    });

    window.addEventListener('pointerup', function () {
      st.drag = false;
      if (caliper) caliper.classList.remove('is-grabbed');
    });

    if (modeGroup) {
      modeGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        st.mode = btn.dataset.omode;
        modeGroup.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        if (caliper) caliper.classList.toggle('is-hidden', st.mode !== 'persistence');
        if (badge) {
          badge.textContent = st.mode === 'persistence'
            ? 'Drag caliper to compare 60Hz hold against 144Hz'
            : 'Move pointer across glass to drive LTPO 1–144Hz scaling';
        }
        if (st.mode === 'ltpo') {
          st.targetHz = 1;
          st.idleTimer = 2;
        }
        if (playClick) playClick(520);
      });
    }

    if (speedGroup) {
      speedGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        st.speed = Number(btn.dataset.speed);
        speedGroup.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        if (playClick) playClick(470);
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        st.paused = !st.paused;
        pauseBtn.setAttribute('aria-pressed', String(st.paused));
        pauseBtn.textContent = st.paused ? 'Resume Motion' : 'Pause Motion';
        if (pip) pip.classList.toggle('pip-idle', st.paused);
        if (playClick) playClick(st.paused ? 320 : 580);
      });
    }

    function drawCard(x, y, cw, ch, item, high, ghost) {
      if (!high && !st.paused) {
        ctx.fillStyle = 'rgba(237, 237, 233, 0.08)';
        ctx.fillRect(x - ghost, y, cw, ch);
        ctx.fillStyle = 'rgba(237, 237, 233, 0.035)';
        ctx.fillRect(x - ghost * 1.9, y, cw, ch);
      }

      ctx.fillStyle = high ? '#16181d' : '#131519';
      ctx.fillRect(x, y, cw, ch);
      ctx.strokeStyle = high ? '#3a3f4a' : '#262930';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cw, ch);

      ctx.fillStyle = high ? '#c6b89e' : '#7c8089';
      ctx.fillRect(x, y, 3, ch);

      ctx.fillStyle = high ? '#c6b89e' : '#767a84';
      ctx.font = '500 9.5px "DM Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(item.tag, x + 14, y + 22);

      ctx.fillStyle = high ? '#edede9' : '#c0c3ca';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.title, x + 14, y + 46);

      ctx.fillStyle = '#7c808a';
      ctx.font = '400 10px "DM Mono", monospace';
      ctx.fillText(item.meta, x + 14, y + 66);
    }

    function drawLane(clipX, clipW, high) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, 0, clipW, h);
      ctx.clip();

      ctx.fillStyle = high ? '#0c0e11' : '#090a0c';
      ctx.fillRect(clipX, 0, clipW, h);

      const rulerY = h * 0.25;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(0, rulerY);
      ctx.lineTo(w, rulerY);
      ctx.stroke();

      const tickGap = 28;
      const base = high ? st.x144 : st.x60;
      const ghost = (st.speed / 60) * 1.2;

      for (let gx = (base % tickGap) - tickGap; gx < w + tickGap; gx += tickGap) {
        const major = Math.round((gx - base) / tickGap) % 4 === 0;
        ctx.strokeStyle = high ? 'rgba(212,215,220,0.34)' : 'rgba(149,153,162,0.22)';
        ctx.beginPath();
        ctx.moveTo(gx, rulerY - (major ? 14 : 7));
        ctx.lineTo(gx, rulerY);
        ctx.stroke();
      }

      const cardW = 196;
      const cardH = 82;
      const stride = 224;
      const row1Y = h * 0.34;
      const row2Y = h * 0.63;

      for (let i = -2; i < Math.ceil(w / stride) + 2; i++) {
        const x1 = ((base % stride) + i * stride) - stride;
        const idx = ((i % cards.length) + cards.length) % cards.length;
        drawCard(x1, row1Y, cardW, cardH, cards[idx], high, ghost);
        drawCard(x1 + stride * 0.45, row2Y, cardW, cardH, cards[(idx + 2) % cards.length], high, ghost);
      }

      ctx.fillStyle = high ? '#c6b89e' : '#8d929c';
      ctx.font = '500 11px "DM Mono", monospace';
      ctx.textAlign = high ? 'right' : 'left';
      ctx.fillText(
        high ? 'DATUM LTPO · 144 HZ NATIVE (6.94 MS)' : 'STANDARD OLED · 60 HZ HOLD (16.67 MS)',
        high ? w - 18 : 18,
        28
      );
      ctx.restore();
    }

    function drawLtpo() {
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(0, 0, w, h);

      const padX = 36;
      const topY = 58;
      const botY = h - 54;
      const plotW = w - padX * 2;
      const plotH = botY - topY;

      [144, 120, 60, 10, 1].forEach(function (mark) {
        const y = botY - (mark / 144) * plotH;
        ctx.strokeStyle = 'rgba(255,255,255,0.07)';
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(w - padX, y);
        ctx.stroke();
        ctx.fillStyle = '#656972';
        ctx.font = '400 10px "DM Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(mark + ' Hz', padX, y - 5);
      });

      ctx.beginPath();
      st.history.forEach(function (val, i) {
        const px = padX + (i / (st.history.length - 1)) * plotW;
        const py = botY - (val / 144) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#c6b89e';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.lineTo(w - padX, botY);
      ctx.lineTo(padX, botY);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, topY, 0, botY);
      fill.addColorStop(0, 'rgba(198, 184, 158, 0.22)');
      fill.addColorStop(1, 'rgba(198, 184, 158, 0.01)');
      ctx.fillStyle = fill;
      ctx.fill();

      const lastVal = st.history[st.history.length - 1];
      ctx.beginPath();
      ctx.arc(w - padX, botY - (lastVal / 144) * plotH, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#edede9';
      ctx.fill();

      ctx.fillStyle = '#edede9';
      ctx.font = '500 11px "DM Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('LIVE ADAPTIVE LTPO FREQUENCY TRACE', padX, 28);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#c6b89e';
      ctx.fillText(lastVal < 5 ? 'STATIC READING · 1 HZ IDLE' : 'TOUCH ACTIVE · ' + Math.round(lastVal) + ' HZ', w - padX, 28);
    }

    function updateTelemetry() {
      const hz = st.mode === 'ltpo' ? Math.max(1, Math.round(st.liveHz)) : (st.paused ? 1 : 144);
      const ms = hz === 1 ? '1000 ms' : (1000 / hz).toFixed(2) + ' ms';
      const watts = (0.14 + (hz / 144) * 0.96).toFixed(2) + ' W';
      if (hzEl) hzEl.textContent = hz + ' Hz';
      if (msEl) msEl.textContent = ms;
      if (wattEl) wattEl.textContent = watts;
    }

    function frame(ts) {
      if (!st.lastTs) st.lastTs = ts;
      const dt = Math.min(0.05, (ts - st.lastTs) / 1000);
      st.lastTs = ts;

      st.split += (st.targetSplit - st.split) * 0.18;
      if (caliper && st.mode === 'persistence') {
        caliper.style.left = (st.split * 100).toFixed(2) + '%';
      }

      if (!st.paused) {
        st.x144 += st.speed * dt;
        st.acc60 += dt;
        if (st.acc60 >= 1 / 24) {
          st.x60 = st.x144;
          st.acc60 = st.acc60 % (1 / 24);
        }
      }

      if (st.mode === 'ltpo') {
        st.idleTimer += dt;
        if (st.idleTimer > 0.45) st.targetHz = 1;
        st.liveHz += (st.targetHz - st.liveHz) * 0.1;
        st.history.push(st.liveHz);
        if (st.history.length > 96) st.history.shift();
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (st.mode === 'persistence') {
        const sx = Math.round(w * st.split);
        drawLane(0, sx, false);
        drawLane(sx, w - sx, true);
      } else {
        drawLtpo();
      }

      updateTelemetry();
      requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(frame);
  };
})();
