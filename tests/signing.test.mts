import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sign, verify } from '../lib/signing.ts';

const ID = '3f2b8c1e-5d4a-4b6f-9a7c-0123456789ab';
const OTHER = '9f2b8c1e-5d4a-4b6f-9a7c-0123456789ab';

test('a signed key gives back its workspace', () => {
  assert.equal(verify('webhook', sign('webhook', ID, 'secret'), 'secret'), ID);
});

test('a changed, foreign or missing key is refused', () => {
  const [, proof] = sign('webhook', ID, 'secret').split('.');
  assert.equal(verify('webhook', `${OTHER}.${proof}`, 'secret'), null);
  assert.equal(verify('webhook', sign('webhook', ID, 'other'), 'secret'), null);
  assert.equal(verify('webhook', ID, 'secret'), null);
  assert.equal(verify('webhook', '', 'secret'), null);
  assert.equal(verify('webhook', null, 'secret'), null);
  assert.equal(verify('webhook', `x' or 1=1.${proof}`, 'secret'), null);
});

test('a webhook key does not open a session', () => {
  assert.equal(verify('session', sign('webhook', ID, 'secret'), 'secret'), null);
});
