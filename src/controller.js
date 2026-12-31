import { renderMath } from './math.js';

function readInitial(el) {
  const tag = el.tagName.toLowerCase();
  if (tag === 'lss-toggle') return !!el.value;
  if (tag === 'lss-slider' || tag === 'lss-stepper' || tag === 'lss-drag-surface') return Number(el.value) || 0;
  return el.value;
}

export function create({ root = document, state = {} } = {}) {
  const listeners = new Map();
  const controls = [...root.querySelectorAll('lss-stage, lss-button, lss-slider, lss-toggle, lss-select, lss-segmented, lss-stepper, lss-tabs, lss-drag-surface, lss-readout, lss-math')]
    .filter((el) => el.tagName.toLowerCase() !== 'lss-stage');
  const named = controls.filter((el) => el.tagName.toLowerCase() !== 'lss-button' && el.hasAttribute('name'));
  const readouts = controls.filter((el) => el.tagName.toLowerCase() === 'lss-readout');

  const store = { ...state };
  for (const el of named) {
    const name = el.getAttribute('name');
    if (!(name in store)) store[name] = readInitial(el);
    else el.value = store[name];
  }
  const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let model = null;
  let running = false;
  let raf = 0;
  let last = 0;
  let dirty = true;

  function emitSim(type, detail) {
    for (const fn of listeners.get(type) ?? []) fn(detail, store);
  }

  function updateReadouts() {
    for (const r of readouts) {
      const name = r.getAttribute('name');
      if (name && name in store) r.value = store[name];
    }
  }

  function draw() {
    if (model && typeof model.draw === 'function') model.draw(store);
    updateReadouts();
    dirty = false;
  }

  function tick(ts) {
    if (!running) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts;
    if (model && typeof model.step === 'function') model.step(store, dt);
    if (dirty || (model && typeof model.step === 'function')) draw();
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    if (reduced.matches || !model || typeof model.step !== 'function') { draw(); return; }
    running = true; last = 0;
    raf = requestAnimationFrame(tick);
    emitSim('play', { running });
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    emitSim('pause', { running });
  }

  function set(name, value) {
    store[name] = value;
    for (const el of named) if (el.getAttribute('name') === name) el.value = value;
    dirty = true;
    emitSim('change', { name, value });
    draw();
  }

  function on(type, fn) {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(fn);
    return () => { listeners.set(type, (listeners.get(type) ?? []).filter((f) => f !== fn)); };
  }

  function onRoot(e) {
    const d = e.detail ?? {};
    const tag = e.target?.tagName?.toLowerCase();
    if (e.type === 'lss-change') {
      if (d.name) { store[d.name] = d.value; emitSim('change', d); dirty = true; draw(); }
    } else if (e.type === 'lss-drag') {
      if (d.name) {
        const el = named.find((n) => n.getAttribute('name') === d.name);
        const mode = el?.getAttribute('mode') ?? 'value';
        if (mode === 'value') {
          store[d.name] = Number(store[d.name] ?? 0) + Number(d.dx ?? 0);
        } else {
          store[d.name] = Number(d.dx ?? 0);
          store[`${d.name}Y`] = Number(d.dy ?? 0);
        }
        emitSim('drag', { ...d, value: store[d.name] });
        dirty = true; draw();
      }
    } else if (e.type === 'lss-action') {
      if (d.action === 'toggle') { running ? stop() : start(); }
      else if (d.action === 'reset') reset();
      else if (d.action === 'step' && model?.step) { model.step(store, 1 / 60); dirty = true; draw(); }
      emitSim('action', d);
    }
  }

  root.addEventListener('lss-change', onRoot);
  root.addEventListener('lss-drag', onRoot);
  root.addEventListener('lss-action', onRoot);

  function modelInit(m) {
    model = m;
    if (typeof model.init === 'function') model.init(store);
    for (const el of named) {
      const name = el.getAttribute('name');
      if (name in store) el.value = store[name];
    }
    dirty = true;
    draw();
    if (model && typeof model.step === 'function' && !reduced.matches) start();
    return api;
  }

  function reset() {
    if (model && typeof model.init === 'function') model.init(store);
    for (const el of named) {
      const name = el.getAttribute('name');
      if (name in store) { el.value = store[name]; if (typeof el.requestUpdate === 'function') el.requestUpdate(); }
    }
    dirty = true;
    draw();
    emitSim('reset', {});
  }

  const api = {
    state: store,
    set,
    get: (name) => store[name],
    on,
    model: modelInit,
    start,
    stop,
    toggle: () => (running ? stop() : start()),
    reset,
    refresh: () => { dirty = true; draw(); },
    typesetMath: (el = root) => renderMath(el),
  };
  renderMath(root);
  return api;
}
