import assert from 'node:assert/strict';
import test from 'node:test';
import { GAME_DAYS, HOURS, isOver, isSoon, lookAhead, newGame, openJobs, play, playOut, price, score, worstFirst } from '../lib/game.ts';

const numbers = Array.from({ length: 200 }, (_, index) => index + 1);

test('everybody gets the same game on the same day', () => {
  assert.deepEqual(newGame(12), newGame(12));
  assert.notDeepEqual(newGame(12).jobs, newGame(13).jobs);
});

test('a problem costs 1 hour less before it arrives', () => {
  const game = newGame(3);
  const job = openJobs(game).find((candidate) => isSoon(game, candidate))!;
  assert.equal(price(game, job), job.hours - 1);
});

test('nobody can work more hours than the day has', () => {
  let game = newGame(5);
  for (const { id } of openJobs(game)) game = play(game, { type: 'do', id });
  assert.ok(game.hours >= 0);
  const used = game.done.reduce((sum, done) => {
    const job = game.jobs.find(({ id }) => id === done.id)!;
    return sum + job.hours - (done.early ? 1 : 0);
  }, 0);
  assert.equal(used, HOURS - game.hours);
});

test('a job cannot be done twice and a finished game does not change', () => {
  const game = newGame(7);
  const job = openJobs(game).find((candidate) => price(game, candidate) <= 2);
  if (job) {
    const once = play(game, { type: 'do', id: job.id });
    assert.equal(play(once, { type: 'do', id: job.id }), once);
  }
  const over = playOut(game, () => ({ type: 'sleep' }));
  assert.ok(isOver(over));
  assert.equal(over.history.length, GAME_DAYS + 1);
  assert.equal(play(over, { type: 'sleep' }), over);
});

test('looking ahead wins most games, and doing nothing loses', () => {
  const wins = numbers.filter((number) => {
    const start = newGame(number);
    return score(playOut(start, lookAhead)) > score(playOut(start, worstFirst));
  });
  assert.ok(wins.length >= 160, `${wins.length} of 200`);
  for (const number of numbers) {
    const start = newGame(number);
    assert.ok(score(playOut(start, () => ({ type: 'sleep' }))) <= score(playOut(start, worstFirst)));
  }
});
