const BANDS: [pressure: number, color: string][] = [
  [960, '#33246b'],
  [968, '#463590'],
  [976, '#5a4db0'],
  [984, '#6a6cca'],
  [988, '#7886da'],
  [992, '#86a0e5'],
  [996, '#95b8ed'],
  [1000, '#a5cdf2'],
  [1004, '#b6def2'],
  [1008, '#c7e9e9'],
  [1012, '#d7f0d9'],
  [1016, '#e7f2c0'],
  [1020, '#f5eda0'],
  [1024, '#fbe07a'],
  [1028, '#fccf5b'],
];

export const LEVELS = Array.from({ length: 17 }, (_, index) => 964 + index * 4);
export const LOWEST_COLOR = BANDS[0][1];

export function colorAt(pressure: number): string {
  return (BANDS.findLast(([from]) => pressure >= from) ?? BANDS[0])[1];
}

export function isDark(pressure: number): boolean {
  return pressure < 990;
}
