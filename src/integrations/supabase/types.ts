export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      batches: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          notes: string | null
          number: number
          pull_mode: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          notes?: string | null
          number: number
          pull_mode?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          notes?: string | null
          number?: number
          pull_mode?: string
        }
        Relationships: []
      }
      custom_locations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      cut_logs: {
        Row: {
          created_at: string
          created_by: string | null
          cuts: number
          for_batch: number | null
          id: string
          log_date: string
          mother_id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          cuts: number
          for_batch?: number | null
          id?: string
          log_date?: string
          mother_id: string
          notes?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          cuts?: number
          for_batch?: number | null
          id?: string
          log_date?: string
          mother_id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cut_logs_mother_id_fkey"
            columns: ["mother_id"]
            isOneToOne: false
            referencedRelation: "mothers"
            referencedColumns: ["id"]
          },
        ]
      }
      env_readings: {
        Row: {
          air_temp: number | null
          batch_number: number | null
          created_at: string
          created_by: string | null
          id: string
          leaf_temp: number | null
          notes: string | null
          reading_date: string
          rh: number | null
          runoff_ec: number | null
          runoff_pct: number | null
          runoff_ph: number | null
          strain_id: string | null
          vpd: number | null
        }
        ComputedFields: never
        Insert: {
          air_temp?: number | null
          batch_number?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          leaf_temp?: number | null
          notes?: string | null
          reading_date?: string
          rh?: number | null
          runoff_ec?: number | null
          runoff_pct?: number | null
          runoff_ph?: number | null
          strain_id?: string | null
          vpd?: number | null
        }
        Update: {
          air_temp?: number | null
          batch_number?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          leaf_temp?: number | null
          notes?: string | null
          reading_date?: string
          rh?: number | null
          runoff_ec?: number | null
          runoff_pct?: number | null
          runoff_ph?: number | null
          strain_id?: string | null
          vpd?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "env_readings_strain_id_fkey"
            columns: ["strain_id"]
            isOneToOne: false
            referencedRelation: "strains"
            referencedColumns: ["id"]
          },
        ]
      }
      mother_logs: {
        Row: {
          created_at: string
          created_by: string | null
          health: number | null
          id: string
          log_date: string
          mother_id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          health?: number | null
          id?: string
          log_date?: string
          mother_id: string
          note?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          health?: number | null
          id?: string
          log_date?: string
          mother_id?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mother_logs_mother_id_fkey"
            columns: ["mother_id"]
            isOneToOne: false
            referencedRelation: "mothers"
            referencedColumns: ["id"]
          },
        ]
      }
      mothers: {
        Row: {
          clone_date: string | null
          created_at: string
          created_by: string | null
          end_reason: string | null
          ended_date: string | null
          health: number | null
          id: string
          label: string
          location: string
          notes: string | null
          potted_date: string | null
          selected_date: string | null
          source_batch: number | null
          stage: string
          strain_id: string
          supplies_batch: number | null
        }
        ComputedFields: never
        Insert: {
          clone_date?: string | null
          created_at?: string
          created_by?: string | null
          end_reason?: string | null
          ended_date?: string | null
          health?: number | null
          id?: string
          label: string
          location?: string
          notes?: string | null
          potted_date?: string | null
          selected_date?: string | null
          source_batch?: number | null
          stage?: string
          strain_id: string
          supplies_batch?: number | null
        }
        Update: {
          clone_date?: string | null
          created_at?: string
          created_by?: string | null
          end_reason?: string | null
          ended_date?: string | null
          health?: number | null
          id?: string
          label?: string
          location?: string
          notes?: string | null
          potted_date?: string | null
          selected_date?: string | null
          source_batch?: number | null
          stage?: string
          strain_id?: string
          supplies_batch?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mothers_strain_id_fkey"
            columns: ["strain_id"]
            isOneToOne: false
            referencedRelation: "strains"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
        }
        Relationships: []
      }
      strain_notes: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string
          note_date: string
          strain_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note: string
          note_date?: string
          strain_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          note_date?: string
          strain_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "strain_notes_strain_id_fkey"
            columns: ["strain_id"]
            isOneToOne: false
            referencedRelation: "strains"
            referencedColumns: ["id"]
          },
        ]
      }
      strains: {
        Row: {
          at_risk: boolean
          clones_per_tray: number
          code: string
          created_at: string
          cube_days: number
          id: string
          mothers_per_pull: number
          notes: string | null
          pot_days: number
          set_number: number
          sort_order: number
          trays_per_batch: number
        }
        ComputedFields: never
        Insert: {
          at_risk?: boolean
          clones_per_tray?: number
          code: string
          created_at?: string
          cube_days?: number
          id?: string
          mothers_per_pull?: number
          notes?: string | null
          pot_days?: number
          set_number: number
          sort_order?: number
          trays_per_batch?: number
        }
        Update: {
          at_risk?: boolean
          clones_per_tray?: number
          code?: string
          created_at?: string
          cube_days?: number
          id?: string
          mothers_per_pull?: number
          notes?: string | null
          pot_days?: number
          set_number?: number
          sort_order?: number
          trays_per_batch?: number
        }
        Relationships: []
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
