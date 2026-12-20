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
      classes: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          teacher_id: string
          year_band: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
          teacher_id: string
          year_band?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          teacher_id?: string
          year_band?: string
        }
        Relationships: []
      }
      classroom_workspaces: {
        Row: {
          state: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          state: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          state?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "classroom_workspaces_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_comparisons: {
        Row: {
          comparison: string
          created_at: string
          id: string
          ticker_a: string
          ticker_b: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comparison: string
          created_at?: string
          id?: string
          ticker_a: string
          ticker_b: string
          user_id: string
        }
        Update: {
          comparison?: string
          created_at?: string
          id?: string
          ticker_a?: string
          ticker_b?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_comparisons_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_profiles: {
        Row: {
          about_summary: string
          announcement_category: string
          announcement_date: string
          asx_announcement_summary: string
          book_to_market: string
          common_shares: string
          company_name: string
          diversification_role: string
          dividend_yield: string
          eps_value: string
          est_employees: string
          franking_pct: string
          global_markets: string
          headquarters: string
          is_etf: boolean
          is_price_sensitive: boolean
          key_risk_factors: string
          main_activities: string
          market_cap: string
          news_sources_text: string
          news_summary: string
          pe_ratio: string
          price_to_book: string
          price_to_sales: string
          products_services: string
          revenue_yoy: string
          risk_tier: string
          roe_pct: string
          sector_industry: string
          ticker: string
          updated_at: string
          volatility_note: string
        }
        ComputedFields: never
        Insert: {
          about_summary: string
          announcement_category?: string
          announcement_date: string
          asx_announcement_summary: string
          book_to_market?: string
          common_shares?: string
          company_name: string
          diversification_role: string
          dividend_yield?: string
          eps_value?: string
          est_employees: string
          franking_pct?: string
          global_markets: string
          headquarters: string
          is_etf?: boolean
          is_price_sensitive?: boolean
          key_risk_factors: string
          main_activities: string
          market_cap?: string
          news_sources_text?: string
          news_summary: string
          pe_ratio?: string
          price_to_book?: string
          price_to_sales?: string
          products_services: string
          revenue_yoy?: string
          risk_tier: string
          roe_pct?: string
          sector_industry: string
          ticker: string
          updated_at?: string
          volatility_note: string
        }
        Update: {
          about_summary?: string
          announcement_category?: string
          announcement_date?: string
          asx_announcement_summary?: string
          book_to_market?: string
          common_shares?: string
          company_name?: string
          diversification_role?: string
          dividend_yield?: string
          eps_value?: string
          est_employees?: string
          franking_pct?: string
          global_markets?: string
          headquarters?: string
          is_etf?: boolean
          is_price_sensitive?: boolean
          key_risk_factors?: string
          main_activities?: string
          market_cap?: string
          news_sources_text?: string
          news_summary?: string
          pe_ratio?: string
          price_to_book?: string
          price_to_sales?: string
          products_services?: string
          revenue_yoy?: string
          risk_tier?: string
          roe_pct?: string
          sector_industry?: string
          ticker?: string
          updated_at?: string
          volatility_note?: string
        }
        Relationships: []
      }
      portfolio_daily_closes: {
        Row: {
          cash: number
          close_date: string
          close_label: string
          day_change: number
          day_percent: number
          equity: number
          invested: number
          quotes: NonNullable<Json>
          recorded_at: string
          total_profit: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cash: number
          close_date: string
          close_label: string
          day_change: number
          day_percent: number
          equity: number
          invested: number
          quotes: NonNullable<Json>
          recorded_at?: string
          total_profit: number
          user_id: string
        }
        Update: {
          cash?: number
          close_date?: string
          close_label?: string
          day_change?: number
          day_percent?: number
          equity?: number
          invested?: number
          quotes?: NonNullable<Json>
          recorded_at?: string
          total_profit?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_daily_closes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_defenses: {
        Row: {
          body: string
          class_id: string | null
          endorsed_at: string | null
          endorsed_by: string | null
          evidence: NonNullable<Json>
          strategy: NonNullable<Json>
          submitted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          class_id?: string | null
          endorsed_at?: string | null
          endorsed_by?: string | null
          evidence: NonNullable<Json>
          strategy: NonNullable<Json>
          submitted_at?: string
          user_id: string
        }
        Update: {
          body?: string
          class_id?: string | null
          endorsed_at?: string | null
          endorsed_by?: string | null
          evidence?: NonNullable<Json>
          strategy?: NonNullable<Json>
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_defenses_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_defenses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_health_reflections: {
        Row: {
          close_date: string
          created_at: string
          event: NonNullable<Json>
          evidence: string
          observation: string
          response: string
          review_trigger: string
          thesis: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          close_date: string
          created_at?: string
          event: NonNullable<Json>
          evidence: string
          observation: string
          response: string
          review_trigger: string
          thesis: string
          user_id: string
        }
        Update: {
          close_date?: string
          created_at?: string
          event?: NonNullable<Json>
          evidence?: string
          observation?: string
          response?: string
          review_trigger?: string
          thesis?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_health_reflections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      price_move_explanations: {
        Row: {
          created_at: string
          explanation: string
          id: string
          scope: string
          ticker: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          explanation: string
          id?: string
          scope: string
          ticker: string
          user_id: string
        }
        Update: {
          created_at?: string
          explanation?: string
          id?: string
          scope?: string
          ticker?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_move_explanations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          class_id: string | null
          created_at: string
          handle: string
          id: string
          must_change_password: boolean
          requested_role: string
          xp: number
          year_level: number | null
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          handle: string
          id: string
          must_change_password?: boolean
          requested_role?: string
          xp?: number
          year_level?: number | null
        }
        Update: {
          class_id?: string | null
          created_at?: string
          handle?: string
          id?: string
          must_change_password?: boolean
          requested_role?: string
          xp?: number
          year_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_market_history: {
        Row: {
          bars: NonNullable<Json>
          close_date: string
          source: string
          ticker: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bars?: NonNullable<Json>
          close_date: string
          source?: string
          ticker: string
          updated_at?: string
        }
        Update: {
          bars?: NonNullable<Json>
          close_date?: string
          source?: string
          ticker?: string
          updated_at?: string
        }
        Relationships: []
      }
      teacher_access_requests: {
        Row: {
          created_at: string
          email: string
          handle: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          school_name: string
          setup_status: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handle: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_name?: string
          setup_status?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handle?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_name?: string
          setup_status?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_access_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_access_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ticker_intelligence_cache: {
        Row: {
          attempts: number
          fingerprint: string
          intelligence: NonNullable<Json>
          status: string
          ticker: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          fingerprint: string
          intelligence?: NonNullable<Json>
          status?: string
          ticker: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          fingerprint?: string
          intelligence?: NonNullable<Json>
          status?: string
          ticker?: string
          updated_at?: string
        }
        Relationships: []
      }
      ticker_intelligence_control: {
        Row: {
          id: boolean
          paused: boolean
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          paused?: boolean
          reason?: string | null
        }
        Update: {
          id?: boolean
          paused?: boolean
          reason?: string | null
        }
        Relationships: []
      }
      tower_overrides: {
        Row: {
          class_id: string | null
          created_at: string
          created_by: string
          gate_key: string | null
          id: string
          kind: string
          reach: string
          reason: string
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          created_by: string
          gate_key?: string | null
          id?: string
          kind: string
          reach?: string
          reason: string
          student_id?: string | null
        }
        Update: {
          class_id?: string | null
          created_at?: string
          created_by?: string
          gate_key?: string | null
          id?: string
          kind?: string
          reach?: string
          reason?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tower_overrides_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tower_overrides_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tower_starting_floors: {
        Row: {
          floor: number
          old_level: string
          radar_kept: boolean
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          floor: number
          old_level: string
          radar_kept?: boolean
          recorded_at?: string
          user_id: string
        }
        Update: {
          floor?: number
          old_level?: string
          radar_kept?: boolean
          recorded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tower_starting_floors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      watchlist_reasons: {
        Row: {
          created_at: string
          reason: string
          ticker: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reason: string
          ticker: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          ticker?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlist_reasons_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_reviews: {
        Row: {
          created_at: string
          review: string
          thesis_update: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          review: string
          thesis_update: string
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          review?: string
          thesis_update?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_awards: {
        Row: {
          amount: number
          award_key: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          award_key: string
          created_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          award_key?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "xp_awards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assert_school_access: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      claim_ticker_intelligence: {
        Args: { p_fingerprint: string; p_intelligence: Json; p_ticker: string }
        Returns: boolean
      }
      claim_xp: { Args: { _keys: string[] }; Returns: number }
      decide_teacher_request: {
        Args: { _approve: boolean; _request: string }
        Returns: boolean
      }
      endorse_portfolio_defense: {
        Args: { _endorsed: boolean; _student: string }
        Returns: undefined
      }
      grant_teacher_role: { Args: { _user_id: string }; Returns: undefined }
      grant_tower_override: {
        Args: {
          _class: string
          _gate: string
          _kind: string
          _reach: string
          _reason: string
          _student: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      join_class: { Args: { _code: string }; Returns: string }
      my_class_id: { Args: Record<PropertyKey, never>; Returns: string }
      refresh_profile_xp: { Args: { _uid: string }; Returns: number }
      save_company_comparison: {
        Args: { _a: string; _b: string; _comparison: string }
        Returns: number
      }
      save_price_move_explanation: {
        Args: { _explanation: string; _scope: string; _ticker: string }
        Returns: number
      }
      save_watchlist_reason: {
        Args: { _reason: string; _ticker: string }
        Returns: number
      }
      save_weekly_review: {
        Args: { _review: string; _thesis_update: string }
        Returns: number
      }
      school_access_ready: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      submit_portfolio_defense: {
        Args: { _body: string; _evidence: Json; _strategy: Json }
        Returns: Json
      }
      submit_portfolio_health_check: {
        Args: {
          _close_date: string
          _event: Json
          _evidence: string
          _observation: string
          _response: string
          _review_trigger: string
          _thesis: string
        }
        Returns: Json
      }
      submit_verified_portfolio_health_check: {
        Args: {
          _close_date: string
          _event: Json
          _evidence: string
          _observation: string
          _response: string
          _review_trigger: string
          _thesis: string
          _user_id: string
        }
        Returns: Json
      }
      tower_text_ok: { Args: { _min: number; _t: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "teacher" | "student"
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
    Enums: {
      app_role: ["admin", "teacher", "student"],
    },
  },
} as const
