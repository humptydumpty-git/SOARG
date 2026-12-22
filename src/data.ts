export type Kind = 'property' | 'vehicle'
export type ListingStatus = 'Available' | 'Sold' | 'Rented' | 'Occupied'

export type Listing = {
  id: string
  slug: string
  kind: Kind
  title: string
  location: string
  purpose: string
  property_type?: string
  bedrooms?: number
  bathrooms?: number
  area_sqm?: number
  brand?: string
  model?: string
  year?: number
  condition?: string
  mileage?: string
  transmission?: string
  fuel?: string
  colour?: string
  price: number
  status: ListingStatus
  description: string
  features: string[]
  images: string[]
  is_demo: boolean
  is_published: boolean
  created_at?: string
}

/** Public contact email, shown in the footer, on the contact page and on the ID card. */
export const CONTACT_EMAIL = 'tlinecars@gmail.com'

export const formatNaira = (amount:number, compact = false) => new Intl.NumberFormat('en-NG', {
  style:'currency', currency:'NGN', maximumFractionDigits:0,
  notation:compact && amount >= 1_000_000 ? 'compact' : 'standard', compactDisplay:'short',
}).format(amount)

export const formatPrice = (listing:Listing) => {
  const price = formatNaira(listing.price)
  return listing.kind === 'property' && listing.purpose === 'Short let' ? `${price} / night` : listing.kind === 'vehicle' && listing.purpose === 'For rent' ? `${price} / day` : listing.kind === 'property' && listing.purpose === 'For rent' ? `${price} / year` : price
}

export const normalizedWhatsAppNumber = '2348160875927'
export const whatsappUrl = (message:string) => `https://wa.me/${normalizedWhatsAppNumber}?text=${encodeURIComponent(message)}`
export const listingMessage = (listing:Listing) => `Hello Lucky, I’m interested in ${listing.title} (${listing.location}). Is it still available?`
