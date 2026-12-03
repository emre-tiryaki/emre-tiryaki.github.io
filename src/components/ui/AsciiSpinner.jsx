import { useEffect, useState } from 'react';

// Metin tabanlı spinner kareleri ve kare süresi (ms)
const SPINNERS = {
  braille: { frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'], interval: 80 },
  line: { frames: ['-', '\\', '|', '/'], interval: 110 },
  dots: { frames: ['.  ', '.. ', '...', ' ..', '  .', '   '], interval: 160 },
  arc: { frames: ['◜', '◠', '◝', '◞', '◡', '◟'], interval: 100 },
  ball: {
    frames: ['( ●    )', '(  ●   )', '(   ●  )', '(    ● )', '(     ●)', '(    ● )', '(   ●  )', '(  ●   )', '( ●    )', '(●     )'],
    interval: 80,
  },
};
const NAMES = Object.keys(SPINNERS);

/**
 * ASCII/Unicode spinner. Her bağlanışta (her yüklemede) rastgele bir tür seçilir.
 * Hareket azaltma tercihinde ilk karede sabit kalır. Ekran okuyucudan gizlidir; durum metni yanında verilmeli.
 */
export default function AsciiSpinner({ style }) {
  const [name] = useState(() => NAMES[Math.floor(Math.random() * NAMES.length)]);
  const { frames, interval } = SPINNERS[name];
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % frames.length), interval);
    return () => clearInterval(id);
  }, [frames, interval]);

  return (
    <span
      aria-hidden="true"
      style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', whiteSpace: 'pre', ...style }}
    >
      {frames[i]}
    </span>
  );
}
