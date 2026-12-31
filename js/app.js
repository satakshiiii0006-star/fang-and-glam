/* Fang & Glam — Interactive Game Controller */

import {
  SWATCH_PALETTES,
  CHARACTERS,
  EAR_TYPES,
  FACE_MARKS,
  HAIRSTYLES,
  BROWS,
  EYE_STYLES,
  EYESHADOWS,
  EYELINERS,
  BLUSH_STYLES,
  LIP_STYLES,
  TOPS,
  BOTTOMS,
  DRESSES,
  TIGHTS,
  SHOES,
  ACCESSORIES,
  POSES,
  BACKGROUNDS,
  CHALLENGES,
  scoreOutfit
} from './data.js';
import { renderDollSVG } from './renderer.js';
import { sound } from './audio.js';

const STORAGE_KEY = 'fang_glam_lookbook_v1';

const SUBTABS = {
  makeup: [
    { id: 'eyes', label: 'Eyes & Liner' },
    { id: 'shadow', label: 'Eyeshadow' },
    { id: 'lips', label: 'Lips & Fangs' },
    { id: 'blush', label: 'Blush & Marks' },
    { id: 'skin', label: 'Skin & Ears' }
  ],
  hair: [
    { id: 'style', label: 'Hairstyles' },
    { id: 'color', label: 'Hair Dye' }
  ],
  outfits: [
    { id: 'dresses', label: 'Full Dresses' },
    { id: 'tops', label: 'Tops' },
    { id: 'bottoms', label: 'Bottoms' }
  ],
  shoes: [
    { id: 'shoes', label: 'Shoes' },
    { id: 'tights', label: 'Socks & Tights' }
  ],
  extras: [
    { id: 'jewelry', label: 'Jewelry & Head' },
    { id: 'props', label: 'Wings & Props' }
  ]
};

const app = {
  characterId: CHARACTERS[0].id,
  state: structuredClone(CHARACTERS[0].state),
  history: [],
  future: [],
  tab: 'makeup',
  subtab: 'eyes',
  zoom: false,
  mode: 'free',
  challengeIndex: 0,
  gallery: loadGallery(),
  blinkTimer: null,
  toastTimer: null
};

function loadGallery() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveGallery() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(app.gallery.slice(0, 24)));
  } catch {
    // Ignore storage quota errors
  }
}

function cloneState(s) {
  return structuredClone(s);
}

function updateState(patch, opts = {}) {
  if (!opts.skipHistory) {
    app.history.push(cloneState(app.state));
    if (app.history.length > 40) app.history.shift();
    app.future = [];
  }
  Object.assign(app.state, patch);
  renderDoll(true);
  renderHistoryButtons();
  renderPanel();
  renderStageHUD();
  if (opts.sound === 'makeup') sound.makeup();
  else if (opts.sound === 'click') sound.click();
  else if (opts.sound !== false) sound.sparkle();
  if (opts.burst !== false) triggerBurst();
}

function toggleAccessory(accId) {
  const item = ACCESSORIES.find((a) => a.id === accId);
  if (!item) return;
  const current = new Set(app.state.accessories || []);
  if (current.has(accId)) {
    current.delete(accId);
  } else {
    // Replace item in exclusive single slots (neck, ear, prop, back)
    if (['neck', 'ear', 'prop', 'back'].includes(item.slot)) {
      ACCESSORIES.filter((a) => a.slot === item.slot && a.id !== accId).forEach((a) => current.delete(a.id));
    }
    current.add(accId);
  }
  updateState({ accessories: [...current] });
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(app.toastTimer);
  app.toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2300);
}

function triggerBurst() {
  const layer = document.getElementById('burst-layer');
  if (!layer) return;
  const icons = ['✦', '✧', '💖', '✨', '★'];
  const cx = 50;
  const cy = app.zoom ? 46 : 36;
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('span');
    p.className = 'burst-particle';
    p.textContent = icons[Math.floor(Math.random() * icons.length)];
    const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
    const dist = 46 + Math.random() * 68;
    p.style.left = `${cx + (Math.random() - 0.5) * 14}%`;
    p.style.top = `${cy + (Math.random() - 0.5) * 18}%`;
    p.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
    p.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
    p.style.color = [app.state.accColor, '#ff9dd0', '#6ff7f2', '#fff2a6'][i % 4];
    layer.appendChild(p);
    setTimeout(() => p.remove(), 820);
  }
}

