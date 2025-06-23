// Database and Story Types
export type StoryStatus = 'draft' | 'generating' | 'completed' | 'failed'

export interface StoryAct {
  id?: string
  story_id: string
  act_number: number
  text: string
  scene_description: string // Expanded coherent story chunk from LLM
  image_data?: string // Base64 fallback
  image_url?: string // R2 URL
  created_at?: string
  updated_at?: string
}

export interface StoryPanel {
  imageData: string
  imageUrl?: string
  description: string
}

export interface StoryMetadata {
  totalActs: number
  originalInput: string
  generatedAt: string
}

// Legacy StoryData interface for backward compatibility
export interface StoryData {
  title: string
  theme: string
  acts: LegacyStoryAct[]
  metadata: StoryMetadata
  panels: StoryPanel[] // For backward compatibility
}

// Legacy act structure for backward compatibility
export interface LegacyStoryAct {
  id: string
  actNumber: number
  text: string
  sceneDescription: string
  imageData: string
  imageUrl?: string
}

// Complete story with acts for API responses
export interface StoryWithActs {
  story: StoryRecord
  acts: StoryAct[]
}

export interface StoryRecord {
  id?: string
  title: string
  theme: string
  user_input: string
  status: StoryStatus
  created_at?: string
  updated_at?: string
}

// Supabase Database Schema
export interface Database {
  public: {
    Tables: {
      stories: {
        Row: StoryRecord
        Insert: Omit<StoryRecord, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<StoryRecord, 'id' | 'created_at'>>
      }
      story_acts: {
        Row: StoryAct
        Insert: Omit<StoryAct, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<StoryAct, 'id' | 'created_at'>>
      }
    }
  }
}

// API Types
export interface GenerateStoryRequest {
  theme: string
  input: string
  storyId?: string
}

export interface GenerateStoryResponse extends StoryData {}

// Theme Types
export type ThemeType = 'anime' | 'cinematic' | 'abstract'

export interface ThemeStyles {
  [key: string]: string
}