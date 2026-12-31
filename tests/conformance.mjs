import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const bundle = readFileSync(`dist/lssim-${JSON.parse(readFileSync('package.json','utf8')).version}.js`, 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.setContent(`<!doctype html><meta charset="utf-8"><lss-stage width="720" height="520">
  <lss-slider name="phi" label="phi" min="0" max="360" step="10" value="180" unit="°"></lss-slider>
  <lss-button name="play" action="toggle" label="Pause"></lss-button>
  <lss-readout name="phi" precision="0" unit="°" label="angle"></lss-readout>
</lss-stage>`);
await page.addScriptTag({ content: bundle });
await page.evaluate(() => {
  window.__sim = window.LibreScienceSimulate.create({ root: document.querySelector('lss-stage') });
  window.__sim.model({ draw(s) { window.__lastDraw = { ...s }; } });
});
const hasGlobal = await page.evaluate(() => typeof window.LibreScienceSimulate === 'object' && window.LibreScienceSimulate.version === '1.0.0');
assert.ok(hasGlobal, 'global LibreScienceSimulate exists with version');
const readout = await page.textContent('lss-readout');
assert.match(readout, /180/);
await page.evaluate(() => { window.__sim.set('phi', 90); });
assert.match(await page.textContent('lss-readout'), /90/);
const statePhi = await page.evaluate(() => window.__sim.state.phi);
assert.equal(statePhi, 90);
await page.keyboard.press('Tab');
const changed = await page.evaluate(() => new Promise((resolve) => {
  const sl = document.querySelector('lss-slider');
  sl.addEventListener('lss-change', () => resolve(true), { once: true });
  sl.value = 45;
  sl.dispatchEvent(new CustomEvent('lss-change', { bubbles: true, detail: { name: 'phi', value: 45 } }));
}));
assert.equal(changed, true);
assert.equal(await page.evaluate(() => window.__sim.state.phi), 45);
assert.equal(errors.length, 0, errors.join('\n'));
await browser.close();
console.log('conformance: ok');
