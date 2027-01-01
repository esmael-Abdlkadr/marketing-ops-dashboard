import { colorAt, isDark, LEVELS, LOWEST_COLOR } from './colors.ts';
import { contours, placeCentres, toPath } from './contours.ts';

type Size = { width: number; height: number };

export function mapShapes(pressures: number[], size: Size) {
  const places = placeCentres(pressures.length, size);
  const centres = places.map((place, index) => ({ ...place, pressure: pressures[index] }));
  return {
    places,
    shapes: contours(centres, size, size.width / 110, LEVELS).map(({ pressure, rings }) => ({
      path: toPath(rings),
      fill: colorAt(pressure),
      line: isDark(pressure) ? '#ffffff' : '#13203a',
    })),
  };
}

export function mapSvg(pressures: number[], { width, height }: Size): string {
  const { shapes } = mapShapes(pressures, { width, height });
  const paths = shapes
    .map(({ path, fill, line }) => `<path d="${path}" fill="${fill}" fill-rule="evenodd" stroke="${line}" stroke-opacity="0.3" stroke-width="1.5"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${LOWEST_COLOR}"/>${paths}</svg>`;
}
