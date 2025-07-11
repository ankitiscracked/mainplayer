import type { artisticStyles, moods, settings } from "~/lib/story-options";
import type { storyTemplates } from "~/lib/story-templates";
import { voiceoverSamples } from "~/lib/voiceover-samples";
import { z } from "zod";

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

export interface Transcript {
  vtt: string;
}

export interface StoryAct {
  id?: string;
  story_id: number;
  act_number: number;
  text: string;
  scene_description: string; // Expanded coherent story chunk from LLM
  image_data?: string; // Base64 fallback
  image_url?: string; // R2 URL
  voiceover_url?: string; // R2 URL for voiceover
  video_url?: string; // R2 URL for video
  transcript?: Transcript; // Transcribed text from voiceover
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
  voiceovers_generated?: boolean;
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

export interface StoryInputs {
  storyTemplateId: number | null | undefined;
  artisticStyleId: number | null | undefined;
  moodId: number | null | undefined;
  settingId: number | null | undefined;
}

export interface TemplateData {
  artisticStyle?: string;
  mood?: string;
  setting?: string;
  description?: string;
}

export type StoryTemplate = (typeof storyTemplates)[number];
export type ArtisticStyle = (typeof artisticStyles)[number];
export type Mood = (typeof moods)[number];
export type Setting = (typeof settings)[number];

export interface StoryProgress {
  stage:
    | "initializing"
    | "character_extraction"
    | "story_structure"
    | "story_generation"
    | "finalizing"
    | "completed";
  message: string;
  progress: number;
  timestamp: string;
}

export interface StoryProgressStream {
  stream: object;
  createdAt: string;
}

export interface Artform {
  id: number;
  name: string;
  image_generation_prompt: string;
}
export type Voiceover = (typeof voiceoverSamples)[number];

export const layoutSchema = z.enum(["square", "landscape", "portrait"]);
export type StoryLayout = z.infer<typeof layoutSchema>;
export const storyModeSchema = z.enum(["comic", "video"]);

export type StoryMode = z.infer<typeof storyModeSchema>;
export type StoryViewMode = "voice" | "comic";

export const characterTypeSchema = z.enum(["male", "female"]);
export type CharacterType = z.infer<typeof characterTypeSchema>;

export const storyPayload = z.object({
  input: z.string(),
  storyId: z.number().optional(),
  storyGenerationId: z.string().optional(),
  artformId: z.number(),
  isRewritingNeeded: z.boolean().default(false),
  isVoiceoverNeeded: z.boolean().default(false),
  voiceoverName: z.string().optional(),
  isSubtitleNeeded: z.boolean().optional(),
  layout: layoutSchema.default("square"),
  mode: storyModeSchema.default("comic"),
  characterType: characterTypeSchema.optional(),
});

export type StoryPayload = z.infer<typeof storyPayload>;
