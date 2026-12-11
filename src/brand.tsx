import { Link } from 'react-router-dom'

export function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="Tlinecars Estate home">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M7 21.5 24 8l17 13.5M12.8 21.5v17h22.4v-17M18 28h12M22 38.5l2-8 2 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 42h38" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg></span>
    <span className="brand-copy"><b>THOPLINE</b><small>by Lucky Ovie</small></span>
  </Link>
}
