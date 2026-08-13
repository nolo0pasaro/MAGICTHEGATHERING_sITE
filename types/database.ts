export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; display_name: string | null; avatar_url: string | null; created_at: string; updated_at: string };
        Insert: { id: string; display_name?: string | null; avatar_url?: string | null; created_at?: string; updated_at?: string };
        Update: { display_name?: string | null; avatar_url?: string | null; updated_at?: string };
        Relationships: [];
      };
      decks: {
        Row: { id: string; owner_id: string; name: string; description: string; format: string; visibility: "private" | "unlisted"; share_slug: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; owner_id: string; name: string; description?: string; format?: string; visibility?: "private" | "unlisted"; share_slug?: string | null; created_at?: string; updated_at?: string };
        Update: { name?: string; description?: string; format?: string; visibility?: "private" | "unlisted"; share_slug?: string | null; updated_at?: string };
        Relationships: [{ foreignKeyName: "decks_owner_id_fkey"; columns: ["owner_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }];
      };
      deck_cards: {
        Row: { id: string; deck_id: string; scryfall_id: string; oracle_id: string | null; reference_name: string; quantity: number; section: "main" | "sideboard" | "commander" | "maybeboard"; created_at: string; updated_at: string };
        Insert: { id?: string; deck_id: string; scryfall_id: string; oracle_id?: string | null; reference_name: string; quantity: number; section?: "main" | "sideboard" | "commander" | "maybeboard"; created_at?: string; updated_at?: string };
        Update: { quantity?: number; section?: "main" | "sideboard" | "commander" | "maybeboard"; updated_at?: string };
        Relationships: [{ foreignKeyName: "deck_cards_deck_id_fkey"; columns: ["deck_id"]; isOneToOne: false; referencedRelation: "decks"; referencedColumns: ["id"] }];
      };
    };
    Views: Record<string, never>;
    Functions: { get_shared_deck: { Args: { p_slug: string }; Returns: Json } };
    Enums: { deck_visibility: "private" | "unlisted"; deck_section: "main" | "sideboard" | "commander" | "maybeboard" };
    CompositeTypes: Record<string, never>;
  };
}
