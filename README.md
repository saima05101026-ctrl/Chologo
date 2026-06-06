# CholoGo — AI-Powered Dhaka Travel Companion

An AI-powered local travel companion for Dhaka that generates personalized itineraries using multi-criteria optimization, real-time weather data, and interactive map visualization.

## Architecture

```
UI (Next.js 16 App Router) → API Routes → Core Engine (lib/cholo/) → Supabase + 3rd Party APIs
```

## Features

### Trip Planning
- Natural language input ("street food crawl under 500 taka") or structured form (categories, time, budget, group size, comfort level)
- 3 optimization modes: Budget Savior (w₁=0.45), Balanced (equal weights), Max Comfort (w₂+w₄ boosted)
- Guest mode with 2 free trials; signup for unlimited plans

### Itinerary Generation
- **Place discovery** — 3-tier fallback: Supabase DB → Gemini AI → OSM Overpass API
- **Multi-criteria scoring** — 5 dimensions: budget, distance, safety, comfort, rating (Bayesian-adjusted)
- **Route optimization** — Greedy selection with distance scoring, category diversity (35-50% cap), and FOMO event bonuses
- **Budget allocation** — Splits total into food (35%), transport (25%), activities (25%), emergency (15%)
- **3 variants** — Balanced, Budget, Comfort per generation
- **Weather-aware routing** — Rain substitutions swap outdoor places with indoor alternatives
- **Hidden gem detection** — Low-review-count / high-rating places get boosted

### Traffic System
- Dhaka-specific heuristics: Morning peak 8-11am (heavy, 1.7x), Mid-day 12-3pm (moderate, 1.3x), Evening peak 4-9pm (severe, 2.1x)
- Uses live Dhaka time via `Asia/Dhaka` IANA timezone
- 7 travel modes: walking, rickshaw, CNG, ride (Uber/Pathao), metro, bus, car
- Color-coded traffic alerts in itinerary view

### AI Assistant
- Modify itineraries via natural language: add, remove, replace, reorder stops
- Set route start point from user's detected location
- OpenRouter (Gemini) integration with weather and place context
- Category and area detection from user messages

### Interactive Map
- Full-screen map overlay with route polyline (traffic-based coloring)
- Colored markers: green (start), blue/red/orange (stops)
- User location detection with blue pulsing dot
- Popup details on marker click (name, category, cost)

### Weather & FOMO Events
- Live weather via WeatherAPI.com with 10-minute cache
- Rain/thunderstorm alerts with Plan B engine (auto-substitute outdoor stops)
- FOMO time-limited events with area/category relevance sorting
- 10 static FOMO events as fallback

### Authentication
- Email/password via Supabase Auth
- Session persistence with `onAuthStateChange` listener
- Guest mode with localStorage-based trial tracking
- Profile creation with XP, tier, and badge system

### Database (Supabase)
- 8 tables: profiles, trips, trip_stops, places, badges, user_badges, fomo_events, place_ratings
- Row-level security on user-owned data
- 133 seed Dhaka places, 10 FOMO events, 10 badge definitions
- Trip save/list/view/delete with rollback on failure
- Guest trip migration on signup

### Account Progression
- XP-based tier system: Explorer → Adventurer → Trailblazer → Pioneer → Legend
- 10 earnable badges (First Adventure, Explorer I-III, Dhaka Pioneer, Hidden Gem Hunter, etc.)
- Plans generated counter and trips completed tracking

## Scoring Engine

### Weights by Trip Mode

| Factor | Budget | Balanced | Comfort |
|---|---|---|---|
| Budget (w₁) | 0.45 | 0.20 | 0.10 |
| Distance (w₂) | 0.15 | 0.20 | 0.25 |
| Safety (w₃) | 0.15 | 0.20 | 0.20 |
| Comfort (w₄) | 0.05 | 0.20 | 0.30 |
| Rating (w₅) | 0.20 | 0.20 | 0.15 |

### Travel Modes

| Mode | Speed (km/h) | Base Cost (BDT) | Per-km Cost |
|---|---|---|---|
| Walking | 4.5 | 0 | 0 |
| Rickshaw | 9 | 30 | 25 |
| CNG | 20 | 50 | 35 |
| Ride | 22 | 60 | 45 |
| Metro | 35 | 20 | 8 |
| Bus | 16 | 10 | 5 |
| Car | 22 | 80 | 50 |

## Data Flow

### Trip Generation
```
User Input → discoverCandidatePlaces() → scorePlaces() → optimizeRoute() → buildOption() x 3
```
Output: `{ tripOptions, weather, fomoEvents }`

### AI Assistant
```
User Message → detect categories/area → discoverCandidatePlaces() → Gemini generates action → applyAction() → recalculateRoute()
```
Output: `{ reply, itineraryPatch, startPatch }`

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **AI:** OpenRouter (Google Gemini)
- **Weather:** WeatherAPI.com
- **Routing:** OSRM (public) + OpenRouteService
- **Maps:** OpenStreetMap tiles (Leaflet + React-Leaflet)
- **UI:** Tailwind CSS 4, shadcn/ui, Lucide icons
- **Auth:** Supabase Auth (email/password)

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
WEATHERAPI_KEY=
OPENROUTER_API_KEY=
OPENROUTESERVICE_API_KEY=
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

Ready for deployment to Vercel. Set all environment variables above in the project settings.
