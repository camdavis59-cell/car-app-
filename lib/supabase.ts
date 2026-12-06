import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder";

export const supabase = createClient(url, key);

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          handle: string;
          name: string;
          location: string;
          bio: string;
          avatar_url: string;
          banner_url: string;
          points: number;
          events_attended: number;
          photos_uploaded: number;
          following: number;
          followers: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      events: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          date: string;
          time: string;
          location: string;
          lat: number | null;
          lng: number | null;
          type: string;
          rsvp: number;
          max: number;
          organizer: string;
          banner_url: string;
          tags: string[];
          description: string;
          rules: string;
          attire: string;
          vehicle_types: string;
          private: boolean;
          sponsored: boolean;
          sponsor: string;
          created_at: string;
        };
      };
      garage_cars: {
        Row: {
          id: string;
          user_id: string;
          year: number;
          make: string;
          model: string;
          color: string;
          horsepower: string;
          engine: string;
          transmission: string;
          drivetrain: string;
          weight: string;
          description: string;
          mods: string[];
          photos: string[];
          created_at: string;
        };
      };
      rallies: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          date: string;
          start_location: string;
          end_location: string;
          start_lat: number | null;
          start_lng: number | null;
          stops: string[];
          description: string;
          banner_url: string;
          max_cars: number;
          fundraiser: boolean;
          goal: number;
          raised: number;
          status: string;
          created_at: string;
        };
      };
      photo_locations: {
        Row: {
          id: string;
          user_id: string;
          lat: number;
          lng: number;
          name: string;
          description: string;
          cover_url: string;
          tags: string[];
          created_at: string;
        };
      };
      photo_submissions: {
        Row: {
          id: string;
          location_id: string;
          user_id: string;
          url: string;
          car: string;
          likes: number;
          created_at: string;
        };
      };
      market_listings: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          price: number;
          category: string;
          condition: string;
          location: string;
          image_url: string;
          description: string;
          compatible_with: string;
          sold: boolean;
          created_at: string;
        };
      };
      shops: {
        Row: {
          id: string;
          google_place_id: string | null;
          name: string;
          type: string;
          lat: number;
          lng: number;
          address: string;
          phone: string;
          website: string;
          rating: number;
          review_count: number;
          photo_url: string;
          partner: boolean;
          deal: string;
          verified: boolean;
          created_at: string;
        };
      };
      clubs: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: string;
          members: number;
          location: string;
          description: string;
          banner_url: string;
          public: boolean;
          fee: string;
          tags: string[];
          rules: string;
          meet_schedule: string;
          admin_handle: string;
          created_at: string;
        };
      };
    };
  };
}
