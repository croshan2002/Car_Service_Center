import { ImageResponse } from 'next/og'
import { SHOP } from '@/lib/content'

export const alt = `${SHOP.name}: car service in Madhapur, Hyderabad`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  const grid = 'linear-gradient(rgba(214,233,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(214,233,255,0.12) 1px, transparent 1px)'
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#0c2340', backgroundImage: grid, backgroundSize: '40px 40px', color: '#eaf3ff', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 34, height: 34, background: '#f2c230', borderRadius: 6 }} />
          <div style={{ fontSize: 40, fontWeight: 700 }}>{SHOP.name}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>Car service in Madhapur, Hyderabad</div>
          <div style={{ fontSize: 34, marginTop: 24, color: '#9cc4ff' }}>Periodic service from ₹2,999. Fixed prices. Pickup and drop within 12 km.</div>
        </div>
        <div style={{ display: 'flex', height: 10, background: '#f2c230', width: 260 }} />
      </div>
    ),
    size
  )
}