function seedAmbientSparkles() {
  const field = document.getElementById('sparkle-field');
  if (!field) return;
  const glyphs = ['✦', '✧', '★', '·'];
  for (let i = 0; i < 24; i++) {
    const s = document.createElement('span');
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.fontSize = `${9 + Math.random() * 12}px`;
    s.style.animationDelay = `${(Math.random() * 4.5).toFixed(2)}s`;
    s.style.animationDuration = `${3.2 + Math.random() * 3.8}s`;
    field.appendChild(s);
  }
}

function scheduleBlink() {
  clearTimeout(app.blinkTimer);
  app.blinkTimer = setTimeout(() => {
    const svg = document.querySelector('#doll-mount .doll-svg');
    if (svg) {
      svg.classList.add('is-blinking');
      setTimeout(() => svg.classList.remove('is-blinking'), 155);
    }
    scheduleBlink();
  }, 2800 + Math.random() * 3400);
}

function renderDoll(animate = false) {
  const mount = document.getElementById('doll-mount');
  const frame = document.getElementById('stage-frame');
  const backdrop = document.getElementById('stage-backdrop');
  if (!mount || !frame || !backdrop) return;

  frame.classList.toggle('is-zoomed', app.zoom);
  const bg = BACKGROUNDS.find((b) => b.id === app.state.bgId) || BACKGROUNDS[0];
  backdrop.style.backgroundImage = `url('${bg.src}'), ${bg.fallback}`;

  mount.innerHTML = renderDollSVG(app.state, { uid: 'stage-doll', zoom: app.zoom });
  if (animate) {
    const svg = mount.querySelector('.doll-svg');
    if (svg) {
      svg.classList.remove('pop-flash');
      void svg.offsetWidth;
      svg.classList.add('pop-flash');
    }
  }
}

function renderCharacters() {
  const list = document.getElementById('character-list');
  const bio = document.getElementById('character-bio');
  if (!list || !bio) return;

  list.innerHTML = CHARACTERS.map((ch) => `
    <button class="char-btn ${ch.id === app.characterId ? 'is-active' : ''}"
            data-char="${ch.id}"
            style="--char-accent: ${ch.accent}"
            type="button">
      <span class="char-avatar" style="background: linear-gradient(135deg, ${ch.accent}44, #1b0d29)">${ch.badge}</span>
      <span>
        <span class="char-name">${ch.name}</span>
        <span class="char-role">${ch.heritage.split(' ')[0]}</span>
      </span>
    </button>
  `).join('');

  const active = CHARACTERS.find((c) => c.id === app.characterId) || CHARACTERS[0];
  bio.innerHTML = `
    <strong>${active.badge} ${active.name}</strong>
    ${active.title}
    <em>"${active.quote}"</em>
  `;

  list.querySelectorAll('[data-char]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = CHARACTERS.find((c) => c.id === btn.dataset.char);
      if (!ch) return;
      app.history.push(cloneState(app.state));
      app.future = [];
      app.characterId = ch.id;
      app.state = cloneState(ch.state);
      renderCharacters();
      renderDoll(true);
      renderPanel();
      renderStageHUD();
      renderHistoryButtons();
      triggerBurst();
      sound.sparkle();
      showToast(`${ch.name} stepped onto the stage!`);
    });
  });
}

function renderStageHUD() {
  const zoomBtn = document.getElementById('btn-zoom');
  if (zoomBtn) {
    zoomBtn.classList.toggle('is-active', app.zoom);
    zoomBtn.textContent = app.zoom ? '🧍 Full Body View' : '🔍 Face Close-Up';
  }

  const poseGroup = document.getElementById('pose-group');
  if (poseGroup) {
    poseGroup.innerHTML = POSES.map((p) => `
      <button class="pose-btn ${app.state.pose === p.id ? 'is-active' : ''}" data-pose="${p.id}" type="button">
        ${p.icon} ${p.name}
      </button>
    `).join('');
    poseGroup.querySelectorAll('[data-pose]').forEach((btn) => {
      btn.addEventListener('click', () => updateState({ pose: btn.dataset.pose }, { sound: 'click', burst: false }));
    });
  }

  const bgSwitcher = document.getElementById('bg-switcher');
  if (bgSwitcher) {
    bgSwitcher.innerHTML = BACKGROUNDS.map((b) => `
      <button class="bg-chip ${app.state.bgId === b.id ? 'is-active' : ''}" data-bg="${b.id}" type="button">
        ${b.name}
      </button>
    `).join('');
    bgSwitcher.querySelectorAll('[data-bg]').forEach((btn) => {
      btn.addEventListener('click', () => updateState({ bgId: btn.dataset.bg }, { sound: 'click', burst: false }));
    });
  }

  const count = document.getElementById('gallery-count');
  if (count) count.textContent = String(app.gallery.length);
}

