// This file is auto-generated. Copy from your Supabase project's TypeScript types.
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          avatar_url: string | null
          city: string
          tier: string
          xp: number
          plans_generated: number
          trips_completed: number
          preferred_mode: string
          monthly_budget: number
          created_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          avatar_url?: string | null
          city?: string
          tier?: string
          xp?: number
          plans_generated?: number
          trips_completed?: number
          preferred_mode?: string
          monthly_budget?: number
          created_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          avatar_url?: string | null
          city?: string
          tier?: string
          xp?: number
          plans_generated?: number
          trips_completed?: number
          preferred_mode?: string
          monthly_budget?: number
          created_at?: string
        }
      }
      places: {
        Row: {
          id: string
          name: string
          category: string
          city: string
          area: string | null
          lat: number
          lng: number
          google_place_id: string | null
          description: string | null
          cover_image: string | null
          cost_min: number
          cost_max: number
          avg_rating: number
          rating_count: number
          indoor: boolean
          ac_available: boolean
          open_hour: number
          close_hour: number
          safety_score: number
          popularity_score: number
          hidden_gem_score: number
          local_favorite: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          category: string
          city?: string
          area?: string | null
          lat: number
          lng: number
          google_place_id?: string | null
          description?: string | null
          cover_image?: string | null
          cost_min?: number
          cost_max?: number
          avg_rating?: number
          rating_count?: number
          indoor?: boolean
          ac_available?: boolean
          open_hour?: number
          close_hour?: number
          safety_score?: number
          popularity_score?: number
          hidden_gem_score?: number
          local_favorite?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          category?: string
          city?: string
          area?: string | null
          lat?: number
          lng?: number
          google_place_id?: string | null
          description?: string | null
          cover_image?: string | null
          cost_min?: number
          cost_max?: number
          avg_rating?: number
          rating_count?: number
          indoor?: boolean
          ac_available?: boolean
          open_hour?: number
          close_hour?: number
          safety_score?: number
          popularity_score?: number
          hidden_gem_score?: number
          local_favorite?: boolean
          created_at?: string
        }
      }
      trips: {
        Row: {
          id: string
          user_id: string
          title: string
          city: string
          start_lat: number | null
          start_lng: number | null
          trip_mode: string
          budget: number
          group_size: number
          comfort_level: string | null
          status: string
          match_score: number | null
          score_budget: number | null
          score_distance: number | null
          score_safety: number | null
          score_comfort: number | null
          score_rating: number | null
          weather_summary: string | null
          natural_input: string | null
          parsed_spec: any | null
          scheduled_for: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          city?: string
          start_lat?: number | null
          start_lng?: number | null
          trip_mode?: string
          budget?: number
          group_size?: number
          comfort_level?: string | null
          status?: string
          match_score?: number | null
          score_budget?: number | null
          score_distance?: number | null
          score_safety?: number | null
          score_comfort?: number | null
          score_rating?: number | null
          weather_summary?: string | null
          natural_input?: string | null
          parsed_spec?: any | null
          scheduled_for?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          city?: string
          start_lat?: number | null
          start_lng?: number | null
          trip_mode?: string
          budget?: number
          group_size?: number
          comfort_level?: string | null
          status?: string
          match_score?: number | null
          score_budget?: number | null
          score_distance?: number | null
          score_safety?: number | null
          score_comfort?: number | null
          score_rating?: number | null
          weather_summary?: string | null
          natural_input?: string | null
          parsed_spec?: any | null
          scheduled_for?: string | null
          created_at?: string
        }
      }
      trip_stops: {
        Row: {
          id: string
          trip_id: string
          place_id: string | null
          position: number
          name: string
          category: string | null
          lat: number | null
          lng: number | null
          arrive_at: string | null
          duration_minutes: number
          est_cost: number
          travel_mode: string
          travel_minutes: number
          notes: string | null
        }
        Insert: {
          id?: string
          trip_id: string
          place_id?: string | null
          position: number
          name: string
          category?: string | null
          lat?: number | null
          lng?: number | null
          arrive_at?: string | null
          duration_minutes?: number
          est_cost?: number
          travel_mode?: string
          travel_minutes?: number
          notes?: string | null
        }
        Update: {
          id?: string
          trip_id?: string
          place_id?: string | null
          position?: number
          name?: string
          category?: string | null
          lat?: number | null
          lng?: number | null
          arrive_at?: string | null
          duration_minutes?: number
          est_cost?: number
          travel_mode?: string
          travel_minutes?: number
          notes?: string | null
        }
      }
      place_ratings: {
        Row: {
          id: string
          place_id: string
          user_id: string
          rating: number
          review: string | null
          created_at: string
        }
        Insert: {
          id?: string
          place_id: string
          user_id: string
          rating: number
          review?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          place_id?: string
          user_id?: string
          rating?: number
          review?: string | null
          created_at?: string
        }
      }
      badges: {
        Row: {
          id: string
          slug: string
          name: string
          description: string | null
          icon: string | null
          xp_reward: number
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description?: string | null
          icon?: string | null
          xp_reward?: number
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          description?: string | null
          icon?: string | null
          xp_reward?: number
        }
      }
      user_badges: {
        Row: {
          user_id: string
          badge_id: string
          earned_at: string
        }
        Insert: {
          user_id: string
          badge_id: string
          earned_at?: string
        }
        Update: {
          user_id?: string
          badge_id?: string
          earned_at?: string
        }
      }
      fomo_events: {
        Row: {
          id: string
          title: string
          description: string | null
          area: string | null
          city: string
          category: string | null
          lat: number | null
          lng: number | null
          starts_at: string
          ends_at: string
          badge_label: string | null
          emoji: string | null
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          area?: string | null
          city?: string
          category?: string | null
          lat?: number | null
          lng?: number | null
          starts_at: string
          ends_at: string
          badge_label?: string | null
          emoji?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          area?: string | null
          city?: string
          category?: string | null
          lat?: number | null
          lng?: number | null
          starts_at?: string
          ends_at?: string
          badge_label?: string | null
          emoji?: string | null
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
  }
}
