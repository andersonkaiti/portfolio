export function formatTitle(title: string) {
  return title
    .split('-')
    .map((word) =>
      word === 'csharp' ? 'C#' : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ')
}
