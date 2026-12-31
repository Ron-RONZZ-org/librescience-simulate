import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const contract = JSON.parse(readFileSync('contract.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

test('contract kitVersion matches package version', () => {
  assert.equal(contract.kitVersion, pkg.version);
});

test('every element has a role and an attributes map', () => {
  for (const [tag, spec] of Object.entries(contract.elements)) {
    assert.ok(tag.startsWith('lss-'), tag);
    assert.ok(spec.role, tag);
    assert.equal(typeof spec.attributes, 'object', tag);
  }
});

test('control elements declare lss-change/lss-drag and a name attribute', () => {
  for (const [tag, spec] of Object.entries(contract.elements)) {
    if (spec.role === 'control') {
      assert.ok('name' in spec.attributes, tag);
      assert.ok(spec.events.length > 0 || tag === 'lss-button', tag);
    }
  }
});

test('no forbidden global alias in contract', () => {
  assert.ok(!JSON.stringify(contract).includes('LSSim'));
});
