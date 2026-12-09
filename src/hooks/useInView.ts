import { useEffect, useRef, useState } from 'react'

/** Adds `is-in` to the element once it enters the viewport; returns the ref + state. */
export function useInView<T extends Element = HTMLDivElement>(options: { once?: boolean; rootMargin?: string; threshold?: number } = {}) {
  const { once = true, rootMargin = '0px 0px -12% 0px', threshold = 0 } = options
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('is-in')
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          el.classList.remove('is-in')
          setInView(false)
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, rootMargin, threshold])
  return [ref, inView] as const
}

/** One observer for every [data-reveal], .split and [data-io] element on the page. */
export function useGlobalReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]:not(.is-in), .split:not(.is-in):not([data-manual]), [data-io]:not(.is-in)')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    els.forEach((el) => {
      if (!el.closest('#top')) io.observe(el) // the hero runs its own intro
    })
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/** Toggle `.offscreen` on sections so their CSS loops stop burning frames. */
export function usePauseOffscreen(ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const els = document.querySelectorAll('main > section, footer, [data-loop]')
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), {
      rootMargin: '100px 0px',
    })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ready])
}
