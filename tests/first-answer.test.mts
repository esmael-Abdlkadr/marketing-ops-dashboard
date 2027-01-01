import assert from 'node:assert/strict';
import test from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { firstAnswer } from '../lib/ai/first-answer.ts';

const hangs = () => sleep(500, 'too late');

test('a model that hangs leaves time for the backup', async () => {
  assert.equal(await firstAnswer([hangs, async () => 'backup'], 30), 'backup');
});

test('the backup is not asked when the first model answers', async () => {
  let asked = false;
  const backup = async () => {
    asked = true;
    return 'backup';
  };
  assert.equal(await firstAnswer([async () => 'first', backup], 30), 'first');
  assert.equal(asked, false);
});

test('the last problem is reported when nobody answers', async () => {
  await assert.rejects(firstAnswer([hangs, () => Promise.reject(new Error('no quota'))], 30), /no quota/);
});
