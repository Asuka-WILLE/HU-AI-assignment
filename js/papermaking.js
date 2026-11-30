/* ==========================================================================
   抄纸演示：四态动作状态机（入水 / 摇荡 / 提帘 / 沥水成纸）
   零依赖；支持自动演示、分步前进/回退、点击阶段直达、实时展签解说
   ========================================================================== */
'use strict';

(function () {
  const frame = document.getElementById('pmFrame');
  const wet = document.getElementById('pmWet');
  const sheet = document.getElementById('pmSheet');
  const shadow = document.getElementById('pmShadow');
  const tag = document.getElementById('pmStageTag');
  const drips = document.getElementById('pmDrips');
  const ripples = document.getElementById('pmRipples');
  const water = document.getElementById('pmWater');
  const autoBtn = document.getElementById('pmAuto');
  const prevBtn = document.getElementById('pmStepPrev');
  const stepBtn = document.getElementById('pmStep');
  const resetBtn = document.getElementById('pmReset');
  const stepNow = document.getElementById('pmStepNow');
  const caption = document.getElementById('pmCaption');
  const stageTabs = Array.from(document.querySelectorAll('.pm-tab[data-pm-step]'));

  if (!frame) return;

  const DEFAULT_CAPTION = '四个连贯动作：<b>入水 · 摇荡 · 提帘 · 沥水成纸</b>——厚薄与匀度，全在匠人手腕起落的分寸之间。';

  const STEPS = [
    {
      key: 'sink',
      tag: '一 · 帘架入水',
      cls: 'sink',
      dur: 950,
      caption: '<b>第一步 · 入水</b>：双手握稳帘床两柄，顺势微倾切入乳白纸浆，浆水自竹帘细缝涌漫帘面，悬浮竹纤维随水流贴近竹帘。'
    },
    {
      key: 'lift-dip',
      tag: '二 · 摇荡匀浆',
      cls: 'lift-dip',
      dur: 850,
      caption: '<b>第二步 · 摇荡</b>：在浆液中轻缓前后左右荡动，借水流惯性让细长竹纤维纵横交错、铺展均匀——这是决定纸面厚薄与韧度的关键手势。'
    },
    {
      key: 'lift',
      tag: '三 · 平稳提帘',
      cls: 'lift',
      dur: 1050,
      caption: '<b>第三步 · 提帘</b>：手腕沉稳发力将帘床平托出槽，多余浆水透帘回落槽中，一层匀净湿润的竹纤维薄层初次在帘面上成形。'
    },
    {
      key: 'drain',
      tag: '四 · 沥水成纸',
      cls: 'drain-dip',
      dur: 1200,
      caption: '<b>第四步 · 沥水成纸</b>：略倾帘架控去余水，细密水珠顺檐滴回浆槽；帘面湿纸留存清晰竹帘纹，待揭帘覆于纸垛之上。'
    }
  ];

  let cur = -1;
  let timer = null;

  function clearClasses() {
    STEPS.forEach(s => frame.classList.remove(s.cls));
  }

  function syncTabs() {
    stageTabs.forEach(tab => {
      const idx = Number(tab.dataset.pmStep);
      const active = idx === cur;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function apply(i, durOverride) {
    clearClasses();
    const s = STEPS[i];
    if (!s) return;

    frame.style.transitionDuration = (durOverride || s.dur) + 'ms';
    frame.classList.add(s.cls);

    if (wet) wet.style.opacity = (i >= 1 && i < 3) ? '1' : (i === 3 ? '0.25' : '0');
    if (sheet) sheet.style.opacity = i >= 3 ? '1' : '0';

    if (shadow) {
      shadow.classList.toggle('deep', i === 0 || i === 1);
      shadow.classList.toggle('high', i === 2 || i === 3);
    }
    if (water) water.classList.toggle('shake', i === 0 || i === 1);
    if (drips) drips.classList.toggle('drip-run', i === 2 || i === 3);
    if (ripples) ripples.classList.toggle('drip-run', i === 2 || i === 3);

    if (tag) {
      tag.textContent = s.tag;
      tag.style.opacity = '1';
    }
    if (stepNow) stepNow.textContent = (i + 1) + ' / ' + STEPS.length;
    if (caption) caption.innerHTML = s.caption;
    syncTabs();
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', 'false');
      autoBtn.textContent = '观看演示';
    }
  }

  function stepNext() {
    cur = Math.min(cur + 1, STEPS.length - 1);
    apply(cur);
    if (cur === STEPS.length - 1) stopAuto();
    return cur;
  }

  function reset() {
    stopAuto();
    cur = -1;
    clearClasses();
    frame.style.transitionDuration = '850ms';
    if (wet) wet.style.opacity = '0';
    if (sheet) sheet.style.opacity = '0';
    if (shadow) shadow.classList.remove('deep', 'high');
    if (water) water.classList.remove('shake');
    if (drips) drips.classList.remove('drip-run');
    if (ripples) ripples.classList.remove('drip-run');
    if (tag) tag.style.opacity = '0';
    if (stepNow) stepNow.textContent = '—';
    if (caption) caption.innerHTML = DEFAULT_CAPTION;
    syncTabs();
  }

  function toggleAuto() {
    if (timer) {
      stopAuto();
      return;
    }
    if (cur >= STEPS.length - 1) reset();
    stepNext();
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', 'true');
      autoBtn.textContent = '暂停演示';
    }
    timer = setInterval(() => {
      if (cur >= STEPS.length - 1) {
        stopAuto();
        return;
      }
      stepNext();
    }, 1850);
  }

  if (autoBtn) autoBtn.addEventListener('click', toggleAuto);
  if (stepBtn) stepBtn.addEventListener('click', () => { stopAuto(); stepNext(); });
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopAuto();
      if (cur <= 0) {
        reset();
        return;
      }
      cur -= 1;
      apply(cur, 700);
    });
  }
  if (resetBtn) resetBtn.addEventListener('click', reset);

  stageTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      stopAuto();
      const idx = Number(tab.dataset.pmStep);
      if (idx >= 0 && idx < STEPS.length) {
        cur = idx;
        apply(cur, 800);
      }
    });
  });
})();
