// Database and Workflow Types
export type WorkflowStatus = 'draft' | 'generating' | 'completed' | 'failed'

export interface StoryAct {
  id: string
  actNumber: number
  title: string
  text: string
  sceneDescription: string
  imageData: string
  imageUrl?: string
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

export interface StoryData {
  title: string
  theme: string
  acts: StoryAct[]
  metadata: StoryMetadata
  panels: StoryPanel[] // For backward compatibility
}

export interface WorkflowData {
  id?: string
  title: string
  theme: string
  user_input: string
  status: WorkflowStatus
  story_data?: StoryData
  image_urls?: string[]
  created_at?: string
  updated_at?: string
}

// Supabase Database Schema
export interface Database {
  public: {
    Tables: {
      workflows: {
        Row: WorkflowData
        Insert: Omit<WorkflowData, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<WorkflowData, 'id' | 'created_at'>>
      }
    }
  }
}

// API Types
export interface GenerateStoryRequest {
  theme: string
  input: string
  workflowId?: string
}

export interface GenerateStoryResponse extends StoryData {}

// Theme Types
export type ThemeType = 'anime' | 'cinematic' | 'abstract'

export interface ThemeStyles {
  [key: string]: string
}