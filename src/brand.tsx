import { Link } from 'react-router-dom'

export function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="Thopline by Lucky Ovie home">
    <span className="brand-mark" aria-hidden="true"><img src="/images/thopline-mark.png" alt="" /></span>
    <span className="brand-copy"><b>THOPLINE</b><small>by Lucky Ovie</small></span>
  </Link>
}
