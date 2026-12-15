import { Link } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, Mail, MessageCircle, Phone, Printer, ShieldCheck } from 'lucide-react'
import { Brand } from './brand'
import { whatsappUrl } from './data'

const ID_NUMBER = 'TLC-LOM-2024-001'
const ISSUED = 'December 2024'
const AGENT_EMAIL = 'mail@tlinecars.com'

function IdentityCard() {
  return (
    <div className="id-card" aria-label="Official agent identity card for Lucky Ovie Moses">
      <div className="id-card-header">
        <Brand light />
        <span className="id-card-badge"><ShieldCheck size={13} /> VERIFIED AGENT</span>
      </div>

      <div className="id-card-body">
        <div className="id-card-photo">
          <img src="/images/lucky-ovie-vehicle.jpg" alt="Lucky Ovie Moses photographed inside his vehicle" />
          <span className="id-card-photo-tag">PHOTO · IN VEHICLE</span>
        </div>

        <div className="id-card-info">
          <span className="id-card-label">Full name</span>
          <h2 className="id-card-name">LUCKY OVIE MOSES</h2>

          <span className="id-card-label">Position</span>
          <p className="id-card-role">Real Estate &amp; Automotive Consultant</p>

          <span className="id-card-label">Operator</span>
          <p className="id-card-operator">Thopline by Lucky Ovie · Abuja, Nigeria</p>

          <div className="id-card-rows">
            <div><span>ID No.</span><b>{ID_NUMBER}</b></div>
            <div><span>Issued</span><b>{ISSUED}</b></div>
            <div><span>Status</span><b className="id-card-status">ACTIVE</b></div>
          </div>

          <div className="id-card-contact">
            <a href="tel:+2348160875927"><Phone size={14} /> +234 816 087 5927</a>
            <a href={whatsappUrl('Hello Lucky, I found your identity card and would like to reach you.')} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>
            <a href={`mailto:${AGENT_EMAIL}`}><Mail size={14} /> {AGENT_EMAIL}</a>
          </div>
        </div>
      </div>

      <div className="id-card-footer">
        <div className="id-card-sign">
          <img src="/images/lucky-signature.png" alt="Signature of Lucky Ovie Moses" />
          <span>Authorised signature</span>
        </div>
        <div className="id-card-seal" aria-hidden="true">TLC<span>·</span></div>
      </div>
    </div>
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
      <div className="container idcard-wrap">
        <div className="idcard-toolbar">
          <Link to="/about" className="text-link"><ArrowLeft size={15} /> Back to about Lucky</Link>
          <button className="button button-dark" onClick={() => window.print()}><Printer size={16} /> Save / Print</button>
        </div>

        <div className="idcard-hero">
          <div className="eyebrow eyebrow-light"><span /> OFFICIAL IDENTITY</div>
          <h1>Meet the person<br /><em>behind Thopline.</em></h1>
          <p>A verified credential for Lucky Ovie Moses — so you always know exactly who you are talking to.</p>
        </div>

        <IdentityCard />
        <ClientLetter />

        <div className="idcard-footnote">
          <BadgeCheck size={15} />
          <span>This identity card is issued by Thopline by Lucky Ovie. For confirmation, contact the number and email shown above.</span>
        </div>

        <div className="idcard-return">
          <Link to="/contact" className="button button-gold">Get in touch <ArrowLeft size={15} style={{ transform: 'rotate(180deg)' }} /></Link>
        </div>
      </div>
    </main>
  )
}

export default IdCardPage
