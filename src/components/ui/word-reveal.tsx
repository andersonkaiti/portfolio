import type { CSSProperties } from 'react'

interface WordRevealProps {
  text: string
  offset?: number
}

export function WordReveal({ text, offset = 0 }: WordRevealProps) {
  return text.split(' ').map((word, index) => (
    <span key={`${offset + index}-${word}`}>
      {index > 0 && ' '}
      <span className="word-mask">
        <span
          className="fade-word"
          style={{ '--i': offset + index } as CSSProperties}
        >
          {word}
        </span>
      </span>
    </span>
  ))
}

export function countWords(text: string) {
  return text.split(' ').length
}
