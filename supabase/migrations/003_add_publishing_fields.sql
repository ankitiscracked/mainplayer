-- Add publishing fields to stories table
ALTER TABLE stories 
ADD COLUMN published BOOLEAN DEFAULT FALSE,
ADD COLUMN nano_id TEXT UNIQUE;

-- Create index on nano_id for faster lookups
CREATE INDEX idx_stories_nano_id ON stories(nano_id);

-- Update RLS policy to allow public access to published stories via nano_id
CREATE POLICY "Allow public read for published stories" ON stories 
  FOR SELECT USING (published = true);