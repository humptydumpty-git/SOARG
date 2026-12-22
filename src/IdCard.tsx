import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BadgeCheck, Car, Contact, Download, Gem, Handshake, House, KeyRound, Mail, MessageCircle, Phone, Printer } from 'lucide-react'
import '@fontsource/cinzel/latin-800.css'
import '@fontsource/tinos/latin-400.css'
import '@fontsource/tinos/latin-400-italic.css'
import '@fontsource/tinos/latin-700.css'
import '@fontsource/tinos/latin-700-italic.css'
import { CONTACT_EMAIL, whatsappUrl } from './data'
import { LOGO_PATH, QR_PATH, QR_SIZE } from './idCardArt'

const STAFF_ID = 'TCRS-001'
const AGENT_PHONE = '+234 816 087 5927'
const PDF_URL = '/thopline-id-card-a4.pdf'

const SERVICES = [
  { icon: Car, label: 'Car Sales & Rentals' },
  { icon: Handshake, label: 'Real Estate Sales & Investment' },
  { icon: House, label: 'Property Management' },
  { icon: KeyRound, label: 'Property Consultancy' },
  { icon: Gem, label: 'Luxury & Premium Services' },
]

const DISPLAY = 'Cinzel, Georgia, serif'
const TEXT = "Tinos, 'Times New Roman', Times, serif"

/**
 * One side of the card, drawn on an A4 portrait canvas (10 units = 1 mm).
 * Everything is SVG, so it keeps the same layout on a phone, a desktop and paper.
 */
