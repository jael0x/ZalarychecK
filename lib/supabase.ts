import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      salary_submissions: {
        Row: {
          id: string
          commitment_hash: string
          role_id: string
          experience_years: number
          salary_range_min: number
          salary_range_max: number
          submission_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          commitment_hash: string
          role_id: string
          experience_years: number
          salary_range_min: number
          salary_range_max: number
          submission_date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          commitment_hash?: string
          role_id?: string
          experience_years?: number
          salary_range_min?: number
          salary_range_max?: number
          submission_date?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}