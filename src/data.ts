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

export const demoListings: Listing[] = [
  { id:'demo-home-01', slug:'sunlit-family-home-gwarinpa', kind:'property', title:'A considered family home in Gwarinpa', location:'Gwarinpa, Abuja', purpose:'For sale', property_type:'Detached duplex', bedrooms:4, bathrooms:5, area_sqm:420, price:185000000, status:'Available', description:'A spacious, illustrative four-bedroom family residence with generous living spaces, a private garden and a quiet address in Gwarinpa. This sample listing is for layout demonstration only; all details, availability and price require confirmation.', features:['Boys quarters','Private garden','Gated estate','Parking for 3'], images:['/images/abuja-residence.jpg'], is_demo:true, is_published:true },
  { id:'demo-home-02', slug:'maitama-city-apartment', kind:'property', title:'Refined city apartment near Maitama', location:'Maitama, Abuja', purpose:'For rent', property_type:'Serviced apartment', bedrooms:3, bathrooms:3, area_sqm:185, price:18000000, status:'Available', description:'A bright, well-proportioned apartment imagined for professionals who value calm, considered interiors and a central address. This sample listing is illustrative, not a live offer.', features:['Serviced','Furnished','24-hour security','Generator'], images:['/images/abuja-residence.jpg'], is_demo:true, is_published:true },
  { id:'demo-home-03', slug:'jabi-garden-terrace', kind:'property', title:'Garden terrace with room to grow', location:'Jabi, Abuja', purpose:'For sale', property_type:'Terraced duplex', bedrooms:3, bathrooms:4, area_sqm:255, price:132000000, status:'Available', description:'A sample three-bedroom home with a private outdoor terrace and practical, open-plan living. Market details are examples only and must be verified before publishing.', features:['Newly built','Fitted kitchen','Estate security','Water treatment'], images:['/images/abuja-residence.jpg'], is_demo:true, is_published:true },
  { id:'demo-home-04', slug:'asokoro-shortlet', kind:'property', title:'Quiet short-let retreat in Asokoro', location:'Asokoro, Abuja', purpose:'Short let', property_type:'Luxury apartment', bedrooms:2, bathrooms:2, area_sqm:145, price:220000, status:'Available', description:'A sample short-stay apartment concept with thoughtful furnishing, a relaxed feel and easy access to the city. Illustrative price shown per night; not a current booking offer.', features:['Fully furnished','Wi-Fi','Pool access','Weekly service'], images:['/images/abuja-residence.jpg'], is_demo:true, is_published:true },
  { id:'demo-home-05', slug:'kubwa-residential-land', kind:'property', title:'Residential plot in an established estate', location:'Kubwa, Abuja', purpose:'For sale', property_type:'Residential land', bedrooms:0, bathrooms:0, area_sqm:650, price:38000000, status:'Available', description:'An illustrative residential land listing included to demonstrate the property catalogue. Title, dimensions, location and price must be independently verified.', features:['650 sqm','Estate setting','Road access','Title verification required'], images:['/images/abuja-residence.jpg'], is_demo:true, is_published:true },
  { id:'demo-home-06', slug:'life-camp-family-home', kind:'property', title:'Light-filled duplex in Life Camp', location:'Life Camp, Abuja', purpose:'For rent', property_type:'Semi-detached duplex', bedrooms:4, bathrooms:4, area_sqm:330, price:14500000, status:'Rented', description:'An example rental home with comfortable family spaces and straightforward access to Life Camp amenities. This sample is not an actual live listing.', features:['Boys quarters','Carport','CCTV','Fitted kitchen'], images:['/images/abuja-residence.jpg'], is_demo:true, is_published:true },
  { id:'demo-car-01', slug:'2022-mercedes-benz-e-class', kind:'vehicle', title:'Mercedes-Benz E-Class', location:'Wuse 2, Abuja', purpose:'For sale', brand:'Mercedes-Benz', model:'E-Class E300', year:2022, condition:'Foreign used', mileage:'31,000 km', transmission:'Automatic', fuel:'Petrol', colour:'Obsidian black', price:78500000, status:'Available', description:'A refined executive saloon sample with a modern cabin and balanced ride comfort. Vehicle history, mileage, specification and price shown are illustrative and require verification.', features:['Automatic','Petrol','Leather interior','Reverse camera'], images:['/images/executive-sedan.jpg'], is_demo:true, is_published:true },
  { id:'demo-car-02', slug:'2021-toyota-land-cruiser', kind:'vehicle', title:'Toyota Land Cruiser Prado', location:'Maitama, Abuja', purpose:'For sale', brand:'Toyota', model:'Land Cruiser Prado TXL', year:2021, condition:'Foreign used', mileage:'42,500 km', transmission:'Automatic', fuel:'Petrol', colour:'Pearl white', price:112000000, status:'Available', description:'A sample full-size SUV listing for the catalogue. Condition, mileage, documents and price are placeholders to be confirmed for any real vehicle.', features:['4WD','Automatic','7 seats','Leather seats'], images:['/images/luxury-suv.jpg'], is_demo:true, is_published:true },
  { id:'demo-car-03', slug:'2023-toyota-camry', kind:'vehicle', title:'Toyota Camry XSE', location:'Gwarinpa, Abuja', purpose:'For sale', brand:'Toyota', model:'Camry XSE', year:2023, condition:'Foreign used', mileage:'18,200 km', transmission:'Automatic', fuel:'Petrol', colour:'Midnight blue', price:63500000, status:'Available', description:'An illustrative Camry XSE for demonstrating vehicle details, condition and inquiry flow. Please verify every vehicle detail before purchase.', features:['Automatic','Low mileage sample','Apple CarPlay','Keyless entry'], images:['/images/executive-sedan.jpg'], is_demo:true, is_published:true },
  { id:'demo-car-04', slug:'2020-lexus-rx350', kind:'vehicle', title:'Lexus RX 350', location:'Asokoro, Abuja', purpose:'For sale', brand:'Lexus', model:'RX 350 AWD', year:2020, condition:'Foreign used', mileage:'51,000 km', transmission:'Automatic', fuel:'Petrol', colour:'Graphite grey', price:83500000, status:'Available', description:'A premium crossover example with a calm interior and all-wheel-drive capability. This sample does not represent a real vehicle for sale.', features:['AWD','Automatic','Panoramic roof','Premium audio'], images:['/images/luxury-suv.jpg'], is_demo:true, is_published:true },
  { id:'demo-car-05', slug:'2022-honda-accord', kind:'vehicle', title:'Honda Accord Touring', location:'Jabi, Abuja', purpose:'For sale', brand:'Honda', model:'Accord Touring', year:2022, condition:'Foreign used', mileage:'27,600 km', transmission:'Automatic', fuel:'Petrol', colour:'Platinum silver', price:54500000, status:'Available', description:'A sample touring sedan selected to show specification-rich car cards. All equipment and pricing are illustrative and must be confirmed.', features:['Turbo petrol','Automatic','Lane assist','Heated seats'], images:['/images/executive-sedan.jpg'], is_demo:true, is_published:true },
  { id:'demo-car-06', slug:'2021-range-rover-sport', kind:'vehicle', title:'Range Rover Sport', location:'Katampe, Abuja', purpose:'For rent', brand:'Land Rover', model:'Range Rover Sport HSE', year:2021, condition:'Foreign used', mileage:'38,000 km', transmission:'Automatic', fuel:'Diesel', colour:'Santorini black', price:450000, status:'Available', description:'A sample chauffeur-ready premium SUV rental concept. The displayed daily rate and vehicle specification are illustrative and are not a live booking offer.', features:['Chauffeur available','Automatic','Premium cabin','Daily rental sample'], images:['/images/luxury-suv.jpg'], is_demo:true, is_published:true },
]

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
