import TimelineNode from './TimelineNode';

const NODE_TOP_REM = 1.2;
const NODE_SIZE_REM = 2.25;

/**
 * Zaman çizelgesi satırı: solda düğüm + sonraki düğüme giden degrade bağlantı, sağda içerik.
 * `listGap` satırlar arasındaki boşluktur (rem); bağlantı çizgisi bu boşluğu geçip sonraki düğüme ulaşır.
 */
export default function TimelineRow({ color, nextColor, selected = false, listGap = 1, columnGap = '1.25rem', children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'stretch', gap: columnGap, position: 'relative' }}>
      <div
        style={{
          width: `${NODE_SIZE_REM}rem`,
          flexShrink: 0,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <TimelineNode color={color} selected={selected} style={{ marginTop: `${NODE_TOP_REM}rem` }} />

        {nextColor && (
          <div
            style={{
              position: 'absolute',
              top: `${NODE_TOP_REM + NODE_SIZE_REM}rem`,
              bottom: `-${listGap + NODE_TOP_REM}rem`,
              width: '2px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: `linear-gradient(to bottom, ${color} 0%, ${nextColor} 100%)`,
              boxShadow: `0 0 8px ${color}40`,
              zIndex: 1,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '-2px -2px',
                background: `linear-gradient(to bottom, ${color}50 0%, ${nextColor}50 100%)`,
                filter: 'blur(3px)',
                pointerEvents: 'none',
              }}
            />
          </div>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
    </div>
  );
}
