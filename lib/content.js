// Every fact on the page, in the JSON-LD and in llms.txt comes from this file.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.example.com').replace(/\/$/, '')
export const LAST_UPDATED = '2026-12-02'

export const SHOP = {
  name: 'Gearbox Car Care',
  legalName: 'Gearbox Car Care Pvt. Ltd.',
  summary:
    'Gearbox Car Care is a multi-brand car service centre in Madhapur, Hyderabad. We service petrol, diesel and CNG cars from every major brand, with fixed prices shown before you book, genuine or OEM-grade parts, and a 1,000 km or 30-day warranty on our work. A periodic service starts at ₹2,999 for a hatchback.',
  street: 'Plot 22, Road No. 2, Ayyappa Society, Madhapur',
  city: 'Hyderabad',
  region: 'Telangana',
  postcode: '500081',
  country: 'IN',
  phone: '+91 40 4800 2200',
  phoneDisplay: '040 4800 2200',
  email: 'service@gearbox.example',
  geo: { lat: 17.4483, lng: 78.3915 },
  bays: 8,
  pickupKm: 12,
  pickupFee: 299,
  warranty: '1,000 km or 30 days, whichever comes first',
}

export const HOURS = [
  { day: 'Monday', open: '08:30', close: '19:30' },
  { day: 'Tuesday', open: '08:30', close: '19:30' },
  { day: 'Wednesday', open: '08:30', close: '19:30' },
  { day: 'Thursday', open: '08:30', close: '19:30' },
  { day: 'Friday', open: '08:30', close: '19:30' },
  { day: 'Saturday', open: '08:30', close: '19:30' },
  { day: 'Sunday', open: null, close: null },
]

// Price multiplier by body type.
export const CAR_TYPES = [
  { id: 'hatch', name: 'Hatchback', factor: 1 },
  { id: 'sedan', name: 'Sedan', factor: 1.2 },
  { id: 'suv', name: 'SUV / MUV', factor: 1.45 },
]

// Services. `spot` is a point on the 3D car (x along the car, y up, z across), `cam` the bay camera for it.
export const SERVICES = [
  {
    id: 'periodic',
    name: 'Periodic service',
    short: 'Engine oil and filters',
    price: 2999,
    hours: 3,
    text: 'Engine oil and oil filter change, air and cabin filter clean or replace, coolant and brake fluid top-up, and a 45-point check with a written report.',
    part: 'engine',
    spot: [1.55, 0.95, 0],
    cam: { pos: [3.6, 2.4, 2.6], look: [1.4, 0.7, 0], label: 'Bay cam 1, engine bay' },
  },
  {
    id: 'brakes',
    name: 'Brake service',
    short: 'Pads, discs and fluid',
    price: 1899,
    hours: 2,
    text: 'Front pads replaced, discs measured and skimmed if needed, rear drums cleaned and adjusted, brake fluid checked for moisture.',
    part: 'brakes',
    spot: [1.45, 0.42, 0.86],
    cam: { pos: [2.6, 0.55, 2.4], look: [1.45, 0.4, 0.8], label: 'Bay cam 2, front left wheel' },
  },
  {
    id: 'battery',
    name: 'Battery check and replacement',
    short: 'Load test, terminals',
    price: 499,
    hours: 0.5,
    text: 'Load test and charging-system test. If the battery has failed, we fit a new one with a 3 to 4 year warranty; the battery is billed at MRP.',
    part: 'battery',
    spot: [1.95, 0.88, -0.45],
    cam: { pos: [2.9, 2.6, -2.2], look: [1.8, 0.75, -0.4], label: 'Bay cam 3, battery tray' },
  },
  {
    id: 'ac',
    name: 'AC service',
    short: 'Gas, filter, cooling',
    price: 1999,
    hours: 2,
    text: 'Leak test, gas recharge to the maker’s weight, cabin filter replaced, condenser cleaned, and vent temperature measured before and after.',
    part: 'ac',
    spot: [2.25, 0.62, 0.3],
    cam: { pos: [4.2, 1.1, 1.6], look: [2.1, 0.6, 0.2], label: 'Bay cam 4, condenser' },
  },
  {
    id: 'suspension',
    name: 'Suspension check',
    short: 'Shocks, links, bushes',
    price: 799,
    hours: 1,
    text: 'Shock absorbers, struts, links and bushes inspected on the lift; anything worn is shown to you before we quote a repair.',
    part: 'suspension',
    spot: [-1.45, 0.62, 0.78],
    cam: { pos: [-2.8, 0.7, 2.3], look: [-1.45, 0.55, 0.75], label: 'Bay cam 5, rear right wheel' },
  },
  {
    id: 'alignment',
    name: 'Wheel alignment and balancing',
    short: 'Computerised, all four',
    price: 999,
    hours: 1,
    text: 'Computerised four-wheel alignment, balancing for all four wheels, tyre rotation and a tread-depth reading for each tyre.',
    part: 'wheels',
    spot: [-1.45, 0.3, -0.9],
    cam: { pos: [-2.4, 0.4, -2.6], look: [-1.4, 0.35, -0.85], label: 'Bay cam 6, alignment rig' },
  },
]
export const SERVICE_BY_ID = Object.fromEntries(SERVICES.map((s) => [s.id, s]))

export const OVERVIEW_CAM = { pos: [5.4, 2.6, 5.4], look: [0, 0.55, 0], label: 'Bay cam 0, overview' }

export const VISIT_STEPS = [
  { title: 'Book a slot', text: 'Pick your services and a time on this page, or call us. You see the price before you confirm.' },
  { title: 'Drop the car or we pick it up', text: 'Drive in, or we collect it from home or office within 12 km for ₹299 both ways.' },
  { title: 'Approve anything extra', text: 'If we find something else, we send photos and a price on WhatsApp. Nothing extra is done without your yes.' },
  { title: 'Pay and drive away', text: 'You get the old parts back, a service report and a 1,000 km or 30-day warranty on our work.' },
]

export const FAQ = [
  {
    q: 'How much does a car service cost at Gearbox?',
    a: 'A periodic service costs ₹2,999 for a hatchback, ₹3,599 for a sedan and ₹4,349 for an SUV, including engine oil and the oil filter. Other parts are billed at MRP and shown to you before we fit them.',
  },
  {
    q: 'Which car brands do you service?',
    a: 'All major brands sold in India, including Maruti Suzuki, Hyundai, Tata, Mahindra, Honda, Toyota, Kia and Volkswagen, in petrol, diesel and CNG.',
  },
  {
    q: 'Will servicing my car here affect the manufacturer warranty?',
    a: 'In India, using an independent garage does not by itself void your warranty, as long as the service follows the maker’s schedule and uses parts of the right specification. Keep our bill and service report; check your warranty booklet for the exact terms.',
  },
  {
    q: 'How long does a periodic service take?',
    a: 'About 3 hours. If you drop the car by 10 am it is usually ready by 2 pm the same day.',
  },
  {
    q: 'Do you offer pickup and drop?',
    a: 'Yes, within 12 km of Madhapur, for ₹299 both ways. The driver photographs the car and fuel level at pickup.',
  },
  {
    q: 'What warranty do you give on repairs?',
    a: 'Our work has a warranty of 1,000 km or 30 days, whichever comes first. Parts carry their maker’s warranty.',
  },
  {
    q: 'When are you open?',
    a: 'Monday to Saturday, 8:30 am to 7:30 pm. We are closed on Sundays.',
  },
]

export const priceFor = (service, carType) => {
  const f = CAR_TYPES.find((c) => c.id === carType)?.factor ?? 1
  return Math.round((service.price * f) / 10) * 10 - 1
}
