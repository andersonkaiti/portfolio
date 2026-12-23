export function Fade({ to }: { to: 'bottom' | 'right' | 'edges' }) {
  return <i className={`ak-fade-${to}`} />
}