function CardSheet({ side, label, children }: { side: 'front' | 'back'; label: string; children: ReactNode }) {
  const id = (name: string) => `idc-${side}-${name}`
  const gold = `url(#${id('gold')})`
  return (
    <svg className="a4-sheet" viewBox="0 0 2100 2970" role="group" aria-label={label} fontFamily={TEXT}>
      <defs>
        <linearGradient id={id('gold')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0a0" /><stop offset=".3" stopColor="#f0c22e" />
          <stop offset=".62" stopColor="#c98f0c" /><stop offset="1" stopColor="#ffdf66" />
        </linearGradient>
        <linearGradient id={id('streaks')} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="250" y2="190" spreadMethod="reflect">
          <stop offset="0" stopColor="#00020c" /><stop offset=".45" stopColor="#020a3a" />
          <stop offset=".8" stopColor="#0a2ee0" /><stop offset="1" stopColor="#1c48ff" />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor="#1238ff" /><stop offset=".55" stopColor="#0a1fa8" stopOpacity=".75" />
          <stop offset="1" stopColor="#05060b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('blue')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a5bff" /><stop offset="1" stopColor="#04104f" />
        </linearGradient>
        <linearGradient id={id('fade-top')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05060b" /><stop offset="1" stopColor="#05060b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('fade-left')}>
          <stop offset="0" stopColor="#05060b" /><stop offset="1" stopColor="#05060b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('fade-right')}>
          <stop offset="0" stopColor="#05060b" stopOpacity="0" /><stop offset="1" stopColor="#05060b" />
        </linearGradient>
        <clipPath id={id('card')}><rect x="60" y="130" width="1980" height="2790" rx="100" /></clipPath>
        <clipPath id={id('photo')}><rect x="650" y="985" width="800" height="930" rx="60" /></clipPath>
      </defs>

      <rect width="2100" height="2970" fill={`url(#${id('streaks')})`} />
      <rect x="60" y="130" width="1980" height="2790" rx="100" fill="#05060b" />
      <g clipPath={`url(#${id('card')})`}>
        <path d="M60 130H640C400 190 200 330 60 640Z" fill={`url(#${id('blue')})`} />
        <path d="M60 130H480C300 170 150 260 60 430Z" fill={gold} />
        {children}
      </g>
      <rect x="60" y="130" width="1980" height="2790" rx="100" fill="none" stroke={gold} strokeWidth="18" />

      {/* Lanyard clip */}
      <rect x="885" y="62" width="330" height="150" rx="44" fill="none" stroke={gold} strokeWidth="26" />
      <rect x="925" y="0" width="250" height="100" rx="12" fill={gold} />
      <rect x="925" y="118" width="250" height="66" rx="16" fill={gold} />

      {/* Letterhead */}
      <g fill={gold} textAnchor="middle">
        <path transform="translate(470 262) scale(1.47)" fillRule="evenodd" d={LOGO_PATH} />
        <text x="1050" y="700" fontFamily={DISPLAY} fontWeight="800" fontSize="190" textLength="1640" lengthAdjust="spacingAndGlyphs">THOPLINE CARS</text>
        <text x="1050" y="812" fontFamily={DISPLAY} fontWeight="800" fontSize="100" textLength="1600" lengthAdjust="spacingAndGlyphs">AND REAL ESTATE SERVICES</text>
      </g>
    </svg>
  )
}

function CardFront() {
  const gold = 'url(#idc-front-gold)'
  const rows: { icon: typeof Contact; label: string; value: string; href?: string }[] = [
    { icon: Contact, label: 'Staff ID', value: STAFF_ID },
    { icon: Phone, label: 'Phone', value: AGENT_PHONE, href: `tel:${AGENT_PHONE.replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  ]
  return (
    <CardSheet side="front" label="Front of the identity card of Mr. Lucky Ovie Moses, CEO and Founder">
      <ellipse cx="330" cy="1440" rx="560" ry="560" fill="url(#idc-front-glow)" />
      <ellipse cx="1770" cy="1440" rx="560" ry="560" fill="url(#idc-front-glow)" />
      <path d="M60 1800 700 1180V1330L60 1950Z" fill={gold} />
      <path d="M2040 1290 1400 1700V1850L2040 1440Z" fill={gold} />
      <path d="M1240 2920C1660 2860 1930 2680 2040 2380V2920Z" fill="url(#idc-front-blue)" />
      <path d="M1480 2920C1760 2870 1950 2770 2040 2600V2920Z" fill={gold} />

      <text x="1050" y="902" textAnchor="middle" fontSize="82" fontStyle="italic" fill="#fff">…Drive Your Dreams, Own Your Space</text>
      <path d="M200 942H1900" stroke="#e3b02a" strokeWidth="5" />

      <rect x="650" y="985" width="800" height="930" rx="60" fill="#fff" />
      <image href="/images/lucky-ovie.jpg" x="650" y="1015" width="800" height="1067" clipPath="url(#idc-front-photo)">
        <title>Lucky Ovie Moses</title>
      </image>
      <rect x="650" y="985" width="800" height="930" rx="60" fill="none" stroke={gold} strokeWidth="20" />

      <path d="M250 1890H1850L1920 1977 1850 2064H250L180 1977Z" fill={gold} stroke="#fff0a0" strokeWidth="5" />
      <text x="1050" y="2016" textAnchor="middle" fontSize="122" fontWeight="700" fill="#080808">Mr. Lucky Ovie Moses</text>
      <text x="1050" y="2168" textAnchor="middle" fontSize="102" fontWeight="700" fill="#fff">CEO / FOUNDER</text>
      <text x="1050" y="2256" textAnchor="middle" fontSize="80" fontWeight="700" fill="#f4c83c">Thopline Cars and Real Estate Services</text>
      <path d="M300 2290H1800" stroke="#e3b02a" strokeWidth="5" />

      {rows.map(({ icon: Icon, label, value, href }, i) => {
        const y = 2366 + i * 80
        const text = <text x="850" y={y} fontSize="72" fill="#fff">{value}</text>
        return (
          <g key={label}>
            <rect x="218" y={y - 58} width="72" height="72" rx="16" fill="#f0c22e" />
            <Icon x={230} y={y - 46} width={48} height={48} color="#080808" strokeWidth={2.4} />
            <text x="360" y={y} fontSize="72" fill="#fff">{label}</text>
            <text x="760" y={y} fontSize="72" fill="#fff">:</text>
            {href ? <a href={href}>{text}</a> : text}
          </g>
        )
      })}

      <g role="img" aria-label="QR code that opens this identity page">
        <rect x="218" y="2584" width="270" height="270" rx="10" fill="#fff" />
        <path transform={`translate(238 2604) scale(${230 / QR_SIZE})`} d={QR_PATH} fill="#000" shapeRendering="crispEdges" />
      </g>
      <image href="/images/lucky-signature-gold.png" x="720" y="2540" width="664" height="272"><title>Signature of Lucky Ovie Moses</title></image>
      <path d="M720 2814H1384" stroke="#e3b02a" strokeWidth="4" />
      <text x="1052" y="2872" textAnchor="middle" fontSize="60" fontWeight="700" fill="#f4c83c">Authorised Signature</text>
    </CardSheet>
  )
}

function CardBack() {
  const gold = 'url(#idc-back-gold)'
  return (
    <CardSheet side="back" label="Back of the identity card: services offered by Thopline Cars and Real Estate Services">
      <path d="M2040 1180 1060 2250H1360L2040 1500Z" fill="url(#idc-back-blue)" opacity=".38" />

      <path d="M200 950H1900" stroke="#e3b02a" strokeWidth="5" />
      <rect x="480" y="874" width="1140" height="152" rx="26" fill={gold} stroke="#fff0a0" strokeWidth="5" />
      <text x="1050" y="988" textAnchor="middle" fontSize="110" fontWeight="700" fill="#080808">OUR SERVICES</text>

      {SERVICES.map(({ icon: Icon, label }, i) => {
        const y = 1120 + i * 134
        return (
          <g key={label}>
            <circle cx="360" cy={y} r="64" fill={gold} stroke="#fff0a0" strokeWidth="4" />
            <Icon x={318} y={y - 42} width={84} height={84} color="#080808" strokeWidth={2} />
            <text x="510" y={y + 30} fontSize="92" fill="#fff">{label}</text>
          </g>
        )
      })}

      <path d="M200 1746H1900" stroke="#e3b02a" strokeWidth="5" />
      <g textAnchor="middle" fontSize="116" fontWeight="700" fontStyle="italic" fill="#f4c83c">
        <text x="1050" y="1852">Your Trusted Partner</text>
        <text x="1050" y="1960">in Cars and Real Estate</text>
      </g>

      <image href="/images/id-card-scene.jpg" x="150" y="1862" width="1800" height="1005" clipPath="url(#idc-back-scene)" />
      <clipPath id="idc-back-scene"><rect x="60" y="2050" width="1980" height="820" /></clipPath>
      <rect x="60" y="2045" width="1980" height="150" fill="url(#idc-back-fade-top)" />
      <rect x="140" y="2050" width="260" height="820" fill="url(#idc-back-fade-left)" />
      <rect x="1810" y="2050" width="145" height="820" fill="url(#idc-back-fade-right)" />

      <rect x="190" y="2004" width="1720" height="122" rx="61" fill="#05060b" stroke={gold} strokeWidth="8" />
      <g textAnchor="middle" fontSize="74" fontWeight="700" fill="#fff">
        <text x="440" y="2089">Integrity</text>
        <text x="1040" y="2089">Professionalism</text>
        <text x="1650" y="2089">Excellence</text>
      </g>
      {[680, 1395].map((x) => (
        <path key={x} transform={`translate(${x} 2065) scale(3.6)`} d="M0-10 2.9-3.6 9.8-2.9 4.6 1.8 6.1 8.6 0 5.1-6.1 8.6-4.6 1.8-9.8-2.9-2.9-3.6Z" fill="#f4c83c" />
      ))}

      <path d="M60 2800Q1050 2660 2040 2800V2920H60Z" fill={gold} />
      <text x="1050" y="2846" textAnchor="middle" fontSize="84" fontWeight="700" fontStyle="italic" fill="#080808">Together, We Drive Greater Value</text>
    </CardSheet>
  )
}

function ClientLetter() {
  return (
    <section className="id-letter">
      <div className="eyebrow"><span /> A NOTE TO CLIENTS &amp; FUTURE ONES</div>
      <h2>A personal letter from Lucky.</h2>
      <div className="id-letter-sheet">
        <p className="id-letter-salute">Dear Client,</p>
        <p>
          Thank you for taking the time to know who you are dealing with. This card is my way of
          saying that every property and every vehicle I present comes with a real person behind it —
          someone you can call, message and meet.
        </p>
        <p>
          I founded Thopline to keep things simple and honest. Whether you are buying a home, finding
          your next drive, or simply exploring what is possible in Abuja, my promise is the same: clear
          information, straight answers and support that continues long after the first conversation.
        </p>
        <p>
          You are welcome to verify this identity through the details shown, reach me directly on
          WhatsApp, or arrange a meeting. The signature below is my own — a small mark of the
          genuineness I bring to every client relationship.
        </p>
        <div className="id-letter-sign">
          <img src="/images/lucky-signature.png" alt="Signature of Lucky Ovie Moses" />
          <div>
            <b>Lucky Ovie Moses</b>
            <span>Founder, Thopline · Abuja, Nigeria</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export function IdCardPage() {
  return (
    <main className="idcard-page">
      {/* Mounted only on this page, so other pages keep their normal print margins. */}
      <style>{'@page{size:A4 portrait;margin:0}'}</style>
      <div className="container idcard-wrap">
        <div className="idcard-toolbar">
          <Link to="/about" className="text-link"><ArrowLeft size={15} /> About Lucky</Link>
          <div className="idcard-actions">
            <button className="button idcard-print" onClick={() => window.print()}><Printer size={16} /> Print</button>
            <a className="button button-gold" href={PDF_URL} download="Lucky-Ovie-Moses-ID-Card-A4.pdf"><Download size={16} /> A4 PDF</a>
          </div>
        </div>

        <div className="idcard-hero">
          <div className="eyebrow eyebrow-light"><span /> OFFICIAL IDENTITY</div>
          <h1>Meet the person<br /><em>behind Thopline.</em></h1>
          <p>A verified credential for Lucky Ovie Moses — so you always know exactly who you are talking to.</p>
        </div>

        <div className="idcard-sheets">
          <CardFront />
          <CardBack />
        </div>
        <div className="idcard-contact">
          <a href={`tel:${AGENT_PHONE.replace(/\s/g, '')}`}><Phone size={16} /> {AGENT_PHONE}</a>
          <a href={whatsappUrl('Hello Lucky, I found your identity card and would like to reach you.')} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>
        </div>
        <ClientLetter />

        <div className="idcard-footnote">
          <BadgeCheck size={15} />
          <span>This identity card is issued by Thopline by Lucky Ovie. For confirmation, contact the number and email shown above.</span>
        </div>

        <div className="idcard-return">
          <Link to="/contact" className="button button-gold">Get in touch <ArrowRight size={15} /></Link>
        </div>
      </div>
    </main>
  )
}

export default IdCardPage
