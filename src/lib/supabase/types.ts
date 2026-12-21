/**
 * Generated from the live schema via the Supabase MCP `generate_typescript_types`
 * tool. Regenerate after any migration — do not hand-edit.
 */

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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      destinations: {
        Row: {
          adventure_activities: string[]
          body: string[]
          card_image: string | null
          currency: string
          departure_code: string
          display_order: number
          experiences: Json
          facts: Json
          family_friendly: string
          faqs: Json
          featured: boolean
          food_and_dining: string[]
          gallery: string[]
          hero_image: string
          honeymoon_suitable: string
          ideal_for: string[]
          intro: string
          language: string
          monthly_climate: Json
          name: string
          places: Json
          region: string
          route_city: string
          seasons: Json
          shopping: string[]
          slug: string
          suggested_itinerary: Json
          tagline: string
          things_to_do: Json
          tier: string
          travel_tips: string[]
          updated_at: string
        }
        Insert: {
          adventure_activities?: string[]
          body?: string[]
          card_image?: string | null
          currency?: string
          departure_code?: string
          display_order?: number
          experiences?: Json
          facts?: Json
          family_friendly?: string
          faqs?: Json
          featured?: boolean
          food_and_dining?: string[]
          gallery?: string[]
          hero_image: string
          honeymoon_suitable?: string
          ideal_for?: string[]
          intro: string
          language?: string
          monthly_climate?: Json
          name: string
          places?: Json
          region: string
          route_city?: string
          seasons?: Json
          shopping?: string[]
          slug: string
          suggested_itinerary?: Json
          tagline: string
          things_to_do?: Json
          tier: string
          travel_tips?: string[]
          updated_at?: string
        }
        Update: {
          adventure_activities?: string[]
          body?: string[]
          card_image?: string | null
          currency?: string
          departure_code?: string
          display_order?: number
          experiences?: Json
          facts?: Json
          family_friendly?: string
          faqs?: Json
          featured?: boolean
          food_and_dining?: string[]
          gallery?: string[]
          hero_image?: string
          honeymoon_suitable?: string
          ideal_for?: string[]
          intro?: string
          language?: string
          monthly_climate?: Json
          name?: string
          places?: Json
          region?: string
          route_city?: string
          seasons?: Json
          shopping?: string[]
          slug?: string
          suggested_itinerary?: Json
          tagline?: string
          things_to_do?: Json
          tier?: string
          travel_tips?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          display_order: number
          id: string
          question: string
          updated_at: string
        }
        Insert: {
          answer: string
          display_order?: number
          id?: string
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          display_order?: number
          id?: string
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      flight_booking_passengers: {
        Row: {
          booking_id: string
          created_at: string
          date_of_birth: string
          first_name: string
          id: string
          last_name: string
          nationality: string
          passport_expiry_date: string
          passport_issue_date: string
          passport_number: string
          pax_type: string
          position: number
          ticket_numbers: string[]
          title: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          date_of_birth: string
          first_name: string
          id?: string
          last_name: string
          nationality: string
          passport_expiry_date: string
          passport_issue_date: string
          passport_number: string
          pax_type: string
          position: number
          ticket_numbers?: string[]
          title: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          date_of_birth?: string
          first_name?: string
          id?: string
          last_name?: string
          nationality?: string
          passport_expiry_date?: string
          passport_issue_date?: string
          passport_number?: string
          pax_type?: string
          position?: number
          ticket_numbers?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_booking_passengers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "flight_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      flight_bookings: {
        Row: {
          adults: number
          amount_paid_inr: number | null
          cancelled_at: string | null
          children: number
          contact_email: string
          contact_phone: string
          created_at: string
          id: string
          outbound_fare_id: string
          outbound_fare_inr: number
          paid_at: string | null
          payment_method: string
          payment_reference: string
          reference: string
          return_fare_id: string | null
          return_fare_inr: number | null
          status: string
          team_notes: string
          ticket_token: string
          total_inr: number
          updated_at: string
        }
        Insert: {
          adults: number
          amount_paid_inr?: number | null
          cancelled_at?: string | null
          children?: number
          contact_email: string
          contact_phone: string
          created_at?: string
          id?: string
          outbound_fare_id: string
          outbound_fare_inr: number
          paid_at?: string | null
          payment_method?: string
          payment_reference?: string
          reference: string
          return_fare_id?: string | null
          return_fare_inr?: number | null
          status?: string
          team_notes?: string
          ticket_token: string
          total_inr: number
          updated_at?: string
        }
        Update: {
          adults?: number
          amount_paid_inr?: number | null
          cancelled_at?: string | null
          children?: number
          contact_email?: string
          contact_phone?: string
          created_at?: string
          id?: string
          outbound_fare_id?: string
          outbound_fare_inr?: number
          paid_at?: string | null
          payment_method?: string
          payment_reference?: string
          reference?: string
          return_fare_id?: string | null
          return_fare_inr?: number | null
          status?: string
          team_notes?: string
          ticket_token?: string
          total_inr?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_bookings_outbound_fare_id_fkey"
            columns: ["outbound_fare_id"]
            isOneToOne: false
            referencedRelation: "flight_fares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flight_bookings_return_fare_id_fkey"
            columns: ["return_fare_id"]
            isOneToOne: false
            referencedRelation: "flight_fares"
            referencedColumns: ["id"]
          },
        ]
      }
      flight_fares: {
        Row: {
          active: boolean
          airline_code: string
          airline_name: string
          arrive_day_offset: number
          arrive_time: string
          baggage: string
          cabin: string
          created_at: string
          depart_date: string
          depart_time: string
          destination_city: string
          destination_code: string
          duration_minutes: number
          fare_inr: number
          fare_label: string
          flight_number: string
          id: string
          market_fare_inr: number | null
          notes: string
          origin_city: string
          origin_code: string
          pnr: string
          refundable: boolean
          seats_available: number
          stops: number
          updated_at: string
          via: string
        }
        Insert: {
          active?: boolean
          airline_code?: string
          airline_name: string
          arrive_day_offset?: number
          arrive_time: string
          baggage?: string
          cabin?: string
          created_at?: string
          depart_date: string
          depart_time: string
          destination_city: string
          destination_code: string
          duration_minutes: number
          fare_inr: number
          fare_label?: string
          flight_number: string
          id?: string
          market_fare_inr?: number | null
          notes?: string
          origin_city: string
          origin_code: string
          pnr?: string
          refundable?: boolean
          seats_available?: number
          stops?: number
          updated_at?: string
          via?: string
        }
        Update: {
          active?: boolean
          airline_code?: string
          airline_name?: string
          arrive_day_offset?: number
          arrive_time?: string
          baggage?: string
          cabin?: string
          created_at?: string
          depart_date?: string
          depart_time?: string
          destination_city?: string
          destination_code?: string
          duration_minutes?: number
          fare_inr?: number
          fare_label?: string
          flight_number?: string
          id?: string
          market_fare_inr?: number | null
          notes?: string
          origin_city?: string
          origin_code?: string
          pnr?: string
          refundable?: boolean
          seats_available?: number
          stops?: number
          updated_at?: string
          via?: string
        }
        Relationships: []
      }
      landing_poster: {
        Row: {
          active: boolean
          cta_label: string
          ends_at: string | null
          heading: string
          id: boolean
          image_url: string
          starts_at: string | null
          subheading: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          cta_label?: string
          ends_at?: string | null
          heading?: string
          id?: boolean
          image_url?: string
          starts_at?: string | null
          subheading?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          cta_label?: string
          ends_at?: string | null
          heading?: string
          id?: boolean
          image_url?: string
          starts_at?: string | null
          subheading?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          accommodation: string | null
          adults: number | null
          children: number | null
          destination: string | null
          email: string
          flight_booked: boolean | null
          id: string
          message: string | null
          name: string
          nights: number | null
          notes: string | null
          phone: string
          received_at: string
          source: string
          status: string
          transfers: string | null
          travel_date: string | null
          travel_window: string | null
          travellers: string | null
        }
        Insert: {
          accommodation?: string | null
          adults?: number | null
          children?: number | null
          destination?: string | null
          email: string
          flight_booked?: boolean | null
          id?: string
          message?: string | null
          name: string
          nights?: number | null
          notes?: string | null
          phone: string
          received_at?: string
          source?: string
          status?: string
          transfers?: string | null
          travel_date?: string | null
          travel_window?: string | null
          travellers?: string | null
        }
        Update: {
          accommodation?: string | null
          adults?: number | null
          children?: number | null
          destination?: string | null
          email?: string
          flight_booked?: boolean | null
          id?: string
          message?: string | null
          name?: string
          nights?: number | null
          notes?: string | null
          phone?: string
          received_at?: string
          source?: string
          status?: string
          transfers?: string | null
          travel_date?: string | null
          travel_window?: string | null
          travellers?: string | null
        }
        Relationships: []
      }
      package_departures: {
        Row: {
          departure_date: string
          id: string
          package_slug: string
          price_override: number | null
          seats_left: number
          sold_out: boolean
          updated_at: string
        }
        Insert: {
          departure_date: string
          id?: string
          package_slug: string
          price_override?: number | null
          seats_left?: number
          sold_out?: boolean
          updated_at?: string
        }
        Update: {
          departure_date?: string
          id?: string
          package_slug?: string
          price_override?: number | null
          seats_left?: number
          sold_out?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_departures_package_slug_fkey"
            columns: ["package_slug"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["slug"]
          },
        ]
      }
      packages: {
        Row: {
          active: boolean
          base_price: number
          best_season: string
          cancellation_terms: string[]
          currency: string
          departure_airport_code: string
          departure_city: string
          departure_code: string
          destination_slug: string | null
          display_order: number
          exclusions: string[]
          faqs: Json
          flight_carrier: string
          flights_included: boolean
          hero_image: string
          highlights: string[]
          hotels: Json
          ideal_traveller: string
          inclusions: string[]
          itinerary: Json
          name: string
          nights_summary: string
          onward_departure_time: string
          onward_flight_number: string
          onward_route: string
          overview: string
          payment_terms: string[]
          return_departure_time: string
          return_flight_number: string
          return_route: string
          route_label: string
          sightseeing: Json
          slug: string
          travel_tips: string[]
          updated_at: string
        }
        Insert: {
          active?: boolean
          base_price?: number
          best_season?: string
          cancellation_terms?: string[]
          currency?: string
          departure_airport_code?: string
          departure_city?: string
          departure_code?: string
          destination_slug?: string | null
          display_order?: number
          exclusions?: string[]
          faqs?: Json
          flight_carrier?: string
          flights_included?: boolean
          hero_image?: string
          highlights?: string[]
          hotels?: Json
          ideal_traveller?: string
          inclusions?: string[]
          itinerary?: Json
          name: string
          nights_summary?: string
          onward_departure_time?: string
          onward_flight_number?: string
          onward_route?: string
          overview?: string
          payment_terms?: string[]
          return_departure_time?: string
          return_flight_number?: string
          return_route?: string
          route_label?: string
          sightseeing?: Json
          slug: string
          travel_tips?: string[]
          updated_at?: string
        }
        Update: {
          active?: boolean
          base_price?: number
          best_season?: string
          cancellation_terms?: string[]
          currency?: string
          departure_airport_code?: string
          departure_city?: string
          departure_code?: string
          destination_slug?: string | null
          display_order?: number
          exclusions?: string[]
          faqs?: Json
          flight_carrier?: string
          flights_included?: boolean
          hero_image?: string
          highlights?: string[]
          hotels?: Json
          ideal_traveller?: string
          inclusions?: string[]
          itinerary?: Json
          name?: string
          nights_summary?: string
          onward_departure_time?: string
          onward_flight_number?: string
          onward_route?: string
          overview?: string
          payment_terms?: string[]
          return_departure_time?: string
          return_flight_number?: string
          return_route?: string
          route_label?: string
          sightseeing?: Json
          slug?: string
          travel_tips?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "packages_destination_slug_fkey"
            columns: ["destination_slug"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["slug"]
          },
        ]
      }
      promotion: {
        Row: {
          active: boolean
          cta_label: string
          heading: string
          id: boolean
          image_url: string
          subheading: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          cta_label?: string
          heading?: string
          id?: boolean
          image_url?: string
          subheading?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          cta_label?: string
          heading?: string
          id?: boolean
          image_url?: string
          subheading?: string
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          detail: string
          display_order: number
          icon: string
          image: string | null
          points: string[]
          slug: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          detail: string
          display_order?: number
          icon: string
          image?: string | null
          points?: string[]
          slug: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          detail?: string
          display_order?: number
          icon?: string
          image?: string | null
          points?: string[]
          slug?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address_line1: string
          address_line2: string
          city: string
          country: string
          email: string
          hours: string
          id: string
          phone: string
          postal_code: string
          show_package_prices: boolean
          state: string
          updated_at: string
        }
        Insert: {
          address_line1: string
          address_line2?: string
          city: string
          country?: string
          email: string
          hours?: string
          id?: string
          phone: string
          postal_code: string
          show_package_prices?: boolean
          state: string
          updated_at?: string
        }
        Update: {
          address_line1?: string
          address_line2?: string
          city?: string
          country?: string
          email?: string
          hours?: string
          id?: string
          phone?: string
          postal_code?: string
          show_package_prices?: boolean
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          display_order: number
          id: string
          name: string
          quote: string
          role: string
          trip: string
          updated_at: string
        }
        Insert: {
          display_order?: number
          id?: string
          name: string
          quote: string
          role: string
          trip: string
          updated_at?: string
        }
        Update: {
          display_order?: number
          id?: string
          name?: string
          quote?: string
          role?: string
          trip?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cancel_flight_booking: {
        Args: { p_booking_id: string; p_return_seats: boolean }
        Returns: undefined
      }
      confirm_flight_booking: {
        Args: {
          p_amount_paid_inr: number
          p_booking_id: string
          p_payment_method: string
          p_payment_reference: string
        }
        Returns: undefined
      }
      create_flight_booking: {
        Args: {
          p_adults: number
          p_children: number
          p_contact_email: string
          p_contact_phone: string
          p_outbound_fare_id: string
          p_passengers: Json
          p_reference: string
          p_return_fare_id: string | null
          p_ticket_token: string
        }
        Returns: undefined
      }
      is_admin: {
        Args: never
        Returns: boolean
      }
      get_flight_ticket: {
        Args: { p_ticket_token: string }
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