function renderHistoryButtons() {
  const undoBtn = document.getElementById('btn-undo');
  const redoBtn = document.getElementById('btn-redo');
  if (undoBtn) undoBtn.disabled = app.history.length === 0;
  if (redoBtn) redoBtn.disabled = app.future.length === 0;
}

function renderTabs() {
  document.querySelectorAll('#main-tabs .tab-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === app.tab);
  });

  const subBar = document.getElementById('subtab-bar');
  const list = SUBTABS[app.tab] || [];
  if (!list.some((s) => s.id === app.subtab)) {
    app.subtab = list[0]?.id || '';
  }

  subBar.innerHTML = list.map((s) => `
    <button class="subtab-btn ${s.id === app.subtab ? 'is-active' : ''}" data-sub="${s.id}" type="button">
      ${s.label}
    </button>
  `).join('');

  subBar.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.subtab = btn.dataset.sub;
      sound.click();
      renderTabs();
      renderPanel();
    });
  });
}

function swatchSection(title, palette, selectedHex, onPick) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<h3 class="panel-block-title">${title}</h3>`;
  const row = document.createElement('div');
  row.className = 'swatch-row';

  palette.forEach((sw) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `swatch-btn ${(selectedHex || '').toLowerCase() === sw.hex.toLowerCase() ? 'is-active' : ''}`;
    b.style.background = sw.hex;
    b.title = sw.name;
    b.addEventListener('click', () => onPick(sw.hex));
    row.appendChild(b);
  });

  const picker = document.createElement('input');
  picker.type = 'color';
  picker.className = 'color-input';
  picker.value = selectedHex || '#e63c8c';
  picker.title = 'Custom color';
  picker.addEventListener('input', (e) => {
    app.state[onPick.key || ''] = e.target.value;
    onPick(e.target.value, true);
  });
  row.appendChild(picker);

  wrap.appendChild(row);
  return wrap;
}

function skinSwatchSection() {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<h3 class="panel-block-title">Monster Skin Tone</h3>`;
  const row = document.createElement('div');
  row.className = 'swatch-row';
  SWATCH_PALETTES.skin.forEach((sk) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `swatch-btn ${app.state.skinId === sk.id ? 'is-active' : ''}`;
    b.style.background = sk.hex;
    b.title = sk.name;
    b.addEventListener('click', () => updateState({ skinId: sk.id }, { sound: 'makeup' }));
    row.appendChild(b);
  });
  wrap.appendChild(row);
  return wrap;
}

function optionGridSection(title, items, activeId, onPick) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<h3 class="panel-block-title">${title}</h3>`;
  const grid = document.createElement('div');
  grid.className = 'option-grid';
  items.forEach((item) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `option-card ${item.id === activeId ? 'is-active' : ''}`;
    const tagText = (item.tags || []).slice(0, 2).join(' · ') || 'Custom';
    b.innerHTML = `<span class="option-name">${item.name}</span><span class="option-tags">${tagText}</span>`;
    b.addEventListener('click', () => onPick(item.id));
    grid.appendChild(b);
  });
  wrap.appendChild(grid);
  return wrap;
}

function toggleRow(label, isOn, onToggle) {
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'toggle-row';
  row.innerHTML = `<span>${label}</span><span class="toggle-switch ${isOn ? 'is-on' : ''}"></span>`;
  row.addEventListener('click', onToggle);
  return row;
}

function accGridSection(title, items) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<h3 class="panel-block-title">${title}</h3>`;
  const grid = document.createElement('div');
  grid.className = 'acc-grid';
  const activeSet = new Set(app.state.accessories || []);
  items.forEach((item) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `acc-btn ${activeSet.has(item.id) ? 'is-active' : ''}`;
    b.innerHTML = `<span class="acc-icon">${item.icon}</span><span>${item.name}</span>`;
    b.addEventListener('click', () => toggleAccessory(item.id));
    grid.appendChild(b);
  });
  wrap.appendChild(grid);
  return wrap;
}

