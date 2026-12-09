import { SplitText } from './SplitText'

type Props = {
  kicker: string
  title: string
  /** 'a' = light navy-zone headline, 'b' = heavy orchid-zone headline */
  tone?: 'a' | 'b'
  className?: string
  children?: React.ReactNode
  id?: string
}

/** Section header: a small label with a rule, then a kinetic headline. */
export function SectionHeading({ kicker, title, tone = 'a', className = '', children, id }: Props) {
  return (
    <header className={`mb-12 md:mb-16 ${className}`}>
      <div data-io className="mb-6 flex items-center gap-3 text-muted">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent-2" />
        <span className="label">{kicker}</span>
        <span aria-hidden="true" className="h-px w-16 origin-left scale-x-0 bg-current opacity-30 transition-transform delay-200 duration-1000 ease-[var(--ease-out-expo)] [.is-in>&]:scale-x-100" />
      </div>
      <SplitText
        as="h2"
        text={title}
        id={id}
        className={tone === 'a' ? 't-light text-[clamp(2.6rem,6.4vw,6rem)]' : 't-heavy text-[clamp(2.9rem,8vw,8.25rem)]'}
        renderEmphasis={(w) => <span className={tone === 'a' ? 't-serif text-accent' : 'text-accent'}>{w}</span>}
      />
      {children}
    </header>
  )
}
