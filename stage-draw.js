(function () {
  function drawRails(ctx, x, y, w, h, pal, st) {
    const dialW = 6.5;
    const dialH = h * 0.14;
    const dialX = x + w + 1;
    const dialY = y + h * 0.24;

    const dg = ctx.createLinearGradient(dialX, dialY, dialX + dialW, dialY);
    dg.addColorStop(0, pal.bodyBot);
    dg.addColorStop(0.5, pal.bevel);
    dg.addColorStop(1, pal.bodyBot);
    ctx.fillStyle = dg;
    ctx.fillRect(dialX, dialY, dialW, dialH);

    ctx.strokeStyle = 'rgba(0,0,0,0.48)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      const ty = dialY + ((i + (st.dial % 3) * 0.33) * dialH) / 10;
      if (ty >= dialY && ty <= dialY + dialH) {
        ctx.beginPath();
        ctx.moveTo(dialX, ty);
        ctx.lineTo(dialX + dialW, ty);
        ctx.stroke();
      }
    }

    const pwrY = y + h * 0.43;
    ctx.fillStyle = pal.dial;
    ctx.fillRect(x + w + 1, pwrY, 3.5, h * 0.065);

    const swW = 5;
    const swH = h * 0.085;
    const swX = x - swW - 1;
    const swY = y + h * 0.35;
    ctx.fillStyle = '#15171c';
    ctx.fillRect(swX, swY, swW, swH);
    ctx.fillStyle = st.busCut ? '#c6b89e' : '#676b74';
    ctx.fillRect(swX - 1, st.busCut ? swY + swH * 0.48 : swY, swW + 1, swH * 0.52);

    ctx.fillStyle = 'rgba(10, 11, 14, 0.55)';
    ctx.fillRect(x, y + h * 0.11, 3, 2);
    ctx.fillRect(x + w - 3, y + h * 0.11, 3, 2);
    ctx.fillRect(x, y + h * 0.88, 3, 2);
    ctx.fillRect(x + w - 3, y + h * 0.88, 3, 2);
  }

  function drawRear(ctx, cx, cy, w, h, pal, st) {
    const tex = window.DatumStageTex;
    const x = cx - w / 2;
    const y = cy - h / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 26;
    const grad = ctx.createLinearGradient(x + st.px * 48, y, x + w - st.px * 48, y + h);
    grad.addColorStop(0, pal.bodyTop);
    grad.addColorStop(0.45, pal.bodyMid);
    grad.addColorStop(1, pal.bodyBot);
    tex.rrect(ctx, x, y, w, h, 24);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    tex.rrect(ctx, x, y, w, h, 24);
    ctx.clip();
    const grain = tex.grain(ctx, pal.id, pal.id === 'slate' ? 0.07 : 0.085, 0.09);
    if (grain) {
      ctx.fillStyle = grain;
      ctx.fillRect(x, y, w, h);
    }
    const sheenX = cx + st.px * (w * 0.44);
    const sheen = ctx.createLinearGradient(sheenX - 72, y, sheenX + 72, y + h);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    tex.rrect(ctx, x, y, w, h, 24);
    ctx.strokeStyle = pal.bevel;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    tex.rrect(ctx, x + 5.5, y + 5.5, w - 11, h - 11, 19);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    drawRails(ctx, x, y, w, h, pal, st);
    tex.torx(ctx, x + 17, y + 17, 3.3, pal.screw);
    tex.torx(ctx, x + w - 17, y + 17, 3.3, pal.screw);
    tex.torx(ctx, x + 17, y + h - 17, 3.3, pal.screw);
    tex.torx(ctx, x + w - 17, y + h - 17, 3.3, pal.screw);

    const ix = x + 18;
    const iy = y + 22;
    const iw = w - 36;
    const ih = h * 0.258;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    tex.rrect(ctx, ix, iy, iw, ih, 11);
    ctx.fillStyle = pal.island;
    ctx.fill();
    ctx.restore();
    tex.rrect(ctx, ix, iy, iw, ih, 11);
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const lr = Math.min(ih * 0.35, iw * 0.17);
    const ly = iy + ih * 0.5;
    tex.lens(ctx, ix + iw * 0.22, ly, lr, 1 - (st.dial % 12) / 12, st, '35MM ASPH');
    tex.lens(ctx, ix + iw * 0.52, ly, lr * 0.92, 0.72, st, '85MM APO');

    const flX = ix + iw * 0.72;
    ctx.beginPath();
    ctx.arc(flX, iy + ih * 0.33, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#e6dec5';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(flX, iy + ih * 0.67, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = st.busCut ? '#c6b89e' : '#2a2d34';
    ctx.fill();

    const sx = ix + iw * 0.81;
    const sy = iy + 10;
    const sw = iw * 0.148;
    const sh = ih - 20;
    ctx.fillStyle = '#d5d4cc';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#090a0c';
    ctx.strokeRect(sx, sy, sw, sh);

    ctx.save();
    ctx.translate(sx + sw / 2, sy + sh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#141518';
    ctx.font = '500 7.5px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.busCut ? 'BUS OFF' : st.einkText.slice(0, 10), 0, 0);
    ctx.restore();

    ctx.strokeStyle = pal.engraving;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + h * 0.56);
    ctx.lineTo(x + w - 22, y + h * 0.56);
    ctx.stroke();

    ctx.fillStyle = pal.engraving;
    ctx.font = '600 10px "DM Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('DATUM', x + 22, y + h - 55);
    ctx.font = '400 8px "DM Mono", monospace';
    ctx.fillText('D-01 · TI-6AL-4V · BATCH 01', x + 22, y + h - 40);
    ctx.textAlign = 'right';
    ctx.fillText(st.busCut ? 'BUS ISOLATED' : '35 / 85 MM', x + w - 22, y + h - 40);
  }

  function drawFront(ctx, cx, cy, w, h, pal, st) {
    const tex = window.DatumStageTex;
    const x = cx - w / 2;
    const y = cy - h / 2;

    tex.rrect(ctx, x, y, w, h, 24);
    ctx.fillStyle = pal.bodyMid;
    ctx.fill();
    ctx.strokeStyle = pal.bevel;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawRails(ctx, x, y, w, h, pal, st);

    tex.rrect(ctx, x + 6.5, y + 6.5, w - 13, h - 13, 19);
    ctx.fillStyle = '#08090b';
    ctx.fill();

    ctx.save();
    tex.rrect(ctx, x + 6.5, y + 6.5, w - 13, h - 13, 19);
    ctx.clip();
    const gl = ctx.createLinearGradient(x + st.px * 40, y, x + w, y + h * 0.6);
    gl.addColorStop(0, 'rgba(255,255,255,0.06)');
    gl.addColorStop(0.4, 'rgba(255,255,255,0)');
    gl.addColorStop(1, 'rgba(255,255,255,0.03)');
    ctx.fillStyle = gl;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, y + 20, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#1b1e25';
    ctx.fill();

    ctx.fillStyle = '#7e838e';
    ctx.font = '500 7.5px "DM Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('144HZ', x + 20, y + 22);
    ctx.textAlign = 'right';
    ctx.fillText('5G · 94%', x + w - 20, y + 22);

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    ctx.fillStyle = '#edede9';
    ctx.font = '600 44px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(hh + ':' + mm, x + 22, y + 92);

    ctx.fillStyle = '#8b909a';
    ctx.font = '400 9px "DM Mono", monospace';
    ctx.fillText('DATUM OS 1.0 · ZERO TELEMETRY', x + 22, y + 112);

    ctx.strokeStyle = '#202329';
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 128);
    ctx.lineTo(x + w - 22, y + 128);
    ctx.stroke();

    const items = [
      ['PRIMARY LENS', '35mm · f/1.4 · 14-BIT DNG'],
      ['SIDE DIAL', 'STOP ' + String(st.dial).padStart(2, '0') + ' · MANUAL FOCUS'],
      ['HARDWARE BUS', st.busCut ? 'MIC & CAM SEVERED' : 'CONNECTED'],
      ['REAR E-PAPER', st.einkText.slice(0, 12)]
    ];

    items.forEach(function (pair, i) {
      const ry = y + 154 + i * 38;
      ctx.fillStyle = '#626770';
      ctx.font = '400 8px "DM Mono", monospace';
      ctx.fillText(pair[0], x + 22, ry);
      ctx.fillStyle = pair[0] === 'HARDWARE BUS' && st.busCut ? '#c6b89e' : '#d8dbe0';
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.fillText(pair[1], x + 22, ry + 14);
    });

    ctx.strokeStyle = '#2a2e36';
    ctx.strokeRect(x + 22, y + h - 62, w - 44, 34);
    ctx.fillStyle = '#c6b89e';
    ctx.font = '500 9px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ROTATE DIAL TO CAPTURE', cx, y + h - 42);
  }

  function drawDimLine(ctx, x1, y1, x2, y2, label, vertical) {
    ctx.save();
    ctx.strokeStyle = 'rgba(198, 184, 158, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const tick = 5;
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(x1 - tick, y1);
      ctx.lineTo(x1 + tick, y1);
      ctx.moveTo(x2 - tick, y2);
      ctx.lineTo(x2 + tick, y2);
    } else {
      ctx.moveTo(x1, y1 - tick);
      ctx.lineTo(x1, y1 + tick);
      ctx.moveTo(x2, y2 - tick);
      ctx.lineTo(x2, y2 + tick);
    }
    ctx.stroke();

    ctx.fillStyle = '#edede9';
    ctx.font = '500 10px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (vertical) {
      ctx.translate(x1 + 14, (y1 + y2) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(label, 0, 0);
    } else {
      ctx.fillText(label, (x1 + x2) / 2, y1 + 14);
    }
    ctx.restore();
  }

  function drawDimensions(ctx, cx, cy, w, h, st) {
    const tex = window.DatumStageTex;
    const x = cx - w / 2 - 12;
    const y = cy - h / 2 - 8;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let gx = x - 56; gx <= x + w + 92; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y - 34);
      ctx.lineTo(gx, y + h + 46);
      ctx.stroke();
    }
    for (let gy = y - 28; gy <= y + h + 48; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x - 56, gy);
      ctx.lineTo(x + w + 92, gy);
      ctx.stroke();
    }

    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(212, 215, 220, 0.22)';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y - 20);
    ctx.lineTo(x + w / 2, y + h + 16);
    ctx.moveTo(x - 18, y + h / 2);
    ctx.lineTo(x + w + 18, y + h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    tex.rrect(ctx, x, y, w, h, 24);
    ctx.fillStyle = 'rgba(18, 20, 24, 0.72)';
    ctx.fill();
    ctx.strokeStyle = '#d4d7dc';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    tex.rrect(ctx, x + 6, y + 6, w - 12, h - 12, 19);
    ctx.strokeStyle = 'rgba(212, 215, 220, 0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const ix = x + 18;
    const iy = y + 22;
    const iw = w - 36;
    const ih = h * 0.258;
    tex.rrect(ctx, ix, iy, iw, ih, 11);
    ctx.strokeStyle = 'rgba(212, 215, 220, 0.58)';
    ctx.stroke();

    const lr = Math.min(ih * 0.34, iw * 0.165);
    const ly = iy + ih * 0.5;
    ctx.beginPath();
    ctx.arc(ix + iw * 0.22, ly, lr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ix + iw * 0.52, ly, lr * 0.92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeRect(ix + iw * 0.81, iy + 10, iw * 0.148, ih - 20);

    drawDimLine(ctx, x + w + 26, y, x + w + 26, y + h, '154.2 mm', true);
    drawDimLine(ctx, x, y + h + 24, x + w, y + h + 24, '73.4 mm', false);

    ctx.strokeStyle = 'rgba(198, 184, 158, 0.6)';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 8);
    ctx.lineTo(x - 24, y - 14);
    ctx.lineTo(x - 74, y - 14);
    ctx.stroke();

    ctx.fillStyle = '#c6b89e';
    ctx.font = '500 9.5px "DM Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('R 11.2 mm', x - 28, y - 20);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#9599a2';
    ctx.font = '400 9px "DM Mono", monospace';
    ctx.fillText('DEPTH: 7.9 mm', x + 16, y + h - 54);
    ctx.fillText('CAMERA STEP: 1.8 mm', x + 16, y + h - 40);
    ctx.fillText('MASS: 188 g · ±0.02 mm', x + 16, y + h - 26);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#c6b89e';
    ctx.fillText(st.busCut ? 'BUS: OPEN' : 'ISO 2768-f', x + w - 16, y + h - 26);
    ctx.restore();
  }

  function drawProfile(ctx, cx, cy, h, pal, st) {
    const tex = window.DatumStageTex;
    const sw = 28;
    const sh = h * 1.02;
    const x = cx - sw / 2;
    const y = cy - sh / 2;

    const g = ctx.createLinearGradient(x, y, x + sw, y);
    g.addColorStop(0, pal.bodyBot);
    g.addColorStop(0.5, pal.bevel);
    g.addColorStop(1, pal.bodyBot);
    tex.rrect(ctx, x, y, sw, sh, 8);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.fillStyle = '#0c0d0f';
    ctx.fillRect(x, y + sh * 0.1, sw, 2.5);
    ctx.fillRect(x, y + sh * 0.89, sw, 2.5);

    ctx.fillStyle = pal.island;
    ctx.fillRect(x - 7, y + sh * 0.05, 7, sh * 0.22);

    const dy = y + sh * 0.28;
    const dh = sh * 0.16;
    ctx.fillStyle = pal.dial;
    ctx.fillRect(x + 4, dy, sw - 8, dh);

    const sy = y + sh * 0.52;
    const sH = sh * 0.09;
    ctx.fillStyle = '#15171b';
    ctx.fillRect(x + 7, sy, sw - 14, sH);
    ctx.fillStyle = st.busCut ? '#c6b89e' : '#676b74';
    ctx.fillRect(x + 9, st.busCut ? sy + sH * 0.45 : sy + 2, sw - 18, sH * 0.5);

    ctx.fillStyle = '#edede9';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('7.9 mm', cx, y - 16);

    ctx.textAlign = 'left';
    ctx.fillText('Knurled Dial', x + sw + 24, dy + dh / 2);
    ctx.fillStyle = '#9599a2';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText('24 physical stops', x + sw + 24, dy + dh / 2 + 15);

    ctx.fillStyle = st.busCut ? '#c6b89e' : '#edede9';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('Bus Kill-Switch', x + sw + 24, sy + sH / 2);
    ctx.fillStyle = '#9599a2';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText(st.busCut ? 'Mic & Cam isolated' : 'Connected', x + sw + 24, sy + sH / 2 + 15);
  }

  window.DatumStageDraw = {
    rear: drawRear,
    front: drawFront,
    dimensions: drawDimensions,
    profile: drawProfile
  };
})();
