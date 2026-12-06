const DOTS = {
  backgroundImage:
    'radial-gradient(color-mix(in srgb, currentColor 22%, transparent) 1px, transparent 1.2px)',
  backgroundSize: '14px 14px',
}

const CORNERS = [
  'top-2 left-2',
  'top-2 right-2',
  'bottom-2 left-2',
  'bottom-2 right-2',
] as const

const LEFT = 'M20 40l40 22v44L20 84z'
const RIGHT = 'M100 40L60 62v44l40-22z'
const TOP = 'M60 18l40 22-40 22-40-22z'

const STROKE = 'color-mix(in srgb, currentColor 55%, transparent)'

export function ProjectPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="relative size-full overflow-hidden rounded-[inherit] bg-background text-muted-foreground"
      style={DOTS}
    >
      {CORNERS.map((corner) => (
        <span key={corner} className={`ak-cross ${corner}`} />
      ))}

      <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-border" />

      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 120 124"
          className="w-[clamp(84px,24%,132px)] overflow-visible"
          fill="none"
          strokeWidth="1.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <title>Placeholder</title>
          <path d={LEFT} fill="var(--background)" stroke={STROKE} />
          <path d={RIGHT} fill="var(--background)" stroke={STROKE} />
          <path
            d={TOP}
            fill="var(--signal)"
            stroke={STROKE}
            className="transition-transform duration-300 ease-out group-hover/card:-translate-y-[7px]"
          />
        </svg>
      </div>
    </div>
  )
}
