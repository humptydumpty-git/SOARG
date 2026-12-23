import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowDownRight, ArrowLeft, ArrowRight, BadgeCheck, BedDouble, Building2, CarFront, Check,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Fuel, Gauge, Heart, Home, KeyRound, Layers3,
  ListFilter, LoaderCircle, LockKeyhole, MapPin, Menu, MessageCircle, Moon, MoveUpRight, Phone,
  Search, Send, ShieldCheck, SlidersHorizontal, Sparkles, Sun, Tag, X, Zap,
} from 'lucide-react'
import type { Listing, Kind, ListingStatus } from './data'
import { CONTACT_EMAIL, formatNaira, formatPrice, listingMessage, normalizedWhatsAppNumber, whatsappUrl } from './data'
import { Brand } from './brand'
import { IdCardPage } from './IdCard'
import { preparePhoto } from './photo'
import { isSupabaseConfigured, loadListings, supabase } from './supabase'
import { useTheme, type Theme } from './theme'

type ToastMessage = { text:string; type?:'error'|'success' }

function useInventory(path:string) {
  const [remote, setRemote] = useState<Listing[]>([])
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!supabase) { setLoaded(true); return }
    loadListings().then((items) => { setRemote(items); setFailed(false); setLoaded(true) }).catch(() => { setFailed(true); setLoaded(true) })
  }, [path])
  return { listings: remote, loaded, failed }
}

function StatusPill({ status }: { status:ListingStatus }) {
  return <span className={`status-pill status-${status.toLowerCase().replaceAll(' ','-')}`}><i />{status}</span>
}

function CatalogueEmpty({ kind, loading=false, failed=false }: { kind:Kind; loading?:boolean; failed?:boolean }) {
  const isProperty=kind==='property'
  if (loading) return <div className="empty-state"><div><LoaderCircle className="spin" size={22}/></div><p>Loading listings…</p></div>
  if (failed) return <div className="empty-state"><div><CircleHelp size={24}/></div><h3>Listings are unavailable right now.</h3><p>Please try again shortly, or reach Lucky directly and he will help.</p><button className="button button-dark" onClick={()=>window.location.reload()}>Try again <ArrowRight size={16}/></button><a href={whatsappUrl('Hello Lucky, I’d like help with a property or car in Abuja.')} target="_blank" rel="noreferrer" className="empty-help"><MessageCircle size={14}/> WhatsApp Lucky</a></div>
  return <div className="empty-state"><div>{isProperty?<Home size={24}/>:<CarFront size={24}/>}</div><h3>{isProperty?'New properties coming soon.':'New vehicles coming soon.'}</h3><p>{isProperty?'Lucky is adding verified properties. Tell us what you are looking for and we will help you find it.':'Lucky is adding vehicles to the collection. Tell us what you are looking for and we will help you find it.'}</p><Link to="/contact" className="button button-dark">Ask Lucky <ArrowRight size={16}/></Link><a href={whatsappUrl('Hello Lucky, I’m looking for help with a property or car in Abuja.')} target="_blank" rel="noreferrer" className="empty-help"><MessageCircle size={14}/> WhatsApp Lucky</a></div>
}

function ListingCard({ item, index=0 }: { item:Listing; index?:number }) {
  const [saved,setSaved]=useState(()=>{try{return (JSON.parse(localStorage.getItem('tlinecars:saved')||'[]') as string[]).includes(item.id)}catch{return false}})
  const icon = item.kind === 'property' ? <BedDouble size={14}/> : <Gauge size={14}/>
  return <article className="listing-card" style={{animationDelay:`${index*55}ms`}}>
    <Link to={`/${item.kind === 'property' ? 'properties' : 'cars'}/${item.slug}`} className="listing-photo-wrap" aria-label={`View ${item.title}`}>
      <img className="listing-photo" src={item.images?.[0] || '/images/abuja-residence.jpg'} alt={item.title} loading="lazy" />
      <div className="photo-chips"><StatusPill status={item.status}/></div>
      <button className={`save-button ${saved?'is-saved':''}`} type="button" aria-label={saved?'Remove saved listing':'Save listing'} aria-pressed={saved} onClick={(event) => { event.preventDefault(); event.stopPropagation(); const current=new Set<string>(JSON.parse(localStorage.getItem('tlinecars:saved')||'[]')); if(current.has(item.id))current.delete(item.id);else current.add(item.id);localStorage.setItem('tlinecars:saved',JSON.stringify([...current]));setSaved(current.has(item.id)) }}><Heart size={17}/></button>
      <span className="photo-arrow"><MoveUpRight size={17}/></span>
    </Link>
    <div className="listing-card-copy">
      <div className="listing-location"><MapPin size={13}/>{item.location}</div>
      <Link to={`/${item.kind === 'property' ? 'properties' : 'cars'}/${item.slug}`} className="listing-title">{item.kind === 'vehicle' && <span className="car-year">{item.year} </span>}{item.title}</Link>
      <div className="listing-details">{item.kind === 'property' ? <><span>{icon}{item.bedrooms ? `${item.bedrooms} beds` : `${item.area_sqm} sqm`}</span><span><Layers3 size={14}/>{item.property_type}</span></> : <><span>{icon}{item.condition}</span><span><Gauge size={14}/>{item.mileage}</span></>}</div>
      <div className="listing-card-bottom"><div><small>{item.purpose === 'For sale' ? 'Asking price' : item.purpose === 'Short let' ? 'From' : 'Rate'}</small><strong>{formatPrice(item)}</strong></div><Link to={`/${item.kind === 'property' ? 'properties' : 'cars'}/${item.slug}`} className="round-link" aria-label="View details"><ArrowRight size={17}/></Link></div>
    </div>
  </article>
}

function ThemeToggle({ theme, onToggle }: { theme:Theme; onToggle:()=>void }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return <button type="button" className="theme-toggle" onClick={onToggle} aria-label={`Switch to ${next} mode`} aria-pressed={theme === 'dark'} title={`Switch to ${next} mode`}>
    <span className="theme-toggle-icon">{theme === 'dark' ? <Sun size={17}/> : <Moon size={16}/>}</span>
    <span className="theme-toggle-label">{theme === 'dark' ? 'Day mode' : 'Night mode'}</span>
  </button>
}

function Header({ theme, onToggleTheme }: { theme:Theme; onToggleTheme:()=>void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setMenuOpen(false), [location.pathname])
  return <>
    <div className="topline"><div className="container topline-inner"><span><MapPin size={13}/> Serving Abuja & the FCT</span><span className="topline-right"><span><Clock3 size={13}/> Personal service, every step</span><span className="topline-dot"/><a href={`tel:+${normalizedWhatsAppNumber}`}>+234 816 087 5927</a></span></div></div>
    <header className="site-header"><div className="container nav-inner">
      <Brand />
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <NavLink to="/properties" className={({isActive})=>isActive?'nav-active':''}>Properties</NavLink>
        <NavLink to="/cars" className={({isActive})=>isActive?'nav-active':''}>Cars</NavLink>
        <NavLink to="/about" className={({isActive})=>isActive?'nav-active':''}>Our approach</NavLink>
        <NavLink to="/id-card" className={({isActive})=>isActive?'nav-active':''}>Agent ID</NavLink>
        <NavLink to="/contact" className={({isActive})=>isActive?'nav-active':''}>Contact</NavLink>
        <Link to="/contact" className="mobile-contact-cta">Let’s talk <ArrowRight size={16}/></Link>
      </nav>
      <div className="nav-actions"><ThemeToggle theme={theme} onToggle={onToggleTheme}/><a className="nav-whatsapp" href={whatsappUrl('Hello Lucky, I would like to make an enquiry.')} target="_blank" rel="noreferrer"><MessageCircle size={16}/><span>WhatsApp</span></a><button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen?'Close menu':'Open menu'} aria-expanded={menuOpen}>{menuOpen?<X/>:<Menu/>}</button></div>
    </div></header>
  </>
}

