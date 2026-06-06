import type { DBPlace } from './types'

export const FALLBACK_DHAKA_PLACES: DBPlace[] = [
  { id: 'fb-001', name: 'Star Kabab & Restaurant', category: 'food', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7465, lng: 90.3762, description: 'Classic Dhaka kebab house', cover_image: null, cost_min: 300, cost_max: 800, avg_rating: 4.3, rating_count: 420, indoor: false, ac_available: true, open_hour: 11, close_hour: 23, safety_score: 82 },
  { id: 'fb-002', name: 'Beauty Boarding Cafe', category: 'cafe', city: 'Dhaka', address: null, area: 'Old Dhaka', lat: 23.7104, lng: 90.4074, description: 'Heritage cafe', cover_image: null, cost_min: 200, cost_max: 500, avg_rating: 4.5, rating_count: 310, indoor: true, ac_available: true, open_hour: 10, close_hour: 22, safety_score: 78 },
  { id: 'fb-003', name: 'Ahsan Manzil Museum', category: 'heritage', city: 'Dhaka', address: null, area: 'Old Dhaka', lat: 23.7086, lng: 90.4064, description: 'Pink Palace museum', cover_image: null, cost_min: 50, cost_max: 100, avg_rating: 4.6, rating_count: 890, indoor: true, ac_available: true, open_hour: 9, close_hour: 17, safety_score: 85 },
  { id: 'fb-004', name: 'Lalbagh Fort', category: 'heritage', city: 'Dhaka', address: null, area: 'Lalbagh', lat: 23.719, lng: 90.3882, description: 'Mughal fort', cover_image: null, cost_min: 50, cost_max: 100, avg_rating: 4.5, rating_count: 1200, indoor: false, ac_available: false, open_hour: 9, close_hour: 17, safety_score: 80 },
  { id: 'fb-005', name: 'Hatirjheel Lake Walk', category: 'park', city: 'Dhaka', address: null, area: 'Hatirjheel', lat: 23.7698, lng: 90.4251, description: 'Urban lake walkway', cover_image: null, cost_min: 0, cost_max: 100, avg_rating: 4.4, rating_count: 650, indoor: false, ac_available: false, open_hour: 6, close_hour: 22, safety_score: 88 },
  { id: 'fb-006', name: 'Gulshan Lake Park', category: 'park', city: 'Dhaka', address: null, area: 'Gulshan', lat: 23.7925, lng: 90.4078, description: 'Lakeside park', cover_image: null, cost_min: 0, cost_max: 50, avg_rating: 4.2, rating_count: 380, indoor: false, ac_available: false, open_hour: 6, close_hour: 21, safety_score: 90 },
  { id: 'fb-007', name: 'New Market', category: 'shopping', city: 'Dhaka', address: null, area: 'Azimpur', lat: 23.7335, lng: 90.3888, description: 'Iconic bazaar', cover_image: null, cost_min: 100, cost_max: 3000, avg_rating: 4.1, rating_count: 540, indoor: true, ac_available: false, open_hour: 9, close_hour: 21, safety_score: 75 },
  { id: 'fb-008', name: 'North End Coffee', category: 'cafe', city: 'Dhaka', address: null, area: 'Gulshan', lat: 23.7808, lng: 90.4125, description: 'Specialty coffee', cover_image: null, cost_min: 250, cost_max: 600, avg_rating: 4.6, rating_count: 280, indoor: true, ac_available: true, open_hour: 8, close_hour: 23, safety_score: 90 },
  { id: 'fb-009', name: 'Sultan\'s Dine', category: 'food', city: 'Dhaka', address: null, area: 'Banani', lat: 23.7935, lng: 90.4048, description: 'Biryani spot', cover_image: null, cost_min: 350, cost_max: 900, avg_rating: 4.4, rating_count: 520, indoor: true, ac_available: true, open_hour: 12, close_hour: 23, safety_score: 85 },
  { id: 'fb-010', name: 'Drik Gallery', category: 'art', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7468, lng: 90.3845, description: 'Photography gallery', cover_image: null, cost_min: 100, cost_max: 300, avg_rating: 4.5, rating_count: 95, indoor: true, ac_available: true, open_hour: 10, close_hour: 19, safety_score: 88 },
  { id: 'fb-011', name: 'National Museum', category: 'culture', city: 'Dhaka', address: null, area: 'Shahbagh', lat: 23.738, lng: 90.3925, description: 'National Museum', cover_image: null, cost_min: 50, cost_max: 150, avg_rating: 4.4, rating_count: 760, indoor: true, ac_available: true, open_hour: 9, close_hour: 17, safety_score: 86 },
  { id: 'fb-012', name: 'Sadarghat Riverfront', category: 'viewpoint', city: 'Dhaka', address: null, area: 'Old Dhaka', lat: 23.7075, lng: 90.4078, description: 'River port views', cover_image: null, cost_min: 0, cost_max: 200, avg_rating: 4.0, rating_count: 430, indoor: false, ac_available: false, open_hour: 6, close_hour: 19, safety_score: 70 },
  { id: 'fb-013', name: 'Artisan Coffee', category: 'cafe', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7485, lng: 90.3785, description: 'Third-wave cafe', cover_image: null, cost_min: 200, cost_max: 550, avg_rating: 4.5, rating_count: 210, indoor: true, ac_available: true, open_hour: 8, close_hour: 23, safety_score: 88 },
  { id: 'fb-014', name: 'Level Five Rooftop', category: 'nightlife', city: 'Dhaka', address: null, area: 'Gulshan', lat: 23.7812, lng: 90.4155, description: 'Rooftop lounge', cover_image: null, cost_min: 500, cost_max: 2000, avg_rating: 4.3, rating_count: 190, indoor: true, ac_available: true, open_hour: 17, close_hour: 1, safety_score: 88 },
  { id: 'fb-015', name: 'Banani Bazaar', category: 'market', city: 'Dhaka', address: null, area: 'Banani', lat: 23.7945, lng: 90.4015, description: 'Neighborhood market', cover_image: null, cost_min: 50, cost_max: 800, avg_rating: 4.0, rating_count: 150, indoor: true, ac_available: false, open_hour: 8, close_hour: 21, safety_score: 84 },
  { id: 'fb-016', name: 'Kacchi Bhai', category: 'food', city: 'Dhaka', address: null, area: 'Mohammadpur', lat: 23.7655, lng: 90.3585, description: 'Famous kacchi biryani', cover_image: null, cost_min: 300, cost_max: 700, avg_rating: 4.5, rating_count: 890, indoor: true, ac_available: false, open_hour: 11, close_hour: 23, safety_score: 80 },
  { id: 'fb-017', name: 'Chawk Bazar Iftar Street', category: 'food', city: 'Dhaka', address: null, area: 'Old Dhaka', lat: 23.7125, lng: 90.4095, description: 'Legendary Ramadan street food market', cover_image: null, cost_min: 100, cost_max: 500, avg_rating: 4.6, rating_count: 620, indoor: false, ac_available: false, open_hour: 16, close_hour: 20, safety_score: 72 },
  { id: 'fb-018', name: 'Uttara Lake Park', category: 'park', city: 'Dhaka', address: null, area: 'Uttara', lat: 23.8755, lng: 90.3985, description: 'Family-friendly lakeside park', cover_image: null, cost_min: 0, cost_max: 100, avg_rating: 4.3, rating_count: 280, indoor: false, ac_available: false, open_hour: 6, close_hour: 21, safety_score: 90 },
  { id: 'fb-019', name: 'Bashundhara City Mall', category: 'shopping', city: 'Dhaka', address: null, area: 'Panthapath', lat: 23.7505, lng: 90.3888, description: 'Central Dhaka shopping complex', cover_image: null, cost_min: 150, cost_max: 4000, avg_rating: 4.2, rating_count: 1800, indoor: true, ac_available: true, open_hour: 10, close_hour: 22, safety_score: 85 },
  { id: 'fb-020', name: 'Dhanmondi Lake Park', category: 'park', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7485, lng: 90.3825, description: 'Scenic lake walk in Dhanmondi', cover_image: null, cost_min: 0, cost_max: 50, avg_rating: 4.3, rating_count: 290, indoor: false, ac_available: false, open_hour: 6, close_hour: 21, safety_score: 86 },
  { id: 'fb-021', name: 'Sultana\'s Kitchen', category: 'food', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7505, lng: 90.3805, description: 'Home-style Bangladeshi cuisine', cover_image: null, cost_min: 200, cost_max: 500, avg_rating: 4.5, rating_count: 160, indoor: true, ac_available: true, open_hour: 11, close_hour: 22, safety_score: 84 },
  { id: 'fb-022', name: 'Festival Shopping Mall', category: 'shopping', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7465, lng: 90.3835, description: 'Fashion & lifestyle stores', cover_image: null, cost_min: 200, cost_max: 3000, avg_rating: 4.1, rating_count: 340, indoor: true, ac_available: true, open_hour: 10, close_hour: 21, safety_score: 84 },
  { id: 'fb-023', name: 'Kitty Kat Cafe', category: 'cafe', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7475, lng: 90.3815, description: 'Cat cafe & coffee', cover_image: null, cost_min: 300, cost_max: 700, avg_rating: 4.3, rating_count: 190, indoor: true, ac_available: true, open_hour: 11, close_hour: 21, safety_score: 90 },
  { id: 'fb-024', name: 'Gallery Chitrak', category: 'art', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7475, lng: 90.3835, description: 'Local artist collective', cover_image: null, cost_min: 0, cost_max: 150, avg_rating: 4.3, rating_count: 80, indoor: true, ac_available: true, open_hour: 10, close_hour: 19, safety_score: 86 },
  { id: 'fb-025', name: 'Bangabandhu Memorial Museum', category: 'culture', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7465, lng: 90.3845, description: 'Father of the Nation museum', cover_image: null, cost_min: 30, cost_max: 100, avg_rating: 4.5, rating_count: 290, indoor: true, ac_available: true, open_hour: 10, close_hour: 17, safety_score: 88 },
  { id: 'fb-026', name: 'Haji Biryani', category: 'food', city: 'Dhaka', address: null, area: 'Old Dhaka', lat: 23.7128, lng: 90.4098, description: 'Legendary biryani since 1939', cover_image: null, cost_min: 250, cost_max: 600, avg_rating: 4.9, rating_count: 1247, indoor: false, ac_available: false, open_hour: 10, close_hour: 20, safety_score: 72 },
  { id: 'fb-027', name: 'Jamuna Future Park', category: 'shopping', city: 'Dhaka', address: null, area: 'Bashundhara', lat: 23.8135, lng: 90.4285, description: 'Largest mall in Bangladesh', cover_image: null, cost_min: 200, cost_max: 5000, avg_rating: 4.3, rating_count: 2100, indoor: true, ac_available: true, open_hour: 10, close_hour: 22, safety_score: 92 },
  { id: 'fb-028', name: 'Ramna Park', category: 'park', city: 'Dhaka', address: null, area: 'Ramna', lat: 23.7335, lng: 90.4015, description: 'Large city park', cover_image: null, cost_min: 0, cost_max: 20, avg_rating: 4.3, rating_count: 520, indoor: false, ac_available: false, open_hour: 6, close_hour: 20, safety_score: 84 },
  { id: 'fb-029', name: 'Chandrima Udyan', category: 'park', city: 'Dhaka', address: null, area: 'Sher-e-Bangla Nagor', lat: 23.7655, lng: 90.3785, description: 'Presidential garden park', cover_image: null, cost_min: 0, cost_max: 0, avg_rating: 4.5, rating_count: 310, indoor: false, ac_available: false, open_hour: 6, close_hour: 20, safety_score: 92 },
  { id: 'fb-030', name: 'Hoodie Bar', category: 'nightlife', city: 'Dhaka', address: null, area: 'Dhanmondi', lat: 23.7475, lng: 90.3775, description: 'Underground music bar', cover_image: null, cost_min: 300, cost_max: 1200, avg_rating: 4.0, rating_count: 95, indoor: true, ac_available: false, open_hour: 18, close_hour: 2, safety_score: 76 },
]

const AREA_PLACES: Record<string, DBPlace[]> = {
  Dhanmondi: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Dhanmondi'),
  'Old Dhaka': FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Old Dhaka'),
  Gulshan: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Gulshan'),
  Banani: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Banani'),
  Uttara: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Uttara'),
  Mirpur: [],
  Mohammadpur: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Mohammadpur'),
  Lalbagh: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Lalbagh'),
  Wari: [],
  Farmgate: [],
  Tejgaon: [],
  Bashundhara: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Bashundhara'),
  Baridhara: [],
  Motijheel: [],
  Shahbagh: [],
  Ramna: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Ramna'),
  Hatirjheel: [],
  Badda: [],
  Azimpur: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Azimpur'),
  'Sher-e-Bangla Nagor': FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Sher-e-Bangla Nagor'),
  Panthapath: FALLBACK_DHAKA_PLACES.filter(p => p.area === 'Panthapath'),
}

export function getPlacesForArea(area: string | null | undefined): DBPlace[] | null {
  if (!area) return null
  const normalized = area.trim()
  for (const [key, places] of Object.entries(AREA_PLACES)) {
    if (normalized.toLowerCase().includes(key.toLowerCase())) {
      return places.length > 0 ? places : null
    }
  }
  return null
}