function renderPanel() {
  const container = document.getElementById('panel-content');
  if (!container) return;
  container.innerHTML = '';
  const s = app.state;
  const pickColor = (key, soundType = 'makeup') => {
    const fn = (hex, live = false) => {
      if (live) {
        app.state[key] = hex;
        renderDoll(false);
        return;
      }
      updateState({ [key]: hex }, { sound: soundType, burst: false });
    };
    fn.key = key;
    return fn;
  };

  if (app.tab === 'makeup') {
    if (app.subtab === 'eyes') {
      container.appendChild(optionGridSection('Eye & Pupil Style', EYE_STYLES, s.eyeStyle, (id) => updateState({ eyeStyle: id }, { sound: 'makeup' })));
      container.appendChild(swatchSection('Left Iris Color', SWATCH_PALETTES.eyes, s.eyeColor, pickColor('eyeColor')));
      container.appendChild(toggleRow('Heterochromia (Two Eye Colors)', s.heterochromia, () => updateState({ heterochromia: !s.heterochromia }, { sound: 'makeup' })));
      if (s.heterochromia) {
        container.appendChild(swatchSection('Right Iris Color', SWATCH_PALETTES.eyes, s.eyeColorRight, pickColor('eyeColorRight')));
      }
      container.appendChild(optionGridSection('Eyeliner & Lashes', EYELINERS, s.eyelinerId, (id) => updateState({ eyelinerId: id }, { sound: 'makeup' })));
      container.appendChild(optionGridSection('Eyebrows', BROWS, s.browId, (id) => updateState({ browId: id }, { sound: 'makeup' })));
      container.appendChild(swatchSection('Brow Shade', SWATCH_PALETTES.hair, s.browColor, pickColor('browColor')));
    } else if (app.subtab === 'shadow') {
      container.appendChild(optionGridSection('Eyeshadow Blend', EYESHADOWS, s.eyeshadowId, (id) => updateState({ eyeshadowId: id }, { sound: 'makeup' })));
      container.appendChild(swatchSection('Shadow Pigment', SWATCH_PALETTES.eyeshadow, s.eyeshadowColor, pickColor('eyeshadowColor')));
    } else if (app.subtab === 'lips') {
      container.appendChild(optionGridSection('Lip Finish & Shape', LIP_STYLES, s.lipId, (id) => updateState({ lipId: id }, { sound: 'makeup' })));
      container.appendChild(swatchSection('Lipstick Shade', SWATCH_PALETTES.lips, s.lipColor, pickColor('lipColor')));
      container.appendChild(toggleRow('Cute Vampire Fangs', s.fangs, () => updateState({ fangs: !s.fangs }, { sound: 'makeup' })));
    } else if (app.subtab === 'blush') {
      container.appendChild(optionGridSection('Blush & Highlight', BLUSH_STYLES, s.blushId, (id) => updateState({ blushId: id }, { sound: 'makeup' })));
      container.appendChild(swatchSection('Blush Tint', SWATCH_PALETTES.blush, s.blushColor, pickColor('blushColor')));
      container.appendChild(optionGridSection('Monster Marks & Gems', FACE_MARKS, s.mark, (id) => updateState({ mark: id }, { sound: 'makeup' })));
    } else if (app.subtab === 'skin') {
      container.appendChild(skinSwatchSection());
      container.appendChild(optionGridSection('Monster Ears & Bolts', EAR_TYPES, s.earType, (id) => updateState({ earType: id })));
    }
  } else if (app.tab === 'hair') {
    if (app.subtab === 'style') {
      container.appendChild(optionGridSection('Hairstyles', HAIRSTYLES, s.hairId, (id) => updateState({ hairId: id })));
      container.appendChild(swatchSection('Quick Highlight Streak', SWATCH_PALETTES.hair, s.hairStreak, pickColor('hairStreak', 'click')));
    } else {
      container.appendChild(swatchSection('Base Hair Color', SWATCH_PALETTES.hair, s.hairColor, pickColor('hairColor', 'click')));
      container.appendChild(swatchSection('Streak & Highlight Color', SWATCH_PALETTES.hair, s.hairStreak, pickColor('hairStreak', 'click')));
    }
  } else if (app.tab === 'outfits') {
    if (app.subtab === 'dresses') {
      container.appendChild(optionGridSection('Showstopper Dresses', DRESSES, s.dressId, (id) => updateState({ dressId: id })));
      if (s.dressId !== 'none') {
        container.appendChild(swatchSection('Dress Main Color', SWATCH_PALETTES.outfit, s.dressColor, pickColor('dressColor', 'click')));
        container.appendChild(swatchSection('Dress Trim & Accent', SWATCH_PALETTES.outfit, s.dressAccent, pickColor('dressAccent', 'click')));
      }
    } else if (app.subtab === 'tops') {
      container.appendChild(optionGridSection('Tops & Jackets', TOPS, s.dressId === 'none' ? s.topId : '', (id) => updateState({ topId: id, dressId: 'none' })));
      container.appendChild(swatchSection('Top Main Color', SWATCH_PALETTES.outfit, s.topColor, pickColor('topColor', 'click')));
      container.appendChild(swatchSection('Top Accent Color', SWATCH_PALETTES.outfit, s.topAccent, pickColor('topAccent', 'click')));
    } else {
      container.appendChild(optionGridSection('Skirts, Shorts & Pants', BOTTOMS, s.dressId === 'none' ? s.bottomId : '', (id) => updateState({ bottomId: id, dressId: 'none' })));
      container.appendChild(swatchSection('Bottom Main Color', SWATCH_PALETTES.outfit, s.bottomColor, pickColor('bottomColor', 'click')));
      container.appendChild(swatchSection('Bottom Pattern / Accent', SWATCH_PALETTES.outfit, s.bottomAccent, pickColor('bottomAccent', 'click')));
    }
  } else if (app.tab === 'shoes') {
    if (app.subtab === 'shoes') {
      container.appendChild(optionGridSection('Footwear', SHOES, s.shoeId, (id) => updateState({ shoeId: id })));
      container.appendChild(swatchSection('Shoe Main Color', SWATCH_PALETTES.outfit, s.shoeColor, pickColor('shoeColor', 'click')));
      container.appendChild(swatchSection('Sole & Strap Accent', SWATCH_PALETTES.outfit, s.shoeAccent, pickColor('shoeAccent', 'click')));
    } else {
      container.appendChild(optionGridSection('Tights & Socks', TIGHTS, s.tightsId, (id) => updateState({ tightsId: id })));
      container.appendChild(swatchSection('Tights Color', SWATCH_PALETTES.outfit, s.tightsColor, pickColor('tightsColor', 'click')));
    }
  } else if (app.tab === 'extras') {
    if (app.subtab === 'jewelry') {
      container.appendChild(accGridSection('Chokers', ACCESSORIES.filter((a) => a.slot === 'neck')));
      container.appendChild(accGridSection('Earrings', ACCESSORIES.filter((a) => a.slot === 'ear')));
      container.appendChild(accGridSection('Headpieces & Shades', ACCESSORIES.filter((a) => ['head', 'eyewear'].includes(a.slot))));
    } else {
      container.appendChild(accGridSection('Wings', ACCESSORIES.filter((a) => a.slot === 'back')));
      container.appendChild(accGridSection('Gloves & Props', ACCESSORIES.filter((a) => ['hands', 'prop'].includes(a.slot))));
    }
    container.appendChild(swatchSection('Accessory Accent Color', SWATCH_PALETTES.outfit, s.accColor, pickColor('accColor', 'click')));
  }
}

