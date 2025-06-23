-- Rename workflows table to stories
ALTER TABLE workflows RENAME TO stories;

-- Update indexes
DROP INDEX idx_workflows_status;
DROP INDEX idx_workflows_created_at;
CREATE INDEX idx_stories_status ON stories(status);
CREATE INDEX idx_stories_created_at ON stories(created_at DESC);

-- Update trigger
DROP TRIGGER update_workflows_updated_at ON stories;
CREATE TRIGGER update_stories_updated_at 
    BEFORE UPDATE ON stories 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Update RLS policy
DROP POLICY "Allow all operations for workflows" ON stories;
CREATE POLICY "Allow all operations for stories" ON stories FOR ALL USING (true);