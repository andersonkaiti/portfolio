interface AnimatedTextProps {
  as?: 'h1' | 'h2' | 'h3' | 'p'
  children: string
  className?: string
  delay?: number
}

export function AnimatedText({
  as: Tag = 'p',
  children,
  className,
}: AnimatedTextProps) {
  return <Tag className={className}>{children}</Tag>
}