function renderChallengeBanner() {
  const banner = document.getElementById('challenge-banner');
  const title = document.getElementById('challenge-title');
  const desc = document.getElementById('challenge-desc');
  if (!banner || !title || !desc) return;

  const isChallenge = app.mode === 'challenge';
  banner.classList.toggle('is-hidden', !isChallenge);
  document.getElementById('mode-free')?.classList.toggle('is-active', !isChallenge);
  document.getElementById('mode-challenge')?.classList.toggle('is-active', isChallenge);

  if (isChallenge) {
    const ch = CHALLENGES[app.challengeIndex % CHALLENGES.length];
    title.textContent = `${ch.icon} ${ch.title}`;
    desc.textContent = `${ch.desc} Hint: ${ch.tip}`;
  }
}

function randomizeLook() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const useDress = Math.random() > 0.45;
  const hairBase = pick(SWATCH_PALETTES.hair).hex;
  const hairStreak = pick(SWATCH_PALETTES.hair.filter((c) => c.hex !== hairBase)).hex;
  const accent = pick(SWATCH_PALETTES.outfit).hex;
  const secondary = pick(SWATCH_PALETTES.outfit.filter((c) => c.hex !== accent)).hex;
  const neckAcc = pick(ACCESSORIES.filter((a) => a.slot === 'neck')).id;
  const earAcc = pick(ACCESSORIES.filter((a) => a.slot === 'ear')).id;
  const extras = [neckAcc, earAcc];
  if (Math.random() > 0.45) extras.push(pick(ACCESSORIES.filter((a) => a.slot === 'head')).id);
  if (Math.random() > 0.55) extras.push(pick(ACCESSORIES.filter((a) => a.slot === 'back')).id);
  if (Math.random() > 0.5) extras.push(pick(ACCESSORIES.filter((a) => a.slot === 'prop')).id);

  updateState({
    skinId: pick(SWATCH_PALETTES.skin).id,
    earType: pick(EAR_TYPES).id,
    mark: pick(FACE_MARKS).id,
    fangs: Math.random() > 0.5,
    hairId: pick(HAIRSTYLES).id,
    hairColor: hairBase,
    hairStreak,
    browId: pick(BROWS).id,
    browColor: hairBase,
    eyeStyle: pick(EYE_STYLES).id,
    eyeColor: pick(SWATCH_PALETTES.eyes).hex,
    eyeColorRight: pick(SWATCH_PALETTES.eyes).hex,
    heterochromia: Math.random() > 0.72,
    eyeshadowId: pick(EYESHADOWS.filter((x) => x.id !== 'none')).id,
    eyeshadowColor: pick(SWATCH_PALETTES.eyeshadow).hex,
    eyelinerId: pick(EYELINERS).id,
    blushId: pick(BLUSH_STYLES.filter((x) => x.id !== 'none')).id,
    blushColor: pick(SWATCH_PALETTES.blush).hex,
    lipId: pick(LIP_STYLES).id,
    lipColor: pick(SWATCH_PALETTES.lips).hex,
    dressId: useDress ? pick(DRESSES.filter((d) => d.id !== 'none')).id : 'none',
    dressColor: accent,
    dressAccent: secondary,
    topId: pick(TOPS).id,
    topColor: accent,
    topAccent: secondary,
    bottomId: pick(BOTTOMS).id,
    bottomColor: secondary,
    bottomAccent: accent,
    tightsId: pick(TIGHTS).id,
    tightsColor: secondary,
    shoeId: pick(SHOES).id,
    shoeColor: secondary,
    shoeAccent: accent,
    accessories: extras,
    accColor: accent,
    pose: pick(POSES).id
  });
  showToast('🎲 Fresh spooky-chic look served!');
}

