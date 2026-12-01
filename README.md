# Gearbox Car Care: car service centre site (Day 12)

A page for a fictional multi-brand car workshop in Madhapur, Hyderabad, built with **Next.js 16** (App Router), React Three Fiber, Motion, GSAP + Lenis.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Set your real domain so canonical URLs, the sitemap, OG tags and JSON-LD use it:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## What's on the page

- **The bay feed**: the car sits in a service bay with a live "bay cam" label and clock in the corner.
  - Drag to look around.
  - **Paint / X-ray**: a yellow scanner bar sweeps across the car. Behind the bar the car stays painted; in front of it the car turns into blueprint lines, and you can see the engine, battery, AC condenser, brake discs, springs and exhaust inside.
  - **Tap a hotspot** (or a service under the feed) to hard-cut to that bay's camera. The part glows, and a card shows the price for your car type, the time it takes, and what is done. **Add to booking** puts it in the booking form.
- **Fixed prices**: a full table for hatchback, sedan and SUV. The column for your chosen car type is highlighted.
- **Book a slot**, an app-style form:
  - Car type and model, and a services checklist synced with the 3D feed.
  - The next 8 days (Sundays closed) and time slots, some already full.
  - Pickup and drop for ₹299.
  - Name and mobile number with inline validation.
  - A live total and "ready by" estimate, then a confirmation with a booking reference. It is a demo; nothing is sent.
- "How a service visit works" steps, address with a map link, hours, FAQ, footer.
- **Dark/light theme**: light is drawing paper, dark is blueprint blue. The car paint and blueprint lines follow the theme.
- If WebGL fails, the 3D feed hides and the service list, prices and booking still work.

## Techniques new on this day

| Technique | Where |
| --- | --- |
| X-ray transition: one moving clipping plane splits solid materials from blueprint materials (`localClippingEnabled`), with a scanner bar on the plane | `components/three/Scene.jsx` |
| Blueprint look: EdgesGeometry line shells and translucent internal parts that glow when their service is in focus | `Car`, `Part` in `Scene.jsx` |
| Hotspots as real HTML buttons, projected from 3D every frame without React re-renders | `project()` in `Scene.jsx`, `components/sections/Bay.jsx` |
| Hard-cut "bay cameras" with a slow push-in, and orbit only in the overview | `Rig` in `Scene.jsx` |
| Slot-booking UI: availability grid, validation, live estimate | `components/sections/Booking.jsx` |

## SEO / AEO / GEO

| Item | Where |
| --- | --- |
| Server-rendered text (summary, services, full price table, steps, hours, FAQ) | App Router; only the canvas is client-only |
| Metadata, canonical, Open Graph, Twitter, generated OG image | `app/layout.jsx`, `app/opengraph-image.jsx` |
| JSON-LD: AutoRepair (address, geo, hours, OfferCatalog of services with prices per car type), WebSite, WebPage, HowTo, FAQPage | `app/page.jsx` |
| `robots.txt` (AI crawlers allowed), `sitemap.xml`, `/llms.txt` | `app/robots.js`, `app/sitemap.js`, `app/llms.txt/route.js` |
| Answer-first FAQ, prices as a `<table>`, `<address>`, "last updated" date | components |
| Every fact in one file | `lib/content.js` |

Gearbox Car Care is a fictional business; the address, phone number and prices are demo content.
