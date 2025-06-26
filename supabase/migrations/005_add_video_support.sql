-- Add story_mode column to stories table
ALTER TABLE stories 
ADD COLUMN story_mode TEXT DEFAULT 'comic' CHECK (story_mode IN ('comic', 'video'));

-- Add video_url column to story_acts table
ALTER TABLE story_acts 
ADD COLUMN video_url TEXT;

-- Create comment for story_mode column
COMMENT ON COLUMN stories.story_mode IS 'Story generation mode: comic (images) or video';

-- Create comment for video_url column
COMMENT ON COLUMN story_acts.video_url IS 'R2 URL for generated video file';