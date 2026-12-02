(function () {
  window.DatumStage = function createStage() {
    const canvas = document.getElementById('hardwareCanvas');
    const viewport = document.getElementById('stageViewport');
    if (!canvas || !viewport) return null;

    const ctx = canvas.getContext('2d');
    const finishes = window.DatumData.finishes;
    const draw = window.DatumStageDraw;
    const stageHint = document.getElementById('stageHint');

    const state = {
      view: 'rear',
      finish: 'titanium',
      dial: 4,
      busCut: false,
      einkText: 'IN STUDIO',
      px: 0,
      py: 0,
      tx: 0,
      ty: 0
    };

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = viewport.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(380, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    function render() {
      state.px += (state.tx - state.px) * 0.1;
      state.py += (state.ty - state.py) * 0.1;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const phoneH = Math.min(height * 0.78, 430);
      const phoneW = phoneH * 0.485;
      const cx = width / 2 + state.px * 10;
      const cy = height / 2 + state.py * 8;
      const pal = finishes[state.finish] || finishes.titanium;

      if (state.view === 'rear') draw.rear(ctx, cx, cy, phoneW, phoneH, pal, state);
      else if (state.view === 'front') draw.front(ctx, cx, cy, phoneW, phoneH, pal, state);
      else if (state.view === 'dimensions') draw.dimensions(ctx, width / 2, height / 2, phoneW, phoneH, state);
      else draw.profile(ctx, cx, cy, phoneH, pal, state);

      requestAnimationFrame(render);
    }

    function onPointer(e) {
      const rect = canvas.getBoundingClientRect();
      state.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      state.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerleave', function () {
      state.tx = 0;
      state.ty = 0;
    });

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(render);

    return {
      setView: function (view) {
        state.view = view;
        if (stageHint) {
          stageHint.textContent = view === 'dimensions'
            ? 'Orthographic elevation · ISO 2768-f'
            : 'Move cursor to inspect reflections';
        }
      },
      setFinish: function (id) {
        if (finishes[id]) state.finish = id;
      },
      setDial: function (v) {
        state.dial = Number(v);
      },
      setBusCut: function (cut) {
        state.busCut = Boolean(cut);
      },
      setEinkText: function (text) {
        state.einkText = text || 'IN STUDIO';
      }
    };
  };
})();
