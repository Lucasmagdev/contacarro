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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      vehicle_catalog: {
        Row: { make: string; model: string }
        Insert: { make: string; model: string }
        Update: { make?: string; model?: string }
        Relationships: []
      }
      billing_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_ends_at: string | null
          current_period_started_at: string | null
          external_customer_id: string | null
          external_subscription_id: string
          id: string
          plan_code: string
          provider: string
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_ends_at?: string | null
          current_period_started_at?: string | null
          external_customer_id?: string | null
          external_subscription_id: string
          id?: string
          plan_code: string
          provider: string
          status: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_ends_at?: string | null
          current_period_started_at?: string | null
          external_customer_id?: string | null
          external_subscription_id?: string
          id?: string
          plan_code?: string
          provider?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_subscriptions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_records: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string
          fuel_type: string | null
          full_tank: boolean | null
          id: string
          kind: string
          liters: number | null
          occurred_on: string
          odometer_km: number | null
          tenant_id: string
          title: string
          updated_at: string
          vehicle_id: string
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          created_by?: string
          fuel_type?: string | null
          full_tank?: boolean | null
          id?: string
          kind: string
          liters?: number | null
          occurred_on: string
          odometer_km?: number | null
          tenant_id: string
          title: string
          updated_at?: string
          vehicle_id: string
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string
          fuel_type?: string | null
          full_tank?: boolean | null
          id?: string
          kind?: string
          liters?: number | null
          occurred_on?: string
          odometer_km?: number | null
          tenant_id?: string
          title?: string
          updated_at?: string
          vehicle_id?: string
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_records_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_records_vehicle_fk"
            columns: ["tenant_id", "vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      reminders: {
        Row: {
          created_at: string
          due_on: string | null
          due_type: string
          id: string
          interval_days: number | null
          interval_km: number | null
          kind: string
          target_km: number | null
          tenant_id: string
          title: string
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_on?: string | null
          due_type: string
          id?: string
          interval_days?: number | null
          interval_km?: number | null
          kind: string
          target_km?: number | null
          tenant_id: string
          title: string
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          created_at?: string
          due_on?: string | null
          due_type?: string
          id?: string
          interval_days?: number | null
          interval_km?: number | null
          kind?: string
          target_km?: number | null
          tenant_id?: string
          title?: string
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_vehicle_fk"
            columns: ["tenant_id", "vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      tenant_members: {
        Row: {
          created_at: string
          role: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_user_id: string
          plan: string
          subscription_status: string
          trial_ends_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_user_id: string
          plan?: string
          subscription_status?: string
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_user_id?: string
          plan?: string
          subscription_status?: string
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          active_vehicle_id: string | null
          created_at: string
          tenant_id: string
          theme: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_vehicle_id?: string | null
          created_at?: string
          tenant_id: string
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active_vehicle_id?: string | null
          created_at?: string
          tenant_id?: string
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_member_fk"
            columns: ["tenant_id", "user_id"]
            isOneToOne: true
            referencedRelation: "tenant_members"
            referencedColumns: ["tenant_id", "user_id"]
          },
          {
            foreignKeyName: "user_preferences_vehicle_fk"
            columns: ["tenant_id", "active_vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      vehicles: {
        Row: {
          created_at: string
          fuel_type: string
          id: string
          make: string
          manual_odometer_km: number
          model: string
          model_year: number
          nickname: string
          odometer_km: number
          plate: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fuel_type?: string
          id?: string
          make: string
          manual_odometer_km?: number
          model: string
          model_year: number
          nickname: string
          odometer_km?: number
          plate?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fuel_type?: string
          id?: string
          make?: string
          manual_odometer_km?: number
          model?: string
          model_year?: number
          nickname?: string
          odometer_km?: number
          plate?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      billing_apply_mp_subscription: {
        Args: {
          p_base_plan: string
          p_event_id: string
          p_event_type: string
          p_external_customer_id: string
          p_external_subscription_id: string
          p_payer_email: string
          p_payload: Json
          p_period_ends_at: string
          p_plan_code: string
          p_status: string
        }
        Returns: string
      }
      create_tenant: { Args: { p_name?: string }; Returns: string }
      mark_email_verified: { Args: Record<string, never>; Returns: boolean }
      create_vehicle: { Args: VehicleRpcArgs; Returns: Database["public"]["Tables"]["vehicles"]["Row"][] }
      update_vehicle: {
        Args: Omit<VehicleRpcArgs, "p_manual_odometer_km"> & { p_vehicle_id: string; p_manual_odometer_km: number | null }
        Returns: Database["public"]["Tables"]["vehicles"]["Row"][]
      }
      add_expense: { Args: ExpenseRpcArgs & { p_vehicle_id: string; p_category: string }; Returns: Database["public"]["Tables"]["expense_records"]["Row"][] }
      update_expense: { Args: ExpenseRpcArgs & { p_expense_id: string }; Returns: Database["public"]["Tables"]["expense_records"]["Row"][] }
      is_tenant_member: { Args: { p_tenant_id: string }; Returns: boolean }
      is_tenant_owner: { Args: { p_tenant_id: string }; Returns: boolean }
      restore_expense: {
        Args: { p_expense_id: string; p_tenant_id: string }
        Returns: boolean
      }
      tenant_allows_writes: { Args: { p_tenant_id: string }; Returns: boolean }
      void_expense: {
        Args: { p_expense_id: string; p_tenant_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type VehicleRpcArgs = {
  p_tenant_id: string
  p_nickname: string
  p_make: string
  p_model: string
  p_model_year: number
  p_plate: string
  p_manual_odometer_km: number
  p_fuel_type: string
}

type ExpenseRpcArgs = {
  p_tenant_id: string
  p_kind: string
  p_title: string
  p_date: string
  p_amount: number
  p_odometer_km: number | null
  p_liters: number | null
  p_fuel_type: string | null
  p_full_tank: boolean | null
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

