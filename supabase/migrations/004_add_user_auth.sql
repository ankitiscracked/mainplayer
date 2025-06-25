-- Add user_id column to stories table
ALTER TABLE stories ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index on user_id for faster queries
CREATE INDEX idx_stories_user_id ON stories(user_id);

-- Update RLS policies for stories table
DROP POLICY IF EXISTS "Allow all operations for stories" ON stories;

-- Policy to allow users to read their own stories
CREATE POLICY "Users can view own stories" ON stories
    FOR SELECT USING (auth.uid() = user_id);

-- Policy to allow users to insert their own stories
CREATE POLICY "Users can insert own stories" ON stories
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own stories
CREATE POLICY "Users can update own stories" ON stories
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy to allow users to delete their own stories
CREATE POLICY "Users can delete own stories" ON stories
    FOR DELETE USING (auth.uid() = user_id);

-- Update RLS policies for story_acts table
DROP POLICY IF EXISTS "Allow all operations for story_acts" ON story_acts;

-- Policy to allow users to access story_acts for their own stories
CREATE POLICY "Users can access story_acts for own stories" ON story_acts
    FOR ALL USING (
        auth.uid() IN (
            SELECT user_id FROM stories WHERE id = story_acts.story_id
        )
    );

-- For development/testing: Update existing records to have a default user_id
-- This should be replaced with proper user assignment in production
-- UPDATE stories SET user_id = (SELECT id FROM auth.users LIMIT 1) WHERE user_id IS NULL;