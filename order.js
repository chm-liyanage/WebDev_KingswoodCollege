(function () {
  const LEDGER_KEY = 'datum_d01_allocations_v2';

  function drawPass(record) {
    const canvas = document.getElementById('passCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0d0e11';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#383c45';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = '#c6b89e';
    ctx.fillRect(14, 14, 8, h - 28);

    ctx.strokeStyle = '#23262c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(38, 84);
    ctx.lineTo(w - 36, 84);
    ctx.moveTo(38, 296);
    ctx.lineTo(w - 36, 296);
    ctx.moveTo(w - 224, 84);
    ctx.lineTo(w - 224, 296);
    ctx.stroke();

    ctx.fillStyle = '#edede9';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('DATUM INSTRUMENTS · D-01', 40, 52);

    ctx.fillStyle = '#9599a2';
    ctx.font = '400 12px "DM Mono", monospace';
    ctx.fillText('BATCH 01 SERIALIZED ALLOCATION PASS', 40, 71);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#c6b89e';
    ctx.font = '500 14px "DM Mono", monospace';
    ctx.fillText(record.serial, w - 36, 54);
    ctx.fillStyle = '#9599a2';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('ALLOCATION LOCKED', w - 36, 71);

    ctx.textAlign = 'left';
    const rows = [
      ['HOLDER', record.name.toUpperCase()],
      ['FINISH', record.finishName.toUpperCase()],
      ['STORAGE', record.storage.toUpperCase()],
      ['REGION', record.region.toUpperCase()],
      ['ADD-ONS', record.addons.length ? record.addons.join(', ').toUpperCase() : 'NONE']
    ];

    rows.forEach(function (pair, i) {
      const y = 114 + i * 36;
      ctx.fillStyle = '#656972';
      ctx.font = '400 10px "DM Mono", monospace';
      ctx.fillText(pair[0], 40, y);
      ctx.fillStyle = '#edede9';
      ctx.font = '500 13px "DM Mono", monospace';
      ctx.fillText(pair[1].slice(0, 42), 40, y + 16);
    });

    const mx = w - 196;
    const my = 112;
    const cell = 11;
    const seed = record.serial.split('').reduce(function (s, ch) {
      return s + ch.charCodeAt(0);
    }, 13);

    ctx.fillStyle = '#edede9';
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const edge = r === 0 || c === 0 || (r === 13 && c % 2 === 0) || (c === 13 && r % 2 === 0);
        const bit = ((r * 29 + c * 17 + seed) % 7) < 3;
        if (edge || bit) {
          ctx.fillRect(mx + c * cell, my + r * cell, cell - 2, cell - 2);
        }
      }
    }

    ctx.fillStyle = '#9599a2';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText('ENGRAVING: ' + (record.engraving || 'NONE'), mx, 280);

    ctx.fillStyle = '#9599a2';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('ISSUED ' + record.issuedAt, 40, 336);
    ctx.fillText('DATUM INSTRUMENTS · REVISION 4.2', 40, 358);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#edede9';
    ctx.font = '500 28px "DM Mono", monospace';
    ctx.fillText('$' + record.total.toLocaleString(), w - 36, 352);
    ctx.fillStyle = '#9599a2';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText('ESTIMATED BUILD TOTAL (USD)', w - 36, 372);
  }

  window.DatumOrder = function initOrder(onFinishPick, playClick) {
    const form = document.getElementById('orderForm');
    const finishGrid = document.getElementById('orderFinishGrid');
    const storageGrid = document.getElementById('orderStorageGrid');
    const addonList = document.getElementById('orderAddonList');
    const manifestLines = document.getElementById('manifestLines');
    const manifestTotal = document.getElementById('manifestTotal');
    const errorBox = document.getElementById('orderError');
    const passPanel = document.getElementById('passPanel');
    const passSerialLabel = document.getElementById('passSerialLabel');
    const downloadBtn = document.getElementById('downloadPassBtn');
    const copyBtn = document.getElementById('copySerialBtn');
    const ledgerBody = document.getElementById('ledgerBody');
    const ledgerCount = document.getElementById('ledgerCount');
    const batchHeader = document.getElementById('batchCountHeader');
    if (!form) return null;

    const finishes = Object.values(window.DatumData.finishes);
    const storages = window.DatumData.storageTiers;
    const addons = window.DatumData.addons;
    let activeRecord = null;

    finishGrid.innerHTML = finishes.map(function (f, idx) {
      return (
        '<label class="opt-card' + (idx === 0 ? ' is-selected' : '') + '">' +
          '<input type="radio" name="finish" value="' + f.id + '"' + (idx === 0 ? ' checked' : '') + '>' +
          '<span class="opt-top"><strong>' + f.name + '</strong><span>' + (f.price ? '+$' + f.price : '+$0') + '</span></span>' +
          '<span class="opt-sub">' + f.sub + '</span>' +
        '</label>'
      );
    }).join('');

    storageGrid.innerHTML = storages.map(function (s, idx) {
      return (
        '<label class="opt-card' + (idx === 0 ? ' is-selected' : '') + '">' +
          '<input type="radio" name="storage" value="' + s.id + '"' + (idx === 0 ? ' checked' : '') + '>' +
          '<span class="opt-top"><strong>' + s.label + '</strong><span>$' + s.price.toLocaleString() + '</span></span>' +
          '<span class="opt-sub">' + s.sub + '</span>' +
        '</label>'
      );
    }).join('');

    addonList.innerHTML = addons.map(function (a) {
      return (
        '<label class="addon-item">' +
          '<input type="checkbox" value="' + a.id + '">' +
          '<span class="addon-info"><strong>' + a.name + '</strong><span>' + a.desc + '</span></span>' +
          '<span class="addon-cost">+$' + a.price + '</span>' +
        '</label>'
      );
    }).join('');

    function loadLedger() {
      try {
        return JSON.parse(localStorage.getItem(LEDGER_KEY) || '[]');
      } catch (e) {
        return [];
      }
    }

    function saveLedger(items) {
      try {
        localStorage.setItem(LEDGER_KEY, JSON.stringify(items));
      } catch (e) {
        return;
      }
    }

    function currentConfig() {
      const fId = form.querySelector('input[name="finish"]:checked').value;
      const sId = form.querySelector('input[name="storage"]:checked').value;
      const checkedAddons = Array.from(form.querySelectorAll('#orderAddonList input:checked')).map(function (el) {
        return addons.find(function (a) { return a.id === el.value; });
      }).filter(Boolean);

      const fObj = window.DatumData.finishes[fId];
      const sObj = storages.find(function (s) { return s.id === sId; });
      const addonSum = checkedAddons.reduce(function (sum, a) { return sum + a.price; }, 0);

      return {
        finish: fObj,
        storage: sObj,
        addons: checkedAddons,
        total: fObj.price + sObj.price + addonSum
      };
    }

    function syncManifest() {
      const cfg = currentConfig();
      const lines = [
        { k: 'D-01 · ' + cfg.storage.full, v: '$' + cfg.storage.price.toLocaleString() },
        { k: 'Finish · ' + cfg.finish.name, v: cfg.finish.price ? '+$' + cfg.finish.price : 'Included' }
      ];
      cfg.addons.forEach(function (a) {
        lines.push({ k: a.name, v: '+$' + a.price });
      });

      manifestLines.innerHTML = lines.map(function (l) {
        return '<div class="manifest-row"><span>' + l.k + '</span><span>' + l.v + '</span></div>';
      }).join('');
      manifestTotal.textContent = '$' + cfg.total.toLocaleString();

      form.querySelectorAll('.opt-card').forEach(function (card) {
        const inp = card.querySelector('input');
        card.classList.toggle('is-selected', Boolean(inp && inp.checked));
      });
    }

    function showPass(rec) {
      activeRecord = rec;
      passPanel.hidden = false;
      passSerialLabel.textContent = rec.serial;
      drawPass(rec);
    }

    function renderLedger() {
      const items = loadLedger();
      const left = Math.max(0, 418 - items.length);
      if (batchHeader) batchHeader.textContent = left + ' of 1,000 remaining';
      ledgerCount.textContent = items.length + (items.length === 1 ? ' Unit' : ' Units');

      if (!items.length) {
        ledgerBody.innerHTML = '<p class="ledger-empty">No reservations saved on this browser yet.</p>';
        return;
      }

      ledgerBody.innerHTML = items.map(function (item) {
        return (
          '<div class="ledger-card">' +
            '<div class="ledger-meta">' +
              '<strong>' + item.serial + '</strong>' +
              '<span>' + item.finishName + ' · ' + item.storage + ' · $' + item.total.toLocaleString() + '</span>' +
            '</div>' +
            '<div class="ledger-actions">' +
              '<button type="button" class="pill-btn" data-act="view" data-serial="' + item.serial + '">View</button>' +
              '<button type="button" class="pill-btn" data-act="drop" data-serial="' + item.serial + '">Drop</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    form.addEventListener('change', function (e) {
      syncManifest();
      if (playClick) playClick(440);
      if (e.target.name === 'finish' && onFinishPick) {
        onFinishPick(e.target.value);
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('holderName').value.trim();
      const email = document.getElementById('holderEmail').value.trim();
      const region = document.getElementById('holderRegion').value;
      const engraving = document.getElementById('holderEngraving').value.trim().toUpperCase();

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorBox.textContent = 'Enter a valid full name and email address to issue a Batch 01 pass.';
        errorBox.hidden = false;
        return;
      }
      errorBox.hidden = true;

      const cfg = currentConfig();
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const record = {
        serial: 'DTM-01-' + code + '-' + cfg.finish.code,
        name: name,
        email: email,
        region: region,
        engraving: engraving,
        finishName: cfg.finish.name,
        storage: cfg.storage.full,
        addons: cfg.addons.map(function (a) { return a.name; }),
        total: cfg.total,
        issuedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
      };

      const items = loadLedger();
      items.unshift(record);
      saveLedger(items);
      renderLedger();
      showPass(record);
      if (playClick) playClick(700);
    });

    downloadBtn.addEventListener('click', function () {
      if (!activeRecord) return;
      const link = document.createElement('a');
      link.download = activeRecord.serial + '.png';
      link.href = document.getElementById('passCanvas').toDataURL('image/png');
      link.click();
    });

    copyBtn.addEventListener('click', function () {
      if (!activeRecord || !navigator.clipboard) return;
      navigator.clipboard.writeText(activeRecord.serial).then(function () {
        copyBtn.textContent = 'Copied';
        setTimeout(function () { copyBtn.textContent = 'Copy Serial'; }, 1500);
      });
    });

    ledgerBody.addEventListener('click', function (e) {
      const btn = e.target.closest('.pill-btn');
      if (!btn) return;
      const items = loadLedger();
      if (btn.dataset.act === 'view') {
        const hit = items.find(function (x) { return x.serial === btn.dataset.serial; });
        if (hit) showPass(hit);
      } else {
        const next = items.filter(function (x) { return x.serial !== btn.dataset.serial; });
        saveLedger(next);
        renderLedger();
        if (activeRecord && activeRecord.serial === btn.dataset.serial) {
          passPanel.hidden = true;
          activeRecord = null;
        }
      }
    });

    syncManifest();
    renderLedger();

    return {
      selectFinish: function (id) {
        const input = form.querySelector('input[name="finish"][value="' + id + '"]');
        if (input) {
          input.checked = true;
          syncManifest();
        }
      }
    };
  };
})();
