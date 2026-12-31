export const BASE_CSS = `
:root{--lss-ink:#202122;--lss-muted:#54595d;--lss-bg:#f8f9fa;--lss-panel:#fff;--lss-border:#a2a9b1;--lss-accent:#2e7d6f;--lss-radius:6px;--lss-font:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;--lss-mono:ui-monospace,SFMono-Regular,Menlo,monospace}
lss-stage{display:block;box-sizing:border-box;width:100%;padding-bottom:26px}
.lss-controls{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;margin-top:10px;font:14px/1.4 var(--lss-font);color:var(--lss-ink)}
lss-button, lss-toggle, lss-select, lss-segmented, lss-stepper, lss-slider, lss-drag-surface, lss-readout, lss-math{display:inline-flex;align-items:center;gap:6px;font:14px/1.4 var(--lss-font);color:var(--lss-ink)}
.lss-label{color:var(--lss-muted)}
button.lss-btn{font:inherit;padding:5px 12px;border:1px solid var(--lss-border);border-radius:var(--lss-radius);background:var(--lss-panel);color:var(--lss-ink);cursor:pointer}
button.lss-btn:hover{background:var(--lss-bg)}
button.lss-btn:focus-visible,input:focus-visible,select:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--lss-accent);outline-offset:2px}
input[type=range]{width:160px;accent-color:var(--lss-accent)}
select.lss-select{font:inherit;padding:4px 6px;border:1px solid var(--lss-border);border-radius:var(--lss-radius);background:var(--lss-panel);color:var(--lss-ink)}
.lss-seg{display:inline-flex;border:1px solid var(--lss-border);border-radius:var(--lss-radius);overflow:hidden}
.lss-seg button{font:inherit;padding:4px 10px;border:0;border-right:1px solid var(--lss-border);background:var(--lss-panel);color:var(--lss-ink);cursor:pointer}
.lss-seg button:last-child{border-right:0}
.lss-seg button[aria-pressed=true]{background:var(--lss-accent);color:#fff}
.lss-readout-value{font-family:var(--lss-mono);font-weight:600}
.lss-value{color:var(--lss-muted);font-family:var(--lss-mono)}
lss-drag-surface{padding:4px 8px;border:1px dashed var(--lss-border);border-radius:var(--lss-radius);cursor:grab;touch-action:none}
lss-drag-surface:active{cursor:grabbing}
.lss-math-block{display:block;text-align:center;margin:6px 0}
`;
let injected = false;
export function ensureStyles() {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  if (document.getElementById('lss-base-style')) return;
  const style = document.createElement('style');
  style.id = 'lss-base-style';
  style.textContent = BASE_CSS;
  document.head.appendChild(style);
}
