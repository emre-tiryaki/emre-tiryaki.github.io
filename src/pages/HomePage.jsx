import TypewriterText from '../components/home/TypewriterText';
import AsciiAnimation from '../components/home/AsciiAnimation';
import { useState } from 'react';
import { useTranslation } from '../hooks/translation';
import { STORAGE_KEYS } from '../lib/storage';
import { pickNonRepeating } from '../lib/rotation';

// Her ziyarette değişen unvan; ASCII animasyonuyla aynı kural (art arda aynısı gelmez)
const ROLE_KEYS = ['backend', 'softwareEngineer', 'openSource'];

export default function HomePage() {
  const { lang, t } = useTranslation();
  const [roleKey] = useState(() => pickNonRepeating(ROLE_KEYS, (key) => key, STORAGE_KEYS.lastHomeRole));

  return (
    /* Full viewport minus navbar height — perfectly centered */
    <div
      className="w-full flex-1 flex justify-center"
      style={{
        minHeight: 'calc(100dvh - 8rem)',
        marginBlock: 'auto',
        // px-4 sm:px-8 global reset tarafından ezildiği için inline: 1rem → 2rem
        paddingLeft: 'max(clamp(1rem, 4vw, 2rem), env(safe-area-inset-left))',
        paddingRight: 'max(clamp(1rem, 4vw, 2rem), env(safe-area-inset-right))',
      }}
    >
      {/* Auto margins, not items-center: on short screens the overflow must go down, where it can be scrolled to */}
      <div
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center"
        style={{ marginBlock: 'auto' }}
      >
        {/* Left: Typewriter text */}
        <div className="flex flex-col justify-center space-y-6 text-center lg:text-left">
          <TypewriterText key={lang} lines={[`${t('home.greeting')} Emre Tiryaki`, t(`home.roles.${roleKey}`)]} once />
        </div>

        {/* Right: ASCII terminal — transparent background */}
        <div className="flex justify-center lg:justify-end">
          <AsciiAnimation />
        </div>
      </div>
    </div>
  );
}
