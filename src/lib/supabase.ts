import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type TrackId = 'AHF_8W' | 'FIT_615'
export type GoalType = 'lose' | 'maintain' | 'build' | 'reset8'
export type ActivityLevel = 'dorm' | 'active' | 'varsity'
export type PortionTier = 'S' | 'M' | 'L'
export type MealWindow = 'morning' | 'midday' | 'snack' | 'evening'
export type NightStyle = 'build' | 'boost' | 'ease'

export interface Profile {
  user_id: string
  created_at: string
  updated_at: string
  track: TrackId
  start_date: string
  age: number | null
  weight_lb: number | null
  goal: GoalType | null
  activity: ActivityLevel | null
  diet_pref: string | null
  allergies: string[]
  pack_key: string | null
  tier: PortionTier
  anchor_am: string
  anchor_pm: string
  night: NightStyle
  current_week: number
  day_index: number
  tz: string
}

export interface CheckIn {
  checkin_id: string
  created_at: string
  user_id: string
  day: string
  energy: number | null
  sleep: number | null
  digestion: number | null
  consistency: number | null
  weight_lb: number | null
  obstacle: string | null
  notes: string | null
}

export interface CommunityPost {
  post_id: string
  created_at: string
  user_id: string
  image_path: string
  caption: string | null
  tags: string[]
}

export interface DailyWin {
  user_id: string
  day: string
  wins: Record<string, boolean>
  win_count: number
  day_complete: boolean
  points: number
}

export interface Streak {
  user_id: string
  current_streak: number
  best_streak: number
  last_complete_day: string | null
}
