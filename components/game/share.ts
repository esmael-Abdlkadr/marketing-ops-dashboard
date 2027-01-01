import { isDark, LOWEST_COLOR } from '@/lib/colors';
import { CLIENTS, hasLeft } from '@/lib/game';
import { mapShapes } from '@/lib/map-picture';

const SIZE = { width: 1200, height: 675 };
const MAP = { width: 1200, height: 475 };

export async function sharePicture({ number, pressures, line }: { number: number; pressures: number[]; line: string }): Promise<Blob> {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, SIZE);
  const pen = canvas.getContext('2d')!;
  const font = (weight: number, size: number) => `${weight} ${size}px ${getComputedStyle(document.body).fontFamily}`;
  await document.fonts.ready;

  pen.fillStyle = LOWEST_COLOR;
  pen.fillRect(0, 0, MAP.width, MAP.height);
  const { places, shapes } = mapShapes(pressures, MAP);
  for (const { path, fill, line: stroke } of shapes) {
    const shape = new Path2D(path);
    pen.fillStyle = fill;
    pen.fill(shape, 'evenodd');
    pen.globalAlpha = 0.3;
    pen.strokeStyle = stroke;
    pen.lineWidth = 1.5;
    pen.stroke(shape);
    pen.globalAlpha = 1;
  }
  pen.textAlign = 'center';
  places.forEach(({ x, y }, index) => {
    pen.fillStyle = isDark(pressures[index]) ? '#ffffff' : '#13203a';
    pen.font = font(700, 64);
    pen.fillText(String(pressures[index]), x, y);
    pen.font = font(600, 28);
    pen.fillText(hasLeft(pressures[index]) ? `${CLIENTS[index]} left` : CLIENTS[index], x, y + 42);
  });

  pen.fillStyle = '#13203a';
  pen.fillRect(0, MAP.height, SIZE.width, SIZE.height - MAP.height);
  pen.textAlign = 'left';
  pen.fillStyle = '#ffffff';
  pen.font = font(700, 50);
  pen.fillText(`Seven Days, game ${number}`, 56, MAP.height + 86);
  pen.font = font(500, 32);
  pen.fillText(line, 56, MAP.height + 142);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be made.'))), 'image/png')
  );
}
