(function () {
  const grainCache = {};

  function createGrainPattern(ctx, key, alpha, darkAlpha) {
    if (grainCache[key]) return grainCache[key];
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const g = c.getContext('2d');
    const img = g.createImageData(96, 96);
    const data = img.data;
    let seed = key.split('').reduce(function (a, ch) { return a + ch.charCodeAt(0) * 31; }, 97);

    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      const v = (seed >>> 24) & 255;
      const bright = v > 128;
      data[i] = bright ? 255 : 0;
      data[i + 1] = bright ? 255 : 0;
      data[i + 2] = bright ? 255 : 0;
      data[i + 3] = Math.round((bright ? alpha : darkAlpha) * (Math.abs(v - 128) / 128) * 255);
    }

    g.putImageData(img, 0, 0);
    const pat = ctx.createPattern(c, 'repeat');
    grainCache[key] = pat;
    return pat;
  }

  function rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawTorx(ctx, x, y, r, color) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r + 1.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fill();

    const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, '#a3a8b2');
    g.addColorStop(0.5, color);
    g.addColorStop(1, '#262930');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const inner = (i % 2 === 0 ? 0.56 : 0.42) * r;
      const sx = x + Math.cos(a) * inner;
      const sy = y + Math.sin(a) * inner;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fillStyle = '#090a0d';
    ctx.fill();
    ctx.restore();
  }

  function drawOpticalLens(ctx, cx, cy, r, factor, st, specLabel) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fill();

    const ring = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    ring.addColorStop(0, '#727885');
    ring.addColorStop(0.35, '#252830');
    ring.addColorStop(0.7, '#14161b');
    ring.addColorStop(1, '#585e6a');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = ring;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.83, 0, Math.PI * 2);
    ctx.fillStyle = '#060709';
    ctx.fill();

    const barrelR = r * 0.67;
    const opening = barrelR * (0.32 + factor * 0.36);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, barrelR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#181a20';
    ctx.fillRect(cx - barrelR, cy - barrelR, barrelR * 2, barrelR * 2);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.17)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + st.dial * 0.05;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * opening, cy + Math.sin(a) * opening);
      ctx.lineTo(cx + Math.cos(a + 0.88) * r, cy + Math.sin(a + 0.88) * r);
      ctx.stroke();
    }

    const gx = cx - opening * 0.35 + st.px * 4.5;
    const gy = cy - opening * 0.35 + st.py * 4.5;
    const coat = ctx.createRadialGradient(gx, gy, 1, cx, cy, opening);
    coat.addColorStop(0, 'rgba(130, 196, 180, 0.42)');
    coat.addColorStop(0.38, 'rgba(54, 72, 118, 0.56)');
    coat.addColorStop(0.75, 'rgba(14, 18, 28, 0.92)');
    coat.addColorStop(1, '#030406');

    ctx.beginPath();
    ctx.arc(cx, cy, opening, 0, Math.PI * 2);
    ctx.fillStyle = coat;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + st.px * 3.5 + opening * 0.28, cy + st.py * 3.5 + opening * 0.25, opening * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(164, 134, 210, 0.22)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(gx, gy, Math.max(1.8, opening * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.fill();
    ctx.restore();

    if (specLabel) {
      ctx.fillStyle = 'rgba(212, 215, 220, 0.48)';
      ctx.font = '500 5.5px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(specLabel, cx, cy + r * 0.77);
    }
    ctx.restore();
  }

  window.DatumStageTex = {
    grain: createGrainPattern,
    rrect: rrect,
    torx: drawTorx,
    lens: drawOpticalLens
  };
})();
