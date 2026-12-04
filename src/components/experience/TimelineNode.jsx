/** Zaman çizelgesi düğümü: sade halka + merkez nokta. Tek kaynak (ExperiencePage + guestbook). */
export default function TimelineNode({ color, selected = false, style }) {
  return (
    <div
      style={{
        width: '2.25rem',
        height: '2.25rem',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1c1c1e',
        border: `1.5px solid ${selected ? color : `${color}66`}`,
        boxShadow: selected ? `0 0 0 4px ${color}26` : 'none',
        position: 'relative',
        zIndex: 3,
        transition: 'border-color 200ms ease, box-shadow 300ms cubic-bezier(0.25, 1, 0.5, 1)',
        ...style,
      }}
    >
      <div
        style={{
          width: selected ? '0.625rem' : '0.5rem',
          height: selected ? '0.625rem' : '0.5rem',
          borderRadius: '50%',
          background: color,
          transition: 'width 300ms cubic-bezier(0.25, 1, 0.5, 1), height 300ms cubic-bezier(0.25, 1, 0.5, 1)',
        }}
      />
    </div>
  );
}
