# Claude Development Notes

## Development Workflow
- Skip starting the dev server after finishing implementations
- Only check for compile errors using TypeScript when needed
- Use `bun` for package management instead of npm
- Do NOT run TypeScript compilation checks after code changes unless explicitly requested
- Do not change existing css in templates unless asked
- Always use supbaseAdmin object for db operations in server side code
- Use vue query for all data fetching operations
- Don't clear existing imports while making code changes

## Project Structure
- Uses Nuxt 3 with Vue 3
- Shadcn-vue for UI components
- Supabase for database storage
- Cloudflare R2 for image storage
- Tailwind CSS for styling

## Key Features Implemented
- **Database Storage**: Supabase PostgreSQL with workflows table
- **Image Storage**: Cloudflare R2 bucket for generated images
- **Auto-save Workflow**: Drafts saved immediately when user submits
- **Image Pipeline**: Images uploaded to R2 after generation, URLs stored in database
- **Status Tracking**: Draft → Generating → Completed/Failed workflow states
- **Sidebar Navigation**: Drafts page with status indicators
- **Resume Functionality**: Load workflows from database with edit mode
- **Layout Architecture**: Pages directory with default layout

## Database Schema
```sql
-- workflows table with:
- id (UUID, primary key)
- title (text)
- theme (text) 
- user_input (text)
- status (enum: draft, generating, completed, failed)
- story_data (jsonb)
- image_urls (text array)
- created_at, updated_at (timestamps)
```

## Environment Variables Required
- GEMINI_API_KEY
- SUPABASE_URL, SUPABASE_ANON_KEY
- R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL

## Commands
- `bun run dev` - Start development server
- `bun add <package>` - Add new packages
- `bunx shadcn-vue@latest add <component>` - Add shadcn components

## Workflow Process
1. User submits form → Save draft to Supabase immediately
2. Set status to 'generating' → Call Gemini API
3. For each generated image → Upload to R2 bucket
4. Update database with story data and image URLs
5. Set status to 'completed' or 'failed'