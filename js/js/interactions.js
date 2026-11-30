/* ==========================================================================
   交互脚本：导航进度 / 滚动渐现 / 标本与展开卡 / 形态带 / 六环节排序 / 透光观纸
   零依赖、纯离线运行；所有 IIFE 均以 })(); 显式闭合
   ========================================================================== */
'use strict';

/* ---------- 1. 顶部导航、阅读进度与章节高亮 ---------- */
(function () {
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');
  const progress = document.getElementById('readProgress');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[data-sec]'));
  const railAnchors = Array.from(document.querySelectorAll('.chapter-rail a[data-sec]'));
  const sections = ['hero', 'origin', 'pulp', 'sheet', 'finish', 'about']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  let lastY = window.scrollY;

  function onScroll() {
    const y = window.scrollY;
    if (nav) {
      nav.classList.toggle('scrolled', y > 36);
      if (y > lastY && y > 160 && (!navLinks || !navLinks.classList.contains('open'))) {
        nav.classList.add('hide');
      } else {
        nav.classList.remove('hide');
      }
    }
    lastY = y;

    if (progress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
      progress.style.width = pct.toFixed(2) + '%';
    }

    const probeY = y + window.innerHeight * 0.36;
    let activeId = 'hero';
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= probeY) {
        activeId = sections[i].id;
      }
    }
    navAnchors.forEach(a => a.classList.toggle('active', a.dataset.sec === activeId));
    railAnchors.forEach(a => a.classList.toggle('active', a.dataset.sec === activeId));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuBtn && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
    });
  }
})();

/* ---------- 2. 滚动入场（IntersectionObserver） ---------- */
(function () {
  const fades = Array.from(document.querySelectorAll('.fade'));
  if (!fades.length) return;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    fades.forEach(el => io.observe(el));
  } else {
    fades.forEach(el => el.classList.add('in'));
  }
})();

/* ---------- 3. 竹材标本层次切换 + 三张材料展开卡 ---------- */
(function () {
  const LAYER_COPY = {
    meat: '竹肉位于竹壁中层，细胞壁柔韧且杂质少，经腌渍蒸煮后易分离出长而柔韧的纤维束，是手工竹纸的骨架所在。',
    skin: '最外层的竹青坚硬含蜡、最内层的竹黄薄脆色杂，制浆前削青去黄或浸泡脱除，能避免纸面生斑与发硬。',
    fiber: '当年生嫩毛竹的纤维细长而柔韧，在水中充分舒展后再经竹帘交织成网，赋予竹纸既轻薄又有韧度的手感。'
  };
  const layerBtns = Array.from(document.querySelectorAll('.layer-btn[data-layer]'));
  const layerDetail = document.getElementById('layerDetail');
  if (layerBtns.length && layerDetail) {
    layerBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.layer;
        layerBtns.forEach(b => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (LAYER_COPY[key]) layerDetail.textContent = LAYER_COPY[key];
      });
    });
  }

  document.querySelectorAll('.card').forEach(card => {
    const toggle = () => {
      const open = card.classList.toggle('open');
      card.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => {
      if (e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
})();

/* ---------- 4. 制浆四态形态带互动 ---------- */
(function () {
  const STATES = [
    {
      badge: '形态一 · 竹料',
      desc: '当年生嫩毛竹砍伐截段，纤维尚紧密包裹在竹壁胶质与木质素之中，呈坚挺固态。'
    },
    {
      badge: '形态二 · 料丝',
      desc: '历经浸泡、石灰腌料与蒸煮捶打，胶质渐解、硬竹酥软，竹片松散成柔韧细长的丝缕。'
    },
    {
      badge: '形态三 · 纸浆',
      desc: '细化后的竹纤维经清水漂洗净杂，于纸槽中加水搅匀，均匀悬浮为一槽乳白浆液。'
    },
    {
      badge: '形态四 · 湿纸',
      desc: '竹帘穿浆轻提，游离的竹纤维在帘面上纵横交错并截留水分，初次织就柔软湿纸。'
    }
  ];
  const tabs = Array.from(document.querySelectorAll('.state[data-state]'));
  const readout = document.getElementById('stateReadout');
  if (!tabs.length || !readout) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.state);
      const item = STATES[idx];
      if (!item) return;
      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      readout.innerHTML = '<span class="state-badge">' + item.badge + '</span><p>' + item.desc + '</p>';
    });
  });
})();