function Footer() {
  return <footer className="site-footer"><div className="container footer-main">
    <div className="footer-brand-col"><Brand light/><p>Good decisions start with good conversations. Find your next address or your next drive—with someone who listens first.</p><a className="footer-email" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <ArrowRight size={15}/></a></div>
    <div className="footer-link-col"><strong>Explore</strong><Link to="/properties">Properties</Link><Link to="/cars">Cars & motoring</Link><Link to="/about">Meet Lucky</Link><Link to="/id-card">Verify identity</Link><Link to="/contact">Get in touch</Link></div>
    <div className="footer-contact-col"><strong>Start a conversation</strong><span>Abuja, Federal Capital Territory</span><a href="tel:+2348160875927">+234 816 087 5927</a><a href="tel:+2347017981706">+234 701 798 1706</a><a href={whatsappUrl('Hello Lucky, I’d like to talk about your services.')} target="_blank" rel="noreferrer" className="footer-chat"><MessageCircle size={15}/> Message Lucky</a></div>
  </div><div className="container"><InstallControl/></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Thopline by Lucky Ovie Moses</span><span className="developer-credit">Developed by <strong>Hump Signature</strong></span><span className="footer-tagline">Made for Abuja. Built around trust.</span><Link to="/admin">Admin</Link></div></footer>
}

function InstallControl() {
  const [installEvent,setInstallEvent]=useState<any>(null)
  const [helpOpen,setHelpOpen]=useState(false)
  const [ios,setIos]=useState(false)
  const [installed,setInstalled]=useState(false)
  useEffect(()=>{
    const ua=navigator.userAgent
    const iosDevice=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
    setIos(iosDevice&&!(window as any).navigator.standalone)
    if(window.matchMedia('(display-mode: standalone)').matches||(window as any).navigator.standalone)setInstalled(true)
    const onPrompt=(event:Event)=>{event.preventDefault();setInstallEvent(event)}
    const onInstalled=()=>{setInstalled(true);setInstallEvent(null);setHelpOpen(false)}
    window.addEventListener('beforeinstallprompt',onPrompt)
    window.addEventListener('appinstalled',onInstalled)
    return()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled)}
  },[])
  async function handleInstall(){
    if(installEvent){await installEvent.prompt();const choice=await installEvent.userChoice;if(choice?.outcome==='accepted')setInstalled(true);setInstallEvent(null);return}
    setHelpOpen(value=>!value)
  }
  if(installed)return <span className="install-installed"><Check size={13}/> Added to your home screen</span>
  return <div className="install-control"><span className="install-copy"><span className="install-icon"><Home size={17}/></span><span><b>Take Thopline with you.</b><small>Install for a quicker, app-like visit.</small></span></span><button onClick={handleInstall} className="install-button">Install the app <ArrowDownRight size={14}/></button>{helpOpen&&<div className="install-help" role="status"><button aria-label="Close install instructions" onClick={()=>setHelpOpen(false)}><X size={14}/></button><b>{ios?'Add Thopline to your iPhone':'Add Thopline to your home screen'}</b><span>{ios?'In Safari, tap Share, then “Add to Home Screen”.':'Open your browser menu and choose “Install app” or “Add to Home screen”.'}</span></div>}</div>
}

function WhatsAppFloat() {
  return <a className="wa-float" href={whatsappUrl('Hello Lucky, I found your website and would like to enquire.')} target="_blank" rel="noreferrer" aria-label="Chat with Lucky on WhatsApp"><MessageCircle size={23}/><span>Chat with Lucky</span></a>
}

