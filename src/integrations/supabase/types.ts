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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      game_players: {
        Row: {
          id: string
          is_deputy: boolean
          is_host: boolean
          joined_at: string
          player_id: string
          player_name: string
          room_id: string
          team: number | null
        }
        Insert: {
          id?: string
          is_deputy?: boolean
          is_host?: boolean
          joined_at?: string
          player_id: string
          player_name: string
          room_id: string
          team?: number | null
        }
        Update: {
          id?: string
          is_deputy?: boolean
          is_host?: boolean
          joined_at?: string
          player_id?: string
          player_name?: string
          room_id?: string
          team?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "game_players_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "game_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      game_rooms: {
        Row: {
          created_at: string
          current_player_id: string | null
          deck_config: Json
          ended_at: string | null
          game_mode: string
          game_state: Json | null
          host_id: string
          id: string
          room_code: string
          started_at: string | null
          status: string
        }
        Insert: {
          created_at?: string
          current_player_id?: string | null
          deck_config: Json
          ended_at?: string | null
          game_mode?: string
          game_state?: Json | null
          host_id: string
          id?: string
          room_code: string
          started_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          current_player_id?: string | null
          deck_config?: Json
          ended_at?: string | null
          game_mode?: string
          game_state?: Json | null
          host_id?: string
          id?: string
          room_code?: string
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_game_room: {
        Args: { p_player_id: string; p_room_id: string }
        Returns: boolean
      }
      join_game: {
        Args: {
          p_is_host?: boolean
          p_player_id: string
          p_player_name: string
          p_room_id: string
        }
        Returns: string
      }
      kick_player: {
        Args: {
          p_host_player_id: string
          p_player_record_id: string
          p_room_id: string
        }
        Returns: boolean
      }
      leave_game: {
        Args: { p_player_id: string; p_room_id: string }
        Returns: boolean
      }
      update_game_room_host: {
        Args: {
          p_current_player_id?: string
          p_deck_config?: Json
          p_ended_at?: string
          p_game_mode?: string
          p_game_state?: Json
          p_player_id: string
          p_room_id: string
          p_started_at?: string
          p_status?: string
        }
        Returns: boolean
      }
      update_game_state: {
        Args: { p_game_state: Json; p_player_id: string; p_room_id: string }
        Returns: boolean
      }
      update_player_host: {
        Args: {
          p_host_player_id: string
          p_is_deputy?: boolean
          p_player_record_id: string
          p_team?: number
        }
        Returns: boolean
      }
      update_player_self:
        | {
            Args: {
              p_player_id: string
              p_player_record_id: string
              p_team?: number
            }
            Returns: boolean
          }
        | {
            Args: {
              p_clear_team?: boolean
              p_player_id: string
              p_player_record_id: string
              p_team?: number
            }
            Returns: boolean
          }
        | {
            Args: {
              p_clear_team?: boolean
              p_is_deputy?: boolean
              p_player_id: string
              p_player_record_id: string
              p_team?: number
            }
            Returns: boolean
          }
      validate_deck_config: { Args: { config: Json }; Returns: boolean }
      validate_game_state: { Args: { state: Json }; Returns: boolean }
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
    Enums: {},
  },
} as const
