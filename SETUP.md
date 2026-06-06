# CholoGo: Environment Setup Guide

## Required Environment Variables

Add these to your `.env.local` file (and Vercel project settings):

### Supabase
```
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[anon-key-from-supabase]
```

### Google Maps API
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=[your-google-maps-api-key]
```
Get this from Google Cloud Console with Places API, Directions API, and Distance Matrix API enabled.

### OpenRouter (Gemini NLP + trip generation)
Trip parsing, place discovery, and assistant narratives use `@openrouter/ai-sdk-provider` with model `google/gemini-2.5-flash` (override via `OPENROUTER_MODEL` in `.env.local`).
```
OPENROUTER_API_KEY=sk-or-[your-openrouter-api-key]
```
Get a key from [openrouter.ai](https://openrouter.ai). `GOOGLE_GENERATIVE_AI_API_KEY` is not required for this pipeline.

### Weather API
WeatherAPI.com (requires `WEATHERAPI_KEY` in `.env.local`). Configured in `lib/cholo/weather.ts`. Get a free key at https://www.weatherapi.com/signup.aspx

## Database Schema

The Supabase schema has been auto-applied with tables:
- **profiles** — User metadata, tier, XP, badges
- **places** — Curated POIs (Dhaka locations, ratings, hours, safety scores)
- **trips** — Generated itineraries with scores
- **trip_stops** — Individual stops within a trip
- **place_ratings** — Community ratings
- **badges** — Gamification unlocks
- **user_badges** — User badge progress
- **fomo_events** — Limited-time activities

## API Endpoints

### `POST /api/trips/generate`
Generates a trip given natural language input or structured parameters.

**Request body:**
```json
{
  "naturalInput": "Coffee and art galleries",
  "budget": 2000,
  "groupSize": 2,
  "comfortLevel": "mixed",
  "tripMode": "balanced",
  "lat": 23.7631,
  "lng": 90.3826,
  "city": "Dhaka"
}
```

**Response:**
```json
{
  "success": true,
  "tripId": "uuid...",
  "scores": {
    "matchScore": 92,
    "budget": 90,
    "distance": 85,
    "safety": 88,
    "comfort": 82,
    "rating": 94
  },
  "weather": {
    "temp": 28,
    "precipProb": 15,
    "windSpeed": 8
  },
  "fomoEvents": [...]
}
```

## Architecture Overview

### "The Brain" — Deterministic Scoring Engine
Located in `lib/cholo/scoring.ts`. Implements the 5-factor algorithm:
$$S = w_1 B_s + w_2 D_s + w_3 S_s + w_4 C_s + w_5 R_s$$

Weights adjust based on trip mode (Budget Savior/Balanced/Max Comfort).

### "The Voice" — NLP Parser
Located in `lib/cholo/nlp.ts`. Uses Gemini to parse natural language → JSON trip spec.

### Real-Time Interventions
1. **Seamless Plan B** — Weather adapter swaps outdoor → indoor
2. **Fluid Itinerary** — Traffic detection triggers metro reroutes
3. **FOMO Retention** — Limited-time event nudges

### Live APIs
- **Google Maps** — Places, Directions, Distance Matrix for routing
- **WeatherAPI.com** — Weather forecasts and rain detection (requires WEATHERAPI_KEY)
- **Vercel AI Gateway** — Gemini for NLP & trip narratives

## Testing

1. **Sign up** at `/signup`
2. **Go to Plan** — Use natural input or step-by-step form
3. **Generate trip** — API calls weather, traffic, scoring, DB save
4. **View Results** — See trip with live map, scores, FOMO badges
5. **Start Itinerary** — View live interventions & traffic alerts

## Troubleshooting

### "Missing API key" errors
- Check that `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is set in `.env.local` and Vercel
- Verify Places API and Directions API are enabled in Google Cloud

### Trip generation times out
- Weather/maps API might be slow — add retry logic
- Check Supabase connection in server logs

### Map not rendering
- Confirm Google Maps API key has correct permissions
- Ensure `@googlemaps/js-api-loader` is installed
