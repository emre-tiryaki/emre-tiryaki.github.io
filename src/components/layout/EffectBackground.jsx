import { useEffect } from 'react';
import { loadEffectRuntime } from '../../lib/backgrounds';

/** aidesigner.ai efekti. Hareketi azalt açıksa runtime tek kare çizer. */
export default function EffectBackground({ effect }) {
  useEffect(() => {
    loadEffectRuntime();
  }, [effect.id]);

  return (
    <div className="fixed inset-0 z-0" style={{ pointerEvents: 'none' }} aria-hidden="true">
      {/* key: each effect gets a fresh element, so the runtime destroys the old canvas and mounts a new one */}
      <div
        key={effect.id}
        data-aifx={effect.id}
        data-aifx-colors={effect.colors}
        style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}
      />
    </div>
  );
}