function saveCurrentLook() {
  const ch = CHARACTERS.find((c) => c.id === app.characterId);
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: ch?.name || 'Ghoul',
    createdAt: new Date().toLocaleDateString(),
    state: cloneState(app.state)
  };
  app.gallery.unshift(entry);
  saveGallery();
  renderStageHUD();
  sound.camera();
  showToast('♥ Saved to your Haunted Lookbook!');
}

function renderGalleryModal() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  if (app.gallery.length === 0) {
    grid.innerHTML = `<div class="empty-state">No saved looks yet! Style a ghoul and hit <strong>♥ Save Look</strong> to start your collection.</div>`;
    return;
  }

  grid.innerHTML = app.gallery.map((item, idx) => `
    <div class="gallery-item" data-load="${item.id}">
      <div class="gallery-thumb">${renderDollSVG(item.state, { uid: `gal-${idx}` })}</div>
      <div class="gallery-item-meta">
        <span><strong>${item.name}</strong></span>
        <button class="gallery-del" data-del="${item.id}" type="button" title="Delete">🗑</button>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-load]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-del]')) return;
      const found = app.gallery.find((g) => g.id === card.dataset.load);
      if (!found) return;
      app.history.push(cloneState(app.state));
      app.state = cloneState(found.state);
      closeModal('modal-gallery');
      renderDoll(true);
      renderPanel();
      renderStageHUD();
      sound.sparkle();
      showToast(`Loaded ${found.name}'s saved look!`);
    });
  });

  grid.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      app.gallery = app.gallery.filter((g) => g.id !== btn.dataset.del);
      saveGallery();
      renderStageHUD();
      renderGalleryModal();
      sound.click();
    });
  });
}

