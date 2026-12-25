export function Fade({ to }: { to: 'bottom' | 'right' | 'edges' }) {
  return <i className={`fade-${to}`} />
}
