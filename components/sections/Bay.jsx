'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { SERVICES, SERVICE_BY_ID, OVERVIEW_CAM, SHOP, priceFor } from '@/lib/content'
import { scrollToId } from '@/lib/smooth'
import SceneBoundary from './SceneBoundary'

const Scene = dynamic(() => import('../three/Scene'), { ssr: false })
const inr = (n) => `₹${n.toLocaleString('en-IN')}`
const ease = [0.23, 1, 0.32, 1]

// Bay camera clock: a live timestamp in the corner of the feed (text only, no animation).
function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="feed__time">{t}</span>
}

export default function Bay({ theme, mounted, carType, picked, toggleService }) {
  const [xray, setXray] = useState(false)
  const [active, setActive] = useState(null)
  const [running, setRunning] = useState(true)
  const [webgl, setWebgl] = useState(true)
  const stage = useRef()
  const hotspots = useRef({})
  const s = active ? SERVICE_BY_ID[active] : null

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { rootMargin: '100px' })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])

  // Focusing a service cuts to its bay camera and switches to X-ray, since most parts sit inside.
  const focus = (id) => {
    setActive(id)
    if (id) setXray(true)
  }

  return (
    <section id="top" className="bay" aria-labelledby="hero-title">
      <div className="bay__head">
        <h1 id="hero-title" className="h1">
          Car service in Madhapur, Hyderabad. See what we check before you book.
        </h1>
        <p className="summary">{SHOP.summary}</p>
      </div>

      <div className="feed" ref={stage}>
        <div
          className="feed__stage"
          ref={(el) => (hotspots.current.wrap = el)}
          data-xray={xray ? 'on' : 'off'}
        >
          {mounted && webgl && (
            <SceneBoundary onFail={() => setWebgl(false)}>
              <Scene theme={theme} active={active} xray={xray} hotspotRefs={hotspots} running={running} />
            </SceneBoundary>
          )}
          {mounted && webgl &&
            SERVICES.map((sv) => (
              <button
                key={sv.id}
                ref={(el) => (hotspots.current[sv.id] = el)}
                className={`spot ${active === sv.id ? 'is-on' : ''}`}
                onClick={() => focus(active === sv.id ? null : sv.id)}
                aria-label={`${sv.name}, ${inr(priceFor(sv, carType))}`}
                tabIndex={-1}
              >
                <span className="spot__dot" aria-hidden="true" />
                <span className="spot__label" aria-hidden="true">
                  {sv.short}
                </span>
              </button>
            ))}
          {!webgl && <div className="feed__fallback" aria-hidden="true" />}

          <div className="feed__hud" aria-hidden="true">
            <span className="feed__rec" />
            <span>{(s ? s.cam : OVERVIEW_CAM).label}</span>
            <Clock />
          </div>

          <div className="mode" role="group" aria-label="View">
            <button aria-pressed={!xray} onClick={() => setXray(false)}>
              Paint
            </button>
            <button aria-pressed={xray} onClick={() => setXray(true)}>
              X-ray
            </button>
          </div>

          <AnimatePresence mode="popLayout">
            {s && (
              <motion.aside
                key={s.id}
                className="card"
                aria-live="polite"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.22, ease }}
              >
                <h2 className="card__title">{s.name}</h2>
                <p className="card__price">
                  {inr(priceFor(s, carType))} <span>about {s.hours < 1 ? `${s.hours * 60} minutes` : `${s.hours} ${s.hours === 1 ? 'hour' : 'hours'}`}</span>
                </p>
                <p className="card__text">{s.text}</p>
                <div className="card__actions">
                  <button className="btn btn--sm" aria-pressed={picked.includes(s.id)} onClick={() => toggleService(s.id)}>
                    {picked.includes(s.id) ? 'In your booking' : 'Add to booking'}
                  </button>
                  <button className="link" onClick={() => focus(null)}>
                    Back to overview
                  </button>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        <ul className="rail" aria-label="Services">
          {SERVICES.map((sv) => (
            <li key={sv.id}>
              <button className="rail__item" aria-pressed={active === sv.id} onClick={() => focus(active === sv.id ? null : sv.id)}>
                <span className="rail__name">{sv.name}</span>
                <span className="rail__price">from {inr(sv.price)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="rail__hint">
          Drag to look around. Tap a service to cut to its bay camera, then{' '}
          <a href="#book" onClick={(e) => (e.preventDefault(), scrollToId('book'))}>
            book a slot
          </a>
          .
        </p>
      </div>
    </section>
  )
}
