import Button from './Button';
import { THEME_COLORS } from '../../theme';

const { accent, text } = THEME_COLORS;

/**
 * Geniş ekran master/detail sayfalarının (Projeler, Deneyim) sağdaki dikey
 * filtre listesi. Dar ekranda yerini FilterChips alır.
 *
 * @param {{ key: string, label: string, color?: string|null }[]} options
 */
export default function FilterSidebar({ label, options, active, onChange }) {
  return (
    <>
      <p
        style={{
          fontSize: '0.7rem',
          fontWeight: 700,
          color: text.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          marginBottom: '0.5rem',
        }}
      >
        {label}
      </p>

      {options.map(({ key, label: rowLabel, color }) => {
        const isActive = active === key;
        return (
          <Button
            key={key}
            variant="secondary"
            aria-pressed={isActive}
            onClick={() => onChange(key)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              justifyContent: 'flex-start',
              width: '100%',
              padding: '0.45rem 0.75rem',
              borderRadius: '0.65rem',
              background: isActive ? (color ? `${color}20` : accent.a15) : 'rgba(255, 255, 255, 0.04)',
              boxShadow:
                isActive && color
                  ? `inset 0 0 0 1.5px ${color}70, 0 0 12px ${color}25`
                  : 'inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
              color: isActive ? color || accent.primary : '#94a3b8',
              transition: 'all 0.18s ease',
            }}
          >
            {color && (
              <span
                aria-hidden="true"
                style={{
                  width: '0.55rem',
                  height: '0.55rem',
                  borderRadius: '50%',
                  flexShrink: 0,
                  background: color,
                  boxShadow: isActive ? `0 0 8px ${color}` : 'none',
                }}
              />
            )}
            <span style={{ fontWeight: isActive ? 700 : 500, fontSize: '0.82rem' }}>{rowLabel}</span>
          </Button>
        );
      })}
    </>
  );
}