function openModal(id) {
  document.getElementById(id)?.classList.remove('is-hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('is-hidden');
}

function judgeLook() {
  const ch = CHALLENGES[app.challengeIndex % CHALLENGES.length];
  const result = scoreOutfit(app.state, ch);
  document.getElementById('score-theme-label').textContent = `${ch.icon} ${ch.title.toUpperCase()}`;
  document.getElementById('score-stars').textContent = '★'.repeat(result.stars) + '☆'.repeat(5 - result.stars);
  document.getElementById('score-value').textContent = String(result.score);
  document.getElementById('score-rank').textContent = result.rank;
  document.getElementById('score-comment').textContent = result.comment;
  const tagsEl = document.getElementById('score-tags');
  tagsEl.innerHTML = result.matchedTags.length
    ? result.matchedTags.map((t) => `<span class="score-tag">#${t}</span>`).join('')
    : `<span class="score-tag">#freestyle</span>`;
  openModal('modal-score');
  sound.fanfare(result.stars);
}

async function downloadSnapshot() {
  showToast('📸 Developing your photo...');
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');

  // Rich fallback gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 900, 1200);
  grad.addColorStop(0, '#3a144e');
  grad.addColorStop(0.5, '#1d0d2e');
  grad.addColorStop(1, '#10071a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1200);

  // Attempt to paint backdrop image (skip gracefully if cross-origin restricted)
  const bg = BACKGROUNDS.find((b) => b.id === app.state.bgId) || BACKGROUNDS[0];
  try {
    const bgImg = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = bg.src;
    });
    const ratio = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
    const w = bgImg.width * ratio;
    const h = bgImg.height * ratio;
    ctx.drawImage(bgImg, (canvas.width - w) / 2, canvas.height - h, w, h);
  } catch {
    // Keep gradient fallback
  }

  // Soft vignette
  const vig = ctx.createRadialGradient(450, 560, 160, 450, 600, 720);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,3,18,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 900, 1200);

  // Render crisp SVG doll
  const svgString = renderDollSVG(app.state, { uid: 'export-doll', zoom: false });
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  try {
    const dollImg = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    ctx.drawImage(dollImg, 90, 42, 720, 1140);
  } finally {
    URL.revokeObjectURL(url);
  }

  // Stylish postcard caption
  const ch = CHARACTERS.find((c) => c.id === app.characterId);
  ctx.fillStyle = 'rgba(20, 8, 34, 0.72)';
  ctx.fillRect(28, 1114, 844, 58);
  ctx.strokeStyle = 'rgba(240, 72, 154, 0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 1114, 844, 58);
  ctx.fillStyle = '#fff5fb';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText(`Fang & Glam  •  ${ch?.name || 'Ghoul'}`, 52, 1152);
  ctx.fillStyle = '#ff9dd0';
  ctx.font = 'bold 18px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(bg.name.toUpperCase(), 848, 1151);

  try {
    const link = document.createElement('a');
    link.download = `fang-and-glam-${(ch?.name || 'look').toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    sound.camera();
    showToast('✨ Photo PNG downloaded!');
  } catch {
    // If file:// tainted canvas via bg jpg, re-export doll cleanly over gradient
    const svgOnly = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const dl = document.createElement('a');
    dl.download = `fang-and-glam-${(ch?.name || 'look').toLowerCase()}.svg`;
    dl.href = URL.createObjectURL(svgOnly);
    dl.click();
    showToast('✨ Saved crisp vector look!');
  }
}

function bindEvents() {
  // Main category tabs
  document.querySelectorAll('#main-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.tab = btn.dataset.tab;
      app.subtab = SUBTABS[app.tab][0].id;
      if (app.tab === 'makeup' && !app.zoom) {
        app.zoom = true;
        renderDoll(false);
        renderStageHUD();
      } else if (['outfits', 'shoes'].includes(app.tab) && app.zoom) {
        app.zoom = false;
        renderDoll(false);
        renderStageHUD();
      }
      sound.click();
      renderTabs();
      renderPanel();
    });
  });

  // Face zoom toggle
  document.getElementById('btn-zoom')?.addEventListener('click', () => {
    app.zoom = !app.zoom;
    sound.click();
    renderDoll(true);
    renderStageHUD();
  });

  // Mode toggle
  document.getElementById('mode-free')?.addEventListener('click', () => {
    app.mode = 'free';
    sound.click();
    renderChallengeBanner();
  });
  document.getElementById('mode-challenge')?.addEventListener('click', () => {
    app.mode = 'challenge';
    sound.sparkle();
    renderChallengeBanner();
  });

  // Challenge actions
  document.getElementById('btn-next-theme')?.addEventListener('click', () => {
    app.challengeIndex = (app.challengeIndex + 1) % CHALLENGES.length;
    sound.click();
    renderChallengeBanner();
  });
  document.getElementById('btn-submit-look')?.addEventListener('click', judgeLook);
  document.getElementById('btn-score-save')?.addEventListener('click', saveCurrentLook);
  document.getElementById('btn-score-retry')?.addEventListener('click', () => closeModal('modal-score'));
  document.getElementById('btn-score-next')?.addEventListener('click', () => {
    closeModal('modal-score');
    app.challengeIndex = (app.challengeIndex + 1) % CHALLENGES.length;
    renderChallengeBanner();
    sound.sparkle();
  });

  // Undo / Redo / Shuffle / Sound / Save / Download / Gallery
  document.getElementById('btn-undo')?.addEventListener('click', () => {
    if (!app.history.length) return;
    app.future.push(cloneState(app.state));
    app.state = app.history.pop();
    renderDoll(true);
    renderPanel();
    renderStageHUD();
    renderHistoryButtons();
    sound.click();
  });
  document.getElementById('btn-redo')?.addEventListener('click', () => {
    if (!app.future.length) return;
    app.history.push(cloneState(app.state));
    app.state = app.future.pop();
    renderDoll(true);
    renderPanel();
    renderStageHUD();
    renderHistoryButtons();
    sound.click();
  });
  document.getElementById('btn-random')?.addEventListener('click', randomizeLook);
  document.getElementById('btn-sound')?.addEventListener('click', (e) => {
    const muted = sound.toggleMute();
    e.currentTarget.textContent = muted ? '🔇' : '🔊';
    showToast(muted ? 'Sound muted' : 'Sound on ✨');
  });
  document.getElementById('btn-save-look')?.addEventListener('click', saveCurrentLook);
  document.getElementById('btn-download')?.addEventListener('click', downloadSnapshot);
  document.getElementById('btn-gallery')?.addEventListener('click', () => {
    renderGalleryModal();
    openModal('modal-gallery');
    sound.click();
  });

  // Modal close buttons & backdrop clicks
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', () => bd.closest('.modal')?.classList.add('is-hidden'));
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      document.getElementById('btn-undo')?.click();
    } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
      e.preventDefault();
      document.getElementById('btn-redo')?.click();
    } else if (e.key === 'Escape') {
      document.querySelectorAll('.modal').forEach((m) => m.classList.add('is-hidden'));
    }
  });
}

function init() {
  if (location.hash === '#challenge') {
    app.mode = 'challenge';
  } else if (location.hash === '#makeup') {
    app.tab = 'makeup';
    app.subtab = 'eyes';
    app.zoom = true;
  }
  seedAmbientSparkles();
  renderCharacters();
  renderChallengeBanner();
  renderTabs();
  renderPanel();
  renderStageHUD();
  renderHistoryButtons();
  renderDoll(false);
  bindEvents();
  scheduleBlink();
}

init();
