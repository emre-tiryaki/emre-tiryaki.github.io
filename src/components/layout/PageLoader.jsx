import TypewriterText from '../home/TypewriterText';
import AsciiAnimation from '../home/AsciiAnimation';
import Button from '../ui/Button';
import { useTranslation } from '../../hooks/translation';

// Lazy sayfa chunk'ı inerken (veya inemeyince) gösterilir; ana sayfa düzenini taklit eder.
// App'e eager import edilir ki gecikmesiz çıksın. `.page-loader` hızlı yüklemelerde görünmesin diye geç belirir.
export default function PageLoader({ failed = false }) {
  const { t, lang } = useTranslation();

  return (
    <div
      role={failed ? 'alert' : 'status'}
      aria-live={failed ? 'assertive' : 'polite'}
      className="page-loader w-full flex-1 flex items-center justify-center"
      style={{
        minHeight: 'calc(100dvh - 8rem)',
        marginBlock: 'auto',
        paddingLeft: 'max(clamp(1rem, 4vw, 2rem), env(safe-area-inset-left))',
        paddingRight: 'max(clamp(1rem, 4vw, 2rem), env(safe-area-inset-right))',
      }}
    >
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
        <div className="flex flex-col justify-center items-center lg:items-start space-y-6 text-center lg:text-left">
          <TypewriterText key={`${lang}-${failed}`} lines={[t(failed ? 'common.loadFailed' : 'common.loading')]} />
          {failed && (
            // Tipik sebep: deploy sonrası eski hash'li chunk; yenileme güncel index'i getirir
            <Button variant="primary" size="lg" onClick={() => window.location.reload()}>
              {t('common.retry')}
            </Button>
          )}
        </div>
        <div className="flex justify-center lg:justify-end">
          <AsciiAnimation />
        </div>
      </div>
    </div>
  );
}
