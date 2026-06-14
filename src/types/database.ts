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
      sap_tables: {
        Row: {
          id: string;
          table_name: string;
          description: string | null;
          module: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          table_name: string;
          description?: string | null;
          module?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          table_name?: string;
          description?: string | null;
          module?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      sap_fields: {
        Row: {
          id: string;
          table_id: string;
          field_name: string;
          data_element: string | null;
          domain: string | null;
          data_type: string | null;
          length: number | null;
          description: string | null;
        };
        Insert: {
          id?: string;
          table_id: string;
          field_name: string;
          data_element?: string | null;
          domain?: string | null;
          data_type?: string | null;
          length?: number | null;
          description?: string | null;
        };
        Update: {
          id?: string;
          table_id?: string;
          field_name?: string;
          data_element?: string | null;
          domain?: string | null;
          data_type?: string | null;
          length?: number | null;
          description?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sap_fields_table_id_fkey";
            columns: ["table_id"];
            isOneToOne: false;
            referencedRelation: "sap_tables";
            referencedColumns: ["id"];
          },
        ];
      };
      table_relationships: {
        Row: {
          id: string;
          source_table_id: string;
          target_table_id: string;
          source_field: string | null;
          target_field: string | null;
          description: string | null;
        };
        Insert: {
          id?: string;
          source_table_id: string;
          target_table_id: string;
          source_field?: string | null;
          target_field?: string | null;
          description?: string | null;
        };
        Update: {
          id?: string;
          source_table_id?: string;
          target_table_id?: string;
          source_field?: string | null;
          target_field?: string | null;
          description?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "table_relationships_source_table_id_fkey";
            columns: ["source_table_id"];
            isOneToOne: false;
            referencedRelation: "sap_tables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "table_relationships_target_table_id_fkey";
            columns: ["target_table_id"];
            isOneToOne: false;
            referencedRelation: "sap_tables";
            referencedColumns: ["id"];
          },
        ];
      };
      user_notes: {
        Row: {
          id: string;
          user_id: string;
          table_id: string | null;
          field_id: string | null;
          note_text: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          table_id?: string | null;
          field_id?: string | null;
          note_text: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          table_id?: string | null;
          field_id?: string | null;
          note_text?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_notes_table_id_fkey";
            columns: ["table_id"];
            isOneToOne: false;
            referencedRelation: "sap_tables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_notes_field_id_fkey";
            columns: ["field_id"];
            isOneToOne: false;
            referencedRelation: "sap_fields";
            referencedColumns: ["id"];
          },
        ];
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          table_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          table_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          table_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookmarks_table_id_fkey";
            columns: ["table_id"];
            isOneToOne: false;
            referencedRelation: "sap_tables";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type SapTable = Database["public"]["Tables"]["sap_tables"]["Row"];
export type SapField = Database["public"]["Tables"]["sap_fields"]["Row"];
export type TableRelationship =
  Database["public"]["Tables"]["table_relationships"]["Row"];
export type UserNote = Database["public"]["Tables"]["user_notes"]["Row"];
export type Bookmark = Database["public"]["Tables"]["bookmarks"]["Row"];
