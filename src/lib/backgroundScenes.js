import { THEME_COLORS } from '../theme';

// 2D arkaplan sahneleri. Her sahne: (w, h) => draw(ctx, t, dt, pointer)
// t: geçen süre (sn), dt: önceki kareden beri geçen süre (sn), pointer: { x, y } ya da null.
// Alphas stay low on purpose: page text sits directly on top of these.

const ACCENT = THEME_COLORS.accent.primary;
const LIGHT = THEME_COLORS.text.secondary;
const TAU = Math.PI * 2;

const rand = (min, max) => min + Math.random() * (max - min);
const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));
/** İmlece yakınlık: 1 tam altında, `radius` ve ötesinde 0. */
const near = (pointer, x, y, radius) =>
  pointer ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / radius) : 0;
/** #rrggbb rengine alfa ekler (degradeler için; globalAlpha durak başına verilemez). */
const withAlpha = (hex, alpha) => hex + Math.round(alpha * 255).toString(16).padStart(2, '0');

/** Yavaşça gezinen iki turuncu ışık ve bir soğuk ışık. */
function glow(w, h) {
  const size = Math.max(w, h);
  const lights = [
    { x: 0.15, y: 0.1, r: 0.55, color: ACCENT, alpha: 0.2, speed: 0.11 },
    { x: 0.9, y: 0.95, r: 0.5, color: THEME_COLORS.accent.dark, alpha: 0.17, speed: 0.08 },
    { x: 0.75, y: 0.2, r: 0.45, color: LIGHT, alpha: 0.07, speed: 0.06 },
  ];
  return (ctx, t) => {
    lights.forEach(({ x, y, r, color, alpha, speed }, i) => {
      const cx = (x + 0.1 * Math.sin(t * speed + i * 2)) * w;
      const cy = (y + 0.1 * Math.cos(t * speed * 1.3 + i)) * h;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * size);
      gradient.addColorStop(0, withAlpha(color, alpha));
      gradient.addColorStop(0.5, withAlpha(color, alpha * 0.3));
      gradient.addColorStop(1, withAlpha(color, 0));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    });
  };
}

/** Nokta ızgarası: hafif bir dalga geçer, imlecin çevresi turuncuya döner. */
function dots(w, h) {
  const gap = 28;
  return (ctx, t, _dt, pointer) => {
    for (let x = gap / 2; x < w; x += gap) {
      for (let y = gap / 2; y < h; y += gap) {
        const hover = near(pointer, x, y, 170);
        const wave = Math.max(0, Math.sin((x + y) * 0.006 - t * 0.7)) ** 4;
        ctx.fillStyle = hover > 0 ? ACCENT : LIGHT;
        ctx.globalAlpha = 0.16 + wave * 0.18 + hover * 0.5;
        ctx.beginPath();
        ctx.arc(x, y, 1.1 + wave * 0.4 + hover * 1.2, 0, TAU);
        ctx.fill();
      }
    }
  };
}

/** Rastgele yanıp sönen küçük kareler, birkaçı turuncu. */
function flicker(w, h) {
  const gap = 20;
  const cells = [];
  for (let x = 0; x < w; x += gap) {
    for (let y = 0; y < h; y += gap) {
      cells.push({ x, y, phase: rand(0, TAU), speed: rand(0.3, 1.4), accent: Math.random() < 0.12 });
    }
  }
  return (ctx, t) => {
    cells.forEach(({ x, y, phase, speed, accent }) => {
      const pulse = (0.5 + 0.5 * Math.sin(t * speed + phase)) ** 3;
      ctx.fillStyle = accent ? ACCENT : LIGHT;
      ctx.globalAlpha = 0.03 + pulse * (accent ? 0.3 : 0.11);
      ctx.fillRect(x, y, 5, 5);
    });
  };
}

/** İnce ızgara çizgileri üzerinde veri paketi gibi akan ışıklar. */
function circuit(w, h) {
  const gap = 56;
  const tail = 150;
  const spawn = (progress = 0) => {
    const horizontal = Math.random() < 0.5;
    const length = horizontal ? w : h;
    return {
      horizontal,
      length,
      line: Math.floor(rand(1, (horizontal ? h : w) / gap)) * gap + 0.5,
      forward: Math.random() < 0.5,
      speed: rand(70, 170),
      distance: progress * length,
      color: Math.random() < 0.75 ? ACCENT : LIGHT,
    };
  };
  const packets = times(Math.round(4 + w / 200), () => spawn(Math.random()));
  return (ctx, _t, dt) => {
    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.07;
    ctx.beginPath();
    for (let x = gap + 0.5; x < w; x += gap) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = gap + 0.5; y < h; y += gap) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    ctx.globalAlpha = 0.6;
    packets.forEach((packet, i) => {
      packet.distance += packet.speed * dt;
      if (packet.distance > packet.length + tail) packets[i] = spawn();
      const { horizontal, length, line, forward, distance, color } = packets[i];
      const head = forward ? distance : length - distance;
      const end = forward ? head - tail : head + tail;
      const [x1, y1, x2, y2] = horizontal ? [head, line, end, line] : [line, head, line, end];
      const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, withAlpha(color, 0));
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
  };
}