function SearchPanel({ kind: initialKind='property', large=false }: { kind?:Kind; large?:boolean }) {
  const [kind,setKind]=useState<Kind>(initialKind)
  const [location,setLocation]=useState('')
  const [purpose,setPurpose]=useState('')
  const [query,setQuery]=useState('')
  const navigate=useNavigate()
  function submit(event:FormEvent) { event.preventDefault(); const params=new URLSearchParams(); if(location) params.set('location',location);if(purpose) params.set('purpose',purpose);if(query) params.set('q',query); navigate(`/${kind==='property'?'properties':'cars'}?${params.toString()}`) }
  return <form className={`search-panel ${large?'search-panel-large':''}`} onSubmit={submit}>
    <div className="search-tabs"><button type="button" onClick={()=>setKind('property')} className={kind==='property'?'selected':''}><Building2 size={16}/> Property</button><button type="button" onClick={()=>setKind('vehicle')} className={kind==='vehicle'?'selected':''}><CarFront size={17}/> Cars</button></div>
    <div className="search-fields">
      <label className="search-field"><span>{kind==='property'?'I’m looking to':'I want to'}</span><select value={purpose} onChange={e=>setPurpose(e.target.value)}><option value="">{kind==='property'?'Buy, rent or short let':'Buy or rent'}</option>{(kind==='property'?['For sale','For rent','Short let','Lease']:['For sale','For rent']).map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="search-field"><span>Where</span><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Area, e.g. Maitama" /></label>
      {large&&<label className="search-field search-extra"><span>{kind==='property'?'Property type':'Make or model'}</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={kind==='property'?'Duplex, apartment…':'Toyota, Mercedes…'}/></label>}
      <button className="search-submit" type="submit"><Search size={17}/><span>Explore</span><ArrowRight size={16}/></button>
    </div>
  </form>
}

function SectionHead({eyebrow,title,body,link,linkText}: {eyebrow:string;title:string;body?:string;link?:string;linkText?:string}) {
  return <div className="section-head"><div><div className="eyebrow"><span/>{eyebrow}</div><h2>{title}</h2>{body&&<p>{body}</p>}</div>{link&&<Link to={link} className="text-link">{linkText||'View all'} <ArrowRight size={16}/></Link>}</div>
}

function HomePage({ listings, loaded, failed }: {listings:Listing[]; loaded:boolean; failed:boolean}) {
  const properties=listings.filter(x=>x.kind==='property').slice(0,3)
  const cars=listings.filter(x=>x.kind==='vehicle').slice(0,3)
  return <main>
    <section className="hero-section"><div className="hero-backdrop"/><div className="container hero-content">
      <div className="hero-copy"><div className="hero-overline"><span className="hero-star">✳</span> YOUR ABUJA PROPERTY & AUTO PARTNER <span className="hero-line"/></div><h1>Find a place.<br/><em>Find your drive.</em></h1><p>Good decisions start with the right conversation. Explore homes and quality vehicles with Lucky Ovie Moses.</p><div className="hero-actions"><Link className="button button-gold" to="/properties">Explore properties <ArrowRight size={17}/></Link><Link className="button button-outline" to="/cars"><CarFront size={17}/> Browse cars</Link></div><div className="hero-trust"><span className="avatar-stack"><i>L</i><i><ShieldCheck size={14}/></i></span><span>Personal service.<br/><strong>Clear, honest guidance.</strong></span></div></div>
      <div className="hero-search"><div className="hero-search-heading"><div><span>Find what feels right</span><small>Start with the essentials</small></div><span className="search-sparkle"><Sparkles size={17}/></span></div><SearchPanel large/><div className="hero-search-foot"><ShieldCheck size={14}/> Direct access to Lucky, no middlemen.</div></div>
    </div><a href="#properties" className="hero-scroll"><span>SCROLL TO EXPLORE</span><ArrowDownRight size={15}/></a><div className="hero-index">01 <span/> 03</div></section>
    <div className="container trustbar"><div className="trustbar-note"><span className="trust-icon"><BadgeCheck size={19}/></span><strong>Thoughtfully guided</strong><span>Clear information, real conversations</span></div><div className="trustbar-note"><span className="trust-icon"><MapPin size={19}/></span><strong>Abuja, at heart</strong><span>Local knowledge across the FCT</span></div><div className="trustbar-note"><span className="trust-icon"><KeyRound size={18}/></span><strong>One trusted contact</strong><span>Property, motoring & more</span></div><div className="trustbar-note"><span className="trust-icon"><MessageCircle size={18}/></span><strong>Easy to reach</strong><span>WhatsApp, call or simply ask</span></div></div>
    <section className="section-pad" id="properties"><div className="container"><SectionHead eyebrow="A PLACE TO CALL YOURS" title="Find your place in Abuja." body="From a city apartment to a home with room for everyone—start with what matters to you." link="/properties" linkText="All properties"/>{properties.length>0?<div className="listing-grid">{properties.map((item,index)=><ListingCard key={item.id} item={item} index={index}/>)}</div>:<CatalogueEmpty kind="property" loading={!loaded} failed={failed}/>}<div className="mobile-see-all"><Link to="/properties" className="text-link">Explore all properties <ArrowRight size={16}/></Link></div></div></section>
    <section className="cars-band"><div className="container cars-band-inner"><div className="cars-band-copy"><div className="eyebrow eyebrow-light"><span/> THE ROAD AHEAD</div><h2>Your next drive,<br/><em>without the guesswork.</em></h2><p>Find a car that fits your life. Ask direct questions, get clear answers and take your time making the right choice.</p><Link to="/cars" className="button button-gold">Explore vehicles <ArrowRight size={17}/></Link><div className="cars-band-foot"><span><Check size={15}/> Personal viewing</span><span><Check size={15}/> Straight answers</span></div></div><div className="cars-band-photo"><img src="/images/executive-sedan.jpg" alt="A polished executive sedan outside a modern Abuja residence" loading="lazy"/><span className="photo-caption"><span>MADE FOR THE JOURNEY</span><ArrowUpRightIcon/></span></div><div className="cars-band-accent">T / L</div></div></section>
    <section className="section-pad vehicles-section"><div className="container"><SectionHead eyebrow="MOTORING, MADE PERSONAL" title="A car that feels like yours." body="Explore a considered selection of vehicles. Looking for something specific? Let’s find it together." link="/cars" linkText="All vehicles"/>{cars.length>0?<div className="listing-grid">{cars.map((item,index)=><ListingCard key={item.id} item={item} index={index}/>)}</div>:<CatalogueEmpty kind="vehicle" loading={!loaded} failed={failed}/>}<div className="mobile-see-all"><Link to="/cars" className="text-link">Explore all vehicles <ArrowRight size={16}/></Link></div></div></section>
    <section className="agent-section"><div className="container agent-grid"><div className="agent-photo-frame"><img src="/images/lucky-ovie.jpg" alt="Lucky Ovie Moses, Abuja real estate and automotive agent" loading="lazy"/><div className="agent-photo-caption"><span>THE PERSON BEHIND THE SERVICE</span><span><MapPin size={14}/> ABUJA, NIGERIA</span></div><span className="agent-photo-mark">LOM<span>.</span></span></div><div className="agent-copy"><div className="eyebrow"><span/> A LITTLE ABOUT LUCKY</div><h2>One person to call.<br/><em>A relationship to keep.</em></h2><p className="agent-intro">“The best outcomes begin when we take the time to understand what matters to you.”</p><p>I'm Lucky Ovie Moses. I help people navigate property and motoring decisions in Abuja—with a personal approach, straight answers and support from the first conversation through to the next step.</p><div className="agent-values"><div><span>01</span><b>Listen first</b></div><div><span>02</span><b>Be transparent</b></div><div><span>03</span><b>See it through</b></div></div><div className="agent-ctas"><Link to="/about" className="button button-dark">Meet Lucky <ArrowRight size={17}/></Link><a href={whatsappUrl('Hello Lucky, I’d like to speak with you.')} target="_blank" rel="noreferrer" className="agent-whatsapp"><MessageCircle size={16}/> Say hello on WhatsApp</a></div><Link to="/id-card" className="text-link agent-id-link"><BadgeCheck size={15}/> View Lucky’s verified ID card <ArrowRight size={15}/></Link></div></div></section>
    <section className="closing-cta"><div className="container closing-inner"><div className="closing-decoration">✳</div><div className="eyebrow eyebrow-light"><span/> WHEN YOU’RE READY</div><h2>Tell us what you’re<br/><em>looking for.</em></h2><p>Share the idea. We’ll take it from there—at your pace.</p><div className="closing-actions"><Link to="/contact" className="button button-gold">Start a conversation <ArrowRight size={17}/></Link><a href={whatsappUrl('Hello Lucky, I’m looking for help with a property or car in Abuja.')} target="_blank" rel="noreferrer" className="button button-outline"><MessageCircle size={17}/> WhatsApp Lucky</a></div></div></section>
  </main>
}

function ArrowUpRightIcon() { return <ArrowRight className="caption-arrow" size={18}/> }

function ListingPage({ kind, listings, loaded, failed }: { kind:Kind; listings:Listing[]; loaded:boolean; failed:boolean }) {
  const [searchParams,setSearchParams]=useSearchParams()
  const [query,setQuery]=useState(searchParams.get('q')||'')
  const [location,setLocation]=useState(searchParams.get('location')||'')
  const [purpose,setPurpose]=useState(searchParams.get('purpose')||'')
  const [status,setStatus]=useState('')
  const [category,setCategory]=useState('')
  const [bedrooms,setBedrooms]=useState('')
  const [condition,setCondition]=useState('')
  const [yearRange,setYearRange]=useState('')
  const [fuel,setFuel]=useState('')
  const [transmission,setTransmission]=useState('')
  const [features,setFeatures]=useState('')
  const [priceBand,setPriceBand]=useState('')
  const [sort,setSort]=useState('recommended')
  const [filtersOpen,setFiltersOpen]=useState(false)
  const relevant=listings.filter(x=>x.kind===kind)
  const isProperty=kind==='property'
  const categories=Array.from(new Set(relevant.map(x=>isProperty?x.property_type:x.brand).filter(Boolean) as string[])).sort()
  const conditions=Array.from(new Set(relevant.map(x=>x.condition).filter(Boolean) as string[])).sort()
  const fuels=Array.from(new Set(relevant.map(x=>x.fuel).filter(Boolean) as string[])).sort()
  const transmissions=Array.from(new Set(relevant.map(x=>x.transmission).filter(Boolean) as string[])).sort()
  const ranges=isProperty?[
    {label:'Below ₦50m',min:0,max:50_000_000},{label:'₦50m – ₦100m',min:50_000_000,max:100_000_000},{label:'₦100m – ₦200m',min:100_000_000,max:200_000_000},{label:'₦200m – ₦500m',min:200_000_000,max:500_000_000},{label:'Above ₦500m',min:500_000_000,max:Infinity},
  ]:[
    {label:'Below ₦5m',min:0,max:5_000_000},{label:'₦5m – ₦15m',min:5_000_000,max:15_000_000},{label:'₦15m – ₦30m',min:15_000_000,max:30_000_000},{label:'₦30m – ₦60m',min:30_000_000,max:60_000_000},{label:'₦60m – ₦100m',min:60_000_000,max:100_000_000},{label:'Above ₦100m',min:100_000_000,max:Infinity},
  ]
  const years=[{label:'2015 – 2018',min:2015,max:2018},{label:'2019 – 2021',min:2019,max:2021},{label:'2022 – 2024',min:2022,max:2024},{label:'2025+',min:2025,max:2100}]
  const selectedBand=ranges.find(x=>x.label===priceBand)
  const selectedYear=years.find(x=>x.label===yearRange)
  const results=useMemo(()=>relevant.filter(item=>{
    const term=query.trim().toLowerCase()
    const matchesText=!term||[item.title,item.location,item.brand,item.model,item.property_type].some(value=>value?.toLowerCase().includes(term))
    const matchesBand=!selectedBand||(item.price>=selectedBand.min&&item.price<selectedBand.max)
    const matchesBeds=!bedrooms||(bedrooms==='5+'?(item.bedrooms||0)>=5:item.bedrooms===Number(bedrooms))
    const matchesYear=!selectedYear||(!!item.year&&item.year>=selectedYear.min&&item.year<=selectedYear.max)
    const matchesFeature=!features||item.features.some(value=>value.toLowerCase().includes(features.trim().toLowerCase()))
    return matchesText&&(!location||item.location.toLowerCase().includes(location.toLowerCase()))&&(!purpose||item.purpose.toLowerCase()===purpose.toLowerCase())&&(!status||item.status.toLowerCase()===status.toLowerCase())&&(!category||(isProperty?item.property_type:item.brand)===category)&&matchesBand&&matchesBeds&&(!condition||item.condition===condition)&&matchesYear&&(!fuel||item.fuel===fuel)&&(!transmission||item.transmission===transmission)&&matchesFeature
  }).sort((a,b)=>sort==='price-low'?a.price-b.price:sort==='price-high'?b.price-a.price:0),[relevant,query,location,purpose,status,category,bedrooms,condition,yearRange,fuel,transmission,features,priceBand,sort,selectedBand,selectedYear,isProperty])
  const clear=()=>{setQuery('');setLocation('');setPurpose('');setStatus('');setCategory('');setBedrooms('');setCondition('');setYearRange('');setFuel('');setTransmission('');setFeatures('');setPriceBand('');setSearchParams({})}
  const activeCount=[query,location,purpose,status,category,bedrooms,condition,yearRange,fuel,transmission,features,priceBand].filter(Boolean).length
  return <main className="catalog-page"><div className="catalog-hero"><div className="container catalog-hero-inner"><div className="eyebrow eyebrow-light"><span/>{isProperty?'ABUJA PROPERTY COLLECTION':'THE ROAD AHEAD'}</div><h1>{isProperty?<>A place that<br/><em>feels like yours.</em></>:<>Find your next<br/><em>favourite drive.</em></>}</h1><p>{isProperty?'Thoughtful homes, rentals and spaces across Abuja. Browse, compare and ask the questions that matter.':'A considered collection of cars and SUVs. Explore at your own pace, then talk directly with Lucky.'}</p><div className="catalog-hero-meta"><span><MapPin size={14}/> Abuja & the FCT</span><span><span className="availability-dot"/> Personal viewings by arrangement</span></div><div className="catalog-hero-image"><img src={isProperty?'/images/abuja-residence.jpg':'/images/luxury-suv.jpg'} alt={isProperty?'Contemporary home in a green Abuja estate':'Luxury SUV in Abuja'} /></div></div></div>
    <div className="container catalog-body"><div className="catalog-toolbar"><div><p className="result-count"><strong>{results.length}</strong> {isProperty?'properties':'vehicles'} to explore</p><p className="result-sub">Take your time. Reach out when something feels right.</p></div><div className="catalog-toolbar-actions"><button className={`filter-toggle ${filtersOpen?'filter-active':''}`} onClick={()=>setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={16}/> Filters <span className="filter-count">{activeCount||'+'}</span></button><label className="sort-select"><span>Sort:</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={15}/></label></div></div>
      <div className={`catalog-layout ${filtersOpen?'filters-visible':''}`}><aside className="filters-panel"><div className="filters-title"><div><ListFilter size={17}/><strong>Refine your search</strong></div><button onClick={clear}>Clear all</button></div>
        <label className="filter-group"><span>{isProperty?'Keyword or type':'Make or model'}</span><div className="input-with-icon"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={isProperty?'Duplex, apartment…':'Toyota, Lexus…'}/></div></label>
        <label className="filter-group"><span>Location</span><div className="input-with-icon"><MapPin size={15}/><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Search Abuja area"/></div></label>
        <div className="filter-group"><span>{isProperty?'Looking to':'I’m interested in'}</span><div className="filter-pills">{(isProperty?['For sale','For rent','Short let','Lease']:['For sale','For rent']).map(option=><button key={option} className={purpose===option?'pill-active':''} onClick={()=>setPurpose(purpose===option?'':option)}>{option}</button>)}</div></div>
        <label className="filter-group"><span>{isProperty?'Property type':'Vehicle make'}</span><select className="filter-select" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All {isProperty?'types':'makes'}</option>{categories.map(value=><option key={value}>{value}</option>)}</select></label>
        {isProperty?<><div className="filter-group"><span>Bedrooms</span><div className="filter-pills filter-bedroom-pills">{['1','2','3','4','5+'].map(value=><button key={value} className={bedrooms===value?'pill-active':''} onClick={()=>setBedrooms(bedrooms===value?'':value)}>{value}</button>)}</div></div><label className="filter-group"><span>Feature or amenity</span><div className="input-with-icon"><Check size={14}/><input value={features} onChange={e=>setFeatures(e.target.value)} placeholder="e.g. BQ, furnished"/></div></label></>:<><label className="filter-group"><span>Condition</span><select className="filter-select" value={condition} onChange={e=>setCondition(e.target.value)}><option value="">Any condition</option>{conditions.map(value=><option key={value}>{value}</option>)}</select></label><label className="filter-group"><span>Year range</span><select className="filter-select" value={yearRange} onChange={e=>setYearRange(e.target.value)}><option value="">Any year</option>{years.map(x=><option key={x.label}>{x.label}</option>)}</select></label><label className="filter-group"><span>Fuel type</span><select className="filter-select" value={fuel} onChange={e=>setFuel(e.target.value)}><option value="">Any fuel</option>{fuels.map(value=><option key={value}>{value}</option>)}</select></label><label className="filter-group"><span>Transmission</span><select className="filter-select" value={transmission} onChange={e=>setTransmission(e.target.value)}><option value="">Any transmission</option>{transmissions.map(value=><option key={value}>{value}</option>)}</select></label></>}
        <label className="filter-group"><span>Price range</span><select className="filter-select" value={priceBand} onChange={e=>setPriceBand(e.target.value)}><option value="">Any price</option>{ranges.map(x=><option key={x.label}>{x.label}</option>)}</select></label>
        <label className="filter-group"><span>Availability</span><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="Available">Available</option><option value="Sold">Sold</option><option value="Rented">Rented</option><option value="Occupied">Occupied</option></select></label>
        <div className="filter-need-help"><CircleHelp size={18}/><div><b>Can't find it?</b><p>Tell us what you have in mind. We may be able to help.</p><Link to="/contact">Ask Lucky <ArrowRight size={14}/></Link></div></div></aside>
        <div className="catalog-results">{results.length===0?(relevant.length===0?<CatalogueEmpty kind={kind} loading={!loaded} failed={failed}/>:<div className="empty-state"><div><Search size={24}/></div><h3>No exact matches just yet.</h3><p>Try widening your search, or ask Lucky to help find the right one.</p><button className="button button-dark" onClick={clear}>Clear filters <ArrowRight size={16}/></button><Link to="/contact" className="empty-help">Ask Lucky instead <ArrowRight size={14}/></Link></div>):<><div className="results-note"><span className="note-icon"><ShieldCheck size={15}/></span>Availability changes. Please confirm every detail directly with Lucky.</div><div className="listing-grid">{results.map((item,index)=><ListingCard key={item.id} item={item} index={index}/>)}</div></>}</div></div>
    </div>
  </main>
}
function DetailPage({ listings }: {listings:Listing[]}) {
  const {slug=''}=useParams()
  const item=listings.find(x=>x.slug===slug)
  const [imageIndex,setImageIndex]=useState(0)
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})},[slug])
  if(!item) return <main className="not-found"><div className="container"><CircleHelp size={30}/><h1>We couldn't find that listing.</h1><Link to="/properties" className="button button-dark">Back to the collection <ArrowRight size={16}/></Link></div></main>
  const isHome=item.kind==='property'
  const allImages=item.images?.length?item.images:[isHome?'/images/abuja-residence.jpg':'/images/executive-sedan.jpg']
  const featurePairs=isHome?[[<BedDouble/>,`${item.bedrooms||'—'} bedrooms`],[<Layers3/>,`${item.bathrooms||'—'} bathrooms`],[<Building2/>,item.property_type||'Property'],[<Tag/>,item.area_sqm?`${item.area_sqm} sqm`:'Size on request']]:[[<CarFront/>,`${item.year||'—'} ${item.brand||''} ${item.model||''}`],[<Gauge/>,item.mileage||'Mileage on request'],[<Fuel/>,item.fuel||'Fuel on request'],[<Zap/>,item.transmission||'Transmission on request']]
  const related=listings.filter(x=>x.kind===item.kind&&x.id!==item.id).slice(0,3)
  return <main className="detail-page"><div className="container detail-breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><Link to={isHome?'/properties':'/cars'}>{isHome?'Properties':'Cars'}</Link><ChevronRight size={13}/><span>{item.title}</span></div><div className="container detail-layout">
    <div className="detail-main"><div className="detail-gallery"><img src={allImages[imageIndex]} alt={item.title} /><div className="gallery-overlays"><StatusPill status={item.status}/></div>{allImages.length>1&&<div className="gallery-controls"><button onClick={()=>setImageIndex((imageIndex+allImages.length-1)%allImages.length)} aria-label="Previous image"><ArrowLeft size={17}/></button><span>{String(imageIndex+1).padStart(2,'0')} / {String(allImages.length).padStart(2,'0')}</span><button onClick={()=>setImageIndex((imageIndex+1)%allImages.length)} aria-label="Next image"><ArrowRight size={17}/></button></div>}</div>
      <div className="detail-title-row"><div><div className="eyebrow"><span/>{item.purpose.toUpperCase()} · {isHome?item.property_type?.toUpperCase():`${item.year} ${item.brand?.toUpperCase()}`}</div><h1>{item.title}</h1><div className="detail-address"><MapPin size={15}/>{item.location}</div></div><div className="detail-price"><small>{item.purpose==='For sale'?'Asking price':'Rate'}</small><strong>{formatPrice(item)}</strong></div></div>
      <div className="spec-bar">{featurePairs.map(([icon,value],i)=><div key={i}><span>{icon}</span><b>{value as string}</b></div>)}</div>
      <section className="detail-section"><div className="detail-section-title"><div className="eyebrow"><span/> THE DETAILS</div><h2>More to know.</h2></div><p className="detail-description">{item.description}</p></section>
      <section className="detail-section detail-features"><div className="detail-section-title"><div className="eyebrow"><span/> WHAT'S INCLUDED</div><h2>{isHome?'Features & amenities':'Vehicle highlights'}</h2></div><div className="feature-tags">{item.features.map((feature)=><span key={feature}><Check size={14}/>{feature}</span>)}</div></section>
      <div className="location-card"><span className="location-pin"><MapPin size={19}/></span><div><b>{item.location}</b><span>Exact location shared directly with Lucky</span></div><a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`}>Open map <MoveUpRight size={14}/></a></div>
    </div>
    <aside className="detail-sidebar"><div className="detail-agent-card"><div className="agent-card-heading"><img src="/images/lucky-ovie.jpg" alt="Lucky Ovie Moses"/><div><span>YOUR CONTACT</span><strong>Lucky Ovie Moses</strong><small>Property & automotive</small></div><BadgeCheck size={20}/></div><p>Questions about this {isHome?'property':'vehicle'}? Talk to Lucky directly. No pressure, just a helpful conversation.</p><a href={whatsappUrl(listingMessage(item))} target="_blank" rel="noreferrer" className="button button-dark detail-whatsapp"><MessageCircle size={18}/> Ask about this listing</a><a href="tel:+2348160875927" className="detail-call"><Phone size={16}/> Call +234 816 087 5927</a><div className="agent-card-foot"><ShieldCheck size={14}/> Availability and details confirmed on enquiry</div></div><div className="sidebar-contact"><span>Prefer a different question?</span><Link to="/contact">Talk to Lucky <ArrowRight size={15}/></Link></div></aside>
  </div>{related.length>0&&<section className="section-pad related-section"><div className="container"><SectionHead eyebrow="KEEP EXPLORING" title="You might also like." link={isHome?'/properties':'/cars'} linkText="View all"/><div className="listing-grid">{related.map((x,i)=><ListingCard key={x.id} item={x} index={i}/>)}</div></div></section>}</main>
}

function AboutPage() {
  return <main className="about-page"><section className="about-hero"><div className="container about-hero-grid"><div><div className="eyebrow eyebrow-light"><span/> THE PERSON BEHIND THE SERVICE</div><h1>Not just a transaction.<br/><em>A relationship.</em></h1><p>Because choosing a home or a car is personal. The way you get there should be, too.</p><a href={whatsappUrl('Hello Lucky, I’d like to know more about working with you.')} className="button button-gold" target="_blank" rel="noreferrer">Start with a conversation <ArrowRight size={16}/></a><Link to="/id-card" className="text-link about-id-link">View my verified ID <ArrowRight size={16}/></Link></div><figure className="about-portrait"><img src="/images/lucky-ovie.jpg" alt="Lucky Ovie Moses"/><figcaption><b>Lucky Ovie Moses</b><span>Abuja, Nigeria · Property & motoring</span></figcaption></figure></div></section><section className="about-story section-pad"><div className="container about-story-grid"><div className="about-story-side"><span>01 / MY APPROACH</span><div className="about-side-mark">LOM<span>.</span></div><span>THOUGHTFUL BY DESIGN</span></div><div className="about-story-copy"><div className="eyebrow"><span/> A PERSON, NOT A PORTAL</div><h2>Clarity is the<br/><em>best place to start.</em></h2><p className="about-lede">I'm Lucky Ovie Moses, an Abuja-based real estate agent and automotive dealer. I believe a good experience feels as considered as the decision itself.</p><p>Whether you're finding a home, moving into a new space, or looking for the right vehicle, my role is to listen carefully, share what I know and stay close through the process. No big promises. Just a direct line, thoughtful help and clear next steps.</p><div className="about-principles"><div><span>01</span><div><b>Make space for the real question</b><p>There's more to a good fit than bedrooms or mileage.</p></div></div><div><span>02</span><div><b>Share the details, not the hype</b><p>Clear information makes confident decisions possible.</p></div></div><div><span>03</span><div><b>Be there for the next step</b><p>A helpful conversation should continue when it matters.</p></div></div></div></div></div></section><section className="about-services"><div className="container"><div className="eyebrow"><span/> HOW I CAN HELP</div><h2>One contact. More possibilities.</h2><div className="service-cards"><Link to="/properties"><Building2 size={21}/><span>01 / REAL ESTATE</span><b>Homes & property</b><p>Sales, rentals, short lets and commercial spaces across Abuja.</p><ArrowRight size={16}/></Link><Link to="/cars"><CarFront size={21}/><span>02 / AUTOMOTIVE</span><b>Cars & motoring</b><p>Vehicle sales, rentals, private trips and useful introductions.</p><ArrowRight size={16}/></Link><Link to="/contact"><MessageCircle size={21}/><span>03 / HERE TO HELP</span><b>More than a listing</b><p>Have something specific in mind? Let's talk about what's next.</p><ArrowRight size={16}/></Link></div></div></section><section className="about-footer-cta"><div className="container"><h2>Whenever you're ready.</h2><p>I'd be glad to hear what you're looking for.</p><Link to="/contact" className="button button-gold">Get in touch <ArrowRight size={16}/></Link></div></section></main>
}

function ContactPage({ notify }: {notify:(message:ToastMessage)=>void}) {
  const [busy,setBusy]=useState(false)
  const [done,setDone]=useState(false)
  const [contactDeliveryUrl,setContactDeliveryUrl]=useState('')
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true)
    const form=new FormData(event.currentTarget)
    const payload={name:String(form.get('name')),phone:String(form.get('phone')),email:String(form.get('email')||'')||null,message:String(form.get('message')),created_at:new Date().toISOString()}
    if(supabase){const {error}=await supabase.from('tlinecars_enquiries').insert(payload);if(error){notify({text:'We could not send that just now. Please reach Lucky on WhatsApp.',type:'error'});setBusy(false);return}setContactDeliveryUrl('');setDone(true);setBusy(false);notify({text:'Thanks — your enquiry has been sent.',type:'success'});return}
    setContactDeliveryUrl(whatsappUrl(`Hello Lucky, I’m ${payload.name}. My phone is ${payload.phone}.${payload.email?` My email is ${payload.email}.`:''} ${payload.message}`));setDone(true);setBusy(false);notify({text:'Your message is ready to send on WhatsApp.',type:'success'})
  }
  return <main className="contact-page"><section className="contact-top"><div className="container contact-top-grid"><div><div className="eyebrow eyebrow-light"><span/> A CONVERSATION STARTS HERE</div><h1>What are you<br/><em>looking for?</em></h1><p>Tell me a little about it. Whether you’re ready to make a move or just exploring, I’m here to help you think it through.</p><div className="contact-direct"><a href={whatsappUrl('Hello Lucky, I’d like to get in touch.')} target="_blank" rel="noreferrer"><span><MessageCircle size={18}/></span><div><small>THE QUICKEST WAY</small><b>Message on WhatsApp</b></div><ArrowRight size={16}/></a><a href="tel:+2348160875927"><span><Phone size={18}/></span><div><small>GIVE ME A CALL</small><b>+234 816 087 5927</b></div><ArrowRight size={16}/></a></div></div><div className="contact-form-card"><div className="form-card-head"><div className="eyebrow"><span/> LEAVE A MESSAGE</div><p>I'll get back to you as soon as I can.</p></div>{done?<div className="form-success"><span><Check size={20}/></span><h3>{contactDeliveryUrl?'Your message is ready.':'Thank you for reaching out.'}</h3><p>{contactDeliveryUrl?'Continue in WhatsApp to send your enquiry directly to Lucky.':'Your message is in. I’ll be in touch soon.'}</p>{contactDeliveryUrl&&<a className="button button-dark" href={contactDeliveryUrl} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Open WhatsApp</a>}<button onClick={()=>{setDone(false);setContactDeliveryUrl('')}} className="text-link">Send another message <ArrowRight size={15}/></button></div>:<form onSubmit={submit} className="contact-form"><label>Your name<input name="name" required placeholder="How should I address you?" autoComplete="name"/></label><div className="form-row"><label>Phone number<input name="phone" required placeholder="+234…" autoComplete="tel" type="tel"/></label><label>Email <span>(optional)</span><input name="email" placeholder="you@example.com" type="email" autoComplete="email"/></label></div><label>What can I help with?<textarea name="message" required minLength={10} rows={4} placeholder="A home, a car, a question—or just a starting point…"/></label><button type="submit" disabled={busy} className="button button-dark form-submit">{busy?<><LoaderCircle size={17} className="spin"/> Sending…</>:<>Send your message <Send size={16}/></>}</button><small className="form-privacy"><LockKeyhole size={12}/> Your details are used only to respond to this enquiry.</small></form>}</div></div></section><section className="contact-lower"><div className="container contact-lower-inner"><div><span className="eyebrow"><span/> AROUND ABUJA & THE FCT</span><h2>A real person,<br/>right here.</h2></div><div className="contact-location"><MapPin size={19}/><div><b>Abuja, Federal Capital Territory</b><span>Serving the city and surrounding communities</span></div></div><a href={`mailto:${CONTACT_EMAIL}`} className="contact-mail"><span>EMAIL ME</span><b>{CONTACT_EMAIL}</b><ArrowRight size={16}/></a></div></section></main>
}

function AdminPage({notify}: {notify:(message:ToastMessage)=>void}) {
  const [session,setSession]=useState<any>(null)
  const [profile,setProfile]=useState<any>(null)
  const [busy,setBusy]=useState(false)
  const [username,setUsername]=useState('Tlinecars')
  const [password,setPassword]=useState('')
  const [newPassword,setNewPassword]=useState('')
  const [listings,setListings]=useState<Listing[]>([])
  const [enquiries,setEnquiries]=useState<any[]>([])
  const [showForm,setShowForm]=useState(false)
  const [draft,setDraft]=useState<Listing|null>(null)
  const [formKind,setFormKind]=useState<Kind>('property')
  const [uploadBusy,setUploadBusy]=useState(false)
  const [photoUrl,setPhotoUrl]=useState('')
  const [saving,setSaving]=useState(false)
  const [formError,setFormError]=useState('')

  useEffect(()=>{
    if(!supabase)return
    let active=true
    supabase.auth.getSession().then(({data})=>{if(active&&data.session){setSession(data.session);loadProfile(data.session.user.id)}})
    const {data}=supabase.auth.onAuthStateChange((_event,next)=>{if(!active)return;setSession(next);if(!next)setProfile(null)})
    return()=>{active=false;data.subscription.unsubscribe()}
  },[])
  async function loadProfile(userId:string){if(!supabase)return;const {data,error}=await supabase.from('tlinecars_admin_members').select('must_change_password,display_name').eq('user_id',userId).maybeSingle();if(error||!data){setProfile({error:true});return}setProfile(data)}
  async function loadAdminData(){
    if(!supabase)return
    const [listingResult,enquiryResult]=await Promise.all([
      supabase.from('tlinecars_listings').select('*').order('created_at',{ascending:false}),
      supabase.from('tlinecars_enquiries').select('*').order('created_at',{ascending:false}).limit(30),
    ])
    if(listingResult.error)notify({text:'Could not load listings. Check the database setup.',type:'error'})
    else setListings((listingResult.data||[]) as Listing[])
    if(enquiryResult.error)notify({text:'Could not load enquiries. Check the database setup.',type:'error'})
    else setEnquiries(enquiryResult.data||[])
  }
  useEffect(()=>{if(session&&profile&&!profile.must_change_password&&!profile.error)loadAdminData()},[session,profile])
  async function login(e:FormEvent){e.preventDefault();if(!supabase)return;setBusy(true);const loginName=username.trim().toLowerCase();const email=loginName==='tlinecars'?'tlinecars@gmail.com':loginName;const {data,error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(error){console.error('Admin sign-in failed',{status:error.status,code:error.code,message:error.message});notify({text:`Sign-in error${error.status?` · HTTP ${error.status}`:''}: ${error.message}`,type:'error'});return}setSession(data.session);await loadProfile(data.user.id)}
  async function changePassword(e:FormEvent){e.preventDefault();if(!supabase)return;if(newPassword.length<8){notify({text:'Choose a password with at least 8 characters.',type:'error'});return}setBusy(true);const {error}=await supabase.auth.updateUser({password:newPassword});if(error){setBusy(false);notify({text:'Password could not be updated. Please try again.',type:'error'});return}const {error:completeError}=await supabase.rpc('tlinecars_complete_admin_setup',{p_new_password:newPassword});setBusy(false);if(completeError){notify({text:'Password changed, but the account still needs to be enabled. Contact the site administrator.',type:'error'});return}await loadProfile(session.user.id);setPassword('');setNewPassword('');notify({text:'New password saved. Your admin access is ready.',type:'success'})}
  async function signOut(){await supabase?.auth.signOut();setSession(null);setProfile(null)}
  function startCreate(){setFormError('');setDraft(null);setFormKind('property');setPhotoUrl('');setShowForm(true)}
  function startEdit(item:Listing){setFormError('');setDraft(item);setFormKind(item.kind);setPhotoUrl(item.images?.[0]||'');setShowForm(true);window.scrollTo({top:400,behavior:'smooth'})}
  async function saveListing(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||saving)return
    const f=new FormData(event.currentTarget);const kind=f.get('kind') as Kind;const title=String(f.get('title')).trim()
    const location=String(f.get('location')).trim();const description=String(f.get('description')).trim()
    const problem=title.length<4?'The title needs at least 4 characters.':location.length<2?'The location needs at least 2 characters.':description.length<10?'The description needs at least 10 characters. Add a few more words.':''
    setFormError(problem);if(problem){notify({text:problem,type:'error'});return}
    const slug=draft?.slug||title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')+'-'+Math.random().toString(36).slice(2,6)
    const field=(name:string)=>String(f.get(name)||'').trim()||null
    const payload:any={kind,title,slug,location,purpose:String(f.get('purpose')),price:Number(f.get('price')),status:String(f.get('status')),description,features:String(f.get('features')).split(',').map(x=>x.trim()).filter(Boolean),images:[photoUrl||field('image')||draft?.images?.[0]||'/images/abuja-residence.jpg'],is_demo:false,is_published:f.get('published')==='on'}
    if(kind==='property'){payload.property_type=field('property_type');payload.bedrooms=Number(f.get('bedrooms'))||null;payload.bathrooms=Number(f.get('bathrooms'))||null;payload.area_sqm=Number(f.get('area_sqm'))||null}
    else{payload.brand=field('brand');payload.model=field('model');payload.year=Number(f.get('year'))||null;payload.condition=field('condition');payload.mileage=field('mileage');payload.transmission=field('transmission');payload.fuel=field('fuel');payload.colour=field('colour')}
    setSaving(true)
    const result=draft?await supabase.from('tlinecars_listings').update(payload).eq('id',draft.id):await supabase.from('tlinecars_listings').insert(payload)
    setSaving(false)
    if(result.error){const text=`Listing not saved: ${result.error.message}`;setFormError(text);notify({text,type:'error'});return}
    setShowForm(false);setDraft(null);setPhotoUrl('');await loadAdminData();notify({text:draft?'Listing updated.':'Listing saved.',type:'success'})
  }
  async function togglePublish(item:Listing){if(!supabase)return;const {error}=await supabase.from('tlinecars_listings').update({is_published:!item.is_published}).eq('id',item.id);if(error){notify({text:'Could not update this listing.',type:'error'});return}loadAdminData()}
  async function changeStatus(item:Listing,status:ListingStatus){if(!supabase)return;const {error}=await supabase.from('tlinecars_listings').update({status}).eq('id',item.id);if(error){notify({text:'Could not update availability.',type:'error'});return}loadAdminData()}
  async function deleteListing(item:Listing){if(!supabase||!window.confirm(`Delete “${item.title}”? This can't be undone.`))return;const {error}=await supabase.from('tlinecars_listings').delete().eq('id',item.id);if(error){notify({text:'Could not delete this listing.',type:'error'});return}loadAdminData()}
  async function uploadImage(input:HTMLInputElement){
    const file=input.files?.[0];if(!supabase||!file)return
    setUploadBusy(true);setFormError('')
    try{
      const photo=await preparePhoto(file)
      const path=`${Date.now()}-${photo.name.replace(/[^a-zA-Z0-9._-]/g,'-')}`
      const {error}=await supabase.storage.from('tlinecars-listing-media').upload(path,photo,{upsert:false,contentType:photo.type})
      if(error)throw new Error(error.message)
      setPhotoUrl(supabase.storage.from('tlinecars-listing-media').getPublicUrl(path).data.publicUrl)
    }catch(error){
      const text=`Photo not uploaded: ${error instanceof Error?error.message:'please try again.'}`
      setFormError(text);notify({text,type:'error'})
    }finally{setUploadBusy(false);input.value=''}
  }
  if(!isSupabaseConfigured)return <main className="admin-page"><div className="container admin-wrap"><div className="admin-card admin-connect"><span className="admin-lock"><LockKeyhole/></span><div className="eyebrow"><span/> PRIVATE ADMIN</div><h1>Dashboard setup<br/><em>is in progress.</em></h1><p>Admin access is only enabled after the private database and security policies are configured. Connect Supabase using the deployment guide, then sign in here.</p><Link to="/contact" className="button button-dark">Return to the website <ArrowRight size={16}/></Link><p className="admin-secure-note"><ShieldCheck size={15}/> Admin credentials are never stored in the browser.</p></div></div></main>
  return <main className="admin-page"><div className="container admin-wrap">
    {!session?<div className="admin-card"><div className="admin-card-brand"><Brand/></div><div className="eyebrow"><span/> AUTHORISED ACCESS ONLY</div><h1>Welcome back,<br/><em>Lucky.</em></h1><p>Sign in to manage your listings and enquiries.</p><form onSubmit={login} className="admin-form"><label>Username<input name="username" id="admin-username" required value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username"/></label><label>Password<input name="password" id="admin-password" required type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label><button className="button button-dark" disabled={busy}>{busy?<><LoaderCircle className="spin" size={17}/> Signing in…</>:<>Sign in securely <ArrowRight size={16}/></>}</button></form><div className="admin-secure-note"><LockKeyhole size={14}/> Private dashboard · Secure sign-in</div></div>
    :profile?.error?<div className="admin-card"><div className="eyebrow"><span/> ACCOUNT CHECK</div><h1>Admin account<br/><em>not enrolled.</em></h1><p>This Supabase user isn't listed as an authorised administrator yet. Add its user ID to <code>admin_members</code> using the setup instructions.</p><button onClick={signOut} className="button button-dark">Sign out</button></div>
    :!profile?<div className="admin-card"><LoaderCircle className="spin"/> Checking your account…</div>
    :profile.must_change_password?<div className="admin-card"><div className="eyebrow"><span/> REQUIRED · FIRST SIGN-IN</div><h1>Set a stronger<br/><em>password.</em></h1><p>Your temporary password must be replaced before you can manage any listings.</p><form className="admin-form" onSubmit={changePassword}><label>New password<input name="new-password" id="admin-new-password" required minLength={8} type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} autoComplete="new-password"/><small>At least 8 characters. Use a unique password.</small></label><label>Confirm new password<input name="confirm-password" id="admin-confirm-password" required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label><button disabled={busy||password!==newPassword} className="button button-dark">{busy?<LoaderCircle className="spin" size={17}/>:<>Update password <ArrowRight size={16}/></>}</button></form><button className="admin-signout" onClick={signOut}>Sign out</button></div>
    :<div className="admin-dashboard"><div className="admin-dashboard-head"><div><div className="eyebrow"><span/> THOPLINE BY LUCKY OVIE · ADMIN</div><h1>Good to see you, Lucky.</h1><p>Manage your collection and keep every detail up to date.</p></div><button className="admin-signout" onClick={signOut}>Sign out <ArrowRight size={14}/></button></div>
      <div className="admin-stats"><div><span>LIVE LISTINGS</span><b>{listings.filter(x=>x.is_published).length}</b><small>Visible to the public</small></div><div><span>HIDDEN LISTINGS</span><b>{listings.filter(x=>!x.is_published).length}</b><small>Saved but not public</small></div><div><span>NEW ENQUIRIES</span><b>{enquiries.length}</b><small>Most recent 30 enquiries</small></div></div>
      <div className="admin-listings-head"><div><h2>Your listings</h2><p>Set availability honestly. Updates appear on the public catalogue.</p></div><button className="button button-dark" onClick={()=>showForm?setShowForm(false):startCreate()}>{showForm?<X size={17}/>:<span>+</span>}{showForm?'Close':'Add a listing'}</button></div>
      {showForm&&<form key={draft?.id||'new'} className="admin-listing-form" onSubmit={saveListing}><h3>{draft?'Edit listing':'New listing'}</h3><div className="form-row"><label>Listing type<select required name="kind" value={formKind} onChange={e=>setFormKind(e.target.value as Kind)}><option value="property">Property</option><option value="vehicle">Vehicle</option></select></label><label>Purpose<select required name="purpose" defaultValue={draft?.purpose||'For sale'}><option>For sale</option><option>For rent</option><option>Short let</option><option>Lease</option></select></label></div><div className="form-row"><label>Public title<input required minLength={4} maxLength={140} name="title" defaultValue={draft?.title||''} placeholder="e.g. Bright 3-bedroom home in Jabi"/></label><label>Location<input required minLength={2} maxLength={140} name="location" defaultValue={draft?.location||''} placeholder="Area, Abuja"/></label></div><div className="form-row"><label>Price (NGN)<input required name="price" type="number" min="0" defaultValue={draft?.price||''} placeholder="e.g. 85000000"/></label><label>Availability<select name="status" defaultValue={draft?.status||'Available'}><option>Available</option><option>Sold</option><option>Rented</option><option>Occupied</option></select></label></div>
        {formKind==='property'?<><div className="form-row"><label>Property type<input required name="property_type" defaultValue={draft?.property_type||''} placeholder="Duplex, apartment, land…"/></label><label>Bedrooms<input name="bedrooms" type="number" min="0" defaultValue={draft?.bedrooms??''}/></label></div><div className="form-row"><label>Bathrooms<input name="bathrooms" type="number" min="0" defaultValue={draft?.bathrooms??''}/></label><label>Floor area (sqm)<input name="area_sqm" type="number" min="0" defaultValue={draft?.area_sqm??''}/></label></div></>:<><div className="form-row"><label>Make / brand<input required name="brand" defaultValue={draft?.brand||''} placeholder="Toyota, Mercedes-Benz…"/></label><label>Model<input required name="model" defaultValue={draft?.model||''} placeholder="Model and trim"/></label></div><div className="form-row"><label>Year<input name="year" type="number" min="1950" max="2100" defaultValue={draft?.year??''}/></label><label>Condition<input name="condition" defaultValue={draft?.condition||''} placeholder="Foreign used, brand new…"/></label></div><div className="form-row"><label>Mileage<input name="mileage" defaultValue={draft?.mileage||''} placeholder="e.g. 52,000 km"/></label><label>Transmission<input name="transmission" defaultValue={draft?.transmission||''} placeholder="Automatic / Manual"/></label></div><div className="form-row"><label>Fuel<input name="fuel" defaultValue={draft?.fuel||''} placeholder="Petrol, diesel, hybrid…"/></label><label>Colour<input name="colour" defaultValue={draft?.colour||''} placeholder="Exterior colour"/></label></div></>}
        <label>Description <span>(at least 10 characters)</span><textarea required minLength={10} maxLength={6000} name="description" rows={3} defaultValue={draft?.description||''}/></label><label>Features <span>(comma separated)</span><input name="features" defaultValue={draft?.features?.join(', ')||''} placeholder="Parking, new kitchen, estate security"/></label><label>Cover image URL<input name="image" value={photoUrl} onChange={e=>setPhotoUrl(e.target.value)} placeholder="Paste an image link, or upload below"/></label><label className="upload-label"><span>Upload a cover photo {uploadBusy&&<LoaderCircle className="spin" size={15}/>}</span><input type="file" accept="image/*" disabled={uploadBusy} onChange={e=>uploadImage(e.target)}/></label>{photoUrl&&<figure className="upload-preview"><img src={photoUrl} alt="Cover photo preview"/><figcaption>Photo added. Now tap <b>{draft?'Save changes':'Save listing'}</b> below.</figcaption></figure>}<label className="checkbox-label"><input name="published" type="checkbox" defaultChecked={draft?.is_published??true}/> Publish listing immediately</label>{formError&&<p className="form-error" role="alert">{formError}</p>}<button disabled={uploadBusy||saving} className="button button-dark">{uploadBusy?'Uploading photo…':saving?'Saving…':draft?'Save changes':'Save listing'} <ArrowRight size={15}/></button></form>}
      <div className="admin-list-table">{listings.length===0?<div className="admin-empty"><Layers3 size={22}/><b>Nothing here just yet.</b><span>Add your first listing to get started.</span></div>:listings.map(item=><div key={item.id} className="admin-row"><img src={item.images?.[0]||'/images/abuja-residence.jpg'} alt=""/><div className="admin-row-info"><span>{item.kind==='property'?'PROPERTY':'VEHICLE'}</span><b>{item.title}</b><small>{item.location} · {formatNaira(item.price)}</small></div><select value={item.status} onChange={e=>changeStatus(item,e.target.value as ListingStatus)} aria-label={`Availability of ${item.title}`}><option>Available</option><option>Sold</option><option>Rented</option><option>Occupied</option></select><button className={`publish-toggle ${item.is_published?'published':''}`} onClick={()=>togglePublish(item)}>{item.is_published?'Published':'Hidden'}</button><button className="delete-listing" onClick={()=>deleteListing(item)} aria-label={`Delete ${item.title}`}><X size={16}/></button><button className="edit-listing" onClick={()=>startEdit(item)} aria-label={`Edit ${item.title}`}>Edit</button></div>)}</div>
      <div className="admin-guidance"><ShieldCheck size={16}/><span>Public pages show only published listings. Changes require administrator sign-in.</span></div>
      <section className="admin-inbox"><div className="admin-listings-head"><div><h2>Enquiries</h2><p>Private messages submitted through the website.</p></div><span className="inbox-count">{enquiries.length}</span></div>{enquiries.length===0?<div className="inbox-empty">No enquiries yet. Submitted messages will appear here.</div>:enquiries.map((entry)=><article key={entry.id} className="enquiry-row"><div><b>{entry.name}</b><span>{new Date(entry.created_at).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</span></div><a href={`tel:${entry.phone}`}><Phone size={13}/>{entry.phone}</a>{entry.email&&<a href={`mailto:${entry.email}`}>{entry.email}</a>}<p>{entry.message}</p></article>)}</section>
    </div>}
  </div></main>
}
function App() {
  const {pathname}=useLocation()
  const {listings,loaded,failed}=useInventory(pathname)
  const {theme,toggleTheme}=useTheme()
  const [toast,setToast]=useState<ToastMessage|null>(null)
  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(null),4300);return()=>clearTimeout(timer)},[toast])
  const notify=(message:ToastMessage)=>setToast(message)
  const location=useLocation()
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})},[location.pathname])
  useEffect(()=>{
    const path=location.pathname
    const listing=path.split('/').length===3?listings.find(item=>item.slug===path.split('/')[2]):undefined
    const title=listing?`${listing.title} | Thopline by Lucky Ovie`:path.startsWith('/properties')?'Abuja Properties | Thopline by Lucky Ovie':path.startsWith('/cars')?'Cars in Abuja | Thopline by Lucky Ovie':path==='/about'?'Meet Lucky Ovie Moses | Thopline':path==='/id-card'?'Agent Identity Card | Thopline by Lucky Ovie':path==='/contact'?'Contact Lucky Ovie Moses | Thopline':path==='/admin'?'Admin Sign In | Thopline by Lucky Ovie':'Thopline by Lucky Ovie | Abuja Properties & Cars'
    const description=listing?`${listing.title}, ${listing.location}. Enquire directly with Lucky Ovie Moses.`:'Explore homes and quality vehicles in Abuja with Lucky Ovie Moses. Thoughtful real estate and automotive service, with direct WhatsApp contact.'
    document.title=title
    const meta=document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if(meta)meta.content=description
  },[location.pathname,listings])
  return <><Header theme={theme} onToggleTheme={toggleTheme}/><Routes><Route path="/" element={<HomePage listings={listings} loaded={loaded} failed={failed}/>}/><Route path="/properties" element={<ListingPage kind="property" listings={listings} loaded={loaded} failed={failed}/>}/><Route path="/cars" element={<ListingPage kind="vehicle" listings={listings} loaded={loaded} failed={failed}/>}/><Route path="/properties/:slug" element={<DetailPage listings={listings}/>}/><Route path="/cars/:slug" element={<DetailPage listings={listings}/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/id-card" element={<IdCardPage/>}/><Route path="/contact" element={<ContactPage notify={notify}/>}/><Route path="/admin" element={<AdminPage notify={notify}/>}/><Route path="*" element={<main className="not-found"><div className="container"><CircleHelp size={30}/><h1>That page isn't here.</h1><Link to="/" className="button button-dark">Back to the beginning <ArrowRight size={16}/></Link></div></main>}/></Routes><Footer/><WhatsAppFloat/>{toast&&<div role="status" className={`toast ${toast.type==='error'?'toast-error':''}`}><span>{toast.type==='error'?<CircleHelp size={17}/>:<Check size={17}/>}</span>{toast.text}<button aria-label="Dismiss" onClick={()=>setToast(null)}><X size={15}/></button></div>}</>
}

export default App
