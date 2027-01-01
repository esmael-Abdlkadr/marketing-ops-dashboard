'use client';

import { useEffect, useRef } from 'react';
import { fieldAt, type Centre } from '@/lib/contours';

const TAIL = 14;
const LIFE = 150;
const STRENGTH = 9;
const TOP_SPEED = 2.6;

type Leaf = { x: number; y: number; age: number; tail: [number, number][] };

export function Wind({ centres, width, height }: { centres: React.RefObject<Centre[]>; width: number; height: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const pen = node?.getContext('2d');
    if (!node || !pen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sharpness = Math.min(2, devicePixelRatio);
    node.width = width * sharpness;
    node.height = height * sharpness;
    pen.scale(sharpness, sharpness);
    pen.lineCap = 'round';

    const size = { width, height };
    const fresh = (): Leaf => ({
      x: Math.random() * width,
      y: Math.random() * height,
      age: Math.floor(Math.random() * LIFE),
      tail: [],
    });
    const leaves = Array.from({ length: Math.min(260, Math.round((width * height) / 6500)) }, fresh);
    let frame = 0;
    let isSeen = true;

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      leaves.forEach((leaf, index) => {
        const { x, y } = leaf;
        const here = fieldAt(centres.current, x, y, size);
        const east = fieldAt(centres.current, x + 4, y, size) - here;
        const south = fieldAt(centres.current, x, y + 4, size) - here;
        const speed = Math.hypot(east, south) * STRENGTH;
        const slow = speed > TOP_SPEED ? TOP_SPEED / speed : 1;
        leaf.x -= south * STRENGTH * slow;
        leaf.y += east * STRENGTH * slow;
        leaf.age += 1;
        leaf.tail.push([leaf.x, leaf.y]);
        if (leaf.tail.length > TAIL) leaf.tail.shift();

        const fade = Math.min(1, leaf.age / 20, (LIFE - leaf.age) / 20);
        pen.strokeStyle = here < 992 ? `rgba(255,255,255,${0.6 * fade})` : `rgba(19,32,58,${0.34 * fade})`;
        pen.lineWidth = 1.3;
        pen.beginPath();
        leaf.tail.forEach(([tx, ty], step) => (step === 0 ? pen.moveTo(tx, ty) : pen.lineTo(tx, ty)));
        pen.stroke();

        const isOut = leaf.x < -20 || leaf.y < -20 || leaf.x > width + 20 || leaf.y > height + 20;
        if (leaf.age >= LIFE || isOut) leaves[index] = { ...fresh(), age: 0 };
      });
      if (isSeen) frame = requestAnimationFrame(draw);
    };

    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      isSeen = entry.isIntersecting;
      if (isSeen) frame = requestAnimationFrame(draw);
    });
    watcher.observe(node);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [centres, width, height]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
