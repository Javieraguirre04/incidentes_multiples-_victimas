import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://bmhvxoozjmrwmvrwjezf.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJtaHZ4b296am1yd212cndqZXpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MDE2MDcsImV4cCI6MjA2NzE3NzYwN30.p3yWxVvdWXMZqk46CKm_8uz7jTUOulEBExsG430vv3M'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          auth_user_id: string
          email: string
          full_name: string | null
          role: string
          institution: string | null
          experience_level: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          auth_user_id: string
          email: string
          full_name?: string | null
          role?: string
          institution?: string | null
          experience_level?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          auth_user_id?: string
          email?: string
          full_name?: string | null
          role?: string
          institution?: string | null
          experience_level?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      accident_scenarios: {
        Row: {
          id: string
          scenario_name: string
          description: string | null
          location: string | null
          coordinates_utm_x: number | null
          coordinates_utm_y: number | null
          district: string | null
          accident_type: string | null
          weather_condition: string | null
          time_of_day: string | null
          date_occurred: string | null
          total_victims: number
          difficulty_level: string
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          scenario_name: string
          description?: string | null
          location?: string | null
          coordinates_utm_x?: number | null
          coordinates_utm_y?: number | null
          district?: string | null
          accident_type?: string | null
          weather_condition?: string | null
          time_of_day?: string | null
          date_occurred?: string | null
          total_victims?: number
          difficulty_level?: string
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          scenario_name?: string
          description?: string | null
          location?: string | null
          coordinates_utm_x?: number | null
          coordinates_utm_y?: number | null
          district?: string | null
          accident_type?: string | null
          weather_condition?: string | null
          time_of_day?: string | null
          date_occurred?: string | null
          total_victims?: number
          difficulty_level?: string
          created_by?: string | null
          created_at?: string
        }
      }
      scenario_victims: {
        Row: {
          id: string
          scenario_id: string
          victim_number: number
          age_range: string | null
          gender: string | null
          person_type: string | null
          vehicle_type: string | null
          injury_severity: string | null
          requires_immediate_attention: boolean
          triage_priority: string | null
          vital_signs: any
          injury_description: string | null
          alcohol_positive: boolean
          drug_positive: boolean
          created_at: string
        }
        Insert: {
          id?: string
          scenario_id: string
          victim_number: number
          age_range?: string | null
          gender?: string | null
          person_type?: string | null
          vehicle_type?: string | null
          injury_severity?: string | null
          requires_immediate_attention?: boolean
          triage_priority?: string | null
          vital_signs?: any
          injury_description?: string | null
          alcohol_positive?: boolean
          drug_positive?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          scenario_id?: string
          victim_number?: number
          age_range?: string | null
          gender?: string | null
          person_type?: string | null
          vehicle_type?: string | null
          injury_severity?: string | null
          requires_immediate_attention?: boolean
          triage_priority?: string | null
          vital_signs?: any
          injury_description?: string | null
          alcohol_positive?: boolean
          drug_positive?: boolean
          created_at?: string
        }
      }
      training_sessions: {
        Row: {
          id: string
          user_id: string
          scenario_id: string
          session_type: string
          start_time: string
          end_time: string | null
          total_duration: number | null
          status: string
          score: number | null
          max_score: number | null
          performance_metrics: any | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          scenario_id: string
          session_type: string
          start_time?: string
          end_time?: string | null
          total_duration?: number | null
          status?: string
          score?: number | null
          max_score?: number | null
          performance_metrics?: any | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          scenario_id?: string
          session_type?: string
          start_time?: string
          end_time?: string | null
          total_duration?: number | null
          status?: string
          score?: number | null
          max_score?: number | null
          performance_metrics?: any | null
          created_at?: string
        }
      }
      training_results: {
        Row: {
          id: string
          session_id: string
          victim_id: string
          triage_decision: string | null
          decision_time_seconds: number | null
          correctness_score: number | null
          feedback: string | null
          protocol_used: string | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          victim_id: string
          triage_decision?: string | null
          decision_time_seconds?: number | null
          correctness_score?: number | null
          feedback?: string | null
          protocol_used?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          victim_id?: string
          triage_decision?: string | null
          decision_time_seconds?: number | null
          correctness_score?: number | null
          feedback?: string | null
          protocol_used?: string | null
          created_at?: string
        }
      }
      user_progress: {
        Row: {
          id: string
          user_id: string
          total_sessions: number
          total_training_time: number
          average_score: number | null
          total_scenarios_completed: number
          protocols_mastered: any | null
          skill_levels: any | null
          achievements: any | null
          last_session_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          total_sessions?: number
          total_training_time?: number
          average_score?: number | null
          total_scenarios_completed?: number
          protocols_mastered?: any | null
          skill_levels?: any | null
          achievements?: any | null
          last_session_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          total_sessions?: number
          total_training_time?: number
          average_score?: number | null
          total_scenarios_completed?: number
          protocols_mastered?: any | null
          skill_levels?: any | null
          achievements?: any | null
          last_session_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      imported_data: {
        Row: {
          id: string
          user_id: string
          file_name: string
          file_type: string | null
          file_size: number | null
          import_date: string
          data_rows: number | null
          processed_scenarios: number | null
          status: string
          error_log: string | null
          file_path: string | null
        }
        Insert: {
          id?: string
          user_id: string
          file_name: string
          file_type?: string | null
          file_size?: number | null
          import_date?: string
          data_rows?: number | null
          processed_scenarios?: number | null
          status?: string
          error_log?: string | null
          file_path?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          file_name?: string
          file_type?: string | null
          file_size?: number | null
          import_date?: string
          data_rows?: number | null
          processed_scenarios?: number | null
          status?: string
          error_log?: string | null
          file_path?: string | null
        }
      }
      scenario_templates: {
        Row: {
          id: string
          template_name: string
          description: string | null
          default_victims: number | null
          template_config: any | null
          is_public: boolean
          created_by: string | null
          usage_count: number
          created_at: string
        }
        Insert: {
          id?: string
          template_name: string
          description?: string | null
          default_victims?: number | null
          template_config?: any | null
          is_public?: boolean
          created_by?: string | null
          usage_count?: number
          created_at?: string
        }
        Update: {
          id?: string
          template_name?: string
          description?: string | null
          default_victims?: number | null
          template_config?: any | null
          is_public?: boolean
          created_by?: string | null
          usage_count?: number
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']