import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useTranslation } from '../../hooks/translation';
import { BACKGROUND_IDS, DEFAULT_BACKGROUND, EFFECTS } from '../../lib/backgrounds';
import { THEME_COLORS } from '../../theme';

const { surface, background, text } = THEME_COLORS;
const ARROW_STYLE = {
  width: '2.75rem',
  height: '2.75rem',
  display: 'grid',
  placeItems: 'center',
  background: 'none',
  border: 'none',
  color: text.primary,
  cursor: 'pointer',
};
const OPTION_STYLE = { background: background.tertiary, color: text.primary };

/** Sağ altta arkaplan seçici: listeden seç ya da oklarla sırayla dene. */
export default function BackgroundSwitcher({ value, onChange }) {
  const { t } = useTranslation();
  const step = (dir) => {
    const count = BACKGROUND_IDS.length;
    onChange(BACKGROUND_IDS[(BACKGROUND_IDS.indexOf(value) + dir + count) % count]);
  };

  return (
    <div
      role="group"
      aria-label={t('background.label')}
      className="translucent hc-surface"
      style={{
        position: 'fixed',
        right: 'max(1rem, env(safe-area-inset-right))',
        // Sits above the runtime's own badge (fixed, 16px from the bottom, about 30px tall)
        bottom: 'calc(3.75rem + env(safe-area-inset-bottom))',
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        borderRadius: '1rem',
        background: surface.nav,
        border: `1px solid ${surface.white09}`,
        boxShadow: `0 8px 32px ${surface.black60}`,
      }}
    >
      <button type="button" onClick={() => step(-1)} aria-label={t('background.prev')} style={ARROW_STYLE}>
        <FiChevronLeft size={18} aria-hidden="true" />
      </button>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t('background.label')}
        style={{
          width: '9.5rem',
          height: '2.75rem',
          background: 'transparent',
          border: 'none',
          color: text.primary,
          fontSize: '0.85rem',
          cursor: 'pointer',
        }}
      >
        <option value={DEFAULT_BACKGROUND} style={OPTION_STYLE}>{t('background.default')}</option>
        {EFFECTS.map(({ id, name }) => (
          <option key={id} value={id} style={OPTION_STYLE}>{name}</option>
        ))}
      </select>
      <button type="button" onClick={() => step(1)} aria-label={t('background.next')} style={ARROW_STYLE}>
        <FiChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
