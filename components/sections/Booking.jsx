'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { SERVICES, SERVICE_BY_ID, SHOP, HOURS, VISIT_STEPS, priceFor } from '@/lib/content'
import { CarTypePicker } from './Prices'

const inr = (n) => `₹${n.toLocaleString('en-IN')}`
const SLOTS = ['08:30', '09:30', '10:30', '11:30', '13:30', '14:30', '15:30', '16:30']
const ease = [0.23, 1, 0.32, 1]

// Demo availability: a fixed pattern per date so the same slots show as taken on every visit.
const taken = (iso, slot) => {
  let h = 0
  for (const ch of iso + slot) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % 3 === 0
}
const fmtTime = (mins) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}
const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

function useDays() {
  // Dates depend on the visitor's clock, so they are made after mount.
  const [days, setDays] = useState([])
  useEffect(() => {
    const out = []
    const now = new Date()
    for (let i = 1; i <= 8; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
      const day = d.toLocaleDateString('en-GB', { weekday: 'long' })
      out.push({
        iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        wd: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        dm: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        closed: !HOURS.find((h) => h.day === day)?.open,
      })
    }
    setDays(out)
  }, [])
  return days
}

export default function Booking({ carType, setCarType, picked, toggleService }) {
  const days = useDays()
  const [date, setDate] = useState(null)
  const [slot, setSlot] = useState(null)
  const [pickup, setPickup] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', model: '' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)

  useEffect(() => {
    if (!date && days.length) setDate(days.find((d) => !d.closed)?.iso)
  }, [days, date])
  useEffect(() => setSlot(null), [date])

  const services = picked.map((id) => SERVICE_BY_ID[id])
  const total = services.reduce((s, x) => s + priceFor(x, carType), 0) + (pickup ? SHOP.pickupFee : 0)
  const hours = services.reduce((s, x) => s + x.hours, 0)
  const ready = slot ? Math.min(toMin('19:30'), toMin(slot) + Math.ceil(hours * 60) + 30) : null
  const day = days.find((d) => d.iso === date)

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!services.length) err.services = 'Pick at least one service.'
    if (!slot) err.slot = 'Pick a time.'
    if (!form.name.trim()) err.name = 'Enter your name.'
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/[\s-]/g, '').replace(/^\+?91/, ''))) err.phone = 'Enter a 10-digit mobile number.'
    if (!form.model.trim()) err.model = 'Enter your car’s make and model.'
    setErrors(err)
    if (Object.keys(err).length) return
    setDone({ ref: `GBX-${Math.floor(1000 + Math.random() * 9000)}`, day, slot, total, ready })
  }

  const clear = (k) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e))
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    clear(k)
  }

  return (
    <section id="book" className="band" aria-labelledby="book-title">
      <div className="band__head">
        <h2 id="book-title" className="h2">
          Book a slot
        </h2>
        <p className="lede">Pick services and a time. You pay after the work, and nothing extra is done without your yes.</p>
      </div>

      <div className="booking">
        <AnimatePresence mode="popLayout" initial={false}>
          {done ? (
            <motion.div
              key="done"
              className="confirm"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.25, ease }}
              role="status"
            >
              <p className="confirm__ref">{done.ref}</p>
              <h3 className="h3">
                Booked for {done.day?.wd} {done.day?.dm} at {fmtTime(toMin(done.slot))}
              </h3>
              <p>
                {services.map((s) => s.name).join(', ')}. Estimated {inr(done.total)}, ready by about {fmtTime(done.ready)}.
                {pickup ? ' Our driver will call 30 minutes before pickup.' : ` Drive in to ${SHOP.street}.`}
              </p>
              <p className="small">This is a demo booking; nothing was sent. To book for real, call {SHOP.phoneDisplay}.</p>
              <button className="link" onClick={() => setDone(null)}>
                Change the booking
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              className="book"
              onSubmit={submit}
              noValidate
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            >
              <fieldset>
                <legend>Your car</legend>
                <CarTypePicker carType={carType} setCarType={setCarType} name="book-type" />
                <label className="field">
                  <span>Make and model</span>
                  <input value={form.model} onChange={set('model')} placeholder="e.g. Hyundai i20, 2021" aria-invalid={!!errors.model} />
                  {errors.model && <em>{errors.model}</em>}
                </label>
              </fieldset>

              <fieldset>
                <legend>Services</legend>
                <div className="checks">
                  {SERVICES.map((s) => (
                    <label key={s.id} className="check">
                      <input type="checkbox" checked={picked.includes(s.id)} onChange={(e) => (toggleService(s.id, e.target.checked), clear('services'))} />
                      <span className="check__name">{s.name}</span>
                      <span className="check__price">{inr(priceFor(s, carType))}</span>
                    </label>
                  ))}
                </div>
                {errors.services && <em className="err">{errors.services}</em>}
              </fieldset>

              <fieldset>
                <legend>Day and time</legend>
                <div className="days" role="radiogroup" aria-label="Day">
                  {days.map((d) => (
                    <label key={d.iso} className={`day ${d.closed ? 'is-closed' : ''}`}>
                      <input type="radio" name="day" value={d.iso} checked={date === d.iso} disabled={d.closed} onChange={() => setDate(d.iso)} />
                      <span>
                        <b>{d.wd}</b>
                        {d.dm}
                        {d.closed && <small>Closed</small>}
                      </span>
                    </label>
                  ))}
                </div>
                <div className="slots" role="radiogroup" aria-label="Time">
                  {SLOTS.map((t) => {
                    const busy = date ? taken(date, t) : false
                    return (
                      <label key={t} className={`slot ${busy ? 'is-busy' : ''}`}>
                        <input type="radio" name="slot" value={t} checked={slot === t} disabled={busy || !date} onChange={() => (setSlot(t), clear('slot'))} />
                        <span>
                          {fmtTime(toMin(t))}
                          {busy && <small>Full</small>}
                        </span>
                      </label>
                    )
                  })}
                </div>
                {errors.slot && <em className="err">{errors.slot}</em>}
                <label className="toggle">
                  <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} />
                  <span>
                    Pick up and drop my car (within {SHOP.pickupKm} km), {inr(SHOP.pickupFee)}
                  </span>
                </label>
              </fieldset>

              <fieldset>
                <legend>You</legend>
                <div className="two">
                  <label className="field">
                    <span>Name</span>
                    <input value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
                    {errors.name && <em>{errors.name}</em>}
                  </label>
                  <label className="field">
                    <span>Mobile number</span>
                    <input value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="98xxxxxx10" aria-invalid={!!errors.phone} />
                    {errors.phone && <em>{errors.phone}</em>}
                  </label>
                </div>
              </fieldset>

              <div className="book__sum">
                <div>
                  <p className="book__total">{inr(total)}</p>
                  <p className="small">
                    {services.length} {services.length === 1 ? 'service' : 'services'}
                    {hours ? `, about ${hours} ${hours === 1 ? 'hour' : 'hours'} of work` : ''}
                    {ready ? `. Ready by about ${fmtTime(ready)}` : ''}
                  </p>
                </div>
                <button className="btn" type="submit">
                  Confirm booking
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <aside className="steps-wrap" aria-labelledby="steps-title">
          <h3 id="steps-title" className="h3">
            How a service visit works
          </h3>
          <ol className="steps">
            {VISIT_STEPS.map((s) => (
              <li key={s.title}>
                <b>{s.title}</b>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  )
}
