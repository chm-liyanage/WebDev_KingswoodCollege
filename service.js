(function () {
  const CASE_ITEMS = [
    {
      id: 'phone',
      code: 'A-01',
      name: 'DATUM D-01 Handset',
      meta: '188 g · Grade 5 Titanium',
      detail: 'Seated in precision-milled closed-cell EVA foam with a microfiber lift ribbon and laser-matched serial plate.',
      box: [0.08, 0.14, 0.34, 0.72]
    },
    {
      id: 'driver',
      code: 'A-02',
      name: 'Torx T3 Precision Driver',
      meta: '38 g · Knurled Steel',
      detail: 'Magnetic hardened S2 steel bit calibrated for the four exposed chassis fasteners (0.18 N·m limit).',
      box: [0.47, 0.14, 0.45, 0.16]
    },
    {
      id: 'cable',
      code: 'A-03',
      name: 'USB4 40Gbps Braided Cable',
      meta: '1.5 m · 100W PD / DP Alt',
      detail: 'Kevlar-wrapped matte dark weave with CNC aluminum connector collars for direct RAW offload.',
      box: [0.47, 0.36, 0.25, 0.5]
    },
    {
      id: 'cert',
      code: 'A-04',
      name: 'Optical Calibration Sheet',
      meta: 'Signed · Batch 01 Serial',
      detail: 'Individual MTF sharpness test card and 6-blade diaphragm tolerance verification signed on the bench.',
      box: [0.76, 0.36, 0.16, 0.3]
    },
    {
      id: 'sim',
      code: 'A-05',
      name: 'Titanium SIM Tray Pin',
      meta: '4 g · Grade 5 Offcut',
      detail: 'Machined directly from chassis billet offcuts; fits flush inside the lid detent slot.',
      box: [0.76, 0.71, 0.16, 0.15]
    }
  ];

  const REPAIR_PARTS = [
    {
      id: 'battery',
      name: '5,800 mAh Si-C Battery',
      price: '$39',
      time: '4 min',
      screws: '4 × T3',
      torque: '0.18 N·m',
      steps: [
        'Power down D-01 and switch the hardware privacy rail to Isolated.',
        'Remove the four corner Torx T3 titanium fasteners using the included driver.',
        'Lift the rear unibody cover cleanly—zero heat gun or solvent required.',
        'Unclip the single B2B battery connector and lift both stretch-release pull tabs.'
      ]
    },
    {
      id: 'oled',
      name: '6.44-inch 144Hz OLED Assembly',
      price: '$149',
      time: '8 min',
      screws: '6 × T3',
      torque: '0.18 N·m',
      steps: [
        'Remove the rear cover and disconnect the primary battery flex.',
        'Unfasten the two inner display bracket T3 screws beneath the vapor chamber edge.',
        'Release the flat sapphire display ribbon and lift the front bezel assembly forward.',
        'Seat the factory-calibrated replacement panel; Datum OS auto-loads its color ICC profile.'
      ]
    },
    {
      id: 'iris',
      name: 'Dual 50MP + 6-Blade Iris Module',
      price: '$129',
      time: '7 min',
      screws: '5 × T3',
      torque: '0.18 N·m',
      steps: [
        'Open the rear titanium plate and disconnect the battery lead.',
        'Release the steel EMI shield over the dual MIPI optical connectors.',
        'Lift the unified 35mm + 85mm optical carriage straight out of its dowel pins.',
        'Drop in the replacement module and run the built-in 10-second diaphragm zeroing test.'
      ]
    },
    {
      id: 'usb',
      name: 'USB4 Daughterboard & Mic Array',
      price: '$24',
      time: '6 min',
      screws: '4 × T3',
      torque: '0.16 N·m',
      steps: [
        'Remove rear titanium cover and unclip the main battery flex.',
        'Disconnect the coaxial antenna lead and lower interconnect ribbon.',
        'Unscrew the two stainless grounding posts securing the USB4 port assembly.',
        'Replace the sub-board with new IP68 silicone gasket pre-installed.'
      ]
    }
  ];

  function buildServiceHtml() {
    return (
      '<div class="section-head" data-reveal>' +
        '<div><span class="eyebrow">Ownership &amp; Longevity</span><h2>Milled transit case. Transparent repairability.</h2></div>' +
        '<div class="service-switch" id="serviceSwitch" role="tablist" aria-label="Ownership view">' +
          '<button type="button" class="pill-btn is-active" data-sview="case" role="tab" aria-selected="true">In the Transit Case</button>' +
          '<button type="button" class="pill-btn" data-sview="repair" role="tab" aria-selected="false">Right to Repair Parts</button>' +
        '</div>' +
      '</div>' +
      '<div class="service-view is-active" data-spanel="case" data-reveal>' +
        '<div class="case-layout">' +
          '<div class="panel">' +
            '<div class="panel-head"><span>CNC Anodized Transit Case · Orthographic Foam Layout</span><span id="caseActiveTag">A-01 · DATUM D-01</span></div>' +
            '<div class="case-stage-wrap"><canvas id="caseCanvas" aria-label="Interactive transit case contents schematic"></canvas></div>' +
            '<div class="case-detail-foot" id="caseDetailText"></div>' +
          '</div>' +
          '<div class="panel">' +
            '<div class="panel-head"><span>Batch 01 Packing Manifest</span><span>5 Items</span></div>' +
            '<div class="case-list" id="caseItemList"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="service-view" data-spanel="repair">' +
        '<div class="repair-layout">' +
          '<div class="panel">' +
            '<div class="panel-head"><span>Published Spare Parts Catalog (Direct Ship)</span><span>Zero Pairing Locks</span></div>' +
            '<div class="parts-grid" id="repairPartsGrid"></div>' +
          '</div>' +
          '<div class="panel">' +
            '<div class="panel-head"><span id="repairGuideTitle">Service Procedure</span><span>ISO Torx T3 Only</span></div>' +
            '<div class="repair-guide">' +
              '<div class="repair-specs">' +
                '<div><span>Est. Time</span><strong id="rTime">4 min</strong></div>' +
                '<div><span>Fasteners</span><strong id="rScrews">4 × T3</strong></div>' +
                '<div><span>Torque Spec</span><strong id="rTorque">0.18 N·m</strong></div>' +
              '</div>' +
              '<ol class="repair-steps" id="repairStepsList"></ol>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  window.DatumService = function initService(playClick) {
    const mount = document.getElementById('service');
    if (!mount) return;
    mount.innerHTML = buildServiceHtml();

    const canvas = document.getElementById('caseCanvas');
    const ctx = canvas.getContext('2d');
    const listEl = document.getElementById('caseItemList');
    const detailEl = document.getElementById('caseDetailText');
    const tagEl = document.getElementById('caseActiveTag');
    let activeCase = CASE_ITEMS[0];

    function drawCase() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, rect.width);
      const h = Math.max(260, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#0d0f12';
      ctx.fillRect(0, 0, w, h);

      const pad = 22;
      const cw = w - pad * 2;
      const ch = h - pad * 2;
      ctx.fillStyle = '#15171c';
      ctx.fillRect(pad, pad, cw, ch);
      ctx.strokeStyle = '#383c45';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad, pad, cw, ch);

      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pad + 8, pad + 8, cw - 16, ch - 16);

      CASE_ITEMS.forEach(function (item) {
        const bx = pad + item.box[0] * cw;
        const by = pad + item.box[1] * ch;
        const bw = item.box[2] * cw;
        const bh = item.box[3] * ch;
        const sel = item.id === activeCase.id;

        ctx.fillStyle = sel ? 'rgba(198, 184, 158, 0.14)' : '#0e1014';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = sel ? '#c6b89e' : '#2d313a';
        ctx.lineWidth = sel ? 1.5 : 1;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = sel ? '#c6b89e' : '#656972';
        ctx.font = '500 9.5px "DM Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(item.code, bx + 10, by + 18);

        ctx.fillStyle = sel ? '#edede9' : '#8b909a';
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(item.name.split(' ').slice(0, 2).join(' '), bx + 10, by + bh - 12);
      });
    }

    function selectCaseItem(id) {
      activeCase = CASE_ITEMS.find(function (x) { return x.id === id; }) || CASE_ITEMS[0];
      listEl.querySelectorAll('.case-row').forEach(function (r) {
        r.classList.toggle('is-active', r.dataset.cid === activeCase.id);
      });
      if (tagEl) tagEl.textContent = activeCase.code + ' · ' + activeCase.name;
      if (detailEl) detailEl.textContent = activeCase.detail;
      drawCase();
    }

    listEl.innerHTML = CASE_ITEMS.map(function (item, idx) {
      return (
        '<button type="button" class="case-row' + (idx === 0 ? ' is-active' : '') + '" data-cid="' + item.id + '">' +
          '<div><strong>' + item.name + '</strong><span>' + item.meta + '</span></div>' +
          '<span class="case-code">' + item.code + '</span>' +
        '</button>'
      );
    }).join('');

    listEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.case-row');
      if (!btn) return;
      selectCaseItem(btn.dataset.cid);
      if (playClick) playClick(480);
    });

    canvas.addEventListener('click', function (e) {
      const rect = canvas.getBoundingClientRect();
      const pad = 22;
      const rx = (e.clientX - rect.left - pad) / (rect.width - pad * 2);
      const ry = (e.clientY - rect.top - pad) / (rect.height - pad * 2);
      const hit = CASE_ITEMS.find(function (it) {
        return rx >= it.box[0] && rx <= it.box[0] + it.box[2] && ry >= it.box[1] && ry <= it.box[1] + it.box[3];
      });
      if (hit) {
        selectCaseItem(hit.id);
        if (playClick) playClick(540);
      }
    });

    const partsGrid = document.getElementById('repairPartsGrid');
    function selectPart(id) {
      const part = REPAIR_PARTS.find(function (p) { return p.id === id; }) || REPAIR_PARTS[0];
      partsGrid.querySelectorAll('.part-card').forEach(function (c) {
        c.classList.toggle('is-active', c.dataset.pid === part.id);
      });
      document.getElementById('repairGuideTitle').textContent = part.name;
      document.getElementById('rTime').textContent = part.time;
      document.getElementById('rScrews').textContent = part.screws;
      document.getElementById('rTorque').textContent = part.torque;
      document.getElementById('repairStepsList').innerHTML = part.steps.map(function (s, i) {
        return '<li><b>0' + (i + 1) + '</b><span>' + s + '</span></li>';
      }).join('');
    }

    partsGrid.innerHTML = REPAIR_PARTS.map(function (p, i) {
      return (
        '<button type="button" class="part-card' + (i === 0 ? ' is-active' : '') + '" data-pid="' + p.id + '">' +
          '<div class="part-top"><strong>' + p.name + '</strong><span>' + p.price + '</span></div>' +
          '<span class="part-meta">' + p.time + ' · ' + p.screws + ' · ' + p.torque + '</span>' +
        '</button>'
      );
    }).join('');

    partsGrid.addEventListener('click', function (e) {
      const card = e.target.closest('.part-card');
      if (!card) return;
      selectPart(card.dataset.pid);
      if (playClick) playClick(500);
    });

    const sw = document.getElementById('serviceSwitch');
    sw.addEventListener('click', function (e) {
      const btn = e.target.closest('.pill-btn');
      if (!btn) return;
      sw.querySelectorAll('.pill-btn').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      mount.querySelectorAll('.service-view').forEach(function (v) {
        v.classList.toggle('is-active', v.dataset.spanel === btn.dataset.sview);
      });
      if (btn.dataset.sview === 'case') requestAnimationFrame(drawCase);
      if (playClick) playClick(540);
    });

    window.addEventListener('resize', drawCase);
    selectCaseItem(CASE_ITEMS[0].id);
    selectPart(REPAIR_PARTS[0].id);
  };
})();
