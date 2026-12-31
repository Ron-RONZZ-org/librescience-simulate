import { LitElement, html, nothing } from 'lit';
import { ensureStyles } from './styles.js';
import { renderMath } from './math.js';

function emit(el, type, detail) {
  el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
}

class LssBase extends LitElement {
  createRenderRoot() { return this; }
  connectedCallback() { super.connectedCallback(); ensureStyles(); }
}

export class LssStage extends LssBase {
  static properties = { width: { type: Number }, height: { type: Number }, label: { type: String } };
  connectedCallback() {
    super.connectedCallback();
    if (this.width && this.height) this.style.aspectRatio = `${this.width} / ${this.height}`;
  }
  render() {
    return html`<div class="lss-stage-inner" role="group" aria-label=${this.label ?? nothing}><slot></slot></div>`;
  }
}

export class LssButton extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, action: { type: String }, key: { type: String }, disabled: { type: Boolean } };
  connectedCallback() {
    super.connectedCallback();
    if (!this.action) this.action = 'custom';
    this.addEventListener('keydown', (e) => {
      if (this.key && e.key.toLowerCase() === this.key.toLowerCase()) { e.preventDefault(); this.activate(); }
    });
  }
  activate() {
    if (this.disabled) return;
    emit(this, 'lss-action', { action: this.action, name: this.name ?? '' });
  }
  render() {
    return html`<button class="lss-btn" type="button" ?disabled=${this.disabled} @click=${this.activate}
      aria-label=${this.label ?? this.name ?? nothing}>${this.label ?? ''}</button>`;
  }
}

export class LssSlider extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, min: { type: Number }, max: { type: Number }, step: { type: Number }, value: { type: Number }, unit: { type: String }, disabled: { type: Boolean } };
  connectedCallback() { super.connectedCallback(); if (!Number.isFinite(this.min)) this.min = 0; if (!Number.isFinite(this.max)) this.max = 100; if (!Number.isFinite(this.step)) this.step = 1; if (!Number.isFinite(this.value)) this.value = this.min; }
  onChange(e) {
    this.value = Number(e.target.value);
    emit(this, 'lss-change', { name: this.name ?? '', value: this.value });
  }
  render() {
    const id = `lss-sl-${this.name ?? Math.random().toString(36).slice(2)}`;
    return html`<label class="lss-label" for=${id}>${this.label ?? ''}</label>
      <input id=${id} type="range" min=${this.min} max=${this.max} step=${this.step} .value=${String(this.value)}
        ?disabled=${this.disabled} @input=${this.onChange} />
      <span class="lss-value">${this.value}${this.unit ?? ''}</span>`;
  }
}

export class LssToggle extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, value: { type: Boolean, reflect: true }, disabled: { type: Boolean } };
  onChange(e) {
    this.value = e.target.checked;
    emit(this, 'lss-change', { name: this.name ?? '', value: this.value });
  }
  render() {
    return html`<label><input type="checkbox" .checked=${!!this.value} ?disabled=${this.disabled} @change=${this.onChange}
      aria-label=${this.label ?? this.name ?? nothing}> ${this.label ?? ''}</label>`;
  }
}

export class LssSelect extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, options: { type: String }, value: { type: String }, disabled: { type: Boolean } };
  onChange(e) {
    this.value = e.target.value;
    emit(this, 'lss-change', { name: this.name ?? '', value: this.value });
  }
  render() {
    const opts = Array.isArray(this.options) ? this.options : JSON.parse(this.options || '[]');
    return html`<label class="lss-label">${this.label ?? ''}
      <select class="lss-select" .value=${this.value ?? ''} ?disabled=${this.disabled} @change=${this.onChange}>
        ${opts.map((o) => html`<option value=${o.value} ?selected=${o.value === this.value}>${o.label ?? o.value}</option>`)}
      </select></label>`;
  }
}

export class LssSegmented extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, options: { type: String }, value: { type: String }, disabled: { type: Boolean } };
  choose(v) {
    if (this.disabled) return;
    this.value = v;
    emit(this, 'lss-change', { name: this.name ?? '', value: v });
  }
  render() {
    const opts = Array.isArray(this.options) ? this.options : JSON.parse(this.options || '[]');
    return html`<span class="lss-label">${this.label ?? ''}</span><span class="lss-seg" role="group">
      ${opts.map((o) => html`<button type="button" aria-pressed=${o.value === this.value} ?disabled=${this.disabled}
        @click=${() => this.choose(o.value)}>${o.label ?? o.value}</button>`)}
    </span>`;
  }
}

