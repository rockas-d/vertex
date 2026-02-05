export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      visualizations: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          equation: string | null;
          equations: string[];
          positions: [number, number, number][];
          visualization_type: string;
          parameters: Json;
          settings: Json;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          equation?: string | null;
          equations?: string[];
          positions?: [number, number, number][];
          visualization_type: string;
          parameters?: Json;
          settings?: Json;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          equation?: string | null;
          equations?: string[];
          positions?: [number, number, number][];
          visualization_type?: string;
          parameters?: Json;
          settings?: Json;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "visualizations_user_id_fkey";
            columns: ["user_id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Visualization = Database["public"]["Tables"]["visualizations"]["Row"];
export type VisualizationInsert = Database["public"]["Tables"]["visualizations"]["Insert"];
export type VisualizationUpdate = Database["public"]["Tables"]["visualizations"]["Update"];