/* ---------- 5. 六环节制浆排序互动（单击/双击/拖放/点击取回） ---------- */
(function () {
  const slots = Array.from(document.querySelectorAll('#slots .slot'));
  const pool = document.getElementById('pool');
  const chips = Array.from(document.querySelectorAll('#pool .chip'));
  const checkBtn = document.getElementById('sortCheck');
  const resetBtn = document.getElementById('sortReset');
  const hintBtn = document.getElementById('sortHintBtn');
  const clueBox = document.getElementById('sortClueBox');
  const feedback = document.getElementById('sortFeedback');
  const meter = document.getElementById('sortMeter');
  if (!slots.length || !pool || !chips.length) return;

  const STEP_WHY = {
    '0': '砍竹取材：选用“不老不嫩”的当年生嫩毛竹，截断去青，取得洁净竹肉作为成纸骨架。',
    '1': '反复淹浸：将竹料浸入清水中充分吸胀，软化表层并冲去部分水溶性杂质，为腌料打底。',
    '2': '<strong>关键环节 · 石灰腌料</strong>：以石灰拌腌，分解竹材中的胶质、软化竹料，使纤维便于分散成浆。',
    '3': '蒸煮竹料：借温热进一步瓦解木质素与残余胶质，让腌软的竹片转为蓬松易散的竹丝。',
    '4': '舂料捣浆：反复捶打舂捣，将柔化的竹丝彻底拆散、细化为均匀独立的植物纤维。',
    '5': '漂洗调浆：以清水漂净余碱与杂质，入槽加水调匀浓度，制得可供抄纸的悬浮纸浆。'
  };

  let picked = null;

  function setPicked(chip) {
    if (picked) picked.classList.remove('picked');
    picked = chip;
    if (picked) picked.classList.add('picked');
    slots.forEach(s => {
      s.classList.toggle('ready-target', Boolean(picked) && !s.classList.contains('filled'));
    });
  }

  function clearFeedbackState() {
    slots.forEach(s => {
      s.classList.remove('ok', 'bad', 'done');
      const w = s.querySelector('.why');
      if (w) w.hidden = true;
    });
    if (feedback) {
      feedback.textContent = '';
      feedback.classList.remove('ok', 'no');
    }
  }

  function updateStatus() {
    const filledCount = slots.filter(s => s.classList.contains('filled')).length;
    if (checkBtn) checkBtn.disabled = filledCount !== slots.length;
    if (meter) meter.innerHTML = '已排入 <b>' + filledCount + '</b> / ' + slots.length;
  }

  function placeChip(slot, chip) {
    if (!slot || !chip || slot.classList.contains('filled') || chip.disabled) return;
    clearFeedbackState();
    const ico = chip.querySelector('.chip-ico');
    const nameEl = slot.querySelector('.name');
    const label = chip.textContent.trim();
    nameEl.classList.remove('placeholder');
    nameEl.innerHTML = (ico ? ico.outerHTML : '') + '<span>' + label + '</span>';
    slot.dataset.step = chip.dataset.step;
    slot.classList.add('filled');
    slot.setAttribute('aria-label', '第 ' + (Number(slot.dataset.index) + 1) + ' 步：' + label + '（点击可取回）');
    chip.disabled = true;
    setPicked(null);
    updateStatus();
  }

  function removeFromSlot(slot) {
    if (!slot || !slot.classList.contains('filled')) return;
    clearFeedbackState();
    const step = slot.dataset.step;
    const chip = chips.find(c => String(c.dataset.step) === String(step));
    if (chip) chip.disabled = false;
    slot.classList.remove('filled', 'ok', 'bad', 'done');
    slot.dataset.step = '';
    const idx = Number(slot.dataset.index) + 1;
    const nameEl = slot.querySelector('.name');
    nameEl.classList.add('placeholder');
    nameEl.textContent = '点击或拖入第 ' + idx + ' 步';
    slot.setAttribute('aria-label', '第 ' + idx + ' 步槽位');
    const why = slot.querySelector('.why');
    if (why) {
      why.innerHTML = '';
      why.hidden = true;
    }
    setPicked(picked);
    updateStatus();
  }

  /* 单击选中 / 双击直落 / 拖拽开始 */
  chips.forEach(chip => {
    chip.setAttribute('draggable', 'true');
    chip.addEventListener('click', () => {
      if (chip.disabled) return;
      setPicked(picked === chip ? null : chip);
    });
    chip.addEventListener('dblclick', () => {
      if (chip.disabled) return;
      const next = slots.find(s => !s.classList.contains('filled'));
      if (next) placeChip(next, chip);
    });
    chip.addEventListener('dragstart', e => {
      if (chip.disabled) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData('text/plain', chip.dataset.step);
      e.dataTransfer.effectAllowed = 'move';
    });
  });

  /* 槽位：空槽放入、满槽取回、键盘操作、拖放接入 */
  slots.forEach(slot => {
    const activate = () => {
      if (slot.classList.contains('filled')) {
        removeFromSlot(slot);
      } else if (picked) {
        placeChip(slot, picked);
      }
    };
    slot.addEventListener('click', activate);
    slot.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
    slot.addEventListener('dragover', e => {
      if (!slot.classList.contains('filled')) {
        e.preventDefault();
        slot.classList.add('drag-over');
      }
    });
    slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
    slot.addEventListener('drop', e => {
      e.preventDefault();
      slot.classList.remove('drag-over');
      if (slot.classList.contains('filled')) return;
      const step = e.dataTransfer.getData('text/plain');
      const chip = chips.find(c => String(c.dataset.step) === String(step) && !c.disabled);
      if (chip) placeChip(slot, chip);
    });
  });

  /* 检查排序 */
  if (checkBtn) {
    checkBtn.addEventListener('click', () => {
      let okCount = 0;
      slots.forEach(slot => {
        const right = String(slot.dataset.index) === String(slot.dataset.step);
        slot.classList.remove('ok', 'bad');
        slot.classList.add(right ? 'ok' : 'bad', 'done');
        if (right) okCount++;
        const why = slot.querySelector('.why');
        if (why) {
          why.innerHTML = STEP_WHY[slot.dataset.step] || '';
          why.hidden = false;
        }
      });
      if (feedback) {
        feedback.classList.remove('ok', 'no');
        if (okCount === slots.length) {
          feedback.classList.add('ok');
          feedback.textContent = '六步全部准确。由嫩竹取材、反复淹浸、石灰腌料分解胶质，到蒸煮、舂捣、漂洗调浆——每一步都在为纤维分散成浆铺路。';
        } else {
          feedback.classList.add('no');
          feedback.textContent = '有 ' + (slots.length - okCount) + ' 处次序尚待调整。各槽下方已展示对应环节的作用，可点击标红槽位直接取回重排。';
        }
      }
    });
  }

  /* 清空重排 */
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      setPicked(null);
      slots.forEach(slot => {
        slot.classList.remove('filled', 'ok', 'bad', 'done', 'ready-target', 'drag-over');
        slot.dataset.step = '';
        const idx = Number(slot.dataset.index) + 1;
        const nameEl = slot.querySelector('.name');
        nameEl.classList.add('placeholder');
        nameEl.textContent = '点击或拖入第 ' + idx + ' 步';
        slot.setAttribute('aria-label', '第 ' + idx + ' 步槽位');
        const why = slot.querySelector('.why');
        if (why) {
          why.innerHTML = '';
          why.hidden = true;
        }
      });
      chips.forEach(c => {
        c.disabled = false;
        c.classList.remove('picked');
      });
      if (feedback) {
        feedback.textContent = '';
        feedback.classList.remove('ok', 'no');
      }
      updateStatus();
    });
  }

  /* 思路线索开关 */
  if (hintBtn && clueBox) {
    hintBtn.addEventListener('click', () => {
      const hidden = clueBox.hidden;
      clueBox.hidden = !hidden;
      hintBtn.setAttribute('aria-expanded', hidden ? 'true' : 'false');
      hintBtn.textContent = hidden ? '收起线索' : '需要一点线索？';
    });
  }

  updateStatus();
})();

