import { useState, useEffect, useRef } from 'react';

// Modül-seviye flag (`once` için): sayfa yenilenince modül yeniden yüklenir → false olur.
// SPA navigasyonunda modül bellekte kalır → true kalır, efekt tekrar oynamaz.
let hasPlayedThisSession = false;

// Hareketi azalt açıksa yazma efekti atlanır, metin hemen görünür
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Satırları harf harf yazar. lines[0] büyük başlık (h1), lines[1] (opsiyonel) turuncu alt başlık.
 * `once`: efekt oturum başına bir kez oynar (ana sayfa); yoksa her mount'ta baştan yazılır.
 */
export default function TypewriterText({ lines, once = false }) {
  const [line1, line2 = ''] = lines;
  const hasLine2 = lines.length > 1;

  // İlk mount'ta flag'e bak
  const alreadyPlayed = (once && hasPlayedThisSession) || prefersReducedMotion();
  const [displayed1, setDisplayed1] = useState(alreadyPlayed ? line1 : '');
  const [displayed2, setDisplayed2] = useState(alreadyPlayed ? line2 : '');
  const [phase, setPhase] = useState(alreadyPlayed ? 'done' : 'line1');
  const playedRef = useRef(alreadyPlayed);

  useEffect(() => {
    if (playedRef.current) return; // efekt zaten oynadı

    const finish = () => {
      if (once) hasPlayedThisSession = true;
      playedRef.current = true;
      const timer = setTimeout(() => setPhase('done'), 100);
      return () => clearTimeout(timer);
    };

    if (phase === 'line1') {
      if (displayed1.length < line1.length) {
        const timer = setTimeout(() => {
          setDisplayed1(line1.slice(0, displayed1.length + 1));
        }, 35);
        return () => clearTimeout(timer);
      }
      if (!hasLine2) return finish();
      const timer = setTimeout(() => setPhase('line2'), 180);
      return () => clearTimeout(timer);
    }

    if (phase === 'line2') {
      if (displayed2.length < line2.length) {
        const timer = setTimeout(() => {
          setDisplayed2(line2.slice(0, displayed2.length + 1));
        }, 40);
        return () => clearTimeout(timer);
      }
      return finish();
    }
  }, [phase, displayed1, displayed2, line1, line2, hasLine2, once]);

  const text1 = phase === 'done' ? line1 : displayed1;
  const text2 = phase === 'done' ? line2 : displayed2;

  return (
    <div className="space-y-4 select-none">
      {/* Main Heading — doğal akışta render edilir, üst üste binme yapmaz */}
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-100 leading-tight">
        <span>{text1 || '\u200B'}</span>
        {(phase === 'line1' || (!hasLine2 && phase === 'done')) && (
          <span className="inline-block w-1.5 h-8 sm:h-10 lg:h-12 ml-1 bg-orange-500 align-middle motion-safe:animate-pulse" />
        )}
      </h1>

      {/* Role Subheading */}
      {hasLine2 && (
        <p
          className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 bg-clip-text text-transparent"
          style={{ minHeight: '2.5rem', visibility: phase === 'line1' ? 'hidden' : 'visible' }}
        >
          <span>{text2 || '\u200B'}</span>
          {phase === 'line2' && (
            <span className="inline-block w-1.5 h-6 sm:h-8 ml-1 bg-orange-400 align-middle" />
          )}
          {phase === 'done' && (
            <span className="inline-block w-1.5 h-6 sm:h-8 ml-1 bg-orange-400 align-middle opacity-80 motion-safe:animate-pulse" />
          )}
        </p>
      )}
    </div>
  );
}
