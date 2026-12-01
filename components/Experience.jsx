'use client'

import { useCallback, useEffect, useState } from 'react'
import Nav from './sections/Nav'
import Bay from './sections/Bay'
import Prices from './sections/Prices'
import Booking from './sections/Booking'
import Visit from './sections/Visit'
import Faq from './sections/Faq'
import Footer from './sections/Footer'
import { initSmoothScroll } from '@/lib/smooth'

const COLOURS = { light: '#eef3f7', dark: '#0c2340' }

export default function Experience() {
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)
  const [carType, setCarType] = useState('hatch')
  const [picked, setPicked] = useState(['periodic'])

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
    setMounted(true)
    return initSmoothScroll()
  }, [])

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('gearbox-theme', next)
    } catch {
      /* private mode */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLOURS[next])
    setTheme(next)
  }, [])

  const toggleService = useCallback((id, on) => {
    setPicked((l) => {
      const has = l.includes(id)
      const want = on ?? !has
      if (want && !has) return [...l, id]
      if (!want && has) return l.filter((x) => x !== id)
      return l
    })
  }, [])

  return (
    <>
      <Nav onToggleTheme={toggleTheme} theme={mounted ? theme : null} />
      <main id="main">
        <Bay theme={theme} mounted={mounted} carType={carType} picked={picked} toggleService={toggleService} />
        <Prices carType={carType} setCarType={setCarType} />
        <Booking carType={carType} setCarType={setCarType} picked={picked} toggleService={toggleService} />
        <Visit />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