export class LssStepper extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, min: { type: Number }, max: { type: Number }, step: { type: Number }, value: { type: Number }, unit: { type: String }, disabled: { type: Boolean } };
  connectedCallback() { super.connectedCallback(); if (!Number.isFinite(this.min)) this.min = -Infinity; if (!Number.isFinite(this.max)) this.max = Infinity; if (!Number.isFinite(this.step)) this.step = 1; if (!Number.isFinite(this.value)) this.value = 0; }
  nudge(d) {
    if (this.disabled) return;
    const v = Math.min(this.max, Math.max(this.min, (Number(this.value) || 0) + d * this.step));
    this.value = Math.round(v * 1e9) / 1e9;
    emit(this, 'lss-change', { name: this.name ?? '', value: this.value });
  }
  render() {
    return html`<span class="lss-label">${this.label ?? ''}</span>
      <button class="lss-btn" type="button" ?disabled=${this.disabled} @click=${() => this.nudge(-1)} aria-label="decrease">−</button>
      <span class="lss-value">${this.value}${this.unit ?? ''}</span>
      <button class="lss-btn" type="button" ?disabled=${this.disabled} @click=${() => this.nudge(1)} aria-label="increase">+</button>`;
  }
}

export class LssTabs extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, options: { type: String }, value: { type: String } };
  choose(v) {
    this.value = v;
    emit(this, 'lss-change', { name: this.name ?? '', value: v });
  }
  render() {
    const opts = Array.isArray(this.options) ? this.options : JSON.parse(this.options || '[]');
    return html`<span role="tablist" aria-label=${this.label ?? this.name ?? nothing} class="lss-seg">
      ${opts.map((o) => html`<button type="button" role="tab" aria-selected=${o.value === this.value}
        @click=${() => this.choose(o.value)}>${o.label ?? o.value}</button>`)}
    </span>`;
  }
}

export class LssDragSurface extends LssBase {
  static properties = { name: { type: String }, label: { type: String }, step: { type: Number }, mode: { type: String }, min: { type: Number }, max: { type: Number }, value: { type: Number } };
  constructor() { super(); this._drag = null; }
  connectedCallback() {
    super.connectedCallback();
    this.tabIndex = 0;
    this.setAttribute('role', 'application');
    this.setAttribute('aria-label', this.label ?? this.name ?? 'drag surface');
    this.addEventListener('pointerdown', (e) => { this._drag = { x: e.clientX, y: e.clientY }; this.setPointerCapture?.(e.pointerId); });
    this.addEventListener('pointermove', (e) => {
      if (!this._drag) return;
      const dx = e.clientX - this._drag.x; const dy = e.clientY - this._drag.y;
      this._drag = { x: e.clientX, y: e.clientY };
      this._send(dx, dy);
    });
    for (const t of ['pointerup', 'pointercancel']) this.addEventListener(t, () => { this._drag = null; });
    this.addEventListener('keydown', (e) => {
      const s = Number(this.step) || 5;
      if (e.key === 'ArrowRight') { e.preventDefault(); this._send(s, 0); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); this._send(-s, 0); }
      if (e.key === 'ArrowUp') { e.preventDefault(); this._send(0, -s); }
      if (e.key === 'ArrowDown') { e.preventDefault(); this._send(0, s); }
    });
  }
  _send(dx, dy) {
    if (this.mode === 'value') {
      const v = Math.min(this.max ?? Infinity, Math.max(this.min ?? -Infinity, (Number(this.value) || 0) + dx));
      this.value = v;
    }
    emit(this, 'lss-drag', { name: this.name ?? '', dx, dy });
  }
  render() { return html`<slot></slot>`; }
}

export class LssReadout extends LssBase {
  static properties = { name: { type: String }, value: {}, precision: { type: Number }, unit: { type: String }, label: { type: String } };
  format() {
    let text;
    if (typeof this.value === 'number' && Number.isFinite(this.value)) {
      text = this.precision != null ? this.value.toFixed(this.precision) : String(Math.round(this.value * 1e4) / 1e4);
    } else text = String(this.value ?? '');
    return `${text}${this.unit ?? ''}`;
  }
  render() {
    return html`${this.label ? html`<span class="lss-label">${this.label}</span>` : nothing}<span class="lss-readout-value" data-name=${this.name ?? ''}>${this.format()}</span>`;
  }
}

export class LssMath extends LssBase {
  static properties = { tex: { type: String }, display: { type: String } };
  updated() { renderMath(this); }
  render() { return nothing; }
}

export function defineElements() {
  const defs = {
    'lss-stage': LssStage, 'lss-button': LssButton, 'lss-slider': LssSlider, 'lss-toggle': LssToggle,
    'lss-select': LssSelect, 'lss-segmented': LssSegmented, 'lss-stepper': LssStepper,
    'lss-tabs': LssTabs, 'lss-drag-surface': LssDragSurface, 'lss-readout': LssReadout, 'lss-math': LssMath,
  };
  for (const [tag, cls] of Object.entries(defs)) {
    if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, cls);
  }
}
