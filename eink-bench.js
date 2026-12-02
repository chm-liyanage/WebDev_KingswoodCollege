(function () {
  function createEinkStudio(onSync, playClick) {
    const canvas = document.getElementById('einkCanvas');
    const modes = document.getElementById('einkModes');
    const input = document.getElementById('einkInput');
    const applyBtn = document.getElementById('einkApply');
    const presets = document.getElementById('einkPresets');
    const waveGroup = document.getElementById('einkWaveformGroup');
    const flipBtn = document.getElementById('deskFlipBtn');
    const wrap = document.getElementById('deskChassisWrap');
    const statusEl = document.getElementById('einkHeaderStatus');
    const powerEl = document.getElementById('einkPowerBadge');
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    const st = { mode: 'sign', text: 'IN STUDIO', wave: 'full', faceDown: false };

    function render(phase) {
      const r = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(220, r.width - 16);
      const h = Math.max(120, r.height - 16);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const inv = phase === 'invert';
      const settle = phase === 'settle';
      const bg = inv ? '#191a18' : '#d9d8d0';
      const fg = inv ? '#d9d8d0' : '#141513';
      const dim = inv ? '#8c8e86' : '#5b5d55';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = settle ? 'rgba(20,21,19,0.12)' : 'rgba(20,21,19,0.035)';
      for (let i = 0; i < 420; i++) {
        ctx.fillRect((i * 73) % w, (i * 41) % h, 1, 1);
      }

      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(9, 9, w - 18, h - 18);

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');

      ctx.fillStyle = fg;
      ctx.font = '500 9.5px "DM Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('DATUM E-PAPER · 300 PPI', 18, 27);
      ctx.textAlign = 'right';
      ctx.fillText('BAT 94% · ' + hh + ':' + mm, w - 18, 27);

      ctx.beginPath();
      ctx.moveTo(18, 36);
      ctx.lineTo(w - 18, 36);
      ctx.strokeStyle = dim;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (st.mode === 'sign') {
        ctx.fillStyle = fg;
        ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(st.text.toUpperCase(), 18, 92);
        ctx.fillStyle = dim;
        ctx.font = '400 10px "DM Mono", monospace';
        ctx.fillText(st.faceDown ? 'FACE-DOWN DESK MODE · OLED ASLEEP' : 'SILENT STATUS HOLD · 0.00 MW', 18, 122);
      } else if (st.mode === 'chrono') {
        const cx = 62;
        const cy = 92;
        const rad = 36;
        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
        for (let t = 0; t < 12; t++) {
          const a = (t * Math.PI) / 6;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (rad - 5), cy + Math.sin(a) * (rad - 5));
          ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
          ctx.stroke();
        }
        const ha = ((now.getHours() % 12) + now.getMinutes() / 60) * (Math.PI / 6) - Math.PI / 2;
        const ma = now.getMinutes() * (Math.PI / 30) - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ha) * 19, cy + Math.sin(ha) * 19);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ma) * 28, cy + Math.sin(ma) * 28);
        ctx.stroke();

        ctx.fillStyle = fg;
        ctx.font = '500 34px "DM Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(hh + ':' + mm, 122, 92);
        ctx.fillStyle = dim;
        ctx.font = '400 10px "DM Mono", monospace';
        ctx.fillText('LOCAL CHRONOGRAPH · ZERO DRAW', 122, 118);
      } else if (st.mode === 'tape') {
        ctx.fillStyle = fg;
        ctx.font = '500 10px "DM Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('FIELD MEMO 04 · 24-BIT / 96KHZ PCM', 18, 56);
        const bars = 40;
        const bw = (w - 36) / bars;
        for (let i = 0; i < bars; i++) {
          const amp = 10 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.24)) * 48;
          ctx.fillRect(18 + i * bw, 98 - amp / 2, Math.max(2, bw - 3), amp);
        }
      } else {
        ctx.fillStyle = fg;
        ctx.font = '500 24px "DM Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('SIN → HND · GATE B14', 18, 82);
        ctx.font = '400 10.5px "DM Mono", monospace';
        ctx.fillText('SEQ 042 · SEAT 11A · BOARDING 21:40', 18, 112);
        for (let k = 0; k < 15; k++) {
          ctx.fillRect(w - 86 + k * 4.5, 52, k % 3 === 0 ? 3 : 1.5, 68);
        }
      }
    }

    function refreshWaveform() {
      if (statusEl) statusEl.textContent = st.wave === 'full' ? 'Electrophoretic Full Clear...' : 'Fast Partial Update...';
      if (powerEl) powerEl.textContent = 'DRAW: 14.2 mW';
      if (playClick) playClick(st.wave === 'full' ? 300 : 480);

      if (st.wave === 'fast') {
        render('settle');
        setTimeout(function () {
          render('clean');
          if (statusEl) statusEl.textContent = 'Rear 1.9-inch 300 PPI E-Paper · 0.00 mW Hold';
          if (powerEl) powerEl.textContent = 'DRAW: 0.00 mW';
          if (onSync) onSync(st.mode === 'sign' ? st.text : st.mode.toUpperCase());
        }, 120);
        return;
      }

      render('invert');
      setTimeout(function () { render('settle'); }, 105);
      setTimeout(function () { render('invert'); }, 195);
      setTimeout(function () {
        render('clean');
        if (statusEl) statusEl.textContent = 'Rear 1.9-inch 300 PPI E-Paper · 0.00 mW Hold';
        if (powerEl) powerEl.textContent = 'DRAW: 0.00 mW';
        if (onSync) onSync(st.mode === 'sign' ? st.text : st.mode.toUpperCase());
      }, 310);
    }

    if (modes) {
      modes.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        st.mode = btn.dataset.mode;
        modes.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        refreshWaveform();
      });
    }

    if (waveGroup) {
      waveGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        st.wave = btn.dataset.wave;
        waveGroup.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        if (playClick) playClick(460);
      });
    }

    if (applyBtn && input) {
      applyBtn.addEventListener('click', function () {
        st.text = input.value.trim().toUpperCase() || 'IN STUDIO';
        st.mode = 'sign';
        if (modes) {
          modes.querySelectorAll('.pill-btn').forEach(function (b) {
            b.classList.toggle('is-active', b.dataset.mode === 'sign');
          });
        }
        refreshWaveform();
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyBtn.click();
        }
      });
    }

    if (presets && input) {
      presets.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        input.value = btn.dataset.tag;
        st.text = btn.dataset.tag;
        st.mode = 'sign';
        if (modes) {
          modes.querySelectorAll('.pill-btn').forEach(function (b) {
            b.classList.toggle('is-active', b.dataset.mode === 'sign');
          });
        }
        refreshWaveform();
      });
    }

    if (flipBtn && wrap) {
      flipBtn.addEventListener('click', function () {
        st.faceDown = !st.faceDown;
        wrap.classList.toggle('is-facedown', st.faceDown);
        flipBtn.setAttribute('aria-pressed', String(st.faceDown));
        flipBtn.textContent = st.faceDown ? 'Lift Device' : 'Place Face-Down';
        render('clean');
        if (playClick) playClick(st.faceDown ? 260 : 560);
      });
    }

    window.addEventListener('resize', function () { render('clean'); });
    return {
      redraw: function () { render('clean'); }
    };
  }

  window.DatumDisplayLab = function initDisplayStudio(onSync, playClick) {
    if (window.DatumOledBench) window.DatumOledBench(playClick);
    const einkApi = createEinkStudio(onSync, playClick);

    const switcher = document.getElementById('displayViewSwitch');
    const deck = document.getElementById('displayDeck');
    if (!switcher || !deck) return;

    switcher.addEventListener('click', function (e) {
      const btn = e.target.closest('.seg-opt');
      if (!btn) return;
      const surface = btn.dataset.surface;
      switcher.classList.toggle('is-eink', surface === 'eink');
      switcher.querySelectorAll('.seg-opt').forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      deck.dataset.surface = surface;
      deck.querySelectorAll('.display-card').forEach(function (card) {
        card.classList.toggle('is-active', card.dataset.panel === surface);
      });
      if (surface === 'eink' && einkApi) {
        requestAnimationFrame(function () { einkApi.redraw(); });
      }
      if (playClick) playClick(540);
    });
  };
})();
