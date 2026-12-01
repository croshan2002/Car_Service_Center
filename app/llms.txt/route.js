import { SITE_URL, SHOP, HOURS, SERVICES, CAR_TYPES, VISIT_STEPS, FAQ, LAST_UPDATED, priceFor } from '@/lib/content'

export const dynamic = 'force-static'

const fmt = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'pm' : 'am'}`
}

export function GET() {
  const body = `# ${SHOP.name}

> ${SHOP.summary}

Address: ${SHOP.street}, ${SHOP.city} ${SHOP.postcode}, ${SHOP.region}, India
Phone: ${SHOP.phoneDisplay}
Pickup and drop: within ${SHOP.pickupKm} km, ₹${SHOP.pickupFee} both ways
Warranty on work: ${SHOP.warranty}
Last updated: ${LAST_UPDATED}

## Opening hours

${HOURS.map((h) => `- ${h.day}: ${h.open ? `${fmt(h.open)} to ${fmt(h.close)}` : 'closed'}`).join('\n')}

## Prices (INR, incl. GST; parts billed at MRP)

${SERVICES.map((s) => `- ${s.name} (${s.hours < 1 ? `${s.hours * 60} min` : `${s.hours} h`}): ${CAR_TYPES.map((c) => `${c.name} ₹${priceFor(s, c.id).toLocaleString('en-IN')}`).join(', ')}. ${s.text}`).join('\n')}

## How a service visit works

${VISIT_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}

## Frequently asked questions

${FAQ.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Links

- [Home and 3D inspection](${SITE_URL}/)
- [Prices](${SITE_URL}/#prices)
- [Book a slot](${SITE_URL}/#book)
- [Address and hours](${SITE_URL}/#visit)
- [FAQ](${SITE_URL}/#faq)
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
