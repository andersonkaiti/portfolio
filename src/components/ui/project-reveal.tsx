interface ProjectRevealProps {
  image: React.ReactNode
  children: React.ReactNode
  className?: string
  imageRadius?: number
}

export function ProjectReveal({
  image,
  children,
  className,
}: ProjectRevealProps) {
  return (
    <div className={className}>
      {image}
      <div>{children}</div>
    </div>
  )
}
