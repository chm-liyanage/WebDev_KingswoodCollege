(function () {
  window.DatumLabs = {};

  function animateMetric(el, fromText, toText) {
    if (!el) return;
    const fromMatch = String(fromText).match(/-?\d+(\.\d+)?/);
    const toMatch = String(toText).match(/-?\d+(\.\d+)?/);
    if (!fromMatch || !toMatch) {
      el.textContent = toText;
      return;
    }

    const startVal = parseFloat(fromMatch[0]);
    const endVal = parseFloat(toMatch[0]);
    const decimals = toMatch[0].includes('.') ? toMatch[0].split('.')[1].length : 0;
    const prefix = toText.slice(0, toMatch.index);
    const suffix = toText.slice(toMatch.index + toMatch[0].length);
    const startTs = performance.now();
    const duration = 360;

    function step(now) {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = startVal + (endVal - startVal) * eased;
      el.textContent = prefix + cur.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = toText;
    }
    requestAnimationFrame(step);
  }

  window.DatumLabs.initThermal = function initThermal(playClick) {
    const list = document.getElementById('workloadSelector');
    const workloads = window.DatumData.workloads;
    if (!list || !workloads) return;

    function selectWorkload(id, animate) {
      const item = workloads.find(function (w) { return w.id === id; }) || workloads[0];
      list.querySelectorAll('.workload-btn').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.id === item.id);
      });

      const runtimeEl = document.getElementById('tRuntime');
      const tempEl = document.getElementById('tTemp');
      const wattsEl = document.getElementById('tWatts');

      document.getElementById('workloadHeading').textContent = item.title;
      document.getElementById('workloadStatus').textContent = item.status;
      document.getElementById('tRefresh').textContent = item.refresh;
      document.getElementById('tHeadroomLabel').textContent = item.headroom + '% Clear';
      document.getElementById('tEffLabel').textContent = item.efficiency + '% Optimal';
      document.getElementById('tTempBar').style.width = item.headroom + '%';
      document.getElementById('tEffBar').style.width = item.efficiency + '%';
      document.getElementById('tNote').textContent = item.note;

      if (animate) {
        animateMetric(runtimeEl, runtimeEl.textContent, item.runtime);
        animateMetric(tempEl, tempEl.textContent, item.temp);
        animateMetric(wattsEl, wattsEl.textContent, item.watts);
      } else {
        runtimeEl.textContent = item.runtime;
        tempEl.textContent = item.temp;
        wattsEl.textContent = item.watts;
      }
    }

    list.innerHTML = workloads.map(function (w, i) {
      return (
        '<button type="button" class="workload-btn' + (i === 0 ? ' is-active' : '') + '" data-id="' + w.id + '">' +
          '<strong>' + w.title + '</strong>' +
          '<span>' + w.tag + '</span>' +
        '</button>'
      );
    }).join('');

    list.addEventListener('click', function (e) {
      const btn = e.target.closest('.workload-btn');
      if (!btn) return;
      selectWorkload(btn.dataset.id, true);
      if (playClick) playClick(460);
    });

    selectWorkload(workloads[0].id, false);
  };
})();
