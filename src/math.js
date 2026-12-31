function parseMathNodes(root) {
  return root.querySelectorAll('lss-math,[data-math]');
}

export function renderMath(root = document) {
  const katex = globalThis.katex;
  for (const el of parseMathNodes(root)) {
    const tex = el.tagName.toLowerCase() === 'lss-math' ? el.getAttribute('tex') ?? '' : el.textContent ?? '';
    if (!tex.trim()) continue;
    const display = el.tagName.toLowerCase() === 'lss-math'
      ? el.getAttribute('display') === 'block'
      : el.getAttribute('data-math') === 'block';
    if (!katex || typeof katex.render !== 'function') {
      el.textContent = tex;
      continue;
    }
    const target = document.createElement('span');
    target.className = display ? 'lss-math-block' : 'lss-math-inline';
    try {
      katex.render(tex, target, { displayMode: display, throwOnError: false });
    } catch {
      target.textContent = tex;
    }
    el.replaceChildren(target);
  }
}
