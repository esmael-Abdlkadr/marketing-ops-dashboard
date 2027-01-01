import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contours, fieldAt, placeCentres, type Ring } from '../lib/contours.ts';
import { pressureOf, weatherOf } from '../lib/pressure.ts';

const size = { width: 1600, height: 900 };

function inside(ring: Ring, x: number, y: number): boolean {
  let odd = false;
  ring.forEach(([ax, ay], index) => {
    const [bx, by] = ring[(index + 1) % ring.length];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
  });
  return odd;
}

test('more trouble means less pressure, between two limits', () => {
  assert.equal(pressureOf([]), 1024);
  assert.equal(pressureOf([{ level: 'urgent' }, { level: 'watch' }]), 997);
  assert.equal(pressureOf(Array(9).fill({ level: 'urgent' })), 964);
  assert.equal(pressureOf(Array(9).fill({ level: 'good' })), 1032);
  assert.deepEqual([1024, 1010, 997, 970].map(weatherOf), ['fair', 'changeable', 'rain', 'storm']);
});

test('the field shows the real pressure at every client', () => {
  for (const count of [1, 3, 8, 20, 50]) {
    const centres = placeCentres(count, size).map((place, index) => ({ ...place, pressure: index % 2 ? 970 : 1024 }));
    for (const { x, y, pressure } of centres) {
      assert.ok(x > 0 && x < size.width && y > 0 && y < size.height);
      assert.ok(Math.abs(fieldAt(centres, x, y, size) - pressure) < 6, `${count} clients: ${fieldAt(centres, x, y, size)}`);
    }
  }
});

test('every line is a closed ring around the points above its level', () => {
  const centres = placeCentres(3, size).map((place, index) => ({ ...place, pressure: [1024, 970, 1001][index] }));
  for (const { pressure, rings } of contours(centres, size, 20, [976, 992, 1008, 1016, 1020])) {
    for (let x = 30; x < size.width; x += 90) {
      for (let y = 30; y < size.height; y += 90) {
        const value = fieldAt(centres, x, y, size);
        if (Math.abs(value - pressure) < 1) continue;
        const above = rings.filter((ring) => inside(ring, x, y)).length % 2 === 1;
        assert.equal(above, value >= pressure, `${pressure} at ${x}, ${y}`);
      }
    }
  }
});
