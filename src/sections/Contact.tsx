import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, FileDown } from 'lucide-react'
import { LinkedinIcon } from '../components/Icons'
import { contact, person, orchids } from '../data/content'
import { SplitText } from '../components/SplitText'
import { Magnetic } from '../components/Magnetic'
import { Underline } from '../components/Doodles'
import { Orchid } from '../components/Orchid'
import { prefersReducedMotion } from '../lib/motion'

type Status = 'idle' | 'flying' | 'sent' | 'error'

function Plane() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6" aria-hidden="true">
      <path d="M44 4L4 21l14 5 3 14 7-9 10 7z" fill="currentColor" opacity=".9" />
      <path d="M44 4L18 26l3 14" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${person.email}`
    }
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '')
    const email = String(data.get('email') ?? '')
    const message = String(data.get('message') ?? '')
    setStatus('flying')
    const wait = new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : 900))

    if (contact.formspreeEndpoint) {
      try {
        const res = await fetch(contact.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, message }),
        })
        await wait
        if (!res.ok) throw new Error('send failed')
        setStatus('sent')
        form.reset()
      } catch {
        setStatus('error')
      }
      return
    }

    await wait
    const subject = encodeURIComponent(`Hello from ${name || 'your portfolio'}`)
    const body = encodeURIComponent(`${message}\n\n${name}${email ? ` · ${email}` : ''}`)
    window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`
    setStatus('sent')
    form.reset()
  }

  const field =
    'w-full rounded-2xl border-[1.5px] border-line bg-card px-4 py-3.5 text-fg outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-accent focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_15%,transparent)]'

  return (
    <section id="contact" aria-labelledby="contact-title" className="zone-b relative overflow-hidden bg-bg py-24 md:py-36">
      <div aria-hidden="true" className="col-rules pointer-events-none absolute inset-0 mx-auto max-w-7xl opacity-60" />
      <Orchid src={orchids.spray} blur={orchids.sprayBlur} width={1400} height={1000} speed={0.25} className="-right-[30%] -top-[6%] w-[min(130vw,1100px)] md:-right-[14%] md:-top-[12%]" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <p data-io className="label flex items-center gap-3 text-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-orchid" /> {contact.kicker}
          </p>
          <SplitText
            as="h2"
            text="Got a role in mind? Let’s *talk.*"
            className="t-heavy relative z-10 mt-6 text-[clamp(3rem,8vw,7.5rem)]"
            renderEmphasis={(w) => <span className="text-accent">{w}</span>}
          />
          <span id="contact-title" className="sr-only">
            {contact.title}
          </span>
          <p data-reveal className="relative z-10 mt-8 max-w-lg text-lg leading-relaxed text-muted">
            {contact.text}
          </p>

          <div data-reveal className="relative z-10 mt-10 space-y-3" style={{ ['--d' as string]: '0.1s' }}>
            <div className="flex flex-wrap items-center gap-3">
              <a href={`mailto:${person.email}`} className="group relative text-[clamp(1.4rem,3.2vw,2.4rem)] font-semibold tracking-[-0.03em]">
                {person.email}
                <Underline data-io className="absolute -bottom-2 left-0 h-3 w-full text-orchid" delay={0.6} />
              </a>
              <button
                onClick={copy}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-fg hover:text-bg"
                aria-label="Copy email address"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied!' : 'Copy'}
              </button>
              <span className="sr-only" role="status">
                {copied ? 'Email address copied' : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-3 pt-5">
              <Magnetic>
                <a href={person.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3.5 font-semibold text-bg transition-colors hover:bg-accent hover:text-on-accent">
                  <LinkedinIcon size={18} /> Connect on LinkedIn
                </a>
              </Magnetic>
              <Magnetic>
                <a href={person.resume} download className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-fg px-6 py-3.5 font-semibold transition-colors hover:bg-fg hover:text-bg">
                  <FileDown size={18} /> Download résumé
                </a>
              </Magnetic>
            </div>
          </div>
        </div>

        <div data-reveal="scale" style={{ ['--r' as string]: '1.2deg' }} className="relative z-10 lg:mt-40">
          <form onSubmit={submit} className="zone-ink relative rounded-[28px] bg-bg/95 p-6 shadow-[0_40px_80px_-30px_rgb(60_10_45/0.55)] md:p-9" aria-describedby="form-note">
            <p className="t-heavy text-4xl">Write me a note</p>
            <p id="form-note" className="mt-1 text-sm text-muted">
              {contact.formspreeEndpoint ? 'It lands straight in my inbox.' : 'Opens your email app with the message ready to send.'}
            </p>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Your name</span>
                <input name="name" required autoComplete="name" className={field} placeholder="Jane from Acme Talent" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Your email</span>
                <input name="email" type="email" required autoComplete="email" className={field} placeholder="jane@company.com" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Message</span>
                <textarea name="message" required rows={4} className={`${field} resize-none`} placeholder="We're hiring a Personal Branding Specialist…" />
              </label>
            </div>
            <button
              type="submit"
              disabled={status === 'flying'}
              className="group relative mt-6 flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-accent px-6 py-4 font-semibold text-on-accent shadow-[0_14px_40px_-12px_rgb(230_91_196/0.8)] transition-transform hover:-translate-y-0.5 disabled:opacity-90"
            >
              <span>{status === 'flying' ? 'Folding & sending…' : status === 'sent' ? 'Send another' : 'Send it flying'}</span>
              <AnimatePresence mode="popLayout">
                {status !== 'flying' ? (
                  <motion.span key="plane-idle" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-1">
                    <Plane />
                  </motion.span>
                ) : (
                  <motion.span
                    key="plane-fly"
                    initial={{ x: 0, y: 0, rotate: 0 }}
                    animate={{ x: [0, 40, 260], y: [0, -10, -160], rotate: [0, -10, -25], scale: [1, 1.1, 0.6] }}
                    transition={{ duration: 0.9, ease: 'easeIn' }}
                  >
                    <Plane />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <p role="status" className="mt-3 min-h-[1.5rem] text-center font-hand text-xl text-accent">
              {status === 'sent' && (contact.formspreeEndpoint ? 'Sent! I’ll get back to you soon.' : 'Your email app should be open. Just hit send!')}
              {status === 'error' && (
                <>
                  Hmm, that didn’t go through. Email me at <a className="underline" href={`mailto:${person.email}`}>{person.email}</a>
                </>
              )}
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
