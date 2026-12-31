import { defineElements } from './elements.js';
import { create } from './controller.js';
import { renderMath } from './math.js';
import { ensureStyles } from './styles.js';

defineElements();
ensureStyles();

export const version = '1.0.0';
export { create, renderMath, ensureStyles };

const api = { version, create, renderMath, ensureStyles };
if (typeof globalThis !== 'undefined') {
  globalThis.LibreScienceSimulate = api;
}
export default api;
