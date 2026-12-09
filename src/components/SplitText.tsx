import { createElement, Fragment, type ReactNode } from 'react'

type Props = {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  className?: string
  id?: string
  /** delay (s) before the first word starts */
  delay?: number
  /** rendered for words wrapped in *asterisks* */
  renderEmphasis?: (word: string, i: number) => ReactNode
  /** skip the observer; parent toggles `is-in` */
  manual?: boolean
}

/**
 * Kinetic headline: each word slides up out of its own mask.
 * The global observer adds `.is-in` when the heading enters the viewport.
 * Screen readers get the plain sentence via aria-label.
 */
export function SplitText({ text, as = 'h2', className = '', id, delay = 0, renderEmphasis, manual }: Props) {
  const plain = text.replace(/\*/g, '')
  const tokens = text.split(/\s+/)
  const children = tokens.map((tok, i) => {
    const emph = /^\*.+\*[.,!?:]*$/.test(tok)
    const word = tok.replace(/\*/g, '')
    const inner = emph && renderEmphasis ? renderEmphasis(word, i) : word
    return (
      <Fragment key={i}>
        <span className={emph ? 'split-word split-word-free' : 'split-word'} aria-hidden="true">
          <span style={{ ['--i' as string]: i }}>{inner}</span>
        </span>
        {i < tokens.length - 1 ? ' ' : null}
      </Fragment>
    )
  })
  return createElement(
    as,
    {
      id,
      className: `split ${className}`,
      'data-manual': manual ? '' : undefined,
      'aria-label': plain,
      style: { ['--d' as string]: `${delay}s` },
    },
    children,
  )
}
