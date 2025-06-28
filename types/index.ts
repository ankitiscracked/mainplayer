// Database and Story Types
export type StoryStatus = "draft" | "generating" | "completed" | "failed";

// Character Description Types
export interface CharacterDescription {
  name?: string;
  appearance: string;
  key_traits?: string[];
  clothing?: string;
}

export interface CharacterDescriptions {
  main_character?: CharacterDescription;
  secondary_characters?: CharacterDescription[];
}

export interface StoryAct {
  id?: string;
  story_id: string;
  act_number: number;
  text: string;
  scene_description: string; // Expanded coherent story chunk from LLM
  image_data?: string; // Base64 fallback
  image_url?: string; // R2 URL
  voiceover_url?: string; // R2 URL for voiceover
  video_url?: string; // R2 URL for video
  created_at?: string;
  updated_at?: string;
}

export interface StoryMetadata {
  totalActs: number;
  originalInput: string;
  generatedAt: string;
}

// Complete story with acts for API responses
export type StoryWithActs = StoryRecord & {
  acts: StoryAct[];
};

export interface StoryRecord {
  id?: string;
  title: string;
  theme: string;
  user_input: string;
  status: StoryStatus;
  story_mode?: "comic" | "video";
  character_descriptions?: CharacterDescriptions;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
  is_published?: boolean;
  public_id?: string;
  base64_og_image?: string;
}

// Supabase Database Schema
export interface Database {
  public: {
    Tables: {
      stories: {
        Row: StoryRecord;
        Insert: Omit<StoryRecord, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<StoryRecord, "id" | "created_at">>;
      };
      story_acts: {
        Row: StoryAct;
        Insert: Omit<StoryAct, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<StoryAct, "id" | "created_at">>;
      };
    };
  };
}

// API Types
export interface GenerateStoryRequest {
  theme: string;
  input: string;
  storyId?: string;
  mode?: "comic" | "video";
}

export interface GenerateStoryResponse extends StoryRecord {
  acts: StoryAct[];
}

// Theme Types
export type ThemeType = "anime" | "cinematic" | "abstract";

export interface ThemeStyles {
  [key: string]: string;
}

export interface StoryStructure {
  acts: StoryAct[];
}
