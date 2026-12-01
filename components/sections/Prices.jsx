'use client'

import { CAR_TYPES, SERVICES, priceFor } from '@/lib/content'

const inr = (n) => `₹${n.toLocaleString('en-IN')}`

export function CarTypePicker({ carType, setCarType, name }) {
  return (
    <div className="seg" role="radiogroup" aria-label="Car type">
      {CAR_TYPES.map((c) => (
        <label key={c.id} className="seg__opt">
          <input type="radio" name={name} value={c.id} checked={carType === c.id} onChange={() => setCarType(c.id)} />
          <span>{c.name}</span>
        </label>
      ))}
    </div>
  )
}

export default function Prices({ carType, setCarType }) {
  return (
    <section id="prices" className="band" aria-labelledby="prices-title">
      <div className="band__head">
        <h2 id="prices-title" className="h2">
          Fixed prices, before you book
        </h2>
        <p className="lede">Labour and the listed consumables, including GST. Other parts are billed at MRP and shown to you before we fit them.</p>
      </div>
      <CarTypePicker carType={carType} setCarType={setCarType} name="price-type" />
      <div className="table-wrap">
        <table className="prices">
          <caption className="sr-only">Service prices by car type</caption>
          <thead>
            <tr>
              <th scope="col">Service</th>
              {CAR_TYPES.map((c) => (
                <th scope="col" key={c.id} className={carType === c.id ? 'is-on' : ''}>
                  {c.name}
                </th>
              ))}
              <th scope="col">Time</th>
            </tr>
          </thead>
          <tbody>
            {SERVICES.map((s) => (
              <tr key={s.id}>
                <th scope="row">
                  {s.name}
                  <span>{s.short}</span>
                </th>
                {CAR_TYPES.map((c) => (
                  <td key={c.id} className={carType === c.id ? 'is-on' : ''}>
                    {inr(priceFor(s, c.id))}
                  </td>
                ))}
                <td>{s.hours < 1 ? `${s.hours * 60} min` : `${s.hours} h`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