/* ---------- 6. 举纸迎光：透光灯箱互动 ---------- */
(function () {
  const stage = document.getElementById('ltStage');
  const slider = document.getElementById('lightSlider');
  const valEl = document.getElementById('lightVal');
  const descEl = document.getElementById('ltDesc');
  const callouts = document.getElementById('ltCallouts');
  const presets = Array.from(document.querySelectorAll('.lt-preset[data-light]'));
  if (!stage || !slider) return;

  function applyLight(v) {
    const num = Math.max(0, Math.min(100, Number(v)));
    stage.style.setProperty('--light', (num / 100).toFixed(2));
    slider.value = String(num);
    if (valEl) valEl.textContent = num + '%';
    if (callouts) callouts.classList.toggle('visible', num >= 62);

    if (descEl) {
      if (num < 30) {
        descEl.textContent = '室内漫射光下，手工竹纸呈温润素白，纸面平整柔顺，仅隐约流露柔和的手作纤维肌理。';
      } else if (num < 70) {
        descEl.textContent = '移近窗光，纸面由温润素白渐显通透，抄纸竹帘留下的细密横纹与散落竹纤清晰可见。';
      } else {
        descEl.textContent = '举纸迎光细看：横向竹帘纹均匀细密，纵向丝线印规整，长而柔韧的嫩竹纤维交织成网，手工抄纸的匀度一目了然。';
      }
    }

    presets.forEach(btn => {
      const target = Number(btn.dataset.light);
      btn.classList.toggle('active', Math.abs(target - num) <= 6);
    });
  }

  slider.addEventListener('input', () => applyLight(slider.value));
  presets.forEach(btn => {
    btn.addEventListener('click', () => applyLight(btn.dataset.light));
  });
  applyLight(slider.value);
})();
