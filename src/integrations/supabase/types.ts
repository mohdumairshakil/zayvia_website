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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_setup: {
        Row: {
          completed: boolean
          id: number
          lock_token: string | null
          locked_at: string | null
          reserved_user: string | null
        }
        Insert: {
          completed?: boolean
          id?: number
          lock_token?: string | null
          locked_at?: string | null
          reserved_user?: string | null
        }
        Update: {
          completed?: boolean
          id?: number
          lock_token?: string | null
          locked_at?: string | null
          reserved_user?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string
          product_name?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          billing_address: Json | null
          checkout_fingerprint: string | null
          checkout_key: string | null
          city: string
          created_at: string
          currency: string
          customer_name: string
          delivery_instructions: string
          email: string
          id: string
          phone: string
          pincode: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          shipping_address: Json | null
          state: string
          status: string
          stock_reserved: boolean
          subtotal: number
          total_amount: number | null
          updated_at: string
        }
        Insert: {
          address: string
          billing_address?: Json | null
          checkout_fingerprint?: string | null
          checkout_key?: string | null
          city: string
          created_at?: string
          currency?: string
          customer_name: string
          delivery_instructions?: string
          email: string
          id?: string
          phone: string
          pincode: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          shipping_address?: Json | null
          state: string
          status?: string
          stock_reserved?: boolean
          subtotal: number
          total_amount?: number | null
          updated_at?: string
        }
        Update: {
          address?: string
          billing_address?: Json | null
          checkout_fingerprint?: string | null
          checkout_key?: string | null
          city?: string
          created_at?: string
          currency?: string
          customer_name?: string
          delivery_instructions?: string
          email?: string
          id?: string
          phone?: string
          pincode?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          shipping_address?: Json | null
          state?: string
          status?: string
          stock_reserved?: boolean
          subtotal?: number
          total_amount?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          is_primary: boolean
          position: number
          product_id: string
          storage_path: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          is_primary?: boolean
          position?: number
          product_id: string
          storage_path: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          is_primary?: boolean
          position?: number
          product_id?: string
          storage_path?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          care_instructions: string
          category: string
          color: string
          compare_at_price: number | null
          created_at: string
          currency: string
          description: string
          dimensions: string
          id: string
          is_featured: boolean
          main_image_url: string | null
          material: string
          name: string
          plating: string
          price: number
          publication_status: string
          reserved_quantity: number
          sku: string
          stock_quantity: number
          stock_status: string
          stone_type: string
          track_inventory: boolean
          updated_at: string
          weight: string
        }
        Insert: {
          care_instructions?: string
          category: string
          color?: string
          compare_at_price?: number | null
          created_at?: string
          currency?: string
          description?: string
          dimensions?: string
          id?: string
          is_featured?: boolean
          main_image_url?: string | null
          material?: string
          name: string
          plating?: string
          price: number
          publication_status?: string
          reserved_quantity?: number
          sku: string
          stock_quantity?: number
          stock_status?: string
          stone_type?: string
          track_inventory?: boolean
          updated_at?: string
          weight?: string
        }
        Update: {
          care_instructions?: string
          category?: string
          color?: string
          compare_at_price?: number | null
          created_at?: string
          currency?: string
          description?: string
          dimensions?: string
          id?: string
          is_featured?: boolean
          main_image_url?: string | null
          material?: string
          name?: string
          plating?: string
          price?: number
          publication_status?: string
          reserved_quantity?: number
          sku?: string
          stock_quantity?: number
          stock_status?: string
          stone_type?: string
          track_inventory?: boolean
          updated_at?: string
          weight?: string
        }
        Relationships: []
      }
      saved_addresses: {
        Row: {
          address: Json
          created_at: string
          id: string
          label: string
          updated_at: string
          user_id: string
        }
        Insert: {
          address: Json
          created_at?: string
          id?: string
          label?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: Json
          created_at?: string
          id?: string
          label?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_admin_setup: { Args: { token: string }; Returns: boolean }
      complete_admin_setup: { Args: { target_user: string }; Returns: boolean }
      confirm_product_order: {
        Args: {
          order_uuid: string
          payment_id: string
          payment_signature?: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      prepare_product_order: {
        Args: {
          checkout_uuid: string
          customer: Json
          expected_total: number
          fingerprint: string
          items: Json
        }
        Returns: Json
      }
      release_admin_setup: { Args: { token: string }; Returns: undefined }
      release_product_order: {
        Args: { order_uuid: string }
        Returns: undefined
      }
      reserve_admin_setup: {
        Args: { target_user: string; token: string }
        Returns: boolean
      }
      save_product_gallery: {
        Args: { images: Json; target_product: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
