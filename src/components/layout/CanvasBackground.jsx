import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { SCENES } from '../../lib/backgroundScenes';
import { pickNonRepeating } from '../../lib/rotation';
import { STORAGE_KEYS } from '../../lib/storage';

const FRAME_MS = 1000 / 30; // slow ambient motion: 30 fps looks the same and halves the work

/** Her sayfa yüklemesinde rastgele bir 2D sahne seçip tam ekran çizer (art arda aynısı gelmez). Hareketi azalt açıksa tek kare çizilir. */
export default function CanvasBackground() {
  const [scene] = useState(() => pickNonRepeating(Object.keys(SCENES), (id) => id, STORAGE_KEYS.lastBackground));
  const canvasRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width, height, draw, frame;
    let pointer = null;
    let last = 0;
    let time = 0;

    const render = (dt) => {
      time += dt;
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      draw(ctx, time, dt, pointer);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw = SCENES[scene](width, height);
      render(0);
    };
    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 2) return;
      // Clamped so a tab coming back from the background does not jump
      render(Math.min((now - last) / 1000, 0.1));
      last = now;
    };
    // Mouse only: a finger would leave the highlight stuck where it last touched
    const onMove = (e) => {
      if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => { pointer = null; };

    resize();
    window.addEventListener('resize', resize);
    if (!reduceMotion) {
      window.addEventListener('pointermove', onMove);
      document.documentElement.addEventListener('pointerleave', onLeave);
      frame = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [scene, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0"
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      aria-hidden="true"
    />
  );
}