/** Yavaşça sürüklenen, yaklaşınca birbirine bağlanan düğümler. */
function network(w, h) {
  const reach = 140;
  const nodes = times(Math.min(90, Math.round((w * h) / 14000)), (i) => ({
    x: rand(0, w),
    y: rand(0, h),
    vx: rand(-12, 12),
    vy: rand(-12, 12),
    color: i % 4 === 0 ? ACCENT : LIGHT,
  }));
  return (ctx, _t, dt, pointer) => {
    nodes.forEach((node) => {
      node.x = (node.x + node.vx * dt + w) % w;
      node.y = (node.y + node.vy * dt + h) % h;
    });
    ctx.lineWidth = 1;
    nodes.forEach((a, i) => {
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > reach) continue;
        ctx.strokeStyle = LIGHT;
        ctx.globalAlpha = (1 - distance / reach) * 0.22;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      const hover = near(pointer, a.x, a.y, 180);
      if (hover > 0) {
        ctx.strokeStyle = ACCENT;
        ctx.globalAlpha = hover * 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
      ctx.fillStyle = a.color;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 1.6, 0, TAU);
      ctx.fill();
    });
  };
}

/** Ana sayfadaki ASCII terminale eşlik eden, yavaşça değişen kod karakterleri. */
function glyphs(w, h) {
  const CHARS = '01{}[]()<>/=;:+-*#$&|_';
  const pick = () => CHARS[Math.floor(Math.random() * CHARS.length)];
  const cells = [];
  for (let x = 14; x < w; x += 28) {
    for (let y = 14; y < h; y += 28) {
      cells.push({ x, y, char: pick(), phase: rand(0, TAU), speed: rand(0.2, 0.8), accent: Math.random() < 0.1 });
    }
  }
  return (ctx, t, dt) => {
    ctx.font = "12px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    cells.forEach((cell) => {
      if (Math.random() < dt * 0.15) cell.char = pick();
      const pulse = (0.5 + 0.5 * Math.sin(t * cell.speed + cell.phase)) ** 2;
      ctx.fillStyle = cell.accent ? ACCENT : LIGHT;
      ctx.globalAlpha = 0.04 + pulse * (cell.accent ? 0.38 : 0.14);
      ctx.fillText(cell.char, cell.x, cell.y);
    });
  };
}

/** Ekranın alt yarısında dalgalanan ince çizgiler. */
function lines(w, h) {
  const count = 22;
  return (ctx, t) => {
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const p = i / (count - 1);
      ctx.strokeStyle = i % 5 === 0 ? ACCENT : LIGHT;
      ctx.globalAlpha = (i % 5 === 0 ? 0.4 : 0.16) * (0.35 + 0.65 * Math.sin(p * Math.PI));
      ctx.beginPath();
      for (let x = 0; x <= w + 12; x += 12) {
        const y =
          h * (0.5 + p * 0.3) +
          Math.sin(x * 0.0035 + t * 0.25 + p * 2.2) * h * 0.13 +
          Math.sin(x * 0.0075 - t * 0.18 + p * 4) * h * 0.04;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };
}

/** Sabit, küçük yıldızlar ve arada geçen turuncu kuyruklu meteorlar. */
function meteors(w, h) {
  const stars = times(Math.round((w * h) / 9000), () => ({
    x: rand(0, w), y: rand(0, h), r: rand(0.5, 1.2), phase: rand(0, TAU),
  }));
  const angle = Math.PI * 0.8; // sağ üstten sol alta
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const spawn = (delay) => ({
    x: rand(w * 0.2, w * 1.3), y: rand(-h * 0.3, h * 0.3), speed: rand(260, 460), tail: rand(90, 200), delay,
  });
  const flying = times(5, (i) => spawn(i * 1.2));
  return (ctx, t, dt) => {
    ctx.fillStyle = LIGHT;
    stars.forEach(({ x, y, r, phase }) => {
      ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 0.8 + phase);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    });
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1.5;
    flying.forEach((meteor, i) => {
      if (meteor.delay > 0) { meteor.delay -= dt; return; }
      meteor.x += dx * meteor.speed * dt;
      meteor.y += dy * meteor.speed * dt;
      const { x, y, tail } = meteor;
      if (x < -tail || y > h + tail) { flying[i] = spawn(rand(0.5, 5)); return; }
      const gradient = ctx.createLinearGradient(x, y, x - dx * tail, y - dy * tail);
      gradient.addColorStop(0, THEME_COLORS.accent.lighter);
      gradient.addColorStop(0.3, withAlpha(ACCENT, 0.6));
      gradient.addColorStop(1, withAlpha(ACCENT, 0));
      ctx.strokeStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dx * tail, y - dy * tail);
      ctx.stroke();
    });
  };
}

export const SCENES = { glow, dots, flicker, circuit, network, glyphs, lines, meteors };
