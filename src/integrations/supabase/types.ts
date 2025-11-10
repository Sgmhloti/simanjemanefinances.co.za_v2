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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      application_history: {
        Row: {
          action: string
          admin_user: string | null
          application_id: string
          created_at: string
          id: string
          new_status: Database["public"]["Enums"]["application_status"] | null
          notes: string | null
          old_status: Database["public"]["Enums"]["application_status"] | null
        }
        Insert: {
          action: string
          admin_user?: string | null
          application_id: string
          created_at?: string
          id?: string
          new_status?: Database["public"]["Enums"]["application_status"] | null
          notes?: string | null
          old_status?: Database["public"]["Enums"]["application_status"] | null
        }
        Update: {
          action?: string
          admin_user?: string | null
          application_id?: string
          created_at?: string
          id?: string
          new_status?: Database["public"]["Enums"]["application_status"] | null
          notes?: string | null
          old_status?: Database["public"]["Enums"]["application_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "application_history_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          document_type: string
          expiry_date: string | null
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string
          id: string
          loan_application_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_type: string
          expiry_date?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          file_type: string
          id?: string
          loan_application_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_type?: string
          expiry_date?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string
          id?: string
          loan_application_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_alerts: {
        Row: {
          alert_type: string
          application_id: string | null
          created_at: string
          id: string
          is_resolved: boolean
          message: string
          resolved_at: string | null
          resolved_by: string | null
          severity: string
        }
        Insert: {
          alert_type: string
          application_id?: string | null
          created_at?: string
          id?: string
          is_resolved?: boolean
          message: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Update: {
          alert_type?: string
          application_id?: string | null
          created_at?: string
          id?: string
          is_resolved?: boolean
          message?: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_alerts_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_analytics: {
        Row: {
          auto_approved: number
          avg_verification_time_hours: number | null
          created_at: string
          date: string
          fraud_flags: number
          id: string
          manual_reviews: number
          total_verifications: number
        }
        Insert: {
          auto_approved?: number
          avg_verification_time_hours?: number | null
          created_at?: string
          date?: string
          fraud_flags?: number
          id?: string
          manual_reviews?: number
          total_verifications?: number
        }
        Update: {
          auto_approved?: number
          avg_verification_time_hours?: number | null
          created_at?: string
          date?: string
          fraud_flags?: number
          id?: string
          manual_reviews?: number
          total_verifications?: number
        }
        Relationships: []
      }
      kyc_audit_log: {
        Row: {
          action: string
          admin_user_id: string | null
          application_id: string | null
          created_at: string
          details: Json | null
          document_id: string | null
          id: string
          ip_address: string | null
        }
        Insert: {
          action: string
          admin_user_id?: string | null
          application_id?: string | null
          created_at?: string
          details?: Json | null
          document_id?: string | null
          id?: string
          ip_address?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string | null
          application_id?: string | null
          created_at?: string
          details?: Json | null
          document_id?: string | null
          id?: string
          ip_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kyc_audit_log_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_audit_log_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_settings: {
        Row: {
          auto_approve_complete: boolean
          auto_verification_enabled: boolean
          created_at: string
          id: string
          min_documents_required: number
          require_address_verification: boolean
          require_bank_verification: boolean
          require_id_verification: boolean
          reverification_frequency_months: number
          updated_at: string
        }
        Insert: {
          auto_approve_complete?: boolean
          auto_verification_enabled?: boolean
          created_at?: string
          id?: string
          min_documents_required?: number
          require_address_verification?: boolean
          require_bank_verification?: boolean
          require_id_verification?: boolean
          reverification_frequency_months?: number
          updated_at?: string
        }
        Update: {
          auto_approve_complete?: boolean
          auto_verification_enabled?: boolean
          created_at?: string
          id?: string
          min_documents_required?: number
          require_address_verification?: boolean
          require_bank_verification?: boolean
          require_id_verification?: boolean
          reverification_frequency_months?: number
          updated_at?: string
        }
        Relationships: []
      }
      loan_applications: {
        Row: {
          account_number: string | null
          admin_notes: string | null
          approved_at: string | null
          approved_by: string | null
          bank_name: string | null
          bank_statement_url: string | null
          client_email: string
          client_name: string
          client_phone: string | null
          created_at: string
          declined_at: string | null
          declined_by: string | null
          employer_name: string | null
          employment_duration: string | null
          employment_status: string | null
          id: string
          id_document_url: string | null
          loan_amount: number
          loan_purpose: string | null
          loan_term: number | null
          monthly_income: number | null
          payment_status: boolean | null
          payslip_url: string | null
          proof_of_residence_url: string | null
          status: Database["public"]["Enums"]["application_status"]
          total_repayment: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          account_number?: string | null
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          bank_name?: string | null
          bank_statement_url?: string | null
          client_email: string
          client_name: string
          client_phone?: string | null
          created_at?: string
          declined_at?: string | null
          declined_by?: string | null
          employer_name?: string | null
          employment_duration?: string | null
          employment_status?: string | null
          id?: string
          id_document_url?: string | null
          loan_amount: number
          loan_purpose?: string | null
          loan_term?: number | null
          monthly_income?: number | null
          payment_status?: boolean | null
          payslip_url?: string | null
          proof_of_residence_url?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          total_repayment?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          account_number?: string | null
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          bank_name?: string | null
          bank_statement_url?: string | null
          client_email?: string
          client_name?: string
          client_phone?: string | null
          created_at?: string
          declined_at?: string | null
          declined_by?: string | null
          employer_name?: string | null
          employment_duration?: string | null
          employment_status?: string | null
          id?: string
          id_document_url?: string | null
          loan_amount?: number
          loan_purpose?: string | null
          loan_term?: number | null
          monthly_income?: number | null
          payment_status?: boolean | null
          payslip_url?: string | null
          proof_of_residence_url?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          total_repayment?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          email: string
          employer_name: string | null
          employment_status: string | null
          full_name: string | null
          id: string
          id_number: string | null
          monthly_income: number | null
          phone: string | null
          postal_code: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          email: string
          employer_name?: string | null
          employment_status?: string | null
          full_name?: string | null
          id: string
          id_number?: string | null
          monthly_income?: number | null
          phone?: string | null
          postal_code?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          email?: string
          employer_name?: string | null
          employment_status?: string | null
          full_name?: string | null
          id?: string
          id_number?: string | null
          monthly_income?: number | null
          phone?: string | null
          postal_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      repayments: {
        Row: {
          amount: number
          created_at: string
          id: string
          loan_application_id: string
          notes: string | null
          payment_date: string
          payment_method: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          loan_application_id: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          loan_application_id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repayments_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_settings: {
        Row: {
          canonical_url: string | null
          created_at: string
          id: string
          meta_description: string | null
          meta_keywords: string | null
          og_description: string | null
          og_image: string | null
          og_title: string | null
          page_path: string
          page_title: string
          robots_meta: string | null
          structured_data: Json | null
          updated_at: string
        }
        Insert: {
          canonical_url?: string | null
          created_at?: string
          id?: string
          meta_description?: string | null
          meta_keywords?: string | null
          og_description?: string | null
          og_image?: string | null
          og_title?: string | null
          page_path: string
          page_title: string
          robots_meta?: string | null
          structured_data?: Json | null
          updated_at?: string
        }
        Update: {
          canonical_url?: string | null
          created_at?: string
          id?: string
          meta_description?: string | null
          meta_keywords?: string | null
          og_description?: string | null
          og_image?: string | null
          og_title?: string | null
          page_path?: string
          page_title?: string
          robots_meta?: string | null
          structured_data?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          admin_response: string | null
          category: string
          closed_at: string | null
          created_at: string
          id: string
          message: string
          priority: string
          responded_by: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_response?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          id?: string
          message: string
          priority?: string
          responded_by?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          id?: string
          message?: string
          priority?: string
          responded_by?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      application_status: "pending" | "approved" | "declined"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
      application_status: ["pending", "approved", "declined"],
    },
  },
} as const
