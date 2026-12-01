import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow/latin-700.css'
import './globals.css'
import { SITE_URL, SHOP } from '@/lib/content'

const title = `${SHOP.name}: car service in Madhapur, Hyderabad | Prices and booking`
const description =
  'Multi-brand car service centre in Madhapur, Hyderabad. Periodic service from ₹2,999, brakes, AC, battery, suspension and wheel alignment at fixed prices. Book a slot online, pickup and drop within 12 km.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SHOP.name}` },
  description,
  applicationName: SHOP.name,
  keywords: ['car service Madhapur', 'car service Hyderabad', 'car AC service Hyderabad', 'wheel alignment Madhapur', 'multi-brand car workshop'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: SHOP.name, title, description, locale: 'en_IN' },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  category: 'Automotive',
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef3f7' },
    { media: '(prefers-color-scheme: dark)', color: '#0c2340' },
  ],
}

const themeScript = `(function(){var t;try{t=localStorage.getItem('gearbox-theme')}catch(e){}
if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
document.documentElement.dataset.theme=t;})()`

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
