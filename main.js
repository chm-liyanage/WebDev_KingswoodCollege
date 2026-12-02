(function () {
  let soundOn = false;
  let audioCtx = null;

  function playClick(freq) {
    if (!soundOn) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq || 520, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.024);
      gain.gain.setValueAtTime(0.055, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.026);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.028);
    } catch (e) {
      return;
    }
  }

  function initScrollBar() {
    const bar = document.getElementById('scrollProgressBar');
    if (!bar) return;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)).toFixed(2) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initScrollReveals() {
    const targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) { io.observe(el); });
  }

  function initActiveNav() {
    const links = Array.from(document.querySelectorAll('#primaryNav a'));
    const sections = links.map(function (a) {
      return document.querySelector(a.getAttribute('href'));
    }).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        links.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === id);
        });
      });
    }, { threshold: 0.3 });

    sections.forEach(function (sec) { io.observe(sec); });
  }

  function initHeader() {
    const soundBtn = document.getElementById('soundToggle');
    const soundLabel = document.getElementById('soundToggleLabel');
    if (soundBtn && soundLabel) {
      soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        soundBtn.setAttribute('aria-pressed', String(soundOn));
        soundLabel.textContent = soundOn ? 'Sound On' : 'Sound Off';
        if (soundOn) playClick(640);
      });
    }

    const menuBtn = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileNav');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', function () {
        const open = !drawer.hidden;
        drawer.hidden = open;
        menuBtn.setAttribute('aria-expanded', String(!open));
      });
      drawer.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          drawer.hidden = true;
          menuBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function initSpecs() {
    const body = document.getElementById('specBody');
    const filters = document.getElementById('specFilters');
    const exportBtn = document.getElementById('exportSpecBtn');
    const rows = window.DatumData.specs;
    if (!body) return;

    function draw(cat, fade) {
      const list = cat === 'all' ? rows : rows.filter(function (r) { return r.cat === cat; });
      const html = list.map(function (r) {
        return '<tr><td>' + r.group + '</td><td>' + r.param + '</td><td>' + r.val + '</td></tr>';
      }).join('');
      if (!fade) {
        body.innerHTML = html;
        return;
      }
      body.classList.add('is-fading');
      setTimeout(function () {
        body.innerHTML = html;
        body.classList.remove('is-fading');
      }, 110);
    }

    if (filters) {
      filters.addEventListener('click', function (e) {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        filters.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        draw(btn.dataset.cat, true);
        playClick(480);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        const lines = [
          'DATUM INSTRUMENTS — D-01 BATCH 01 ENGINEERING SPECIFICATION',
          'DOCUMENT REV 4.2 · ISO 2768-f',
          'AUTHOR: Chamalsha Liyanage · Kingswood College Kandy',
          '------------------------------------------------------------'
        ].concat(rows.map(function (r) {
          return '[' + r.group.toUpperCase() + '] ' + r.param + ': ' + r.val;
        }));
        const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'DATUM-D01-Batch01-SpecSheet.txt';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        playClick(600);
      });
    }

    draw('all', false);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initScrollBar();
    initHeader();
    initSpecs();

    if (window.DatumService) window.DatumService(playClick);
    initScrollReveals();
    initActiveNav();

    const stage = window.DatumStage();
    const viewport = document.getElementById('stageViewport');
    let orderApi = null;

    function syncHeroFinish(id) {
      if (stage) stage.setFinish(id);
      const caption = document.getElementById('stageCaption');
      const f = window.DatumData.finishes[id];
      if (caption && f) caption.textContent = f.name;
      document.querySelectorAll('#heroFinishes .finish-chip').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.finish === id);
      });
    }

    document.querySelectorAll('.view-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.view-tab').forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        if (viewport) {
          viewport.classList.add('is-switching');
          setTimeout(function () {
            if (stage) stage.setView(tab.dataset.view);
            viewport.classList.remove('is-switching');
          }, 115);
        } else if (stage) {
          stage.setView(tab.dataset.view);
        }
        playClick(520);
      });
    });

    document.querySelectorAll('#heroFinishes .finish-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        syncHeroFinish(btn.dataset.finish);
        if (orderApi) orderApi.selectFinish(btn.dataset.finish);
        playClick(460);
      });
    });

    const dial = document.getElementById('dialSlider');
    const dialReadout = document.getElementById('dialReadout');
    if (dial && dialReadout) {
      dial.addEventListener('input', function () {
        const val = Number(dial.value);
        if (stage) stage.setDial(val);
        dialReadout.textContent = 'Stop ' + String(val).padStart(2, '0') + ' · ' + (val < 12 ? '35mm' : '85mm');
        playClick(360 + val * 16);
      });
    }

    const busBtn = document.getElementById('busToggle');
    const busText = document.getElementById('busToggleText');
    if (busBtn && busText) {
      let cut = false;
      busBtn.addEventListener('click', function () {
        cut = !cut;
        busBtn.setAttribute('aria-pressed', String(cut));
        busText.textContent = cut ? 'Mic & Cam Isolated' : 'Mic & Cam Connected';
        if (stage) stage.setBusCut(cut);
        playClick(cut ? 250 : 620);
      });
    }

    window.DatumOptics(playClick);
    window.DatumDisplayLab(function (badge) {
      if (stage) stage.setEinkText(badge);
    }, playClick);
    window.DatumLabs.initThermal(playClick);
    orderApi = window.DatumOrder(syncHeroFinish, playClick);
  });
})();
