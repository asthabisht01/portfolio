import { useEffect, useRef, useState } from 'react'
import { FileDown, Menu, X } from 'lucide-react'
import { nav, person } from '../data/content'
import { scrollToId, lockScroll } from '../lib/smooth'
import { Magnetic } from './Magnetic'

/* Pure CSS transitions here (no Framer Motion) so the first screen stays light. */
export function Nav({
  onLogoClick,
  sectionsReady,
}: {
  onLogoClick: () => void
  sectionsReady: boolean
}) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('')
  const lastY = useRef(0)
  const menuBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      if (y < 400 || y < lastY.current - 4) setHidden(false)
      else if (y > lastY.current + 4) setHidden(true)
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the section in view (sections mount lazily, hence the dep).
  useEffect(() => {
    if (!sectionsReady) return
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), {
      rootMargin: '-45% 0px -50% 0px',
    })
    nav.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [sectionsReady])

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    const wasOpen = open
    setOpen(false)
    setTimeout(() => scrollToId(id === 'top' ? null : id), wasOpen ? 380 : 0)
  }

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-out-expo)] ${hidden && !open ? '-translate-y-full' : ''}`}>
        <nav
          aria-label="Primary"
          className={`mx-3 mt-3 flex max-w-6xl items-center justify-between rounded-full px-3 py-2 transition-[background-color,box-shadow] duration-500 md:mx-auto md:mt-4 md:px-4 ${
            scrolled && !open ? 'border border-line bg-card-solid/95 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] md:bg-card-solid/80 md:backdrop-blur-md' : 'border border-transparent'
          }`}
        >
          <button
            onClick={() => {
              onLogoClick()
              go('top')
            }}
            className="group flex items-center gap-2 rounded-full p-1"
            data-cursor="top"
          >
            <span aria-hidden="true" className="t-serif grid h-10 w-10 place-items-center rounded-full bg-accent text-lg text-on-accent transition-transform duration-500 group-hover:rotate-[-12deg]">
              {person.initials}
            </span>
            <span className="hidden text-lg font-medium tracking-[-0.03em] sm:inline">
              Astha<span className="text-accent">.</span>
            </span>
            <span className="sr-only"> Back to top</span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  aria-current={active === n.id ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    go(n.id)
                  }}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === n.id ? 'text-accent' : 'text-fg/80 hover:text-fg'}`}
                >
                  {n.label}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent transition-[opacity,transform] duration-300 ${active === n.id ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <Magnetic className="hidden sm:inline-block">
              <a href={person.resume} download className="flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-accent hover:text-on-accent">
                <FileDown size={16} /> Résumé
              </a>
            </Magnetic>
            <button
              ref={menuBtn}
              className="grid h-10 w-10 place-items-center rounded-full lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-bg px-6 pb-10 pt-28 transition-[clip-path,visibility] duration-[600ms] ease-[var(--ease-out-expo)] lg:hidden ${
          open ? 'visible [clip-path:circle(150%_at_92%_6%)]' : 'invisible [clip-path:circle(0%_at_92%_6%)]'
        }`}
      >
        <ul className="space-y-1">
          {[{ id: 'top', label: 'Home' }, ...nav].map((n, i) => (
            <li
              key={n.id}
              className={`transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] ${open ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
              style={{ transitionDelay: open ? `${150 + i * 50}ms` : '0ms' }}
            >
              <a
                href={`#${n.id}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault()
                  go(n.id)
                }}
                className="t-light flex items-baseline gap-4 py-1 text-5xl"
              >
                <span className="label text-accent">0{i + 1}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <a href={person.resume} download tabIndex={open ? 0 : -1} className="rounded-full bg-fg px-5 py-3 text-bg">
            Download résumé
          </a>
          <a href={`mailto:${person.email}`} tabIndex={open ? 0 : -1} className="rounded-full border border-line px-5 py-3">
            Email me
          </a>
        </div>
      </div>
    </>
  )
}
