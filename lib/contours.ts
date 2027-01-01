export type Point = [x: number, y: number];
export type Centre = { x: number; y: number; pressure: number; reach: number };
export type Ring = Point[];
export type Level = { pressure: number; rings: Ring[] };
type Size = { width: number; height: number };

const USUAL = 1012;
const OUTSIDE = -1e6;

export function fieldAt(centres: Centre[], x: number, y: number, { width, height }: Size): number {
  const swell =
    2.6 * Math.sin((x / width) * 5.1 + 0.6) * Math.cos((y / height) * 3.7 - 0.4) +
    1.7 * Math.sin((x / width) * 2.3 - (y / height) * 6.1);
  let weight = 0;
  let pull = 0;
  let strongest = 0;
  for (const centre of centres) {
    const bend = Math.sin((y - centre.y) / (centre.reach * 0.9)) * centre.reach * 0.18;
    const dx = (x - centre.x + bend) / (centre.reach * 1.25);
    const dy = (y - centre.y) / centre.reach;
    const near = Math.exp(-(dx * dx + dy * dy) / 0.72);
    pull += near ** 3 * (centre.pressure - USUAL);
    weight += near ** 2;
    strongest = Math.max(strongest, near);
  }
  return USUAL + swell * (1 - strongest) + (weight > 1e-12 ? pull / weight : 0);
}

export function sampleField(centres: Centre[], size: Size, step: number): number[][] {
  const columns = Math.ceil(size.width / step) + 3;
  const rows = Math.ceil(size.height / step) + 3;
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) =>
      row === 0 || column === 0 || row === rows - 1 || column === columns - 1
        ? OUTSIDE
        : fieldAt(centres, (column - 1) * step, (row - 1) * step, size)
    )
  );
}

function crossing(a: number, b: number, level: number): number {
  if (a === OUTSIDE || b === OUTSIDE) return a === OUTSIDE ? 0.999 : 0.001;
  return (level - a) / (b - a);
}

export function ringsAt(grid: number[][], level: number, step: number): Ring[] {
  const next = new Map<string, { to: string; point: Point }>();
  const place = (column: number, row: number): Point => [(column - 1) * step, (row - 1) * step];

  for (let row = 0; row < grid.length - 1; row++) {
    for (let column = 0; column < grid[0].length - 1; column++) {
      const [a, b] = [grid[row][column], grid[row][column + 1]];
      const [d, c] = [grid[row + 1][column], grid[row + 1][column + 1]];
      const kind = (a >= level ? 8 : 0) + (b >= level ? 4 : 0) + (c >= level ? 2 : 0) + (d >= level ? 1 : 0);
      if (kind === 0 || kind === 15) continue;

      const edges = {
        top: { key: `h${row}:${column}`, point: place(column + crossing(a, b, level), row) },
        right: { key: `v${row}:${column + 1}`, point: place(column + 1, row + crossing(b, c, level)) },
        bottom: { key: `h${row + 1}:${column}`, point: place(column + crossing(d, c, level), row + 1) },
        left: { key: `v${row}:${column}`, point: place(column, row + crossing(a, d, level)) },
      };
      const join = (from: keyof typeof edges, to: keyof typeof edges) =>
        next.set(edges[from].key, { to: edges[to].key, point: edges[from].point });

      if (kind === 1) join('bottom', 'left');
      else if (kind === 2) join('right', 'bottom');
      else if (kind === 3) join('right', 'left');
      else if (kind === 4) join('top', 'right');
      else if (kind === 5) {
        join('top', 'left');
        join('bottom', 'right');
      } else if (kind === 6) join('top', 'bottom');
      else if (kind === 7) join('top', 'left');
      else if (kind === 8) join('left', 'top');
      else if (kind === 9) join('bottom', 'top');
      else if (kind === 10) {
        join('left', 'bottom');
        join('right', 'top');
      } else if (kind === 11) join('right', 'top');
      else if (kind === 12) join('left', 'right');
      else if (kind === 13) join('bottom', 'right');
      else if (kind === 14) join('left', 'bottom');
    }
  }

  const rings: Ring[] = [];
  while (next.size > 0) {
    const [start] = next.keys();
    const ring: Ring = [];
    let key = start;
    while (next.has(key)) {
      const { to, point } = next.get(key)!;
      next.delete(key);
      ring.push(point);
      key = to;
    }
    if (ring.length > 2) rings.push(ring);
  }
  return rings;
}

export function toPath(rings: Ring[]): string {
  return rings.map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`).join('');
}

export function contours(centres: Centre[], size: Size, step: number, levels: number[]): Level[] {
  const grid = sampleField(centres, size, step);
  return levels.map((pressure) => ({ pressure, rings: ringsAt(grid, pressure, step) }));
}

export function placeCentres(count: number, { width, height }: Size): { x: number; y: number; reach: number }[] {
  if (count === 0) return [];
  const columns = Math.max(1, Math.round(Math.sqrt((count * width) / height)));
  const rows = Math.ceil(count / columns);
  const reach = Math.min(width / columns, height / rows) * 0.62;
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const column = index - row * columns;
    const shift = rows === 1 ? (column % 2 === 0 ? -0.1 : 0.12) : column % 2 === 0 ? -0.05 : 0.06;
    return {
      x: ((column + 0.5) / inRow) * width,
      y: ((row + 0.5) / rows + shift / rows) * height,
      reach,
    };
  });
}
