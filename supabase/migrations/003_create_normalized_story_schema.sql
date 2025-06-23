-- Create story_acts table for normalized schema
CREATE TABLE story_acts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  act_number INTEGER NOT NULL,
  text TEXT NOT NULL,
  scene_description TEXT NOT NULL, -- Expanded story from LLM
  image_data TEXT, -- Base64 fallback
  image_url TEXT, -- R2 URL
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(story_id, act_number)
);

-- Create indexes for story_acts
CREATE INDEX idx_story_acts_story_id ON story_acts(story_id);
CREATE INDEX idx_story_acts_act_number ON story_acts(story_id, act_number);

-- Create trigger to automatically update updated_at for story_acts
CREATE TRIGGER update_story_acts_updated_at 
    BEFORE UPDATE ON story_acts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS) for story_acts
ALTER TABLE story_acts ENABLE ROW LEVEL SECURITY;

-- Create policy for story_acts
CREATE POLICY "Allow all operations for story_acts" ON story_acts FOR ALL USING (true);

-- Remove columns from stories table that are now in story_acts
-- Note: Keep story_data and image_urls for backward compatibility during transition
-- ALTER TABLE stories DROP COLUMN IF EXISTS story_data;
-- ALTER TABLE stories DROP COLUMN IF EXISTS image_urls;